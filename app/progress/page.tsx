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
import { bySubject, getMocks, getTopics } from '@/lib/overview';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { Badges, Calendar, LevelsAndSpeed, MockChart, SubjectBars, WeakTopics, WeekChart, WEAK_BELOW, WEAK_MIN, type Badge, type More, type WeakTopic } from './widgets';

export const metadata = { title: 'Progress' };

const PER_PAGE = 20;

export default async function ProgressPage(props: { searchParams: Promise<{ tests?: string }> }) {
  const { tests } = await props.searchParams;
  await requireUser();
  const [mocks, rehearsals] = await Promise.all([getMocks(), getRehearsals()]);
  const s = summariseMocks(mocks);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Progress</h1>
          <div className="sub">Real results from your tests. Nothing here is a prediction.</div>
        </div>
      </div>

      <RehearsalCard list={rehearsals} now={Date.now()} compact />

      <div className="card" id="mock">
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
        <form action={startFullMock} style={{ margin: '12px 0' }}><SubmitButton className="btn" pendingText="Opening…">{s.scores.length ? 'Take another mock' : 'Take a full mock'}</SubmitButton></form>
        <MockNote />
      </div>

      <Suspense fallback={<LoaderBlock text="Loading your practice…" minHeight={200} />}><Practice mocksDone={s.scores.length} /></Suspense>
      <Suspense fallback={<LoaderBlock text="Loading your tests…" minHeight={160} />}><Tests all={tests === 'all'} /></Suspense>
    </>
  );
}

async function Practice({ mocksDone }: { mocksDone: number }) {
  const supabase = createClient();
  const [topics, { data: insData }, { data: moreData }, { data: weakData }, { data: ready }] = await Promise.all([
    getTopics(),
    supabase.rpc('my_dashboard'),
    supabase.rpc('my_dashboard_more'),
    supabase.rpc('my_weak_topics', { p_below: WEAK_BELOW, p_min: WEAK_MIN }),
    supabase.rpc('leaderboard_ready'),
  ]);
  const ins = (insData ?? { tests: 0, answered: 0 }) as { tests: number; answered: number };
  const more = moreData as (More & { streak: { best: number } | null }) | null;
  const best = more?.streak?.best ?? 0;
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
      <div className="card">
        <div className="card-head"><h2>Practice by subject</h2><Link href="/performance" className="hint">Full performance by subject →</Link></div>
        <SubjectBars groups={bySubject(topics)} />
        <p className="muted" style={{ marginBottom: 0 }}>
          These numbers count questions you answered. The <Link href="/syllabus">syllabus tracker</Link> is separate: it counts the parts you ticked as studied, so the two will not match.
        </p>
      </div>
      <WeakTopics list={(weakData ?? []) as WeakTopic[]} anyPractised={topics.some((t) => t.attempted >= WEAK_MIN)} />
      {more && (
        <>
          <div className="two-col"><WeekChart week={more.week} /><Calendar days={more.practice_days} /></div>
          <LevelsAndSpeed levels={more.levels} avgSec={more.avg_sec} />
        </>
      )}
      <Badges list={badges} />
      <p><Link href="/leaderboard">{ready === true ? 'See this week’s rankings' : 'See how you compare with other students'}</Link></p>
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
    <>
      <div className="card-head" id="tests" style={{ margin: '22px 0 10px', scrollMarginTop: 80 }}><h2>Your tests</h2></div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {shown.length === 0 ? (
          <div className="empty">No tests yet. <Link href="/practice">Start one</Link>.</div>
        ) : (
          <table>
            <thead><tr><th>Test</th><th>Date</th><th>Score</th><th /></tr></thead>
            <tbody>
              {shown.map((a) => {
                const done = a.status === 'submitted';
                return (
                  <tr key={a.id}>
                    <td data-label="Test"><span><b>{attemptTitle({ ...a, paper: a.papers?.title, topic: a.topics?.name_en, subject: a.subjects?.name_en })}</b>{a.mode === 'exam' && a.track !== 'full' && <> <span className="badge exam">Timed</span></>}</span></td>
                    <td data-label="Date">{formatDateTime(a.submitted_at ?? a.started_at)}</td>
                    <td data-label="Score">{done ? <span><b>{a.score}</b> / {a.max_score}</span> : <span className="badge open">Unfinished</span>}</td>
                    <td style={{ textAlign: 'right' }}>{done ? <Link href={`/result/${a.id}`}>Review →</Link> : <Link href={`/test/${a.id}`}>Continue →</Link>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      {!all && rows.length > PER_PAGE && <p><Link href="/progress?tests=all#tests">Show all tests</Link></p>}
    </>
  );
}
