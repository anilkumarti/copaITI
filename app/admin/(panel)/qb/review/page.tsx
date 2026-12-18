import Link from 'next/link';
import { ITEM_COLS, SOURCE_COLS, itemKey, paperLabel, papersFor, questionOf, type Item, type Source } from '@/lib/qb';
import { IMPORTANCE_LABEL, effective, norm } from '@/lib/qbCore';
import { createClient } from '@/lib/supabase/server';
import { ReviewTable, type ReviewRow } from '../QbAdmin';

export const metadata = { title: 'Review PYQ Bank' };
export const maxDuration = 60;

const PAGE = 50;
type SP = { source?: string; status?: string; importance?: string; subject?: string; flag?: string; q?: string; sort?: string; page?: string };

// Search, filters, sorting and pages over every extracted question. Text search reads the paper files (cached).
export default async function QbReviewPage(props: { searchParams: Promise<SP> }) {
  const sp = await props.searchParams;
  const supabase = createClient();
  const { data: srcs } = await supabase.from('qb_sources').select(SOURCE_COLS).order('exam_date', { ascending: false });
  const sources = (srcs ?? []) as Source[];
  const items: Item[] = [];
  for (let from = 0; ; from += 1000) {
    let q = supabase.from('qb_items').select(ITEM_COLS).range(from, from + 999);
    if (sp.source) q = q.eq('source_id', sp.source);
    if (sp.status) q = q.eq('status', sp.status);
    if (sp.importance) q = sp.importance === 'none' ? q.is('importance', null) : q.eq('importance', sp.importance);
    if (sp.subject) q = sp.subject === 'none' ? q.is('subject', null) : q.eq('subject', sp.subject);
    if (sp.flag === 'any') q = q.neq('flags', '{}');
    else if (sp.flag === 'repeat') q = q.neq('repeat_papers', '{}');
    else if (sp.flag === 'dup') q = q.not('dup_of', 'is', null);
    else if (sp.flag === 'changed') q = q.eq('changed_since_approval', true);
    else if (sp.flag) q = q.contains('flags', [sp.flag]);
    const { data } = await q;
    items.push(...((data ?? []) as Item[]));
    if ((data?.length ?? 0) < 1000) break;
  }
  const used = sources.filter((s) => items.some((i) => i.source_id === s.id));
  const { map, failed } = await papersFor(used);
  const sById = new Map(sources.map((s) => [s.id, s]));
  const needle = sp.q ? norm(sp.q) : '';

  let rows: (ReviewRow & { date: string })[] = items.flatMap((it) => {
    const s = sById.get(it.source_id);
    const base = questionOf(map.get(it.source_id), it.qno);
    const q = base ? effective(base, it.override) : null;
    const text = q ? `${q.stem_en} ${q.stem_hi ?? ''} ${q.options.map((o) => `${o.en} ${o.hi ?? ''}`).join(' ')}` : '';
    if (needle && !norm(text).includes(needle) && it.official_id !== sp.q?.trim()) return [];
    return [{
      key: itemKey(it.source_id, it.qno), sourceId: it.source_id, qno: it.qno, paper: s ? paperLabel(s) : '?', stem: q?.stem_en ?? '',
      status: it.status, importance: it.importance, relevance: it.relevance, subject: it.subject, topic: it.topic, difficulty: it.difficulty,
      confidence: it.confidence, flags: it.flags, answer: q?.correct ?? '', repeats: it.repeat_papers.length, dup: !!it.dup_of,
      changed: it.changed_since_approval, date: s?.exam_date ?? '',
    }];
  });
  const sort = sp.sort ?? 'paper';
  rows.sort((a, b) =>
    sort === 'relevance' ? (b.relevance ?? -1) - (a.relevance ?? -1)
    : sort === 'confidence' ? (a.confidence ?? 1) - (b.confidence ?? 1)
    : sort === 'repeats' ? b.repeats - a.repeats
    : a.date === b.date ? a.paper.localeCompare(b.paper) || a.qno - b.qno : b.date.localeCompare(a.date));
  const total = rows.length;
  const page = Math.max(1, Number(sp.page) || 1);
  rows = rows.slice((page - 1) * PAGE, page * PAGE);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const link = (patch: Partial<SP>) => {
    const next = new URLSearchParams(Object.entries({ ...sp, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/admin/qb/review?${next}`;
  };
  const subjects = [...new Set(items.map((i) => i.subject).filter(Boolean))].sort() as string[];

  return (
    <>
      <div className="page-head">
        <div><h1>Review questions</h1><div className="sub">{total} match. Students see only approved questions with an official or verified answer.</div></div>
        <Link className="btn ghost" href="/admin/qb">Back to PYQ Bank</Link>
      </div>
      {failed.length > 0 && <div className="notice error">Could not read the file for: {failed.join(', ')}. Its questions are left out of the text search.</div>}
      <form className="card qb-filters" method="get">
        <input className="input" name="q" defaultValue={sp.q ?? ''} placeholder="Search text or question id" aria-label="Search" />
        <select className="input" name="source" defaultValue={sp.source ?? ''} aria-label="Paper">
          <option value="">All papers</option>{sources.map((s) => <option key={s.id} value={s.id}>{paperLabel(s)}</option>)}
        </select>
        <select className="input" name="status" defaultValue={sp.status ?? ''} aria-label="Status">
          <option value="">Any status</option>
          {['pending', 'approved', 'needs_correction', 'rejected', 'duplicate', 'out_of_syllabus'].map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
        <select className="input" name="importance" defaultValue={sp.importance ?? ''} aria-label="Importance">
          <option value="">Any importance</option><option value="none">Not analysed</option>
          {Object.entries(IMPORTANCE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <select className="input" name="subject" defaultValue={sp.subject ?? ''} aria-label="Subject">
          <option value="">Any subject</option><option value="none">Uncategorised</option>{subjects.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input" name="flag" defaultValue={sp.flag ?? ''} aria-label="Checks">
          <option value="">Any checks</option><option value="any">Has a warning</option><option value="options_are_images">Options are images</option>
          <option value="ai_doubts_answer">AI doubts the answer</option><option value="ai_out_of_syllabus">AI: out of syllabus</option>
          <option value="ai_outdated">AI: may be outdated</option><option value="ai_quality">AI: quality problem</option>
          <option value="repeat">Asked in several papers</option><option value="dup">Exact copy of an earlier one</option><option value="changed">Changed since approval</option>
        </select>
        <select className="input" name="sort" defaultValue={sort} aria-label="Sort">
          <option value="paper">Sort by paper</option><option value="relevance">Most relevant first</option>
          <option value="confidence">Least clean extraction first</option><option value="repeats">Most repeated first</option>
        </select>
        <button className="btn">Apply</button>
      </form>
      <ReviewTable rows={rows} />
      {pages > 1 && (
        <nav className="qb-pages" aria-label="Pages">
          {page > 1 && <Link className="btn ghost" href={link({ page: String(page - 1) })}>Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link className="btn ghost" href={link({ page: String(page + 1) })}>Next</Link>}
        </nav>
      )}
    </>
  );
}
