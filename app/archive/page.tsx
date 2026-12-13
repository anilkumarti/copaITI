import Link from 'next/link';
import { formatDateTime } from '@/lib/format';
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

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Archive</h1>
          <div className="sub">Every attempt you have made. Submitted tests are kept unchanged.</div>
        </div>
      </div>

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
                  <td data-label="Mode"><span className={`badge ${a.mode === 'exam' ? 'exam' : 'practice'}`}>{a.mode === 'exam' ? 'Exam' : 'Practice'}</span></td>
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
