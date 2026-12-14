import Link from 'next/link';
import { formatDateTime, greetingNow } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import Celebrate from '@/components/Celebrate';
import { WeekStrip, ReadinessCard, RankCard, SubjectBars, readiness } from './Extras';
import { focusPapers, getFocus } from '@/lib/focus';
import DailyCard, { type DailyStatus } from './DailyCard';
import { Badges, Calendar, CountdownCard, GoalCard, LevelsAndSpeed, NextStepCard, TrendChart, WeekChart, WeakTopics, WEAK_BELOW, WEAK_MIN, type Badge, type More, type WeakTopic } from './widgets';
import Icon from '@/components/Icon';

type Attempt = {
  id: string;
  mode: string;
  score: number | null;
  max_score: number | null;
  accuracy: number | null;
  submitted_at: string | null;
};

type TopicRow = { topic_id: string; subject_id: string; name: string; attempted: number; correct: number; seen: number; available: number };
type Insights = {
  tests: number;
  time_sec: number;
  answered: number;
  correct: number;
  topics: TopicRow[];
  trend: number[];
  papers_total: number;
  papers_done: number;
};
type Subject = { id: string; track: string; name_en: string; sort_order: number };

const COMMUNITY_FROM = 500; // a small number looks worse than none
const MIN_FOR_FLAG = WEAK_MIN; // questions answered before a topic is called weak or strong

const pct = (correct: number, attempted: number) => (attempted > 0 ? Math.round((100 * correct) / attempted) : null);
const barClass = (p: number | null, n = WEAK_MIN) => (p === null ? '' : n < WEAK_MIN ? 'thin' : p < 60 ? 'bad' : p < WEAK_BELOW ? 'warn' : 'good');

