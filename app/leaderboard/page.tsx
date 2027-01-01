import Link from 'next/link';
import Icon from '@/components/Icon';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import CompareChart, { type DailyRow } from './CompareChart';

type Row = {
  rank: number; name: string; answered: number; correct: number; accuracy: number; tests: number; best_pct: number | null; streak: number;
  strongest: string | null; weakest: string | null; avg_sec: number | null; days_active: number; last_active: string | null; is_me: boolean;
  study_min: number; per_day: number; named: boolean;
  today_n?: number; today_acc?: number | null; week_n?: number; week_acc?: number | null;
};

// Today's accuracy, or a dash when the student has not answered today.
const todayText = (r: Row) => (r.today_n ? `${r.today_acc}%` : '–');
// Last 7 days against lifetime accuracy: an arrow when it moved by 3 points or more.
function Trend({ r }: { r: Row }) {
  if (!r.week_n || r.week_acc == null) return <>–</>;
  const d = r.week_acc - r.accuracy;
  return <span className={`lb-trend${d >= 3 ? ' up' : d <= -3 ? ' down' : ''}`}>{r.week_acc}%{d >= 3 ? ' ▲' : d <= -3 ? ' ▼' : ''}</span>;
}
type Nums = { answered: number; accuracy: number | null; study_min: number; per_day: number; avg_sec: number | null; days_active: number };
type Compare = { students: number; me: Nums | null; avg: Nums | null; top: { answered: number; study_min: number } | null };

