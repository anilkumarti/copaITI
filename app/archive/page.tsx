import Link from 'next/link';
import { formatDate, formatDateTime } from '@/lib/format';
import { ARCHIVE_AFTER_DAYS, isArchived, loadPapers } from '@/lib/papers';
import { createClient } from '@/lib/supabase/server';

// Every attempt is kept as its own row. Open tests can be resumed; submitted ones are read-only.
export default async function ArchivePage() {
  const supabase = createClient();
  const { data } = await supabase
    .from('attempts')
    .select('id, mode, track, status, score, max_score, accuracy, started_at, submitted_at')
    .order('started_at', { ascending: false })
    .limit(200);
  const rows = data ?? [];

  // Papers finished at least ARCHIVE_AFTER_DAYS ago leave the practice list and are kept here.
  const done = (await loadPapers(supabase)).filter((p) => isArchived(p)).sort((a, b) => (b.lastAt ?? '').localeCompare(a.lastAt ?? ''));
  const subjectIds = Array.from(new Set(done.map((p) => p.subjectId).filter(Boolean)));
  const { data: subjects } = subjectIds.length ? await supabase.from('subjects').select('id, name_en').in('id', subjectIds) : { data: [] as { id: string; name_en: string }[] };
  const subjectName = new Map((subjects ?? []).map((s) => [s.id, s.name_en]));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Archive</h1>
          <div className="sub">Every attempt you have made. Submitted tests are kept unchanged.</div>
        </div>
      </div>

      <div className="card" id="papers" style={{ padding: 0, overflow: 'hidden', scrollMarginTop: 80 }}>
        <div className="card-head" style={{ padding: '16px 18px 0' }}>
          <h2>Completed papers</h2>
          <span className="hint">Papers move here {ARCHIVE_AFTER_DAYS} days after you finish them</span>
        </div>
        {done.length === 0 ? (
          <div className="empty">No papers here yet. A paper appears once you have finished all its batches and {ARCHIVE_AFTER_DAYS} days have passed.</div>
        ) : (
          <table>
            <thead><tr><th>Paper</th><th>Subject</th><th>Completed</th><th>Best score</th><th /></tr></thead>
            <tbody>
              {done.map((p) => (
                <tr key={p.id}>
                  <td data-label="Paper"><b>{p.title}</b></td>
                  <td data-label="Subject">{subjectName.get(p.subjectId) ?? '–'}</td>
                  <td data-label="Completed">{p.lastAt ? formatDate(p.lastAt) : '–'}</td>
                  <td data-label="Best score">{p.bestPct !== null ? <span className="badge ok">{p.bestPct}%</span> : '–'}</td>
                  <td style={{ textAlign: 'right' }}><Link href={`/practice/paper/${p.id}`}>Open &amp; practise again →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card-head" style={{ margin: '22px 0 10px' }}><h2>All attempts</h2></div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {rows.length === 0 ? (
          <div className="empty">No attempts yet. <Link href="/practice">Start a practice test</Link>.</div>
        ) : (
          <table>
            <thead>
              <tr><th>Started</th><th>Mode</th><th>Status</th><th>Score</th><th>Accuracy</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td data-label="Started">{formatDateTime(a.started_at)}</td>
                  <td data-label="Mode"><span className={`badge ${a.mode === 'exam' ? 'exam' : 'practice'}`}>{a.track === 'full' ? 'Full mock' : a.mode === 'exam' ? 'Exam' : 'Practice'}</span></td>
                  <td data-label="Status">
                    {a.status === 'submitted'
                      ? <span className="badge ok">Submitted</span>
                      : <span className="badge open">In progress</span>}
                  </td>
                  <td data-label="Score">{a.status === 'submitted' ? <span><b>{a.score}</b> / {a.max_score}</span> : '–'}</td>
                  <td data-label="Accuracy">{a.accuracy !== null ? `${a.accuracy}%` : '–'}</td>
                  <td style={{ textAlign: 'right' }}>
                    {a.status === 'submitted'
                      ? <Link href={`/result/${a.id}`}>Review →</Link>
                      : <Link href={`/test/${a.id}`}>Resume →</Link>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="muted" style={{ fontSize: '0.88rem' }}>Questions you got wrong are collected on the dashboard under Review mistakes.</p>
    </>
  );
}