function formatTime(sec: number): string {
  if (sec < 60) return sec > 0 ? '<1 min' : '–';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

export default async function DashboardPage(props: { searchParams: Promise<{ error?: string }> }) {
  const searchParams = await props.searchParams;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, { data: insightData }, { data: subjectData }, { data: attempts }, { data: totalsData }, { data: moreData }, { data: commData }, { data: announcements }, { data: weakData }, { data: dailyData }, { data: rankData }] = await Promise.all([
    supabase.from('profiles').select('display_name').eq('id', user!.id).maybeSingle(),
    supabase.rpc('my_dashboard'),
    supabase.from('subjects').select('id, track, name_en, sort_order').order('track').order('sort_order'),
    supabase
      .from('attempts')
      .select('id, mode, score, max_score, accuracy, submitted_at')
      .eq('status', 'submitted')
      .order('submitted_at', { ascending: false })
      .limit(10),
    supabase.rpc('site_totals'),
    supabase.rpc('my_dashboard_more'),
    supabase.rpc('subject_community'),
    supabase.from('announcements').select('id, message').eq('active', true).order('created_at', { ascending: false }).limit(3),
    supabase.rpc('my_weak_topics', { p_below: WEAK_BELOW, p_min: WEAK_MIN }),
    supabase.rpc('daily_status'),
    supabase.rpc('leaderboard_public', { p_period: 'week' }),
  ]);

  const focus = await getFocus(supabase, user!.id);
  const fPapers = await focusPapers(supabase, focus.subjects);

  const ins: Insights = (insightData as Insights | null) ?? { tests: 0, time_sec: 0, answered: 0, correct: 0, topics: [], trend: [], papers_total: 0, papers_done: 0 };
  const subjects = (subjectData ?? []) as Subject[];
  const recent = (attempts ?? []) as Attempt[];
  const focusNames = subjects.filter((x) => focus.subjects.includes(x.id)).map((x) => x.name_en);
  const totalsRow = Array.isArray(totalsData) ? totalsData[0] : totalsData;
  const community = totalsRow as { questions_answered: number; learners: number; tests_taken: number } | null;

  const more = (moreData as More | null) ?? null;
  const comm = new Map(((commData ?? []) as { subject_id: string; accuracy: number }[]).map((c) => [c.subject_id, c.accuracy]));
  const overall = pct(ins.correct, ins.answered);
  const lastPct = ins.trend.length ? ins.trend[ins.trend.length - 1] : null;
  const badges: Badge[] = [
    { id: 'first', name: 'First test', hint: 'Submit a test', earned: ins.tests >= 1 },
    { id: 'q100', name: '100 questions', hint: 'Answer 100 questions', earned: ins.answered >= 100 },
    { id: 'q500', name: '500 questions', hint: 'Answer 500 questions', earned: ins.answered >= 500 },
    { id: 'streak7', name: '7-day streak', hint: 'Visit 7 days in a row', earned: (more?.streak?.best ?? 0) >= 7 },
    { id: 'streak30', name: '30-day streak', hint: 'Visit 30 days in a row', earned: (more?.streak?.best ?? 0) >= 30 },
    { id: 'ace', name: 'Ace', hint: 'Score 90%+ on a test of 10+ questions', earned: (more?.best_pct ?? 0) >= 90 },
    { id: 'papers10', name: 'Explorer', hint: 'Attempt 10 papers', earned: ins.papers_done >= 10 },
  ];

  // Subject roll-up: each subject with its topics.
  const bySubject = subjects
    .map((s) => {
      const topics = ins.topics.filter((t) => t.subject_id === s.id);
      const attempted = topics.reduce((a, t) => a + t.attempted, 0);
      const correct = topics.reduce((a, t) => a + t.correct, 0);
      const seen = topics.reduce((a, t) => a + t.seen, 0);
      const available = topics.reduce((a, t) => a + t.available, 0);
      return { subject: s, topics, attempted, correct, seen, available };
    })
    .filter((g) => g.topics.length > 0);

  const flagged = ins.topics.filter((t) => t.attempted >= MIN_FOR_FLAG);
  const weakList = ((weakData ?? []) as WeakTopic[]).sort((a, b) => Number(focus.subjects.includes(b.subject_id)) - Number(focus.subjects.includes(a.subject_id)));
  const focusPaper = fPapers.find((p) => !p.tried) ?? null;
  const focusNext = focusPaper ? { id: focusPaper.id, title: focusPaper.title, reason: `New paper in ${subjects.find((x) => x.id === focusPaper.subject_id)?.name_en ?? 'your focus subject'}` } : null;
  const strongest = flagged.length ? flagged.reduce((a, b) => (b.correct / b.attempted > a.correct / a.attempted ? b : a)) : null;
  const weakest = flagged.length > 1 ? flagged.reduce((a, b) => (b.correct / b.attempted < a.correct / a.attempted ? b : a)) : null;

  const rankRows = (rankData ?? []) as { rank: number; is_me: boolean }[];
  const myRank = rankRows.find((r) => r.is_me)?.rank ?? null;
  const ready = readiness(ins.answered, ins.correct, ins.topics.reduce((a, t) => a + t.seen, 0), ins.topics.reduce((a, t) => a + t.available, 0), ins.trend);
  const subjectBars = bySubject
    .filter((g) => g.attempted > 0)
    .map((g) => ({ id: g.subject.id, name: g.subject.name_en, pct: pct(g.correct, g.attempted), attempted: g.attempted, seen: g.seen, available: g.available }))
    .sort((a, b) => Number(focus.subjects.includes(b.id)) - Number(focus.subjects.includes(a.id)) || (a.pct ?? 0) - (b.pct ?? 0));
  const fTopics = ins.topics.filter((t) => focus.subjects.includes(t.subject_id));
  const focusReady = focus.subjects.length ? readiness(fTopics.reduce((a, t) => a + t.attempted, 0), fTopics.reduce((a, t) => a + t.correct, 0), fTopics.reduce((a, t) => a + t.seen, 0), fTopics.reduce((a, t) => a + t.available, 0), []) : null;

  const isGuest = !!user?.is_anonymous;

  const name = isGuest ? 'Guest' : profile?.display_name ?? user?.email?.split('@')[0] ?? 'there';

  const renderSubject = (g: (typeof bySubject)[number]) => {
    const p = pct(g.correct, g.attempted);
    return (
      <details key={g.subject.id} className="subj">
                  <summary>
                    <span className="subj-name">{g.subject.name_en}</span>
                    <span className="subj-stats">
                      {g.attempted > 0 ? <><b>{p}%</b> · {g.attempted} answered{g.attempted < WEAK_MIN && <> (too few to judge)</>}</> : 'Not started'}{comm.has(g.subject.id) && <> · everyone {comm.get(g.subject.id)}%</>} · seen {g.seen} of {g.available}
                    </span>
                    <span className={`bar ${barClass(p, g.attempted)}`} aria-hidden="true"><span style={{ width: `${p ?? 0}%` }} /></span>
                  </summary>
                  <div className="topic-list">
                    {g.topics.map((t) => {
                      const tp = pct(t.correct, t.attempted);
                      return (
                        <div key={t.topic_id} className="topic-row">
                          <span className="topic-name">
                            {t.name}
                            {strongest?.topic_id === t.topic_id && <span className="badge ok" style={{ marginLeft: 8 }}>Strongest</span>}
                            {weakest?.topic_id === t.topic_id && <span className="badge bad" style={{ marginLeft: 8 }}>Needs work</span>}
                          </span>
                          <span className="muted topic-stats">
                            {t.attempted > 0 ? `${tp}% · ${t.attempted} answered` : 'Not started'} · seen {t.seen}/{t.available}
                          </span>
                          <span className={`bar ${barClass(tp, t.attempted)}`} aria-hidden="true"><span style={{ width: `${tp ?? 0}%` }} /></span>
                        </div>
                      );
                    })}
                    <Link href={`/practice/${g.subject.id}`} className="topic-link">Practise {g.subject.name_en} →</Link>
                  </div>
                </details>
    );
  };
  const started = bySubject.filter((g) => g.attempted > 0);
  const groups = [
    { key: 'trade', title: 'Trade subjects' },
    { key: 'non_trade', title: 'Non-trade subjects' },
  ].map((grp) => ({
    ...grp,
    started: started.filter((g) => g.subject.track === grp.key).sort((a, b) => (pct(a.correct, a.attempted) ?? 0) - (pct(b.correct, b.attempted) ?? 0)),
    idle: bySubject.filter((g) => g.attempted === 0 && g.subject.track === grp.key),
  }));

  return (
    <div className="dash">
      <div className="page-head">
        <div>
          <h1>{greetingNow()}, {name}</h1>
          <div className="sub">Keep your streak going. Here is where you stand today.</div>
        </div>
        <Link href="/practice" className="btn">Start practising</Link>
      </div>
      <div className="focus-chip">
        {focusNames.length > 0 ? <>Studying: <b>{focusNames.join(', ')}</b> · <Link href="/profile#focus">Change</Link></> : <Link href="/profile#focus">Choose what you are studying</Link>}
      </div>
      {more && <WeekStrip days={more.practice_days} streak={more.streak?.current ?? 0} />}

      {searchParams.error && <div className="notice error" role="alert">{searchParams.error}</div>}

      {(announcements ?? []).map((a) => (
        <div key={a.id} className="notice announce" role="status"><Icon name="megaphone" size={16} /> {a.message}</div>
      ))}

      {isGuest && (
        <div className="notice info">
          You are using a guest session. Your results are saved on this browser only and are lost if you sign out.{' '}
          <Link href="/login">Sign in with email</Link> to keep them across devices.
        </div>
      )}

      {more?.open_attempt && more.open_attempt.answered > 0 && <NextStepCard open={more.open_attempt} mistakes={more.mistakes} weak={weakList[0]} next={focusNext ?? more.next_paper} />}

      {more && more.today_answered >= (more.daily_goal ?? 20) && <Celebrate id={`goal-${new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })}`} message="Daily goal reached. Great work!" />}
      {(() => { const cur = more?.streak?.current ?? 0; const m = [100, 50, 30, 14, 7, 3].find((n) => cur >= n); return m ? <Celebrate id={`streak-${m}`} message={`${m}-day streak!`} /> : null; })()}

      <DailyCard d={(dailyData as DailyStatus) ?? null} />

      {more && !(more.open_attempt && more.open_attempt.answered > 0) && <NextStepCard open={null} mistakes={more.mistakes} weak={weakList[0]} next={focusNext ?? more.next_paper} />}

      {more && (
        <div className="duo">
          <GoalCard done={more.today_answered} goal={more.daily_goal ?? 20} />
          <CountdownCard target={more.target_date} total={ins.topics.reduce((a, t) => a + t.available, 0)} seen={ins.topics.reduce((a, t) => a + t.seen, 0)} mistakes={more.mistakes} papersLeft={Math.max(ins.papers_total - ins.papers_done, 0)} />
        </div>
      )}

      <ReadinessCard r={ready} answered={ins.answered} focus={focusReady && focusNames.length ? { names: focusNames.join(', '), score: focusReady.score } : null} />

      <div className="grid stats4">
        <div className="card stat success">
          <div className="label">Accuracy</div>
          <div className="value">{overall !== null ? `${overall}%` : '–'}</div>
        </div>
        <div className="card stat">
          <div className="label">Questions answered</div>
          <div className="value">{ins.answered.toLocaleString('en-IN')}</div>
        </div>
        <RankCard rank={isGuest ? null : myRank} total={rankRows.length} />
      </div>

      <details className="more-stats">
        <summary>More stats</summary>
        <div className="grid">
        <div className="card stat">
          <div className="label">Tests submitted</div>
          <div className="value">{ins.tests}</div>
        </div>
        <div className="card stat">
          <div className="label">Time practised</div>
          <div className="value">{formatTime(ins.time_sec)}</div>
        </div>
        <div className="card stat">
          <div className="label">Papers attempted</div>
          <div className="value">{ins.papers_done}<span className="muted" style={{ fontSize: '1rem' }}> / {ins.papers_total}</span></div>
        </div>
        <div className="card stat success">
          <div className="label">Best score</div>
          <div className="value">{more?.best_pct != null ? `${more.best_pct}%` : '–'}</div>
          {more?.best_pct != null && lastPct === more.best_pct && <span className="badge ok">Personal best</span>}
        </div>
        </div>
      </details>

      {community && community.questions_answered >= COMMUNITY_FROM && (
        <div className="card community">
          <b>Across all learners</b>
          <span>{community.questions_answered.toLocaleString('en-IN')} questions answered</span>
          <span>{community.tests_taken.toLocaleString('en-IN')} tests taken</span>
          <span>{community.learners.toLocaleString('en-IN')} learners</span>
        </div>
      )}

      <div className="card">
        <div className="card-head">
          <h2>Subjects and topics</h2>
          <span className="hint">Open a subject to see its topics</span>
        </div>
        {bySubject.length === 0 ? (
          <div className="empty">Nothing to show yet. <Link href="/practice">Start a paper</Link> and your progress will appear here.</div>
        ) : (
          <>
            {subjectBars.length > 0 && <SubjectBars list={subjectBars} />}
            <details className="subj-fold">
            <summary>See all topics by subject</summary>
            <div className="subj-summary">
              <b>{started.length}</b> of {bySubject.length} subjects started
              <span className={`bar ${started.length === bySubject.length ? 'good' : ''}`}><span style={{ width: `${Math.max(2, Math.round((100 * started.length) / bySubject.length))}%` }} /></span>
            </div>
            {groups.map((grp) =>
              grp.started.length + grp.idle.length === 0 ? null : (
                <div key={grp.key} className="subj-group">
                  <h3 className="subj-group-title">{grp.title}</h3>
                  {grp.started.length > 0 && <div className="subj-list">{grp.started.map(renderSubject)}</div>}
                  {grp.idle.length > 0 && (
                    <details className="subj-idle">
                      <summary>{grp.idle.length} not started{grp.started.length === 0 ? '' : ' yet'}</summary>
                      <div className="idle-list">
                        {grp.idle.map((g) => (
                          <Link key={g.subject.id} href={`/practice/${g.subject.id}`} className="idle-item">
                            <span>{g.subject.name_en}</span>
                            <small>{g.available} questions · Start →</small>
                          </Link>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              ),
            )}
            </details>
          </>
        )}
      </div>

      <details className="dash-fold">
      <summary><span>Trends, badges and history</span><small>Score trend, calendar, badges, recent tests</small></summary>

      {ins.trend.length > 0 && (
        <div className="card">
          <div className="card-head">
            <h2>Score trend</h2>
            <span className="hint">Your last {ins.trend.length} {ins.trend.length === 1 ? 'test' : 'tests'}, oldest to newest</span>
          </div>
          <TrendChart values={ins.trend} />
        </div>
      )}

      {more && (
        <div className="two-col">
          <WeekChart week={more.week} />
          <Calendar days={more.practice_days} />
        </div>
      )}

      {more && <LevelsAndSpeed levels={more.levels} avgSec={more.avg_sec} />}

      <Badges list={badges} />

      <WeakTopics list={weakList} anyPractised={flagged.length > 0} />

      <div className="card">
        <div className="card-head">
          <h2>Recent tests</h2>
          <Link href="/archive" className="hint">View archive</Link>
        </div>
        {recent.length === 0 ? (
          <div className="empty">
            No submitted tests yet. <Link href="/practice">Start with a topic test</Link>.
          </div>
        ) : (
          <table>
            <thead>
              <tr><th>Date</th><th>Mode</th><th>Score</th><th>Accuracy</th><th /></tr>
            </thead>
            <tbody>
              {recent.map((a) => (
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
      </details>
    </div>
  );
}