const hours = (m: number | null | undefined) => (m == null ? '–' : m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${m % 60}m`);

const ago = (iso: string | null) => {
  if (!iso) return '–';
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : `${d} days ago`;
};

export const metadata = { title: 'Leaderboard' };

export default async function LeaderboardPage(props: { searchParams: Promise<{ period?: string }> }) {
  await props.searchParams;
  // Rankings are lifetime: every answer ever counts. (Older links with ?period=week land here too.)
  const period = 'all' as 'week' | 'all';
  const supabase = createClient();
  const user = await requireUser();
  const isGuest = user.guest;
  const [{ data: ready }, { data: cmp }] = await Promise.all([
    supabase.rpc('leaderboard_ready'),
    supabase.rpc('my_compare', { p_period: period }),
  ]);
  const compare = cmp as Compare | null;
  const chips = null;
  const compareCard = !isGuest && <CompareCard c={compare} period={period} />;
  if (!ready) {
    return (
      <>
        <div className="page-head">
          <div>
            <h1>Leaderboard</h1>
            <div className="sub">How your effort compares with other students.</div>
          </div>
        </div>
        {chips}
        {isGuest ? <div className="notice info">You are using a guest session. <Link href="/signup">Create a free account</Link> to compare yourself with other students.</div> : compareCard}
        <div className="card empty">Rankings appear once a student finishes a test. Finish a test or the daily challenge to start them.</div>
      </>
    );
  }
  const [{ data: rows }, { data: daily }] = await Promise.all([
    supabase.rpc('leaderboard_public', { p_period: period }),
    supabase.rpc('leaderboard_daily', { p_days: 90 }),
  ]);
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const list = (rows ?? []) as Row[];
  const min = period === 'week' ? 10 : 20;
  const meRow = list.find((r) => r.is_me);
  const medal = (r: number) => (r <= 3 ? <span className={`rank-medal m${r}`}>{r}</span> : r);
  const totalAnswered = list.reduce((a, r) => a + r.answered, 0);
  const totalCorrect = list.reduce((a, r) => a + r.correct, 0);
  const avgAcc = totalAnswered ? Math.round((100 * totalCorrect) / totalAnswered) : 0;
  const mostActive = [...list].sort((a, b) => b.answered - a.answered)[0];
  const studiedToday = list.filter((r) => (r.today_n ?? 0) > 0);
  const bestToday = studiedToday.filter((r) => (r.today_n ?? 0) >= 10).sort((a, b) => (b.today_acc ?? 0) - (a.today_acc ?? 0) || (b.today_n ?? 0) - (a.today_n ?? 0))[0];
  const improved = list.filter((r) => (r.week_n ?? 0) >= 20 && r.week_acc != null && r.week_acc - r.accuracy >= 3).sort((a, b) => (b.week_acc! - b.accuracy) - (a.week_acc! - a.accuracy))[0];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Leaderboard</h1>
          <div className="sub">Lifetime ranking, by accuracy. Students need {min}+ answered questions {period === 'week' ? 'in the last 7 days' : 'in total'}. Students are shown by their profile name.</div>
        </div>
      </div>

      {isGuest && <div className="notice info">You are using a guest session, so you are not ranked. <Link href="/signup">Create a free account</Link> to appear here.</div>}
      {!isGuest && (
        <div className="notice info">
          {meRow ? <>You are <b>#{meRow.rank}</b> of {list.length} with {meRow.accuracy}% accuracy over {meRow.answered} questions attempted.</> : <>You are not ranked yet: answer {min}+ questions {period === 'week' ? 'in the last 7 days' : 'in total'}.</>}
          {meRow && !meRow.named && <> Others see you as <b>{meRow.name}</b> because your profile has no name. <Link href="/profile">Add your name</Link></>}
        </div>
      )}

      {chips}
      {compareCard}

      <div className="grid lb-stats">
        <div className="card stat"><div className="label">Students ranked</div><div className="value">{list.length}</div></div>
        <div className="card stat success"><div className="label">Questions attempted</div><div className="value">{totalAnswered}</div></div>
        <div className="card stat"><div className="label">Average accuracy</div><div className="value">{avgAcc}%</div></div>
        <div className="card stat"><div className="label">Study time, all students</div><div className="value">{hours(list.reduce((a, r) => a + r.study_min, 0))}</div></div>
        <div className="card stat warn"><div className="label">Most active</div><div className="value" style={{ fontSize: '1.15rem' }}>{mostActive ? `${mostActive.name}` : '–'}</div></div>
        <div className="card stat"><div className="label">Studied today</div><div className="value">{studiedToday.length}</div><div className="stat-sub">{studiedToday.reduce((a, r) => a + (r.today_n ?? 0), 0)} questions answered today</div></div>
        <div className="card stat success"><div className="label">Best accuracy today</div><div className="value" style={{ fontSize: '1.15rem' }}>{bestToday ? `${bestToday.name} · ${bestToday.today_acc}%` : '–'}</div><div className="stat-sub">{bestToday ? `over ${bestToday.today_n} questions` : 'needs 10+ answers today'}</div></div>
        <div className="card stat"><div className="label">Most improved this week</div><div className="value" style={{ fontSize: '1.15rem' }}>{improved ? improved.name : '–'}</div><div className="stat-sub">{improved ? `${improved.week_acc}% in the last 7 days, ${improved.accuracy}% overall` : 'no one is 3+ points above their average yet'}</div></div>
      </div>

      <div className="card">
        <div className="card-head"><h2>Rankings</h2></div>
        {list.length === 0 ? (
          <div className="empty">No one has answered {min}+ questions {period === 'week' ? 'this week' : 'yet'}.</div>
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
                  <div><b>{todayText(r)}</b><small>today{r.today_n ? ` (${r.today_n})` : ''}</small></div>
                  <div><b><Trend r={r} /></b><small>last 7 days</small></div>
                  <div><b>{hours(r.study_min)}</b><small>study time</small></div>
                  <div><b>{r.per_day}</b><small>per active day</small></div>
                  <div><b>{r.days_active}</b><small>active days</small></div>
                  <div><b>{r.streak > 0 ? <span className="streak-inline"><Icon name="flame" size={14} filled /> {r.streak}</span> : '–'}</b><small>streak</small></div>
                </div>
                {(r.strongest || r.weakest) && (
                  <div className="lb-tags">
                    {r.strongest && <span className="badge ok">Strong: {r.strongest}</span>}
                    {r.weakest && <span className="badge bad">Needs work: {r.weakest}</span>}
                  </div>
                )}
                <div className="lb-last muted">Last active: {ago(r.last_active)}</div>
              </div>
            ))}
          </div>
          <div className="lb-scroll">
            <table style={{ marginTop: 12 }}>
              <thead>
                <tr><th>#</th><th>Student</th><th>Accuracy</th><th>Today</th><th>Last 7 days</th><th>Attempted</th><th>Correct</th><th>Tests</th><th>Study time</th><th>Per active day</th><th>Strongest</th><th>Needs work</th><th>Active days</th><th>Streak</th><th>Last active</th></tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.rank + r.name} className={r.is_me ? 'lb-row-me' : ''}>
                    <td data-label="#">{medal(r.rank)}</td>
                    <td data-label="Student"><b>{r.name}</b>{r.is_me && <span className="badge ok" style={{ marginLeft: 8 }}>You</span>}</td>
                    <td data-label="Accuracy"><b>{r.accuracy}%</b></td>
                    <td data-label="Today">{todayText(r)}{r.today_n ? <small className="muted"> ({r.today_n})</small> : null}</td>
                    <td data-label="Last 7 days"><Trend r={r} /></td>
                    <td data-label="Attempted">{r.answered}</td>
                    <td data-label="Correct">{r.correct}</td>
                    <td data-label="Tests">{r.tests}</td>
                    <td data-label="Study time">{hours(r.study_min)}</td>
                    <td data-label="Per active day">{r.per_day}</td>
                    <td data-label="Strongest">{r.strongest ? <span className="badge ok">{r.strongest}</span> : '–'}</td>
                    <td data-label="Needs work">{r.weakest ? <span className="badge bad">{r.weakest}</span> : '–'}</td>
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

      {list.length > 0 && <CompareChart rows={(daily ?? []) as DailyRow[]} today={today} />}
    </>
  );
}

function CompareCard({ c, period }: { c: Compare | null; period: 'week' | 'all' }) {
  const me = c?.me ?? null;
  const avg = c?.avg ?? null;
  const when = period === 'week' ? 'in the last 7 days' : 'so far';
  if (!me) {
    return <div className="card"><div className="card-head"><h2>How you compare</h2></div><p className="muted" style={{ margin: 0 }}>Answer a few questions {period === 'week' ? 'this week' : ''} to see your numbers next to the average student.</p></div>;
  }
  const rows: { label: string; you: string; them: string; top?: string; better: number | null }[] = [
    { label: 'Questions answered', you: `${me.answered}`, them: avg ? `${avg.answered}` : '–', top: c?.top ? `${c.top.answered}` : undefined, better: avg ? me.answered - avg.answered : null },
    { label: 'Questions per active day', you: `${me.per_day}`, them: avg ? `${avg.per_day}` : '–', better: avg ? me.per_day - avg.per_day : null },
    { label: 'Accuracy', you: me.accuracy == null ? '–' : `${me.accuracy}%`, them: avg?.accuracy == null ? '–' : `${avg.accuracy}%`, better: avg?.accuracy != null && me.accuracy != null ? me.accuracy - avg.accuracy : null },
    { label: 'Study time', you: hours(me.study_min), them: avg ? hours(avg.study_min) : '–', top: c?.top ? hours(c.top.study_min) : undefined, better: avg ? me.study_min - avg.study_min : null },
    { label: 'Days studied', you: `${me.days_active}`, them: avg ? `${avg.days_active}` : '–', better: avg ? me.days_active - avg.days_active : null },
    { label: 'Time per question', you: me.avg_sec ? `${me.avg_sec}s` : '–', them: avg?.avg_sec ? `${avg.avg_sec}s` : '–', better: null },
  ];
  const showTop = !!c?.top;
  return (
    <div className="card">
      <div className="card-head"><h2>How you compare</h2><span className="hint">{c?.students ?? 0} students {when}</span></div>
      {!avg && <p className="muted" style={{ marginTop: 0 }}>The average appears once 3 or more students have studied {when}.</p>}
      <div className={`cmp${showTop ? ' top' : ''}`} role="table" aria-label="Your numbers and the average student">
        <div className="cmp-row cmp-head" role="row">
          <span role="columnheader"></span><span role="columnheader">You</span><span role="columnheader">Average</span>{showTop && <span role="columnheader">Top 10%</span>}
        </div>
        {rows.map((r) => (
          <div key={r.label} className="cmp-row" role="row">
            <span role="rowheader" className="cmp-label">{r.label}</span>
            <span role="cell"><b>{r.you}</b>{r.better !== null && <span className={`badge ${r.better > 0 ? 'ok' : r.better < 0 ? 'open' : 'neutral'}`}>{r.better > 0 ? 'Above' : r.better < 0 ? 'Below' : 'Same'}</span>}</span>
            <span role="cell">{r.them}</span>
            {showTop && <span role="cell">{r.top ?? '–'}</span>}
          </div>
        ))}
      </div>
      <p className="muted" style={{ marginBottom: 0, fontSize: '.85rem' }}>Study time counts time spent on questions, at most 5 minutes per question. Averages never show any single student.</p>
    </div>
  );
}
