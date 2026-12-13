import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

// Every attempt is kept as its own row. Open tests are resumable; submitted ones are read-only.
export default async function ArchivePage() {
  const supabase = createClient();
  const { data } = await supabase
    .from('attempts')
    .select('id, mode, track, status, score, max_score, accuracy, started_at, submitted_at')
    .order('started_at', { ascending: false })
    .limit(200);

  return (
    <>
      <h1>Archive</h1>
      <div className="card">
        {(data ?? []).length === 0 ? (
          <p className="muted">No attempts yet.</p>
        ) : (
          <table>
            <thead><tr><th>Started</th><th>Mode</th><th>Status</th><th>Score</th><th>Accuracy</th><th /></tr></thead>
            <tbody>
              {(data ?? []).map((a) => (
                <tr key={a.id}>
                  <td>{new Date(a.started_at).toLocaleString()}</td>
                  <td>{a.mode}</td>
                  <td>{a.status === 'submitted' ? 'Submitted' : 'Open'}</td>
                  <td>{a.status === 'submitted' ? `${a.score} / ${a.max_score}` : '–'}</td>
                  <td>{a.accuracy !== null ? `${a.accuracy}%` : '–'}</td>
                  <td>
                    {a.status === 'submitted'
                      ? <Link href={`/result/${a.id}`}>Review</Link>
                      : <Link href={`/test/${a.id}`}>Resume</Link>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="muted">Wrong-answer notebook and bookmarks are not built yet.</p>
      </div>
    </>
  );
}
