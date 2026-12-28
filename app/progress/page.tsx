import Link from 'next/link';
import { Suspense } from 'react';
import { LoaderBlock } from '@/components/Loader';
import MockNote from '@/components/MockNote';
import RehearsalCard from '@/components/RehearsalCard';
import { getRehearsals } from '@/lib/rehearsalData';
import SubmitButton from '@/components/SubmitButton';
import { startFullMock } from '@/app/actions';
import { attemptTitle } from '@/lib/attempts';
import { formatDateTime } from '@/lib/format';
import { COUNTS_FROM, mockHeadline, summariseMocks } from '@/lib/mocks';
import { bySubject, getMocks, getTopics, FEW } from '@/lib/overview';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import Icon from '@/components/Icon';
import { pctOf } from '@/lib/overview';
import './progress.css';
import { Badges, Calendar, LevelsAndSpeed, MockChart, SubjectBars, WeakTopics, WeekChart, WEAK_BELOW, WEAK_MIN, type Badge, type More, type WeakTopic } from './widgets';

export const metadata = { title: 'Progress' };

const PER_PAGE = 20;

export default async function ProgressPage(props: { searchParams: Promise<{ tests?: string }> }) {
  const { tests } = await props.searchParams;
  await requireUser();
  const [mocks, rehearsals] = await Promise.all([getMocks(), getRehearsals()]);
  const s = summariseMocks(mocks);

  const mockCard = (
    <div className="card pg-card" id="mock">
      <div className="card-head"><h2>Full mocks</h2><span className="hint">75 trade + 25 general, 2 hours</span></div>
      <p className="mock-head">
        <b>{mockHeadline(s)}</b>{s.scores.length > 0 && ' out of 100'}.
        {s.change !== null && s.change !== 0 && <> That is {Math.abs(s.change)} {s.change > 0 ? 'more' : 'less'} than the mocks before.</>}
        {s.scores.length === 1 && ' One test can be luck. Take a second one to see an average.'}
      </p>
      {s.scores.length > 1 && <MockChart scores={s.scores} />}
      {s.average !== null && s.trade && s.general && (
        <>
          <div className="mock-split">
            <div><b>{s.trade.correct} / {s.trade.total}</b><span>Trade, on average</span></div>
            <div><b>{s.general.correct} / {s.general.total}</b><span>General, on average</span></div>
          </div>
          <p className="muted">Weakest in these mocks: {s.weakest.slice(0, 3).map((w) => `${w.name} (${w.correct} of ${w.total})`).join(', ')}.</p>
        </>
      )}
      {s.skipped > 0 && <p className="muted">{s.skipped} {s.skipped === 1 ? 'mock is' : 'mocks are'} not counted, because fewer than {COUNTS_FROM} questions were answered.</p>}
      <div className="pg-mock-actions">
        <form action={startFullMock}><SubmitButton className="btn" pendingText="Opening…">{s.scores.length ? 'Take another mock' : 'Take a full mock'}</SubmitButton></form>
      </div>
      <MockNote />
    </div>
  );

  return (
    <div className="pg">
      <div className="pg-head">
        <div>
          <h1>Progress</h1>
          <p>Real results from your tests. Nothing here is a prediction.</p>
        </div>
        <Link href="/performance" className="pg-head-link"><Icon name="chart" size={16} /> Performance by subject</Link>
      </div>
      <nav className="pg-nav" aria-label="On this page">
        {[['overview', 'Overview'], ['mock', 'Mocks'], ['subjects', 'Subjects'], ['weak', 'Weak topics'], ['habits', 'Study habits'], ['badges', 'Badges'], ['tests', 'Your tests']].map(([id, label]) => (
          <a key={id} href={`#${id}`}>{label}</a>
        ))}
      </nav>

      <Suspense fallback={<LoaderBlock text="Loading your progress…" minHeight={260} />}>
        <Practice mocks={{ count: s.scores.length, average: s.average, last: s.scores.at(-1)?.score ?? null }} mockCard={mockCard} rehearsal={<RehearsalCard list={rehearsals} now={Date.now()} compact />} />
      </Suspense>
      <Suspense fallback={<LoaderBlock text="Loading your tests…" minHeight={160} />}><Tests all={tests === 'all'} /></Suspense>
    </div>
  );
}

