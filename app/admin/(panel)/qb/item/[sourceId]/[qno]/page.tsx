import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ITEM_COLS, SOURCE_COLS, loadQuestions, paperLabel, splitKey, type Item, type Source } from '@/lib/qb';
import { IMPORTANCE_LABEL, QTYPE_LABEL, effective, frequencyLabel, type Importance, type QbQuestion, type QType } from '@/lib/qbCore';
import { fetchPaper, questionOf } from '@/lib/qb';
import { createClient } from '@/lib/supabase/server';
import { ItemEditor } from '../../../QbAdmin';

export const metadata = { title: 'PYQ Bank question' };

function Preview({ q, lang }: { q: QbQuestion; lang: 'en' | 'hi' }) {
  const stem = lang === 'en' ? q.stem_en : q.stem_hi;
  return (
    <div className="qb-preview" lang={lang}>
      <p className="qb-stem">{stem || <i className="muted">({lang === 'en' ? 'no English' : 'no Hindi'} text)</i>}</p>
      <ol className="qb-opts">
        {q.options.map((o) => (
          <li key={o.key} className={o.key === q.correct ? 'right' : ''}>
            <b>{o.key}</b> {(lang === 'en' ? o.en : o.hi) || <i className="muted">(empty)</i>}{o.key === q.correct ? ' ✓' : ''}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default async function QbItemPage(props: { params: Promise<{ sourceId: string; qno: string }> }) {
  const { sourceId, qno: qs } = await props.params;
  const qno = Number(qs);
  if (!/^[0-9a-f-]{36}$/i.test(sourceId) || !Number.isInteger(qno)) notFound();
  const supabase = createClient();
  const [{ data: s }, { data: it }, { data: audit }, { data: subs }, { data: tops }] = await Promise.all([
    supabase.from('qb_sources').select(SOURCE_COLS).eq('id', sourceId).maybeSingle(),
    supabase.from('qb_items').select(ITEM_COLS).eq('source_id', sourceId).eq('qno', qno).maybeSingle(),
    supabase.from('qb_audit').select('action, detail, at').eq('source_id', sourceId).eq('qno', qno).order('at', { ascending: false }).limit(20),
    supabase.from('subjects').select('id, slug').order('sort_order'),
    supabase.from('topics').select('slug, subject_id').order('sort_order'),
  ]);
  if (!s || !it) notFound();
  const source = s as Source;
  const item = it as Item;
  const f = await fetchPaper(source.drive_id);
  const base = f.ok ? questionOf(f.paper, qno) : undefined;
  const q = base ? effective(base, item.override) : null;
  const similar = item.similar_keys.length ? (await loadQuestions(item.similar_keys.slice(0, 6), { admin: true })).list : [];
  const ai = item.ai as null | { reason?: string; relevance?: number; confidence?: number; answer_check?: string; outdated?: boolean; quality?: string; in_syllabus?: boolean; outcome?: string; score_parts?: { ai: number; syllabus: number; repeat: number }; at?: string; subject?: string | null; topic?: string | null };
  const subjects = (subs ?? []).map((x) => ({ slug: x.slug as string, topics: (tops ?? []).filter((t) => t.subject_id === x.id).map((t) => t.slug as string) }));
  const dup = item.dup_of ? splitKey(item.dup_of) : null;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Q{qno} · {paperLabel(source)}</h1>
          <div className="sub">Status: <b>{item.status.replace(/_/g, ' ')}</b>{item.changed_since_approval ? ' · changed since approval' : ''}</div>
        </div>
        <div className="qb-actions">
          {qno > 1 && <Link className="btn ghost" href={`/admin/qb/item/${sourceId}/${qno - 1}`}>‹ Q{qno - 1}</Link>}
          {qno < source.question_count && <Link className="btn ghost" href={`/admin/qb/item/${sourceId}/${qno + 1}`}>Q{qno + 1} ›</Link>}
          <Link className="btn ghost" href={`/admin/qb/review?source=${sourceId}`}>Back to list</Link>
        </div>
      </div>
      {!f.ok && <div className="notice error">{f.error}</div>}

      <div className="qb-two">
        <div className="card">
          <h2>English</h2>
          {q ? <Preview q={q} lang="en" /> : <p className="muted">Not in the file.</p>}
          {q?.explanation_en && <p className="muted"><b>Explanation:</b> {q.explanation_en}</p>}
        </div>
        <div className="card">
          <h2>हिंदी</h2>
          {q ? <Preview q={q} lang="hi" /> : <p className="muted">Not in the file.</p>}
          {q?.explanation_hi && <p className="muted" lang="hi"><b>व्याख्या:</b> {q.explanation_hi}</p>}
        </div>
      </div>

      {q && (
        <ItemEditor
          subjects={subjects}
          init={{
            sourceId, qno, status: item.status, subject: item.subject, topic: item.topic, outcome: item.outcome, importance: item.importance,
            difficulty: item.difficulty, qtype: item.qtype, answer_status: item.answer_status, admin_note: item.admin_note,
            text: {
              stem_en: q.stem_en, stem_hi: q.stem_hi ?? '', correct: q.correct, explanation_en: q.explanation_en ?? '', explanation_hi: q.explanation_hi ?? '',
              options: (q.options.length === 4 ? q.options : ['A', 'B', 'C', 'D'].map((k) => q.options.find((o) => o.key === k) ?? { key: k, en: '', hi: '' })).map((o) => ({ key: o.key, en: o.en, hi: o.hi ?? '' })),
            },
          }}
        />
      )}

      <div className="qb-two">
        <div className="card">
          <h2>Source and extraction</h2>
          <dl className="qb-dl">
            <dt>Exam</dt><dd>{source.exam}</dd>
            <dt>Date, shift</dt><dd>{source.exam_date ?? '—'}{source.shift ? `, ${source.shift}` : ''}</dd>
            <dt>Paper id</dt><dd>{source.paper_id}</dd>
            <dt>Question no. · official id</dt><dd>{qno} · {item.official_id ?? '—'}</dd>
            <dt>PDF</dt><dd>{source.source_file ?? '—'}{base?.pyq.page ? `, page ${base.pyq.page}` : ''}</dd>
            <dt>Board section</dt><dd>{base?.pyq.section ?? '—'}</dd>
            <dt>Extraction confidence</dt><dd>{item.confidence !== null ? `${Math.round(item.confidence * 100)}%` : '—'}</dd>
            <dt>Answer</dt><dd>{item.answer_status}{item.override?.correct ? ` (corrected by admin; the PDF said ${base?.correct || '—'})` : ''}</dd>
            <dt>Warnings</dt><dd>{item.flags.length ? item.flags.join(', ') : 'none'}</dd>
            {item.override && <><dt>Corrected fields</dt><dd>{Object.keys(item.override).join(', ')}</dd></>}
          </dl>
        </div>
        <div className="card">
          <h2>AI analysis</h2>
          {!ai ? <p className="muted">Not analysed yet. Use “Analyse” on the PYQ Bank page.</p> : (
            <dl className="qb-dl">
              <dt>Suggested category</dt><dd>{ai.subject ?? 'Uncategorised / needs review'}{ai.topic ? ` / ${ai.topic}` : ''}</dd>
              <dt>Learning outcome (AI suggestion)</dt><dd>{ai.outcome || '—'}</dd>
              <dt>Importance</dt><dd>{item.importance ? IMPORTANCE_LABEL[item.importance as Importance] : '—'}{item.manual.includes('importance') ? ' (set by admin)' : ''}</dd>
              <dt>Relevance score</dt>
              <dd>
                {item.relevance ?? '—'}/100
                {ai.score_parts && <small> = AI judgement {ai.score_parts.ai} × 0.5 + subject weight {ai.score_parts.syllabus} × 0.3 + past-paper repeat {ai.score_parts.repeat} × 0.2</small>}
              </dd>
              <dt>Reason</dt><dd>{ai.reason || '—'}</dd>
              <dt>In syllabus</dt><dd>{ai.in_syllabus === false ? 'AI says no: check before rejecting' : 'Yes'}</dd>
              <dt>Mapping confidence</dt><dd>{ai.confidence !== undefined ? `${Math.round(ai.confidence * 100)}%` : '—'}</dd>
              <dt>Answer check</dt><dd>{ai.answer_check === 'disagrees' ? 'AI doubts the board\'s answer: check it' : ai.answer_check || '—'}</dd>
              <dt>Type</dt><dd>{item.qtype ? QTYPE_LABEL[item.qtype as QType] : '—'}</dd>
              {ai.outdated && <><dt>Outdated?</dt><dd>AI says the fact may be out of date</dd></>}
              {ai.quality && ai.quality !== 'ok' && <><dt>Quality</dt><dd>{ai.quality}</dd></>}
            </dl>
          )}
          <p className="muted"><b>Past papers:</b> {frequencyLabel({ exact: item.similar_keys.length && item.dup_of ? 1 : 0, similar: item.similar_keys.length, papers: item.repeat_papers.length })}
            {item.repeat_papers.length > 0 && ` (${item.repeat_papers.join(', ')})`}. This counts what was asked, not what will be asked.</p>
        </div>
      </div>

      {similar.length > 0 && (
        <div className="card">
          <h2>Similar questions in other papers</h2>
          {dup && <p className="qb-warn">Exact copy of <Link href={`/admin/qb/item/${dup.sourceId}/${dup.qno}`}>an earlier question</Link>. Mark this one duplicate if students should see it only once.</p>}
          <div className="qb-two">
            {q && <div><h3>This question</h3><Preview q={q} lang="en" /></div>}
            {similar.map((x) => (
              <div key={x.key}>
                <h3><Link href={`/admin/qb/item/${x.sourceId}/${x.qno}`}>Q{x.qno} · {x.paperTitle}</Link> <small className="muted">({x.item.status.replace(/_/g, ' ')})</small></h3>
                <Preview q={x.q} lang="en" />
              </div>
            ))}
          </div>
        </div>
      )}

      <details className="card">
        <summary>Change history</summary>
        {(audit ?? []).length === 0 ? <p className="muted">No changes yet.</p> : (
          <ul className="qb-audit">
            {(audit ?? []).map((a, i) => (
              <li key={i}><small>{new Date(a.at as string).toLocaleString('en-IN')}</small> {Object.keys((a.detail as object) ?? {}).join(', ') || a.action}</li>
            ))}
          </ul>
        )}
      </details>
    </>
  );
}
