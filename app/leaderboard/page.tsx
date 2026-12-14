import Link from 'next/link';
import SubmitButton from '@/components/SubmitButton';
import { createClient } from '@/lib/supabase/server';
import { joinLeaderboard, leaveLeaderboard } from './actions';

type Row = { rank: number; nick: string; answered: number; correct: number; accuracy: number; is_me: boolean; named: boolean };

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
  const me = (mine ?? { opt_in: false, nick: null }) as { opt_in: boolean; nick: string | null };
  const min = period === 'week' ? 10 : 20;
  const meRow = list.find((r) => r.is_me);
  const medal = (r: number) => (r === 1 ? '🥇' : r === 2 ? '🥈' : r === 3 ? '🥉' : r);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Leaderboard</h1>
          <div className="sub">Ranked by accuracy. You need {min}+ answered questions {period === 'week' ? 'in the last 7 days' : 'in total'}. Real results of signed-in students. Anyone who has not joined shows as an anonymous “Student” label; join to use a nickname instead.</div>
        </div>
      </div>
      {sp.ok && <div className="notice ok">{sp.ok}</div>}
      {sp.error && <div className="notice error">{sp.error}</div>}

      <div className="card">
        {isGuest ? (
          <div>Guests cannot join the leaderboard. <Link href="/signup">Create a free account</Link> to take part.</div>
        ) : me.opt_in ? (
          <div className="lb-me">
            <span>You appear as <b>{me.nick}</b>. Your name and email are never shown.{meRow ? ` You are #${meRow.rank} with ${meRow.accuracy}% accuracy.` : ` Answer ${min}+ questions ${period === 'week' ? 'this week ' : ''}to be ranked.`}</span>
            <form action={leaveLeaderboard}><SubmitButton className="btn secondary" pendingText="…">Hide me</SubmitButton></form>
          </div>
        ) : (
          <form action={joinLeaderboard} className="lb-join">
            <div style={{ flexBasis: '100%' }} className="muted">
              {meRow ? <>You are currently ranked <b>#{meRow.rank}</b> ({meRow.accuracy}% over {meRow.answered} answers) as <b>{meRow.nick}</b>. Pick a nickname if you want others to see a name.</> : <>You are not ranked yet: answer {min}+ questions {period === 'week' ? 'this week' : 'in total'}. Pick a nickname to appear by name.</>}
            </div>
            <label className="field" style={{ flex: '1 1 240px' }}>
              Choose a nickname to join (not your real name)
              <input name="nick" required minLength={3} maxLength={20} placeholder="e.g. CodeRaja" autoComplete="off" />
            </label>
            <SubmitButton pendingText="Joining…">Join leaderboard</SubmitButton>
          </form>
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
            <thead><tr><th>#</th><th>Student</th><th>Accuracy</th><th>Answered</th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.rank + r.nick} className={r.is_me ? 'lb-row-me' : ''}>
                  <td data-label="#">{medal(r.rank)}</td>
                  <td data-label="Student"><b>{r.nick}</b>{!r.named && <span className="muted" style={{ marginLeft: 8, fontSize: '0.8rem' }}>anonymous</span>}{r.is_me && <span className="badge ok" style={{ marginLeft: 8 }}>You</span>}</td>
                  <td data-label="Accuracy"><b>{r.accuracy}%</b></td>
                  <td data-label="Answered">{r.answered}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