type MockSum = { count: number; average: number | null; last: number | null };

async function Practice({ mocks, mockCard, rehearsal }: { mocks: MockSum; mockCard: React.ReactNode; rehearsal: React.ReactNode }) {
  const mocksDone = mocks.count;
  const supabase = createClient();
  const [topics, { data: insData }, { data: moreData }, { data: weakData }, { data: ready }] = await Promise.all([
    getTopics(),
    supabase.rpc('my_dashboard'),
    supabase.rpc('my_dashboard_more'),
    supabase.rpc('my_weak_topics', { p_below: WEAK_BELOW, p_min: WEAK_MIN }),
    supabase.rpc('leaderboard_ready'),
  ]);
  const ins = (insData ?? { tests: 0, answered: 0 }) as { tests: number; answered: number };
  const more = moreData as (More & { streak: { current: number; best: number } | null }) | null;
  const best = more?.streak?.best ?? 0;
  const streak = more?.streak?.current ?? 0;
  const attempted = topics.reduce((n, t) => n + t.attempted, 0);
  const correct = topics.reduce((n, t) => n + t.correct, 0);
  const weekMin = Math.round((more?.week ?? []).reduce((n, w) => n + w.sec, 0) / 60);
  const weekDays = (more?.week ?? []).filter((w) => w.sec > 0).length;
  const avgSec = more?.avg_sec ?? null;
  const kpis = [
    { icon: 'check', hue: 215, value: ins.answered.toLocaleString('en-IN'), label: 'questions answered', sub: `in ${ins.tests} ${ins.tests === 1 ? 'test' : 'tests'}` },
    { icon: 'star', hue: 160, value: attempted >= FEW ? `${pctOf(correct, attempted)}%` : '—', label: 'accuracy', sub: attempted >= FEW ? `${correct.toLocaleString('en-IN')} right` : `after ${FEW} answers` },
    { icon: 'trophy', hue: 275, value: mocks.average !== null ? `${mocks.average}` : mocks.last !== null ? `${mocks.last}` : '—', label: mocks.average !== null ? 'mock average' : 'last mock', sub: mocks.count ? `of 100 · ${mocks.count} ${mocks.count === 1 ? 'mock' : 'mocks'}` : 'no mock yet' },
    { icon: 'flame', hue: 28, value: `${streak}`, label: streak === 1 ? 'day streak' : 'days streak', sub: `best ${best}` },
    { icon: 'calendar', hue: 340, value: `${weekMin}`, label: 'min this week', sub: `${weekDays} of 7 days` },
    { icon: 'bolt', hue: 190, value: avgSec !== null ? `${avgSec}s` : '—', label: 'per question', sub: avgSec === null ? 'exam allows 72s' : avgSec <= 72 ? 'within exam pace' : 'exam allows 72s' },
  ];
  const badges: Badge[] = [
    { id: 'm1', name: 'First mock', hint: 'Finish a full mock', earned: mocksDone >= 1 },
    { id: 'm5', name: '5 mocks', hint: 'Finish five full mocks', earned: mocksDone >= 5 },
    { id: 'm10', name: '10 mocks', hint: 'Finish ten full mocks', earned: mocksDone >= 10 },
    { id: 'q100', name: '100 questions', hint: 'Answer 100 questions', earned: ins.answered >= 100 },
    { id: 'q500', name: '500 questions', hint: 'Answer 500 questions', earned: ins.answered >= 500 },
    { id: 'streak7', name: '7-day streak', hint: 'Study 7 days in a row', earned: best >= 7 },
    { id: 'streak30', name: '30-day streak', hint: 'Study 30 days in a row', earned: best >= 30 },
  ];
  return (
    <>
      <section id="overview" className="pg-hero" aria-label="Overview">
        <span className="pg-blob a" aria-hidden="true" /><span className="pg-blob b" aria-hidden="true" />
        <div className="pg-kpis">
          {kpis.map((k) => (
            <div key={k.label} className="pg-kpi">
              <span className="tile-icon" style={{ ['--h' as string]: k.hue }} aria-hidden="true"><Icon name={k.icon} size={18} /></span>
              <b>{k.value}</b>
              <span className="pg-kpi-label">{k.label}</span>
              <span className="pg-kpi-sub">{k.sub}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="pg-section">
        {mockCard}
        {rehearsal}
      </section>

      <section className="pg-section" id="subjects">
        <div className="pg-title-row"><h2 className="pg-title">Subjects</h2><Link href="/performance">Full performance →</Link></div>
        <div className="pg-two">
          <div className="card pg-card">
            <div className="card-head"><h2>Practice by subject</h2><span className="hint">Weakest first</span></div>
            <SubjectBars groups={bySubject(topics)} />
            <p className="muted pg-foot">
              These count questions you answered. The <Link href="/syllabus">syllabus tracker</Link> counts parts you ticked as studied, so the two will not match.
            </p>
          </div>
          {more && <LevelsAndSpeed levels={more.levels} avgSec={more.avg_sec} />}
        </div>
      </section>

      <section className="pg-section">
        <WeakTopics list={(weakData ?? []) as WeakTopic[]} anyPractised={topics.some((t) => t.attempted >= WEAK_MIN)} />
      </section>

      {more && (
        <section className="pg-section" id="habits">
          <h2 className="pg-title">Study habits</h2>
          <div className="pg-two"><WeekChart week={more.week} /><Calendar days={more.practice_days} /></div>
        </section>
      )}

      <section className="pg-section" id="badges">
        <Badges list={badges} />
        <Link href="/leaderboard" className="pg-rank"><Icon name="trophy" size={16} /> {ready === true ? 'See this week’s rankings' : 'See how you compare with other students'} <span aria-hidden="true">→</span></Link>
      </section>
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
  const tone = (p: number) => (p >= 80 ? 'good' : p >= 60 ? 'warn' : 'bad');
  return (
    <section className="pg-section" id="tests">
      <div className="pg-title-row"><h2 className="pg-title">Your tests</h2>{shown.length > 0 && <span className="muted">Newest first</span>}</div>
      <div className="card pg-tests">
        {shown.length === 0 ? (
          <div className="empty">No tests yet. <Link href="/practice">Start one</Link>.</div>
        ) : (
          <ul>
            {shown.map((a) => {
              const done = a.status === 'submitted';
              const scored = done && a.score !== null && a.max_score;
              const p = scored ? Math.round((100 * Math.max(0, a.score ?? 0)) / (a.max_score ?? 1)) : 0;
              const href = done ? `/result/${a.id}` : `/test/${a.id}`;
              return (
                <li key={a.id}>
                  <Link href={href} className="pg-test">
                    <span className={`pg-test-icon${a.track === 'full' ? ' mock' : ''}`} aria-hidden="true"><Icon name={a.track === 'full' ? 'trophy' : a.mode === 'exam' ? 'bolt' : 'pencil'} size={16} /></span>
                    <span className="pg-test-text">
                      <b>{attemptTitle({ ...a, paper: a.papers?.title, topic: a.topics?.name_en, subject: a.subjects?.name_en })}</b>
                      <span>{formatDateTime(a.submitted_at ?? a.started_at)}{a.mode === 'exam' && a.track !== 'full' ? ' · Timed' : ''}</span>
                    </span>
                    {scored
                      ? <span className={`pg-score ${tone(p)}`}><b>{a.score}</b>/{a.max_score}<small>{p}%</small></span>
                      : done ? <span className="pg-score none">Submitted</span> : <span className="pg-score open">Unfinished</span>}
                    <span className="pg-test-go">{done ? 'Review' : 'Continue'} <span aria-hidden="true">→</span></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {!all && rows.length > PER_PAGE && <p className="pg-more"><Link href="/progress?tests=all#tests">Show all tests</Link></p>}
    </section>
  );
}
