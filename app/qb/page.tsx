import type { ReactNode } from 'react';
import Link from 'next/link';
import { allRows, getCriteria, itemKey, loadQuestions, paperLabel, type Source } from '@/lib/qb';
import { DIFFICULTY_LABEL, IMPORTANCE_LABEL, type Importance } from '@/lib/qbCore';
import { getProfile, requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { BookmarkButton, QbPrefs, StartForm } from './QbClient';

export const metadata = { title: 'PYQ & Question Bank' };

// "… · Paper F (COPA)" in a 2026 title names the trade; the older question-bank papers are all COPA papers.
const paperTrade = (title: string) => `Trade: ${title.match(/Paper [A-Z]{1,2} \(([^)]+)\)/)?.[1] ?? (/Paper [A-Z]/.test(title) ? 'not confirmed' : 'COPA')}`;

type Meta = { source_id: string; qno: number; subject: string | null; topic: string | null; importance: string | null; difficulty: number | null };
const TABS = [
  ['papers', 'Previous year papers'], ['important', 'Important questions'], ['subjects', 'Subject-wise'], ['topics', 'Topic-wise'],
  ['exams', 'Exam-wise'], ['archive', 'Question bank archive'], ['bookmarks', 'Bookmarks'],
] as const;
type Tab = (typeof TABS)[number][0];

export default async function QbPage(props: { searchParams: Promise<{ tab?: string; page?: string; empty?: string; error?: string; year?: string }> }) {
  const sp = await props.searchParams;
  await requireUser();
  const supabase = createClient();
  const [criteria, profile, { data: srcs }, meta, { data: ans }, { data: bms }, { data: subs }, { data: tops }] = await Promise.all([
    getCriteria(),
    getProfile(),
    supabase.from('qb_sources').select('id, paper_id, title, exam, year, exam_date, shift, source_file').eq('visible', true).order('exam_date', { ascending: false }),
    (async () => {
      const out: Meta[] = [];
      for (let from = 0; ; from += 1000) {
        const { data } = await supabase.from('qb_items').select('source_id, qno, subject, topic, importance, difficulty').eq('status', 'approved').order('source_id').order('qno').range(from, from + 999);
        out.push(...((data ?? []) as Meta[]));
        if ((data?.length ?? 0) < 1000) break;
      }
      return out;
    })(),
    allRows<{ source_id: string; qno: number; is_correct: boolean | null }>((f, t) => supabase.from('qb_answers').select('source_id, qno, is_correct')
      .not('choice', 'is', null).order('attempt_id').order('source_id').order('qno').range(f, t)).then((data) => ({ data })),
    allRows<{ source_id: string; qno: number }>((f, t) => supabase.from('qb_bookmarks').select('source_id, qno').order('source_id').order('qno').range(f, t)).then((data) => ({ data })),
    supabase.from('subjects').select('slug, name_en, track, sort_order').order('sort_order'),
    supabase.from('topics').select('slug, name_en, subject_id, subjects(slug)'),
  ]);
  const sources = (srcs ?? []) as Pick<Source, 'id' | 'paper_id' | 'title' | 'exam' | 'year' | 'exam_date' | 'shift' | 'source_file'>[];
  const tried = new Set((ans ?? []).map((a) => itemKey(a.source_id, a.qno)));
  const marks = new Set((bms ?? []).map((b) => itemKey(b.source_id, b.qno)));
  const subjName = new Map((subs ?? []).map((s) => [s.slug as string, s.name_en as string]));
  const topicName = new Map((tops ?? []).map((t) => [`${(t.subjects as unknown as { slug: string } | null)?.slug}/${t.slug}`, t.name_en as string]));

  const tabs = TABS.filter(([k]) => (k === 'important' ? criteria.importance : k === 'subjects' || k === 'topics' ? criteria.syllabus : k === 'exams' ? criteria.exam : true));
  const tab: Tab = (tabs.find(([k]) => k === sp.tab)?.[0] ?? 'papers') as Tab;
  const total = meta.length;
  const doneN = meta.filter((m) => tried.has(itemKey(m.source_id, m.qno))).length;

  const group = (key: (m: Meta) => string | null) => {
    const g = new Map<string, Meta[]>();
    meta.forEach((m) => { const k = key(m); if (k) g.set(k, [...(g.get(k) ?? []), m]); });
    return g;
  };
  const triedOf = (list: Meta[]) => list.filter((m) => tried.has(itemKey(m.source_id, m.qno))).length;

  let body: ReactNode = null;
  if (tab === 'papers' || tab === 'exams') {
    const byYear = new Map<string, typeof sources>();
    const years = [...new Set(sources.map((s) => String(s.year ?? 'Other')))];
    const pickYear = sp.year && years.includes(sp.year) ? sp.year : null;
    sources.filter((s) => !pickYear || String(s.year ?? 'Other') === pickYear).forEach((s) => byYear.set(String(s.year ?? 'Other'), [...(byYear.get(String(s.year ?? 'Other')) ?? []), s]));
    const bySource = group((m) => m.source_id);
    const yearChips = years.length > 1 ? (
      <nav className="chips qb-years" aria-label="Year">
        <Link className={`chip${pickYear ? '' : ' on'}`} href={`/qb?tab=${tab}`}>All years</Link>
        {years.map((y) => <Link key={y} className={`chip${pickYear === y ? ' on' : ''}`} href={`/qb?tab=${tab}&year=${y}`}>{y}</Link>)}
      </nav>
    ) : null;
    const cards = [...byYear.entries()].map(([year, list]) => {
      const yearQs = list.flatMap((s) => bySource.get(s.id) ?? []);
      return (
        <section key={year} className="qb-year">
          <div className="qb-year-head">
            <h2>{tab === 'exams' ? `${list[0]?.exam ?? 'MPESB'} · ${year}` : year}</h2>
            {tab === 'exams' && yearQs.length > 0 && <StartForm fields={{ year }} label={`Practise ${year} (${yearQs.length} questions)`} />}
          </div>
          <div className="qb-cards">
            {list.map((s) => {
              const qs = bySource.get(s.id) ?? [];
              const t = triedOf(qs);
              const diff = [1, 2, 3, 4].map((d) => qs.filter((m) => m.difficulty === d).length);
              return (
                <div key={s.id} className="card qb-paper">
                  <span className="qb-pyq-tag">PYQ · MPESB</span>
                  <h3>{paperLabel(s)}</h3>
                  <p className="muted qb-src">{paperTrade(s.title)} · {/unofficial/i.test(s.title) ? 'Unofficial copy of the paper; answers checked by this app, not the MPESB key' : /response|sheet/i.test(s.source_file ?? '') || /Paper [A-Z]/.test(s.title) ? 'MPESB response sheet, official key' : 'MPESB question bank, official key'}</p>
                  <p className="muted">{qs.length} questions · {t} attempted · {qs.length - t} not attempted</p>
                  <div className="bar" aria-hidden="true"><span style={{ width: `${qs.length ? (t / qs.length) * 100 : 0}%` }} /></div>
                  <p className="qb-status">{!qs.length ? 'Being reviewed' : t === 0 ? 'Not started' : t === qs.length ? 'Completed' : 'In progress'}</p>
                  {criteria.difficulty && diff.some(Boolean) && (
                    <p className="muted qb-diff">{diff.map((n, i) => (n ? `${DIFFICULTY_LABEL[i + 1]} ${n}` : null)).filter(Boolean).join(' · ')}</p>
                  )}
                  {qs.length > 0 && <StartForm fields={{ source: s.id }} label={t ? 'Practise again' : 'Start paper'} paper />}
                </div>
              );
            })}
          </div>
        </section>
      );
    });
    body = <>{yearChips}{cards}</>;
    if (!sources.length) body = <div className="empty">No papers yet. They appear here once reviewed.</div>;
  } else if (tab === 'important') {
    const by = group((m) => m.importance);
    body = (
      <div className="qb-cards">
        {(['very_high', 'high', 'medium', 'low'] as Importance[]).map((k) => {
          const list = by.get(k) ?? [];
          return (
            <div key={k} className={`card qb-imp imp-${k}`}>
              <h3>{IMPORTANCE_LABEL[k]}</h3>
              <p className="muted">{list.length} questions · {triedOf(list)} attempted</p>
              {list.length > 0 ? <StartForm fields={{ importance: k }} label="Practise" /> : <p className="muted">None yet.</p>}
            </div>
          );
        })}
        <p className="muted qb-note">Importance is this app&apos;s judgement from the syllabus, how often a concept came up in past papers, and an AI review checked by the admin. It is not a prediction of what will be asked.</p>
      </div>
    );
  } else if (tab === 'subjects') {
    const by = group((m) => m.subject);
    body = (
      <div className="qb-list">
        {(subs ?? []).filter((s) => by.has(s.slug)).map((s) => {
          const list = by.get(s.slug)!;
          return (
            <div key={s.slug} className="card qb-row">
              <div><b>{s.name_en}</b><small>{list.length} questions · {triedOf(list)} attempted</small></div>
              <StartForm fields={{ subject: s.slug }} label="Practise" />
            </div>
          );
        })}
        {by.size === 0 && <div className="empty">No questions are sorted by subject yet.</div>}
      </div>
    );
  } else if (tab === 'topics') {
    const by = group((m) => (m.subject && m.topic ? `${m.subject}/${m.topic}` : null));
    const bySubject = new Map<string, string[]>();
    [...by.keys()].forEach((k) => { const s = k.split('/')[0]; bySubject.set(s, [...(bySubject.get(s) ?? []), k]); });
    body = (
      <div className="qb-list">
        {[...bySubject.entries()].map(([s, keys]) => (
          <details key={s} className="card" open={bySubject.size <= 3}>
            <summary><b>{subjName.get(s) ?? s}</b> <small className="muted">{keys.reduce((n, k) => n + by.get(k)!.length, 0)} questions</small></summary>
            {keys.map((k) => {
              const list = by.get(k)!;
              return (
                <div key={k} className="qb-row">
                  <div><b>{topicName.get(k) ?? k.split('/')[1]}</b><small>{list.length} questions · {triedOf(list)} attempted</small></div>
                  <StartForm fields={{ subject: s, topic: k.split('/')[1] }} label="Practise" />
                </div>
              );
            })}
          </details>
        ))}
        {by.size === 0 && <div className="empty">No questions are sorted by topic yet.</div>}
      </div>
    );
  } else {
    // Archive and bookmarks: read the questions themselves, 20 at a time.
    const keys = (tab === 'bookmarks' ? meta.filter((m) => marks.has(itemKey(m.source_id, m.qno))) : meta).map((m) => itemKey(m.source_id, m.qno));
    const page = Math.max(1, Number(sp.page) || 1);
    const pages = Math.max(1, Math.ceil(keys.length / 20));
    const { list } = await loadQuestions(keys.slice((page - 1) * 20, page * 20));
    const lang = profile?.language ?? 'en';
    body = (
      <>
        {tab === 'bookmarks' && keys.length > 0 && <StartForm fields={{ only: 'bookmarks' }} label={`Practise ${keys.length} bookmarked`} />}
        <div className="qb-list">
          {list.map((x) => (
            <details key={x.key} className="card qb-arch">
              <summary>
                <span className="qb-pyq-tag">PYQ · {paperLabel({ exam_date: x.examDate, shift: x.shift, title: x.paperTitle })} · Q{x.qno}</span>
                <span className="qb-arch-stem">{lang === 'hi' && x.q.stem_hi ? x.q.stem_hi : x.q.stem_en}</span>
              </summary>
              {lang === 'both' && x.q.stem_hi && <p lang="hi">{x.q.stem_hi}</p>}
              <ol className="qb-opts">
                {x.q.options.map((o) => (
                  <li key={o.key} className={o.key === x.q.correct ? 'right' : ''}>
                    <b>{o.key}</b> {lang === 'hi' && o.hi ? o.hi : o.en}{lang === 'both' && o.hi ? <span lang="hi"> / {o.hi}</span> : null}{o.key === x.q.correct ? ' ✓' : ''}
                  </li>
                ))}
              </ol>
              {x.q.explanation_en && <p className="muted">{lang === 'hi' && x.q.explanation_hi ? x.q.explanation_hi : x.q.explanation_en}</p>}
              <BookmarkButton itemKey={x.key} on={marks.has(x.key)} />
            </details>
          ))}
          {!keys.length && <div className="empty">{tab === 'bookmarks' ? 'No bookmarks yet. Bookmark a question in a test or here in the archive.' : 'No approved questions yet.'}</div>}
        </div>
        {pages > 1 && (
          <nav className="qb-pages" aria-label="Pages">
            {page > 1 && <Link className="btn ghost" href={`/qb?tab=${tab}&page=${page - 1}`}>Previous</Link>}
            <span>Page {page} of {pages}</span>
            {page < pages && <Link className="btn ghost" href={`/qb?tab=${tab}&page=${page + 1}`}>Next</Link>}
          </nav>
        )}
      </>
    );
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>PYQ &amp; Question Bank</h1>
          <div className="sub">Real questions from MPESB&apos;s ITI Training Officer papers, checked before they appear here. Separate from your other practice and its scores.</div>
        </div>
        <Link className="btn secondary" href="/qb/performance">PYQ performance</Link>
      </div>
      {sp.empty && <div className="notice info">No questions match that choice yet.</div>}
      {sp.error && <div className="notice error">Could not start the test. Try again.</div>}
      <div className="qb-summary card">
        <div><b>{total}</b><span>questions</span></div>
        <div><b>{doneN}</b><span>attempted</span></div>
        <div><b>{total - doneN}</b><span>not attempted</span></div>
        <div><b>{marks.size}</b><span>bookmarked</span></div>
      </div>
      <nav className="qb-tabs" aria-label="PYQ sections">
        {tabs.map(([k, label]) => <Link key={k} href={`/qb?tab=${k}`} className={k === tab ? 'active' : ''} aria-current={k === tab ? 'page' : undefined}>{label}</Link>)}
      </nav>
      {tab !== 'archive' && <QbPrefs />}
      {tab !== 'archive' && tab !== 'bookmarks' && total - doneN > 0 && tab === 'papers' && (
        <div className="qb-quick">
          <StartForm fields={{ only: 'new' }} label="Questions I haven't tried" />
          {(ans ?? []).some((a) => a.is_correct === false) && <StartForm fields={{ only: 'wrong' }} label="Ones I got wrong" />}
        </div>
      )}
      {body}
    </>
  );
}
