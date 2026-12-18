import Link from 'next/link';
import { SOURCE_COLS, paperLabel, type Source } from '@/lib/qb';
import { DIFFICULTY_LABEL, IMPORTANCE_LABEL, type Importance } from '@/lib/qbCore';
import { createClient } from '@/lib/supabase/server';
import { AddSource, AnalyseButton, ImportSheet, RepeatsButton, ReplaceChoice, VisibleToggle } from './QbAdmin';

export const metadata = { title: 'PYQ Bank' };
export const maxDuration = 60;

type Row = { source_id: string; status: string; subject: string | null; topic: string | null; importance: string | null; difficulty: number | null; ai: unknown };
const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending review', approved: 'Approved', needs_correction: 'Needs correction', rejected: 'Rejected', duplicate: 'Duplicate', out_of_syllabus: 'Out of syllabus',
};

function count<T>(rows: T[], key: (r: T) => string | null | undefined) {
  const m = new Map<string, number>();
  rows.forEach((r) => { const k = key(r) ?? '—'; m.set(k, (m.get(k) ?? 0) + 1); });
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

// PYQ & Question Bank management: separate from Papers, Questions and PYQ papers. Text lives in Drive files; decisions live here.
export default async function QbAdminPage() {
  const supabase = createClient();
  const [{ data: srcs }, rows] = await Promise.all([
    supabase.from('qb_sources').select(SOURCE_COLS).order('exam_date', { ascending: false }),
    (async () => {
      const out: Row[] = [];
      for (let from = 0; ; from += 1000) {
        const { data } = await supabase.from('qb_items').select('source_id, status, subject, topic, importance, difficulty, ai').range(from, from + 999);
        out.push(...((data ?? []) as Row[]));
        if ((data?.length ?? 0) < 1000) break;
      }
      return out;
    })(),
  ]);
  const sources = (srcs ?? []) as Source[];
  const bySource = new Map<string, Row[]>();
  rows.forEach((r) => bySource.set(r.source_id, [...(bySource.get(r.source_id) ?? []), r]));
  const st = new Map(count(rows, (r) => r.status));
  const year = new Map(sources.map((s) => [s.id, String(s.year ?? '—')]));
  const files = new Set(sources.map((s) => s.source_file).filter(Boolean)).size;
  const stat = (label: string, n: number, href?: string) => (
    <div className="qb-stat" key={label}>{href ? <Link href={href}><b>{n}</b><span>{label}</span></Link> : <><b>{n}</b><span>{label}</span></>}</div>
  );
  const table = (title: string, list: [string, number][], label: (k: string) => string = (k) => k) => (
    <details className="card qb-count">
      <summary>{title}</summary>
      <table><tbody>{list.map(([k, n]) => <tr key={k}><td>{label(k)}</td><td style={{ textAlign: 'right' }}>{n}</td></tr>)}</tbody></table>
    </details>
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1>PYQ &amp; Question Bank</h1>
          <div className="sub">Previous-year papers from MPESB files, reviewed here before students see them. Separate from Papers, Questions and PYQ papers: nothing here changes those.</div>
        </div>
        <div className="qb-actions">
          <Link className="btn secondary" href="/admin/qb/review">Review questions</Link>
          <Link className="btn ghost" href="/admin/qb/settings">Categorisation settings</Link>
        </div>
      </div>

      <div className="qb-stats">
        {stat('PDFs processed', files)}
        {stat('Papers', sources.length)}
        {stat('Questions extracted', rows.length, '/admin/qb/review')}
        {(['approved', 'pending', 'needs_correction', 'rejected', 'duplicate', 'out_of_syllabus'] as const).map((s) => stat(STATUS_LABEL[s], st.get(s) ?? 0, `/admin/qb/review?status=${s}`))}
        {stat('Analysed by AI', rows.filter((r) => r.ai).length)}
      </div>

      <div className="qb-counts">
        {table('By subject', count(rows, (r) => r.subject))}
        {table('By topic', count(rows, (r) => (r.subject && r.topic ? `${r.subject} / ${r.topic}` : r.subject ? `${r.subject} / (no topic)` : 'Uncategorised / needs review')))}
        {table('By importance', count(rows, (r) => r.importance), (k) => IMPORTANCE_LABEL[k as Importance] ?? 'Not analysed')}
        {table('By difficulty', count(rows, (r) => (r.difficulty ? String(r.difficulty) : null)), (k) => (DIFFICULTY_LABEL[Number(k)] ? `${k} · ${DIFFICULTY_LABEL[Number(k)]}` : 'Not set'))}
        {table('By exam year', count(rows, (r) => year.get(r.source_id)))}
      </div>

      <h2 className="qb-h2">Papers</h2>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {sources.length === 0 ? (
          <div className="empty">No papers yet. Add the first file below.</div>
        ) : (
          <table className="qb-table">
            <thead><tr><th>Paper</th><th>Questions</th><th>Review</th><th>AI</th><th>Students</th></tr></thead>
            <tbody>
              {sources.map((s) => {
                const its = bySource.get(s.id) ?? [];
                const c = new Map(count(its, (r) => r.status));
                const analysed = its.filter((r) => r.ai).length;
                return (
                  <tr key={s.id}>
                    <td data-label="Paper">
                      <b><Link href={`/admin/qb/review?source=${s.id}`}>{paperLabel(s)}</Link></b>
                      <small>{s.paper_id} · {s.source_file ?? 'file'}{s.pages ? `, pages ${s.pages}` : ''}</small>
                      {s.pending_drive_id && <ReplaceChoice sourceId={s.id} summary={s.pending_summary ?? ''} />}
                    </td>
                    <td data-label="Questions">{s.question_count}</td>
                    <td data-label="Review">
                      <span className="badge ok">{c.get('approved') ?? 0} approved</span>{' '}
                      <span className="badge open">{c.get('pending') ?? 0} pending</span>
                      {(c.get('needs_correction') ?? 0) > 0 && <> <span className="badge bad">{c.get('needs_correction')} to correct</span></>}
                    </td>
                    <td data-label="AI">{analysed} of {its.length}<AnalyseButton sourceId={s.id} left={its.length - analysed} /></td>
                    <td data-label="Students"><VisibleToggle sourceId={s.id} visible={s.visible} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="qb-tools">
        <AddSource />
        <div className="card">
          <h2>Repeats and duplicates</h2>
          <p className="muted">Compares every question with every other paper. Exact copies and close matches are counted, never guessed, and nothing changes status: you decide.</p>
          <RepeatsButton />
        </div>
        <div className="card">
          <h2>Excel / Google Sheets</h2>
          <p className="muted">Download the sheet, edit it in Excel or Google Sheets, then bring it back here. Approving through a sheet still needs an official or verified answer.</p>
          <div className="qb-actions">
            <a className="btn secondary" href="/api/qb/export?format=csv">Download all (CSV)</a>
            <a className="btn ghost" href="/api/qb/export?format=json">Approved as JSON (copa-iti-questions/v1)</a>
          </div>
          <ImportSheet />
        </div>
      </div>
    </>
  );
}
