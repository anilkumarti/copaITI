import Link from 'next/link';
import { Suspense } from 'react';
import { LoaderBlock } from '@/components/Loader';
import MockNote from '@/components/MockNote';
import RehearsalCard from '@/components/RehearsalCard';
import { getRehearsals } from '@/lib/rehearsalData';
import SubmitButton from '@/components/SubmitButton';
import { startFullMock, startMistakesAttempt, startTopicQuiz } from '@/app/actions';
import { attemptTitle } from '@/lib/attempts';
import { isOptional, subjectMarks, topicMarks } from '@/lib/examWeights';
import { formatDateTime } from '@/lib/format';
import { COUNTS_FROM, mockHeadline, summariseMocks } from '@/lib/mocks';
import { levelName } from '@/lib/papers';
import { bySubject, getMocks, getTopics, FEW, pctOf } from '@/lib/overview';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import Icon from '@/components/Icon';
import './progress.css';
import { Calendar, MockChart, WeekChart, WEAK_BELOW, WEAK_MIN, type More, type WeakTopic } from './widgets';
import { FocusList, Milestones, Ring, SubjectMap, Weeks, ZONES, toneOf, zoneOf, type Focus, type SubjectPoint, type Week, type Zone } from './parts';

export const metadata = { title: 'Progress' };

const PER_PAGE = 8; // recent tests on the page; "Show all tests" lists the rest (20 made the page very long on a phone)
const WEEKS = 8;
const EXAM_SEC = 72;

const NAV: [string, string][] = [['overview', 'Overview'], ['subjects', 'Subjects'], ['focus', 'Focus'], ['habits', 'Habits'], ['milestones', 'Milestones'], ['mock', 'Mocks'], ['tests', 'Tests']];

