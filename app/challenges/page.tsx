import Link from 'next/link';
import { isOpen, outcome, record, STATUS_TEXT, testName, timeLeft, type ChallengeRow } from '@/lib/challenges';
import { bySubjectLines, scoreTrend, streak, topicGaps, type InsightLine, type TopicGap } from '@/lib/challengeInsights';
import TrendChart from './TrendChart';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import PushSettings from '@/components/PushSettings';
import UsernameForm from './UsernameForm';
import './challenges.css';
import './insights.css';

export const metadata = { title: 'Challenges' };

const TABS = [
  { id: 'received', label: 'Received' },
  { id: 'sent', label: 'Sent' },
  { id: 'history', label: 'History' },
] as const;

export default async function ChallengesPage(props: { searchParams: Promise<{ tab?: string; error?: string }> }) {
  const { tab, error } = await props.searchParams;
  const user = await requireUser();
  if (user.guest) {
    return (
      <>
        <Head />
        <div className="notice info">Challenges need a free account, so your opponent knows who they are playing. <Link href="/signup">Create a free account</Link>.</div>
      </>
    );
  }
  const supabase = createClient();
  const [{ data: prof }, { data }, { data: ins }] = await Promise.all([
    supabase.from('profiles').select('username').eq('id', user.id).maybeSingle(),
    supabase.rpc('my_challenges'),
    supabase.rpc('challenge_insights'),
  ]);
  const rows = (data ?? []) as ChallengeRow[];
  const rec = record(rows);
  const lists = {
    received: rows.filter((r) => r.role === 'received' && isOpen(r)),
    sent: rows.filter((r) => r.role === 'sent' && isOpen(r)),
    history: rows.filter((r) => !isOpen(r)),
  };
  const current = TABS.find((t) => t.id === tab)?.id ?? (lists.received.length ? 'received' : lists.sent.length ? 'sent' : 'history');
  const username = (prof as { username: string | null } | null)?.username ?? null;

  // Insights.
  const trend = scoreTrend(rows);
  const run = streak(trend);
  const lines = (ins ?? []) as InsightLine[];
  const subjects = bySubjectLines(lines).slice(0, 8);
  const gaps = topicGaps(lines);
  const done = rec.won + rec.lost + rec.draw;
  const avg = (k: 'me' | 'them') => (trend.length ? Math.round(trend.reduce((a, p) => a + p[k], 0) / trend.length) : 0);
  const best = trend.length ? Math.max(...trend.map((p) => p.me)) : 0;
  const KIND: Record<ChallengeRow['kind'], string> = { full_mock: 'Full mock', subject: 'Subject', topic: 'Topics', paper: 'Practice paper', official: 'Previous year', result: 'Beat my score' };
  const kinds = Object.entries(rows.filter((r) => r.status === 'completed').reduce<Record<string, { n: number; won: number }>>((m, r) => {
    const k = KIND[r.kind] ?? r.kind;
    m[k] = { n: (m[k]?.n ?? 0) + 1, won: (m[k]?.won ?? 0) + (outcome(r) === 'Won' ? 1 : 0) };
    return m;
  }, {})).sort((a, b) => b[1].n - a[1].n);
  const ring = rec.winPct ?? 0;

  return (
    <div className="chp">
      <section className="chp-hero">
        <span className="chp-blob a" aria-hidden="true" /><span className="chp-blob b" aria-hidden="true" />
        <div className="chp-hero-card">
          <div className="chp-hero-main">
            <div className="crumbs"><Link href="/practice">Practice</Link> › Challenges</div>
            <h1>Challenges</h1>
            <p>Take the same test as a friend, each in your own time, then compare every answer.</p>
            <div className="chp-cta">
              <Link href="/challenges/new" className="btn">New challenge</Link>
              <Link href="/challenges/new?kind=topic" className="btn light">Challenge on a topic</Link>
            </div>
          </div>
          <div className="chp-score">
            <div className="chp-ring" style={{ ['--p' as string]: ring }} role="img" aria-label={rec.winPct === null ? 'No finished challenges yet' : `You won ${rec.winPct}% of finished challenges`}>
              <span><b>{rec.winPct === null ? '–' : `${rec.winPct}%`}</b><small>win rate</small></span>
            </div>
            <ul className="chp-record">
              <li className="w"><b>{rec.won}</b> won</li>
              <li className="d"><b>{rec.draw}</b> drawn</li>
              <li className="l"><b>{rec.lost}</b> lost</li>
            </ul>
            {run !== 0 && <div className={`chp-run ${run > 0 ? 'up' : 'down'}`}>{run > 0 ? `🔥 ${run} win${run > 1 ? 's' : ''} in a row` : `${-run} loss${run < -1 ? 'es' : ''} in a row. Time for a rematch!`}</div>}
          </div>
        </div>
      </section>

      {error && <div className="notice error" role="alert">{error}</div>}
      {rec.waiting > 0 && current !== 'received' && (
        <Link href="/challenges?tab=received" className="chp-waiting">
          <b>{rec.waiting} {rec.waiting === 1 ? 'challenge is' : 'challenges are'} waiting for you</b><span>Open →</span>
        </Link>
      )}

      <section className="card chp-box" aria-labelledby="chp-yours">
        <div className="chp-box-head">
          <h2 id="chp-yours">Your challenges</h2>
          <div className="chp-tabs" role="tablist" aria-label="Challenges">
            {TABS.map((t) => (
              <Link key={t.id} href={`/challenges?tab=${t.id}`} role="tab" aria-selected={current === t.id} className={current === t.id ? 'on' : ''}>
                {t.label}{lists[t.id].length ? <em>{lists[t.id].length}</em> : null}
              </Link>
            ))}
          </div>
        </div>
        {lists[current].length === 0 ? (
          <div className="chp-empty">
            {current === 'received' ? 'No invitations waiting. When a friend challenges you, it shows here.'
              : current === 'sent' ? 'You have no open challenges. Start one and send it to a friend.'
                : 'No finished challenges yet.'}
          </div>
        ) : (
          <ul className="ch-list">
            {lists[current].slice(0, 30).map((r) => <Item key={r.id} r={r} />)}
          </ul>
        )}
      </section>

      <section aria-labelledby="chp-ins">
        <h2 id="chp-ins" className="chp-title">Insights</h2>
        {trend.length === 0 && done === 0 ? (
          <div className="card chp-empty">Finish your first challenge to see how your scores compare, subject by subject and topic by topic.</div>
        ) : (
          <div className="chp-ins">
            <div className="card chp-card wide">
              <div className="chp-card-head"><h3>Score in each challenge</h3><span className="muted small">last {trend.length}, as % of marks</span></div>
              {trend.length > 0 ? (
                <>
                  <div className="chp-facts">
                    <div><small>Your average</small><b className="me">{avg('me')}%</b></div>
                    <div><small>Opponents&apos; average</small><b className="them">{avg('them')}%</b></div>
                    <div><small>Your best</small><b>{best}%</b></div>
                    <div><small>Average margin</small><b className={avg('me') >= avg('them') ? 'up' : 'down'}>{avg('me') - avg('them') > 0 ? '+' : ''}{avg('me') - avg('them')}</b></div>
                  </div>
                  <TrendChart points={trend} />
                </>
              ) : <p className="muted">Scores show here once both of you have finished a challenge.</p>}
            </div>

            <div className="card chp-card">
              <div className="chp-card-head"><h3>Results</h3><span className="muted small">{done} finished</span></div>
              {done > 0 && (
                <div className="chp-stack" role="img" aria-label={`${rec.won} won, ${rec.draw} drawn, ${rec.lost} lost`}>
                  {rec.won > 0 && <i className="w" style={{ flexGrow: rec.won }} />}
                  {rec.draw > 0 && <i className="d" style={{ flexGrow: rec.draw }} />}
                  {rec.lost > 0 && <i className="l" style={{ flexGrow: rec.lost }} />}
                </div>
              )}
              <ul className="chp-kinds">
                {kinds.map(([k, v]) => (
                  <li key={k}><span>{k}</span><span className="muted">{v.n} played</span><b>{Math.round((100 * v.won) / v.n)}% won</b></li>
                ))}
              </ul>
            </div>

            <div className="card chp-card">
              <div className="chp-card-head"><h3>Accuracy by subject</h3><span className="muted small">same questions, both sides</span></div>
              {subjects.length === 0 ? <p className="muted">Shows once both of you have finished a challenge.</p> : (
                <>
                  <div className="chi-legend" aria-hidden="true"><span><i className="me" />You</span><span><i className="them" />Opponents</span></div>
                  <ul className="chp-pairs">
                    {subjects.map((s) => (
                      <li key={s.id}>
                        <div className="chp-pair-name"><span>{s.name}</span><small className="muted">{s.n} Qs</small></div>
                        <div className="chp-pair-bar"><i className="me" style={{ width: `${s.me}%` }} /><b>{s.me}%</b></div>
                        <div className="chp-pair-bar"><i className="them" style={{ width: `${s.them}%` }} /><b>{s.them}%</b></div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {(gaps.ahead.length > 0 || gaps.behind.length > 0) && (
              <div className="card chp-card wide">
                <div className="chp-card-head"><h3>Topics: where you win and lose</h3><span className="muted small">topics with 3 or more questions</span></div>
                <div className="chp-gaps">
                  <GapList title="You are ahead" tone="up" list={gaps.ahead} empty="No topic where you are clearly ahead yet." />
                  <GapList title="Opponents are ahead" tone="down" list={gaps.behind} empty="No topic where opponents are clearly ahead. Well done!" />
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {rec.opponents.length > 0 && (
        <section aria-labelledby="chp-opp">
          <h2 id="chp-opp" className="chp-title">Head to head</h2>
          <ul className="chp-opps">
            {rec.opponents.map((o) => {
              const games = o.won + o.lost + o.draw;
              return (
                <li key={o.person.id} className="card">
                  <div className="chp-opp-top">
                    <span className="ch-avatar" aria-hidden="true">{o.person.name.trim().charAt(0).toUpperCase()}</span>
                    <div className="chp-opp-name"><b>{o.person.name}</b>{o.person.username && <small className="muted">@{o.person.username}</small>}</div>
                  </div>
                  <div className="chp-h2h"><span className="me">You <b>{o.won}</b></span><span className="muted">{o.draw ? `${o.draw} drawn` : 'vs'}</span><span className="them"><b>{o.lost}</b> {o.person.name.split(' ')[0]}</span></div>
                  {games > 0 && (
                    <div className="chp-stack thin" aria-hidden="true">
                      {o.won > 0 && <i className="w" style={{ flexGrow: o.won }} />}{o.draw > 0 && <i className="d" style={{ flexGrow: o.draw }} />}{o.lost > 0 && <i className="l" style={{ flexGrow: o.lost }} />}
                    </div>
                  )}
                  <Link className="btn light" href={`/challenges/new?opponent=${o.person.id}`}>Challenge again</Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="card ch-me"><UsernameForm current={username} /></div>
      <PushSettings compact />
    </div>
  );
}

function GapList({ title, tone, list, empty }: { title: string; tone: 'up' | 'down'; list: TopicGap[]; empty: string }) {
  return (
    <div className={`chp-gap ${tone}`}>
      <h4>{title}</h4>
      {list.length === 0 ? <p className="muted small">{empty}</p> : (
        <ul>
          {list.map((t) => (
            <li key={t.id}>
              <div className="chp-gap-name"><b>{t.name}</b><small className="muted">{t.subject} · {t.n} Qs</small></div>
              <span className="chp-gap-nums"><span className="me">{t.me}%</span> vs <span className="them">{t.them}%</span></span>
              <Link href={`/challenges/new?kind=topic&test=${t.id}:10`} className="chp-gap-go">{tone === 'down' ? 'Rematch on it' : 'Challenge'} →</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Head() {
  return (
    <div className="page-head">
      <div>
        <div className="crumbs"><Link href="/practice">Practice</Link> › Challenges</div>
        <h1>Challenges</h1>
        <div className="sub">Take the same test as a friend, each in your own time, then compare every answer.</div>
      </div>
    </div>
  );
}

function Item({ r }: { r: ChallengeRow }) {
  const out = outcome(r);
  const who = r.opponent ? r.opponent.name : 'Anyone with your invite link';
  let note: string;
  if (r.status === 'pending') note = r.role === 'received' ? `Reply within ${timeLeft(r.accept_by).replace(' left', '')}` : `Waiting for a reply · ${timeLeft(r.accept_by)}`;
  else if (r.status === 'accepted' || r.status === 'in_progress') {
    const mine = r.me?.state === 'finished' ? 'You have finished' : r.me ? 'You have started' : 'You have not started';
    const theirs = r.them?.state === 'finished' ? 'they have finished' : r.them?.state === 'started' ? 'they have started' : 'they have not started';
    note = `${mine}; ${theirs} · ${timeLeft(r.finish_by)}`;
  } else if (r.status === 'completed') note = r.me?.score !== null && r.me?.score !== undefined && r.them?.score !== null && r.them?.score !== undefined ? `${r.me.score} – ${r.them.score}` : r.decided_by === 'walkover' ? 'Not finished by both' : '';
  else note = STATUS_TEXT[r.status];
  return (
    <li className="card ch-item">
      <Link href={`/challenges/${r.id}`}>
        <span className={`ch-avatar${r.opponent ? '' : ' link'}`} aria-hidden="true">{r.opponent ? r.opponent.name.trim().charAt(0).toUpperCase() : '🔗'}</span>
        <div className="ch-item-main">
          <b>{testName(r)}</b>
          <span className="muted">{r.role === 'sent' ? 'You challenged ' : 'From '}{who}</span>
          <small className="muted">{note}</small>
        </div>
        <span className={`badge ${out === 'Won' ? 'ok' : out === 'Lost' ? 'bad' : r.status === 'pending' && r.role === 'received' ? 'open' : 'neutral'}`}>
          {out ?? (r.status === 'pending' && r.role === 'received' ? 'New' : STATUS_TEXT[r.status])}
        </span>
      </Link>
    </li>
  );
}
