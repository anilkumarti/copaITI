import Link from 'next/link';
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

  const { data: profile } = await supabase.from('profiles').select('display_name').eq('id', user!.id).single();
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
  const avgAccuracy = accuracies.length ? (accuracies.reduce((s, x) => s + x, 0) / accuracies.length).toFixed(1) : '–';

  // Weak topic rule from the plan: at least 10 attempted and under 60% accuracy.
  const weak = ((stats ?? []) as unknown as TopicStat[])
    .filter((s) => s.attempted >= 10 && s.correct / s.attempted < 0.6)
    .slice(0, 5);

  return (
    <>
      <h1>Hello{profile?.display_name ? `, ${profile.display_name}` : ''}</h1>

      <div className="grid">
        <div className="card stat"><div className="value">{list.length}</div><div className="label">Recent tests</div></div>
        <div className="card stat"><div className="value">{avgAccuracy}{avgAccuracy === '–' ? '' : '%'}</div><div className="label">Average accuracy</div></div>
        <div className="card stat"><div className="value">{weak.length}</div><div className="label">Weak topics</div></div>
      </div>

      <div className="card">
        <h2>Weak topics</h2>
        {weak.length === 0 ? (
          <p className="muted">Nothing flagged yet. A topic is flagged after 10 attempted questions with under 60% accuracy.</p>
        ) : (
          <ul>
            {weak.map((w) => (
              <li key={w.topics?.name_en}>
                {w.topics?.name_en}: {Math.round((100 * w.correct) / w.attempted)}% over {w.attempted} questions
              </li>
            ))}
          </ul>
        )}
        <p><Link href="/practice">Choose a subject to practise →</Link></p>
      </div>

      <div className="card">
        <h2>Recent tests</h2>
        {list.length === 0 ? (
          <p className="muted">No submitted tests yet. <Link href="/practice">Start with a topic test.</Link></p>
        ) : (
          <table>
            <thead><tr><th>Date</th><th>Mode</th><th>Score</th><th>Accuracy</th><th /></tr></thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id}>
                  <td>{a.submitted_at ? new Date(a.submitted_at).toLocaleString() : '–'}</td>
                  <td>{a.mode}</td>
                  <td>{a.score} / {a.max_score}</td>
                  <td>{a.accuracy ?? '–'}{a.accuracy !== null ? '%' : ''}</td>
                  <td><Link href={`/result/${a.id}`}>Review</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
