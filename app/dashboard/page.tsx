import Link from 'next/link';
import { formatDateTime, greetingNow } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';

type Attempt = {
  id: string;
  mode: string;
  track: string;
  score: number | null;
  max_score: number | null;
  accuracy: number | null;
  submitted_at: string | null;
};

type TopicStat = { attempted: number; correct: number; topics: { name_en: string } | null };

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase.from('profiles').select('display_name').eq('id', user!.id).maybeSingle();
  const { data: attempts } = await supabase
    .from('attempts')
    .select('id, mode, track, score, max_score, accuracy, submitted_at')
    .eq('status', 'submitted')
    .order('submitted_at', { ascending: false })
    .limit(10);
  const { data: stats } = await supabase
    .from('topic_stats')
    .select('attempted, correct, topics(name_en)')
    .order('attempted', { ascending: false });

  const list = (attempts ?? []) as Attempt[];
  const accuracies = list.map((a) => a.accuracy).filter((x): x is number => x !== null);
  const avgAccuracy = accuracies.length ? (accuracies.reduce((s, x) => s + x, 0) / accuracies.length).toFixed(1) : null;

  // Weak topic rule from the plan: at least 10 attempted and under 60% accuracy.
  const weak = ((stats ?? []) as unknown as TopicStat[])
    .filter((s) => s.attempted >= 10 && s.correct / s.attempted < 0.6)
    .slice(0, 5);

  const isGuest = !!user?.is_anonymous;
  const name = isGuest ? 'Guest' : profile?.display_name ?? user?.email?.split('@')[0] ?? 'there';
  const greeting = greetingNow();

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{greeting}, {name}</h1>
          <div className="sub">Keep your streak going. Here is where you stand today.</div>
        </div>
        <Link href="/practice" className="btn">Start practising</Link>
      </div>

      {isGuest && (
        <div className="notice info">
          You are using a guest session. Your results are saved on this browser only and are lost if you sign out.{' '}
          <Link href="/login">Sign in with email</Link> to keep them across devices.
        </div>
      )}

      <div className="grid">
        <div className="card stat">
          <div className="label">Tests submitted</div>
          <div className="value">{list.length}</div>
        </div>
        <div className="card stat success">
          <div className="label">Average accuracy</div>
          <div className="value">{avgAccuracy ? `${avgAccuracy}%` : '–'}</div>
        </div>
        <div className={`card stat ${weak.length ? 'danger' : ''}`}>
          <div className="label">Weak topics</div>
          <div className="value">{weak.length}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Weak topics</h2>
          <span className="hint">Flagged after 10 attempted questions below 60% accuracy</span>
        </div>
        {weak.length === 0 ? (
          <div className="empty">Nothing flagged yet. Keep practising to build your profile.</div>
        ) : (
          <div style={{ display: 'grid', gap: 14 }}>
            {weak.map((w) => {
              const pct = Math.round((100 * w.correct) / w.attempted);
              return (
                <div key={w.topics?.name_en}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.92rem' }}>
                    <span><b>{w.topics?.name_en}</b></span>
                    <span className="muted">{pct}% over {w.attempted} questions</span>
                  </div>
                  <div className="bar bad"><span style={{ width: `${pct}%` }} /></div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Recent tests</h2>
          <Link href="/archive" className="hint">View archive</Link>
        </div>
        {list.length === 0 ? (
          <div className="empty">
            No submitted tests yet. <Link href="/practice">Start with a topic test</Link>.
          </div>
        ) : (
          <table>
            <thead>
              <tr><th>Date</th><th>Mode</th><th>Score</th><th>Accuracy</th><th /></tr>
            </thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id}>
                  <td data-label="Date">{a.submitted_at ? formatDateTime(a.submitted_at) : '–'}</td>
                  <td data-label="Mode"><span className={`badge ${a.mode === 'exam' ? 'exam' : 'practice'}`}>{a.mode === 'exam' ? 'Exam' : 'Practice'}</span></td>
                  <td data-label="Score"><span><b>{a.score}</b> / {a.max_score}</span></td>
                  <td data-label="Accuracy">{a.accuracy !== null ? `${a.accuracy}%` : '–'}</td>
                  <td style={{ textAlign: 'right' }}><Link href={`/result/${a.id}`}>Review →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
