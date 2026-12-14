import Link from 'next/link';
import SubmitButton from '@/components/SubmitButton';
import { createClient } from '@/lib/supabase/server';
import { setNameHidden } from './actions';

type Row = { rank: number; name: string; answered: number; correct: number; accuracy: number; tests: number; best_pct: number | null; streak: number; is_me: boolean; named: boolean };

export default async function LeaderboardPage(props: { searchParams: Promise<{ period?: string; error?: string; ok?: string }> }) {
  const sp = await props.searchParams;
  const period = sp.period === 'all' ? 'all' : 'week';
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isGuest = !!user?.is_anonymous;
  const [{ data: rows }, { data: mine }] = await Promise.all([
    supabase.rpc('leaderboard_public', { p_period: period }),
    supabase.rpc('my_leaderboard'),
  ]);
  const list = (rows ?? []) as Row[];
  const hidden = !!(mine as { hidden?: boolean } | null)?.hidden;
  const min = period === 'week' ? 10 : 20;
  const meRow = list.find((r) => r.is_me);
  const medal = (r: number) => (r === 1 ? '🥇' : r === 2 ? '🥈' : r === 3 ? '🥉' : r);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Leaderboard</h1>
          <div className="sub">Ranked by accuracy. You need {min}+ answered questions {period === 'week' ? 'in the last 7 days' : 'in total'}. Names are shown; emails never are.</div>
        </div>
      </div>
      {sp.ok && <div className="notice ok">{sp.ok}</div>}
      {sp.error && <div className="notice error">{sp.error}</div>}

      <div className="card">
        {isGuest ? (
          <div>Guests are not ranked. <Link href="/signup">Create a free account</Link> to take part.</div>
        ) : (
          <div className="lb-me">
            <span>
              {meRow ? <>You are <b>#{meRow.rank}</b> with {meRow.accuracy}% accuracy over {meRow.answered} answers.</> : <>You are not ranked yet: answer {min}+ questions {period === 'week' ? 'this week' : 'in total'}.</>}{' '}
              {hidden ? 'Your name is hidden (you show as a “Student” code).' : 'Your name is shown to other students.'}
            </span>
            <form action={setNameHidden}>
              <input type="hidden" name="hidden" value={hidden ? '0' : '1'} />
              <SubmitButton className="btn secondary" pendingText="…">{hidden ? 'Show my name' : 'Hide my name'}</SubmitButton>
            </form>
          </div>
        )}
      </div>

      <div className="card">
        <div className="chips" role="group" aria-label="Period">
          <Link href="/leaderboard" className={`chip${period === 'week' ? ' on' : ''}`}>This week</Link>
          <Link href="/leaderboard?period=all" className={`chip${period === 'all' ? ' on' : ''}`}>All time</Link>
        </div>
        {list.length === 0 ? (
          <div className="empty" style={{ marginTop: 14 }}>No one has answered {min}+ questions {period === 'week' ? 'this week' : 'yet'}. Practise and you will be the first on the board.</div>
        ) : (
          <table style={{ marginTop: 12 }}>
            <thead><tr><th>#</th><th>Student</th><th>Accuracy</th><th>Questions attempted</th><th>Correct</th><th>Tests</th><th>Best test</th><th>Streak</th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.rank + r.name} className={r.is_me ? 'lb-row-me' : ''}>
                  <td data-label="#">{medal(r.rank)}</td>
                  <td data-label="Student"><b>{r.name}</b>{r.is_me && <span className="badge ok" style={{ marginLeft: 8 }}>You</span>}</td>
                  <td data-label="Accuracy"><b>{r.accuracy}%</b></td>
                  <td data-label="Attempted">{r.answered}</td>
                  <td data-label="Correct">{r.correct}</td>
                  <td data-label="Tests">{r.tests}</td>
                  <td data-label="Best test">{r.best_pct == null ? '–' : `${r.best_pct}%`}</td>
                  <td data-label="Streak">{r.streak > 0 ? `🔥 ${r.streak}` : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