export default async function ProgressPage(props: { searchParams: Promise<{ tests?: string }> }) {
  const { tests } = await props.searchParams;
  await requireUser();
  return (
    <div className="pr">
      <div className="pr-head">
        <div>
          <h1>Your progress</h1>
          <p>What you have done so far, from your own answers.</p>
        </div>
        <Link href="/performance" className="pr-head-link"><Icon name="chart" size={16} /> Performance by subject</Link>
      </div>
      <nav className="pr-nav" aria-label="On this page">
        {NAV.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>
      <Suspense fallback={<LoaderBlock text="Loading your progress…" minHeight={320} />}><Body /></Suspense>
      <Suspense fallback={<LoaderBlock text="Loading your tests…" minHeight={160} />}><Tests all={tests === 'all'} /></Suspense>
    </div>
  );
}

type ScoreRow = { submitted_at: string; score: number | string | null; max_score: number | string | null };

async function Body() {
  const supabase = createClient();
  const since = new Date(Date.now() - WEEKS * 7 * 864e5).toISOString();
  const [topics, mocks, rehearsals, { data: insData }, { data: moreData }, { data: weakData }, { data: ready }, { data: scoreData }] = await Promise.all([
    getTopics(), getMocks(), getRehearsals(),
    supabase.rpc('my_dashboard'),
    supabase.rpc('my_dashboard_more'),
    supabase.rpc('my_weak_topics', { p_below: WEAK_BELOW, p_min: WEAK_MIN }),
    supabase.rpc('leaderboard_ready'),
    supabase.from('attempts').select('submitted_at, score, max_score').eq('status', 'submitted').gte('submitted_at', since)
      .or('purpose.is.null,purpose.neq.bonus').order('submitted_at', { ascending: true }).limit(1000),
  ]);
  const ins = (insData ?? { tests: 0, answered: 0 }) as { tests: number; answered: number };
  const more = moreData as (More & { streak: { current: number; best: number } | null }) | null;
  const ms = summariseMocks(mocks);
  const streak = more?.streak?.current ?? 0;
  const best = more?.streak?.best ?? 0;
  const week = more?.week ?? [];
  const weekMin = Math.round(week.reduce((n, w) => n + w.sec, 0) / 60);
  const weekDays = week.filter((w) => w.sec > 0).length;

  // Per subject: accuracy, how much of its question bank was tried, and its share of the exam.
  const subjects: SubjectPoint[] = bySubject(topics).map((g) => {
    const attempted = g.topics.reduce((n, t) => n + t.attempted, 0);
    const correct = g.topics.reduce((n, t) => n + t.correct, 0);
    const available = g.topics.reduce((n, t) => n + t.available, 0);
    const seen = g.topics.reduce((n, t) => n + Math.min(t.seen, t.available), 0);
    return {
      id: g.id, slug: g.slug, name: g.name_en, marks: subjectMarks(g.slug), optional: isOptional(g.slug),
      attempted, accuracy: attempted >= FEW ? pctOf(correct, attempted) : null, coverage: available ? Math.round((100 * seen) / available) : 0, seen, available,
    };
  }).filter((s) => s.available > 0);
  const counted = subjects.filter((s) => !s.optional && s.marks > 0);
  const totalMarks = counted.reduce((n, s) => n + s.marks, 0);
  // Syllabus covered: each subject's tried share of its bank, weighted by its exam marks.
  const covered = totalMarks ? Math.round(counted.reduce((n, s) => n + s.marks * (s.seen / s.available), 0) / totalMarks * 100) : 0;
  const attempted = topics.reduce((n, t) => n + t.attempted, 0);
  const correct = topics.reduce((n, t) => n + t.correct, 0);
  const accuracy = attempted >= FEW ? pctOf(correct, attempted) : null;
  const byZone = new Map<Zone, SubjectPoint[]>();
  for (const s of [...subjects].sort((a, b) => b.marks - a.marks)) {
    const z = zoneOf(s, FEW);
    byZone.set(z, [...(byZone.get(z) ?? []), s]);
  }
  const practised = subjects.filter((s) => zoneOf(s, FEW) !== 'new');
  const notStarted = byZone.get('new') ?? [];

  // Focus: topics under 80%, the most exam marks to win first.
  const topicBy = new Map(topics.map((t) => [t.topic_id, t]));
  const focus: Focus[] = ((weakData ?? []) as WeakTopic[]).map((w) => {
    const t = topicBy.get(w.topic_id);
    const acc = pctOf(w.correct, w.attempted);
    const marks = t ? topicMarks(t.subject_slug, t.topic_slug) : 0;
    return { id: w.topic_id, name: w.name, subject: w.subject, accuracy: acc, attempted: w.attempted, mistakes: w.mistakes, stake: Math.max(0, (WEAK_BELOW - acc) / 100) * marks };
  }).sort((a, b) => b.stake - a.stake || a.accuracy - b.accuracy);
  const first = focus[0];

  // Test scores in each of the last 8 weeks, newest on the right.
  const weeks: Week[] = Array.from({ length: WEEKS }, (_, i) => {
    const start = new Date(Date.now() - (WEEKS - i) * 7 * 864e5);
    return { label: start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }), pct: null, questions: 0, tests: 0 };
  });
  const sums = weeks.map(() => ({ got: 0, max: 0 }));
  for (const r of (scoreData ?? []) as ScoreRow[]) {
    const ago = Math.floor((Date.now() - new Date(r.submitted_at).getTime()) / (7 * 864e5));
    const i = WEEKS - 1 - ago;
    const max = Number(r.max_score ?? 0), got = Number(r.score ?? 0); // numeric columns can arrive as text
    if (i < 0 || i >= WEEKS || !(max > 0)) continue;
    sums[i].got += Math.max(0, got); sums[i].max += max; weeks[i].tests++;
  }
  sums.forEach((s, i) => { weeks[i].questions = Math.round(s.max); weeks[i].pct = s.max >= 5 ? Math.round((100 * s.got) / s.max) : null; });
  const withScore = weeks.filter((w) => w.pct !== null);
  const lastTwo = withScore.slice(-2);
  const weekChange = lastTwo.length === 2 ? lastTwo[1].pct! - lastTwo[0].pct! : null;

  const summary = ins.answered === 0
    ? 'Answer your first questions and this page fills in.'
    : `${ins.answered.toLocaleString('en-IN')} questions in ${ins.tests} ${ins.tests === 1 ? 'test' : 'tests'}${accuracy !== null ? `, ${accuracy}% right` : ''}. You have tried questions covering ${covered}% of the exam syllabus.`;

  return (
    <>
      <section id="overview" className="pr-hero" aria-label="Overview">
        <div className="pr-hero-main">
          <p className="pr-hero-sum">{summary}</p>
          <div className="pr-rings">
            <Ring value={covered} hue={215} center={`${covered}%`} label="Syllabus covered" sub="weighted by exam marks" />
            <Ring value={accuracy ?? 0} hue={accuracy === null ? 220 : accuracy >= 80 ? 150 : accuracy >= 60 ? 38 : 2} center={accuracy === null ? '—' : `${accuracy}%`} label="Accuracy" sub={accuracy === null ? `after ${FEW} answers` : `${correct.toLocaleString('en-IN')} of ${attempted.toLocaleString('en-IN')} right`} />
            <Ring value={(100 * weekDays) / 7} hue={275} center={`${weekDays}/7`} label="Days this week" sub={`${weekMin} min studied`} />
          </div>
          <div className="pr-chips">
            <span className="pr-chip flame"><Icon name="flame" size={15} /> {streak} {streak === 1 ? 'day' : 'days'} streak <small>best {best}</small></span>
            {more?.avg_sec != null && <span className={`pr-chip ${more.avg_sec <= EXAM_SEC ? 'ok' : 'warn'}`}><Icon name="bolt" size={15} /> {more.avg_sec}s a question <small>exam allows {EXAM_SEC}s</small></span>}
            {weekChange !== null && weekChange !== 0 && <span className={`pr-chip ${weekChange >= 0 ? 'ok' : 'warn'}`}><Icon name="chart" size={15} /> {weekChange >= 0 ? '+' : '−'}{Math.abs(weekChange)} pts <small>test score vs last week</small></span>}
          </div>
        </div>
        <div className="pr-next">
          <span className="pr-next-k">Best next step</span>
          {first ? (
            <>
              <b>{first.name}</b>
              <p>{first.subject} · {first.accuracy}% right over {first.attempted} answers{first.stake >= 0.05 ? `, about ${first.stake.toFixed(1)} exam marks to win` : ''}.</p>
              <div className="pr-next-do">
                {first.mistakes > 0
                  ? <form action={startMistakesAttempt}><input type="hidden" name="topic" value={first.id} /><SubmitButton className="btn" pendingText="Starting…">Retry {Math.min(first.mistakes, 20)} mistakes</SubmitButton></form>
                  : <form action={startTopicQuiz}><input type="hidden" name="topic" value={first.id} /><SubmitButton className="btn" pendingText="Starting…">Quiz this topic</SubmitButton></form>}
                <Link href={`/learn/${first.id}`} className="btn secondary">Open notes</Link>
              </div>
              {focus.length > 1 && (
                <div className="pr-next-then">
                  <span>After that</span>
                  <ol>{focus.slice(1, 3).map((f) => <li key={f.id}><Link href={`/learn/${f.id}`}>{f.name}</Link> <small className={`pr-pct ${toneOf(f.accuracy)}`}>{f.accuracy}%</small></li>)}</ol>
                  <a href="#focus">See the whole focus list →</a>
                </div>
              )}
            </>
          ) : ms.scores.length === 0 && ins.answered >= 100 ? (
            <>
              <b>Take your first full mock</b>
              <p>100 questions in 2 hours, like the real exam. It shows where you stand across every subject.</p>
              <div className="pr-next-do"><form action={startFullMock}><SubmitButton className="btn" pendingText="Opening…">Start a full mock</SubmitButton></form></div>
            </>
          ) : notStarted[0] ? (
            <>
              <b>Start {notStarted[0].name}</b>
              <p>About {notStarted[0].marks} exam marks, and you have hardly practised it yet.</p>
              <div className="pr-next-do"><Link href={`/practice/${notStarted[0].id}`} className="btn">Practise it</Link></div>
            </>
          ) : (
            <>
              <b>Keep your streak going</b>
              <p>No topic is under 80%. A mixed test keeps it that way.</p>
              <div className="pr-next-do"><Link href="/practice" className="btn">Practise</Link></div>
            </>
          )}
        </div>
      </section>

      <section id="subjects" className="pr-section">
        <div className="pr-title-row"><h2 className="pr-title">Subjects</h2><Link href="/performance">Full performance →</Link></div>
        <div className="card pr-map-card">
          {practised.length >= 2 ? (
            <div className="pr-map-wrap">
              <SubjectMap list={practised} />
              <ul className="pr-zones">
                {(['fix', 'build', 'wider', 'keep'] as Zone[]).map((z) => (
                  <li key={z} className={`pr-zone ${z}${(byZone.get(z) ?? []).length ? '' : ' pr-zone-none'}`}>
                    <b>{ZONES[z].label} <span>{byZone.get(z)?.length || 'none'}</span></b>
                    <small>{ZONES[z].hint}</small>
                    {(byZone.get(z) ?? []).length > 0 && <span className="pr-zone-tags">{(byZone.get(z) ?? []).map((s) => <span key={s.id} className="pr-ztag">{s.name.replace(/\s*\(.*\)/, '')}</span>)}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ) : <p className="muted">Practise two or more subjects to see them on the map.</p>}
        </div>
        <div className="pr-subjects">
          {[...subjects].filter((s) => zoneOf(s, FEW) !== 'new').sort((a, b) => b.marks - a.marks).map((s) => {
            const z = zoneOf(s, FEW);
            return (
              <Link key={s.id} href={`/performance/${s.slug}`} className={`pr-subject ${z}`}>
                <span className="pr-subject-top">
                  <b>{s.name.replace(/\s*\(.*\)/, '')}</b>
                  <span className={`pr-pct ${toneOf(s.accuracy)}`}>{s.accuracy === null ? '—' : `${s.accuracy}%`}</span>
                </span>
                <span className="pr-subject-bar"><span style={{ width: `${s.coverage}%` }} /></span>
                <span className="pr-subject-meta">
                  <span>{s.seen} of {s.available} tried</span>
                  <span>{s.optional ? 'optional' : s.marks ? `≈${s.marks} marks` : ''}</span>
                </span>
                <span className={`pr-tag ${z}`}>{ZONES[z].label}</span>
              </Link>
            );
          })}
        </div>
        {notStarted.length > 0 && (
          <div className="card pr-new">
            <b>Not started yet <span className="muted">· {notStarted.reduce((n, s) => n + (s.optional ? 0 : s.marks), 0).toFixed(0)} exam marks</span></b>
            <div className="pr-new-list">
              {notStarted.map((s) => (
                <Link key={s.id} href={`/practice/${s.id}`} className="pr-new-chip">{s.name.replace(/\s*\(.*\)/, '')}<small>{s.optional ? 'optional' : `≈${s.marks}`}</small></Link>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="pr-two">
        <section id="focus" className="card pr-card">
          <div className="card-head"><h2>Focus list</h2><span className="hint">Under 80% · most marks to win first</span></div>
          {focus.length ? <FocusList list={focus} /> : (
            <p className="muted">{topics.some((t) => t.attempted >= WEAK_MIN) ? 'No topic is under 80%. Well done.' : `A topic appears here after ${WEAK_MIN} answers below 80%.`}</p>
          )}
        </section>
        <section className="card pr-card">
          <div className="card-head"><h2>Test score by week</h2><span className="hint">Last {WEEKS} weeks · questions under each bar</span></div>
          {withScore.length ? <Weeks weeks={weeks} /> : <p className="muted">No tests in the last {WEEKS} weeks.</p>}
          {more && more.levels.some((l) => l.answered > 0) && (
            <div className="pr-levels">
              <h3>By difficulty</h3>
              <ul>
                {more.levels.filter((l) => l.answered > 0).map((l) => {
                  const p = pctOf(l.correct, l.answered);
                  return <li key={l.level}><span>{levelName(l.level)}</span><span className="pr-lv-bar"><span className={toneOf(p)} style={{ width: `${p}%` }} /></span><b>{p}%</b></li>;
                })}
              </ul>
            </div>
          )}
        </section>
      </div>

      {more && (
        <section id="habits" className="pr-section">
          <h2 className="pr-title">Habits</h2>
          <div className="pr-habits">
            <div className="card pr-streak">
              <Icon name="flame" size={28} />
              <b>{streak}</b>
              <span>{streak === 1 ? 'day' : 'days'} in a row</span>
              <small>Best ever: {best} {best === 1 ? 'day' : 'days'}</small>
              <Link href="/leaderboard" className="pr-rank">{ready === true ? 'This week’s rankings' : 'How you compare'} →</Link>
            </div>
            <WeekChart week={more.week} />
            <Calendar days={more.practice_days} />
          </div>
        </section>
      )}

      <section id="milestones" className="pr-section">
        <h2 className="pr-title">Milestones</h2>
        <div className="card pr-card">
          <Milestones list={[
            { name: 'Questions answered', unit: 'questions', value: ins.answered, tiers: [100, 500, 1000, 2500, 5000, 10000] },
            { name: 'Syllabus covered', unit: 'covered', value: covered, tiers: [10, 25, 50, 75, 100], fmt: (n) => `${n}%` },
            { name: 'Longest streak', unit: 'days', value: best, tiers: [3, 7, 14, 30, 60, 100] },
            { name: 'Full mocks', unit: 'mocks', value: ms.scores.length + ms.skipped, tiers: [1, 3, 5, 10, 20] },
          ]} />
        </div>
      </section>

      <div className="pr-two" id="mock">
        <section className="card pr-card">
          <div className="card-head"><h2>Full mocks</h2><span className="hint">75 trade + 25 general, 2 hours</span></div>
          <p className="pr-mock-head">
            <b>{mockHeadline(ms)}</b>{ms.scores.length > 0 && ' out of 100'}.
            {ms.change !== null && ms.change !== 0 && <> {Math.abs(ms.change)} {ms.change > 0 ? 'more' : 'less'} than the mocks before.</>}
          </p>
          {ms.scores.length > 1 && <MockChart scores={ms.scores} />}
          {ms.average !== null && ms.trade && ms.general && (
            <p className="muted pr-small">On average {ms.trade.correct}/{ms.trade.total} trade and {ms.general.correct}/{ms.general.total} general. Weakest: {ms.weakest.slice(0, 3).map((w) => w.name).join(', ')}.</p>
          )}
          {ms.skipped > 0 && <p className="muted pr-small">{ms.skipped} not counted: fewer than {COUNTS_FROM} questions answered.</p>}
          <form action={startFullMock}><SubmitButton className="btn" pendingText="Opening…">{ms.scores.length ? 'Take another mock' : 'Take a full mock'}</SubmitButton></form>
          <MockNote />
        </section>
        <RehearsalCard list={rehearsals} now={Date.now()} compact />
      </div>
    </>
  );
}

type Test = {
  id: string; mode: string; track: string; status: string; purpose: string | null; batch: number | null; daily_day: string | null;
  score: number | null; max_score: number | null; started_at: string; submitted_at: string | null;
  papers: { title: string } | null; topics: { name_en: string } | null; subjects: { name_en: string } | null;
};

async function Tests({ all }: { all: boolean }) {
  const { data } = await createClient()
    .from('attempts')
    .select('id, mode, track, status, purpose, batch, daily_day, score, max_score, started_at, submitted_at, papers(title), topics(name_en), subjects(name_en)')
    .or('purpose.is.null,purpose.neq.bonus') // one-question popups would bury the real tests
    .order('started_at', { ascending: false })
    .limit(all ? 300 : PER_PAGE + 1);
  const rows = (data ?? []) as unknown as Test[];
  const shown = all ? rows : rows.slice(0, PER_PAGE);
  return (
    <section className="pr-section" id="tests">
      <div className="pr-title-row"><h2 className="pr-title">Your tests</h2>{shown.length > 0 && <span className="muted">Newest first</span>}</div>
      <div className="card pr-tests">
        {shown.length === 0 ? (
          <div className="empty">No tests yet. <Link href="/practice">Start one</Link>.</div>
        ) : (
          <ul>
            {shown.map((a) => {
              const done = a.status === 'submitted';
              const scored = done && a.score !== null && a.max_score;
              const p = scored ? Math.round((100 * Math.max(0, a.score ?? 0)) / (a.max_score ?? 1)) : null;
              return (
                <li key={a.id}>
                  <Link href={done ? `/result/${a.id}` : `/test/${a.id}`} className="pr-test">
                    <span className={`pr-test-icon${a.track === 'full' ? ' mock' : ''}`} aria-hidden="true"><Icon name={a.track === 'full' ? 'trophy' : a.mode === 'exam' ? 'bolt' : 'pencil'} size={16} /></span>
                    <span className="pr-test-text">
                      <b>{attemptTitle({ ...a, paper: a.papers?.title, topic: a.topics?.name_en, subject: a.subjects?.name_en })}</b>
                      <span>{formatDateTime(a.submitted_at ?? a.started_at)}{a.mode === 'exam' && a.track !== 'full' ? ' · Timed' : ''}</span>
                    </span>
                    {scored
                      ? <span className={`pr-score ${toneOf(p)}`}><b>{a.score}</b>/{a.max_score}<small>{p}%</small></span>
                      : done ? <span className="pr-score none">Submitted</span> : <span className="pr-score open">Unfinished</span>}
                    <span className="pr-test-go">{done ? 'Review' : 'Continue'} <span aria-hidden="true">→</span></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {!all && rows.length > PER_PAGE && <p className="pr-more-link"><Link href="/progress?tests=all#tests">Show all tests</Link></p>}
    </section>
  );
}
