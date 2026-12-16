import Link from 'next/link';
import Icon from '@/components/Icon';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

type Row = {
  rank: number; name: string; answered: number; correct: number; accuracy: number; tests: number; best_pct: number | null; streak: number;
  strongest: string | null; weakest: string | null; avg_sec: number | null; days_active: number; last_active: string | null; is_me: boolean;
};

const ago = (iso: string | null) => {
  if (!iso) return '–';
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : `${d} days ago`;
};

export const metadata = { title: 'Leaderboard' };

export default async function LeaderboardPage(props: { searchParams: Promise<{ period?: string }> }) {
  const sp = await props.searchParams;
  const period = sp.period === 'all' ? 'all' : 'week';
  const supabase = createClient();
  const user = await requireUser();
  const isGuest = user.guest;
  const { data: ready } = await supabase.rpc('leaderboard_ready');
  if (!ready) {
    return (
      <>
        <div className="page-head"><h1>Leaderboard</h1></div>
        <div className="card empty">Rankings open when 50 students have finished a test in the same week, so a rank means something. Until then, compare yourself with your own past mocks on <Link href="/progress">Progress</Link>.</div>
      </>
    );
  }
  const { data: rows } = await supabase.rpc('leaderboard_public', { p_period: period });
  const list = (rows ?? []) as Row[];
  const min = period === 'week' ? 10 : 20;
  const meRow = list.find((r) => r.is_me);
  const medal = (r: number) => (r <= 3 ? <span className={`rank-medal m${r}`}>{r}</span> : r);
  const totalAnswered = list.reduce((a, r) => a + r.answered, 0);
  const totalCorrect = list.reduce((a, r) => a + r.correct, 0);
  const avgAcc = totalAnswered ? Math.round((100 * totalCorrect) / totalAnswered) : 0;
  const mostActive = [...list].sort((a, b) => b.answered - a.answered)[0];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Leaderboard</h1>
          <div className="sub">Ranked by accuracy. Students need {min}+ answered questions {period === 'week' ? 'in the last 7 days' : 'in total'}. Real results; emails are never shown.</div>
        </div>
      </div>

      {isGuest && <div className="notice info">You are using a guest session, so you are not ranked. <Link href="/signup">Create a free account</Link> to appear here.</div>}
      {!isGuest && (
        <div className="notice info">
          {meRow ? <>You are <b>#{meRow.rank}</b> of {list.length} with {meRow.accuracy}% accuracy over {meRow.answered} questions attempted.</> : <>You are not ranked yet: answer {min}+ questions {period === 'week' ? 'in the last 7 days' : 'in total'}.</>}
        </div>
      )}

      <div className="grid lb-stats">
        <div className="card stat"><div className="label">Students ranked</div><div className="value">{list.length}</div></div>
        <div className="card stat success"><div className="label">Questions attempted</div><div className="value">{totalAnswered}</div></div>
        <div className="card stat"><div className="label">Average accuracy</div><div className="value">{avgAcc}%</div></div>
        <div className="card stat warn"><div className="label">Most active</div><div className="value" style={{ fontSize: '1.15rem' }}>{mostActive ? `${mostActive.name}` : '–'}</div></div>
      </div>

      <div className="card">
        <div className="chips" role="group" aria-label="Period">
          <Link href="/leaderboard" className={`chip${period === 'week' ? ' on' : ''}`}>This week</Link>
          <Link href="/leaderboard?period=all" className={`chip${period === 'all' ? ' on' : ''}`}>All time</Link>
        </div>
        {list.length === 0 ? (
          <div className="empty" style={{ marginTop: 14 }}>No one has answered {min}+ questions {period === 'week' ? 'this week' : 'yet'}.</div>
        ) : (
          <>
          <div className="lb-cards">
            {list.map((r) => (
              <div key={r.rank + r.name} className={`lb-card${r.is_me ? ' me' : ''}`}>
                <div className="lb-card-top">
                  <span className="lb-rank">{medal(r.rank)}</span>
                  <span className="lb-name">{r.name}{r.is_me && <span className="badge ok" style={{ marginLeft: 8 }}>You</span>}</span>
                  <span className="lb-acc"><b>{r.accuracy}%</b><small>accuracy</small></span>
                </div>
                <div className="lb-mini">
                  <div><b>{r.answered}</b><small>attempted</small></div>
                  <div><b>{r.correct}</b><small>correct</small></div>
                  <div><b>{r.tests}</b><small>tests</small></div>
                  <div><b>{r.best_pct == null ? '–' : `${r.best_pct}%`}</b><small>best test</small></div>
                  <div><b>{r.days_active}</b><small>active days</small></div>
                  <div><b>{r.streak > 0 ? <span className="streak-inline"><Icon name="flame" size={14} filled /> {r.streak}</span> : '–'}</b><small>streak</small></div>
                </div>
                {(r.strongest || r.weakest) && (
                  <div className="lb-tags">
                    {r.strongest && <span className="badge ok">Strong: {r.strongest}</span>}
                    {r.weakest && <span className="badge bad">Needs work: {r.weakest}</span>}
                  </div>
                )}
                <div className="lb-last muted">Last active: {ago(r.last_active)}{r.avg_sec ? ` · ${r.avg_sec}s per question` : ''}</div>
              </div>
            ))}
          </div>
          <div className="lb-scroll">
            <table style={{ marginTop: 12 }}>
              <thead>
                <tr><th>#</th><th>Student</th><th>Accuracy</th><th>Attempted</th><th>Correct</th><th>Tests</th><th>Best test</th><th>Strongest</th><th>Needs work</th><th>Avg time</th><th>Active days</th><th>Streak</th><th>Last active</th></tr>
              </thead>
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
                    <td data-label="Strongest">{r.strongest ? <span className="badge ok">{r.strongest}</span> : '–'}</td>
                    <td data-label="Needs work">{r.weakest ? <span className="badge bad">{r.weakest}</span> : '–'}</td>
                    <td data-label="Avg time">{r.avg_sec ? `${r.avg_sec}s` : '–'}</td>
                    <td data-label="Active days">{r.days_active}</td>
                    <td data-label="Streak">{r.streak > 0 ? <span className="streak-inline"><Icon name="flame" size={14} filled /> {r.streak}</span> : '–'}</td>
                    <td data-label="Last active">{ago(r.last_active)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>
    </>
  );
}
