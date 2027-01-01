import QuickFactsList from '@/components/QuickFactsList';
import Link from '@/components/TapLink';
import { Suspense, type ReactNode } from 'react';
import { setDailyGoal, startDaily, startFullMock, startTopicQuiz } from '@/app/actions';
import VIChallengeTodo from '@/app/learn/vinotes/VIChallengeTodo';
import Celebrate from '@/components/Celebrate';
import ForecastCard from '@/components/ForecastCard';
import RehearsalCard, { rehearsalSoon } from '@/components/RehearsalCard';
import { getRehearsals } from '@/lib/rehearsalData';
import Icon from '@/components/Icon';
import SubmitButton from '@/components/SubmitButton';
import { attemptTitle } from '@/lib/attempts';
import { nowTone, TONE_LABEL } from '@/lib/doNowTone';
import './home.css';
import { topicCards } from '@/lib/cards';
import { syllabusProgress, TOPIC_MARKS, weightText } from '@/lib/examWeights';
import { forecast, MIN_ANSWERS, mockPercent, type Forecast, type ForecastRow } from '@/lib/forecast';
import { COUNTS_FROM } from '@/lib/mocks';
import { formatDate, greetingNow } from '@/lib/format';
import { currentSubjects, previousSubject, topicToRevise, type Activity } from '@/lib/currentSubject';
import { doNow, nextTopic, planFor, revisionDone, type Now } from '@/lib/home';
import { asLang, Bi, biText, type Lang } from '@/lib/lang';
import { FEW, getHome, getMocks, pctOf, progressText, type TopicRow } from '@/lib/overview';
import { LAST_WEEK_PLAN } from '@/lib/plan';
import { getProfile, nameOf, requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { VI_CHALLENGE_SIZE } from '@/lib/vinotes/challenge';

export const metadata = { title: 'Home' };

export default async function HomePage(props: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await props.searchParams;
  const user = await requireUser();
  const [home, profile, { data: rankData }, mocks, { data: evidence, error: evidenceError }, rehearsals] = await Promise.all([
    getHome(), getProfile(), createClient().rpc('my_rank'), getMocks(), createClient().rpc('forecast_data'), getRehearsals(),
  ]);
  const rank = rankData as { rank: number; of: number; accuracy: number } | null;
  if (!home) return null;
  const language = asLang(profile?.language);
  const focus = profile?.focus_subjects ?? [];
  const goal = profile?.daily_goal ?? 20;
  const plan = profile?.plan_minutes ? planFor(home, profile.plan_minutes, profile.target_date) : null;
  const streak = home.streak?.current ?? 0;
  const milestone = [100, 50, 30, 14, 7, 3].find((n) => streak >= n);
  const byId = new Map(home.topics.map((t) => [t.topic_id, t]));
  const daily = home.daily;
  // First answers per topic, weighted by recency (forecast_data). If that call fails, fall back to the plain lifetime totals.
  type Evidence = Pick<ForecastRow, 'n' | 'c' | 'w' | 'wc' | 'n_wk' | 'w_wk' | 'wc_wk'> & { topic_id: string };
  const ev = evidenceError ? null : new Map(((evidence ?? []) as Evidence[]).map((e) => [e.topic_id, e]));
  const rows: ForecastRow[] = home.topics.map((t) => ({
    ...t,
    ...(ev ? { n: 0, c: 0, w: 0, wc: 0, n_wk: 0, w_wk: 0, wc_wk: 0, ...ev.get(t.topic_id) } : { n: t.attempted, c: t.correct, w: t.attempted, wc: t.correct }),
  }));
  // What the student is on now (their "Currently studying" choice, else last week's practice) comes first on Home;
  // the subject they studied before that keeps one small share, so it does not fade.
  const activity: Map<string, Activity> | null = ev ? new Map([...ev].map(([id, e]) => [id, { recent: e.n - (e.n_wk ?? 0), earlier: e.w_wk ?? 0 }])) : null;
  const current = currentSubjects(home.topics, focus, activity, home.today_topics.map((t) => t.topic_id));
  const previous = previousSubject(home.topics, current, activity);
  const planTopicToday = plan?.today[0] ? byId.get(plan.today[0].id) : undefined;
  const factsTopic = current.length
    ? topicToRevise(home.topics, current, activity, 'recent', [planTopicToday, nextTopic(home.topics.filter((t) => t.cards > 0), current)].filter((t): t is TopicRow => !!t))
    : planTopicToday ?? nextTopic(home.topics.filter((t) => t.cards > 0), focus);
  const earlierTopic = previous ? topicToRevise(home.topics, [previous], activity, 'earlier') : undefined;
  const fullMocks = mocks.filter((m) => m.answered >= COUNTS_FROM).map((m) => ({ at: m.at, pct: mockPercent(m) }));
  const fc = forecast(rows, TOPIC_MARKS, fullMocks);
  const answered = rows.reduce((a, t) => a + t.n, 0);
  const syl = syllabusProgress(home.topics.map((t) => ({ subject: t.subject_slug, topic: t.topic_slug, done: t.subtopics > 0 && t.subtopics_done === t.subtopics })));
  const nowTask = doNow(home, plan, focus, new Set(rows.filter((t) => t.n_wk !== undefined && t.n > t.n_wk).map((t) => t.topic_id)));
  const studying = current[0] ? home.topics.filter((t) => t.subject_id === current[0]).sort((a, b) => a.topic_order - b.topic_order) : [];
  const daysLeft = plan && plan.daysLeft !== null && plan.daysLeft >= 0 ? plan.daysLeft : null;

  // Today's plan beyond revision and the daily challenge, shown folded on the home page.
  const more: { key: string; done: boolean; title: string; sub: string; href: string }[] = [
    ...(plan?.today ?? []).flatMap((p) => {
      const t = byId.get(p.id);
      return t ? [{ key: p.id, done: p.done, title: biText(t.name_en, t.name_hi, language), sub: `${weightText(t.subject_slug, t.topic_slug)} · notes, cards and a quiz`, href: `/learn/${t.topic_id}` }] : [];
    }),
    ...(plan?.stage === 'last-week' ? LAST_WEEK_PLAN.filter((d) => d.day === plan.daysLeft).map((d) => ({ key: `lw-${d.day}`, done: false, title: d.what, sub: 'Last 7 days: no new topics', href: d.href })) : []),
    ...(plan && plan.mock !== 'done' && plan.stage !== 'last-week' ? [{ key: 'mock', done: false, title: 'Full mock this week', sub: '2 hours. Any day before Sunday ends', href: '/progress#mock' }] : []),
  ];

  // Today's list already offers the week's full mock, so its quick tile would repeat it.
  const mockInToday = home.mocks.week === 0;
  const quick = mockInToday ? QUICK.filter((q) => q.title !== 'Full mock') : QUICK;
  // A brand-new student has no score, syllabus or plan yet: one clear first step instead of three empty tiles.
  const fresh = answered === 0 && syl.completed === 0 && !plan;

  return (
    <div className="dash">
      <div className="dh-head">
        <div>
          <h1>{greetingNow()}, {nameOf(user, profile)}</h1>
          <p>{daysLeft === 0 ? 'Last day of your plan. Good luck.' : home.today_answered > 0 ? `${home.today_answered} ${home.today_answered === 1 ? 'question' : 'questions'} answered today. Keep going.` : 'Here is what to do today.'}</p>
        </div>
        <div className="dh-pills">
          <span className={`dh-pill streak${streak > 0 ? ' on' : ''}`} title={`Best streak: ${home.streak?.best ?? streak} days`}><Icon name="flame" size={16} /> <b>{streak}</b> {streak === 1 ? 'day' : 'days'}<span className="dh-pill-x"> streak</span></span>
          {!user.guest && (
            <Link href="/leaderboard" className="dh-lb" aria-label={rank ? `Leaderboard: you are ranked ${rank.rank} of ${rank.of}` : 'Leaderboard'}>
              <Icon name="trophy" size={17} /> Leaderboard
              {rank && <span className="dh-lb-rank">#{rank.rank}<small> of {rank.of}</small></span>}
              <span className="dh-lb-go" aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </div>

      {error && <div className="notice error" role="alert">{error}</div>}
      {home.announcements.map((a) => <div key={a.id} className="notice announce" role="status"><Icon name="megaphone" size={16} /> {a.message}</div>)}
      {user.guest && <div className="notice info">You are a guest. Your results stay in this browser only and are lost if you sign out. <Link href="/signup">Create a free account</Link> to keep them.</div>}
      {home.today_answered >= goal && <Celebrate id={`goal-${home.today}`} message="Daily goal reached. Great work!" />}
      {milestone && <Celebrate id={`streak-${milestone}`} message={`${milestone}-day streak!`} />}

      <section className="dh-hero" aria-labelledby="do-now">
        <DoNow now={nowTask} language={language} />
        {fresh ? (
          <div className="dh-stats one">
            <Link href="/plan" className="dh-stat dh-first">
              <span className="dh-stat-l">Your first step</span>
              <span className="dh-stat-v sm">Set your exam date</span>
              <span className="dh-stat-s">You get a short list to finish each day, with the topics that bring the most marks first. <span aria-hidden="true">→</span></span>
            </Link>
          </div>
        ) : (
        <div className="dh-stats">
          <ScoreStat f={fc} answered={answered} />
          <Link href="/syllabus" className="dh-stat">
            <span className="dh-stat-l">Syllabus done</span>
            <span className="dh-stat-v">{syl.pct}<small>%</small></span>
            <span className="dh-stat-bar" aria-hidden="true"><i style={{ width: `${syl.pct}%` }} /></span>
            <span className="dh-stat-s">{syl.completed} of {syl.topics} topics ticked</span>
          </Link>
          <Link href="/plan" className="dh-stat">
            <span className="dh-stat-l">{daysLeft !== null ? 'Days left' : 'Study plan'}</span>
            {daysLeft !== null
              ? <><span className="dh-stat-v">{daysLeft}</span><span className="dh-stat-s">{profile?.target_date ? `to ${formatDate(profile.target_date)}` : 'in your plan'}</span></>
              : <><span className="dh-stat-v sm">Not set</span><span className="dh-stat-s">Set an exam date for a day-by-day plan →</span></>}
          </Link>
        </div>
        )}
      </section>
      {!user.guest && rehearsalSoon(rehearsals, Date.now()) && <RehearsalCard list={rehearsals} now={Date.now()} compact />}

      <section className="dh-today" aria-labelledby="dh-today">
        <span className="dh-blob a" aria-hidden="true" /><span className="dh-blob b" aria-hidden="true" />
        <div className="dh-today-card">
        <div className="dh-today-head"><h2 id="dh-today">Today</h2>{plan && <Link href="/plan" className="dh-link">See your plan <span aria-hidden="true">→</span></Link>}</div>
        <Goal done={home.today_answered} goal={goal} days={home.days} today={home.today} streak={streak} />
        {/* Always in view: revision and the daily challenge. The rest of today's plan folds away. */}
        <ul className="todo">
          <Todo done={revisionDone(home.review) && home.review.done_today > 0} title="Revise" sub={home.review.due_questions + home.review.due_cards > 0 ? `${home.review.due_questions + home.review.due_cards} due` : home.review.done_today > 0 ? 'Done for today' : 'Nothing due yet'} href="/revise" />
          {daily && nowTask.kind !== 'daily' && (
            <li className={daily.status === 'submitted' ? 'done' : ''}>
              <i aria-hidden="true">{daily.status === 'submitted' ? '✓' : ''}</i>
              <form action={startDaily}>
                <SubmitButton className="todo-link" pendingText="Opening…">Daily challenge</SubmitButton>
                <small>{daily.status === 'submitted' ? `${daily.correct ?? 0} of ${daily.total} right` : daily.status === 'in_progress' ? 'Started. Finish the 10 questions' : '10 questions, about 5 minutes'}</small>
              </form>
            </li>
          )}
          {home.mocks.week === 0 && <Todo done={false} title="Full mock this week" sub={home.mocks.n === 0 ? 'Your first one: 100 questions, 2 hours' : '100 questions, 2 hours'} href="/progress#mock" />}
        </ul>
        {more.length > 0 && (
          <details className="todo-more">
            <summary>
              <span>More for today</span>
              <small>{more.filter((m) => m.done).length} of {more.length} done</small>
            </summary>
            <ul className="todo">
              {more.map((m) => <Todo key={m.key} done={m.done} title={m.title} sub={m.sub} href={m.href} />)}
              {daily?.status === 'submitted' && <VIChallengeTodo day={home.today} size={VI_CHALLENGE_SIZE} />}
            </ul>
          </details>
        )}
        </div>
      </section>

      <nav className={`dh-quick${mockInToday ? ' no-mock' : ''}`} aria-label="Start something" style={{ ['--n' as string]: quick.length }}>
        {quick.map((q) => (
          <Link key={q.href} href={q.href} className="dh-q">
            <span className="tile-icon" style={{ ['--h' as string]: q.hue }} aria-hidden="true"><Icon name={q.icon} size={20} /></span>
            <span><b>{q.title}</b><small>{q.sub}</small></span>
          </Link>
        ))}
      </nav>

      {!user.guest && (studying.length > 0 || (fc.ready && fc.gains.length > 0)) && (
        <div className={`dh-grid${studying.length > 0 && fc.ready && fc.gains.length > 0 ? '' : ' one'}`}>
          {studying.length > 0 && <StudyingNow topics={studying} language={language} />}
          {fc.ready && fc.gains.length > 0 && (
            <section className="card dh-gains" aria-labelledby="dh-gains">
              <div className="card-head"><h2 id="dh-gains">Marks to win</h2><Link href="/progress#focus" className="hint">Focus list</Link></div>
              <p className="dh-sub">Topics where getting to about 85% right adds the most to your score.</p>
              <ul className="dh-gain-list">
                {fc.gains.slice(0, 4).map((g) => (
                  <li key={g.topicId}>
                    <span className="dh-gain">+{g.gain >= 1 ? Math.round(g.gain) : g.gain.toFixed(1)}</span>
                    <Link href={`/learn/${g.topicId}`} className="dh-weak-name"><b>{g.name}</b><small>{g.subject} · {g.pct === null ? 'not practised yet' : `${g.pct}% right`}</small></Link>
                    <form action={startTopicQuiz}><input type="hidden" name="topic" value={g.topicId} /><SubmitButton className="btn secondary small" pendingText="…">Quiz</SubmitButton></form>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {factsTopic && factsTopic.cards > 0 && (
        <div className="dh-facts">
          <Suspense fallback={null}><QuickFacts topic={factsTopic} language={language} day={home.today} /></Suspense>
          {earlierTopic && earlierTopic.cards > 0 && earlierTopic.topic_id !== factsTopic.topic_id && <Suspense fallback={null}><QuickFacts topic={earlierTopic} language={language} day={home.today} earlier /></Suspense>}
        </div>
      )}
      {!(factsTopic && factsTopic.cards > 0) && earlierTopic && earlierTopic.cards > 0 && <Suspense fallback={null}><QuickFacts topic={earlierTopic} language={language} day={home.today} earlier /></Suspense>}

      {fc.ready ? (
        <details className="dh-fold" id="forecast">
          <summary><span><b>Full score forecast and your target</b><small>Set a target score, see trade against general, marks by subject and how it is worked out</small></span></summary>
          <ForecastCard f={fc} answered={answered} />
        </details>
      ) : <ForecastCard f={fc} answered={answered} />}
    </div>
  );
}

const QUICK = [
  { href: '/learn', icon: 'book', hue: 220, title: 'Learn', sub: 'Notes, cards and a quiz' },
  { href: '/practice', icon: 'pencil', hue: 160, title: 'Practice', sub: 'By subject or topic' },
  { href: '/qb', icon: 'bookmark', hue: 35, title: 'PYQ Bank', sub: 'Previous year papers' },
  { href: '/progress#mock', icon: 'monitor', hue: 280, title: 'Full mock', sub: '100 questions, 2 hours' },
];

// The one thing to do now, at the top of Home.
function DoNow({ now, language }: { now: Now; language: Lang }) {
  const tone = nowTone(now);
  let title: string, body: string, action: ReactNode;
  if (now.kind === 'resume') {
    const a = now.attempt;
    title = `Finish: ${attemptTitle({ ...a, daily_day: a.daily ? 'today' : null, paper: a.title })}`;
    const all = a.total > 0 && a.answered >= a.total;
    body = all ? `All ${a.total} answered. Submit to see your score.` : `You answered ${a.answered} of ${a.total}. Carry on from there.`;
    action = <Link href={`/test/${a.id}`} className="btn dh-go">{all ? 'Submit your answers' : 'Continue'} <span aria-hidden="true">→</span></Link>;
  } else if (now.kind === 'daily') {
    title = 'Daily challenge';
    body = now.started ? 'You have started today\'s 10 questions. Finish them to keep your streak.' : 'Today\'s 10 questions, about 5 minutes. Same paper for everyone, so you can compare.';
    action = <form action={startDaily}><SubmitButton className="btn dh-go" pendingText="Opening…">{now.started ? 'Continue' : 'Start'} →</SubmitButton></form>;
  } else if (now.kind === 'weak') {
    const t = now.topic;
    title = `Fix a weak topic: ${biText(t.name_en, t.name_hi, language)}`;
    body = `${pctOf(t.correct, t.attempted)}% right in ${t.attempted} answers${now.recent ? ', studied this week' : ''}. ${weightText(t.subject_slug, t.topic_slug)}. A 10-question quiz.`;
    action = <form action={startTopicQuiz}><input type="hidden" name="topic" value={t.topic_id} /><SubmitButton className="btn dh-go" pendingText="Opening…">Start quiz →</SubmitButton></form>;
  } else if (now.kind === 'revise') {
    title = 'Revise what is due';
    body = `${now.due} ${now.due === 1 ? 'item is' : 'items are'} ready. About 10 minutes is enough.`;
    action = <Link href="/revise" className="btn dh-go">Revise <span aria-hidden="true">→</span></Link>;
  } else if (now.kind === 'mock') {
    title = 'Take a full mock';
    body = '100 questions in 2 hours, like the real exam.';
    action = <form action={startFullMock}><SubmitButton className="btn dh-go" pendingText="Opening…">Open the mock →</SubmitButton></form>;
  } else {
    const t = now.topic;
    title = biText(t.name_en, t.name_hi, language);
    body = `${now.planned ? 'Next in your plan' : t.attempted >= 10 ? 'Your biggest chance to gain marks' : 'A good topic to study next'}. ${weightText(t.subject_slug, t.topic_slug)}. ${progressText(t)}.`;
    action = <Link href={`/learn/${t.topic_id}`} className="btn dh-go">Open topic <span aria-hidden="true">→</span></Link>;
  }
  return (
    <div className="dh-now">
      <span className="dh-eyebrow">Do this now <span className={`dh-kind tone-${tone}`}>{TONE_LABEL[tone]}</span></span>
      <h2 id="do-now">{title}</h2>
      <p>{body}</p>
      <div className="dh-now-act">{action}</div>
    </div>
  );
}

// The expected exam score, in the hero. The full forecast folds away lower down.
function ScoreStat({ f, answered }: { f: Forecast; answered: number }) {
  if (!f.ready) {
    const left = Math.max(0, MIN_ANSWERS - answered);
    return (
      <div className="dh-stat">
        <span className="dh-stat-l">Expected score</span>
        <span className="dh-stat-v sm">Soon</span>
        <span className="dh-stat-bar" aria-hidden="true"><i style={{ width: `${Math.min(100, (100 * answered) / MIN_ANSWERS)}%` }} /></span>
        <span className="dh-stat-s">Answer {left} more new {left === 1 ? 'question' : 'questions'} to see it</span>
      </div>
    );
  }
  return (
    <a href="#forecast" className="dh-stat score">
      <span className="dh-stat-l">Expected score</span>
      <span className="dh-stat-v">{f.score}<small>/100</small>{f.change ? <em className={f.change > 0 ? 'up' : 'down'}>{f.change > 0 ? `▲${f.change}` : `▼${-f.change}`}</em> : null}</span>
      <span className="dh-stat-bar range" aria-hidden="true"><b style={{ left: `${f.low}%`, width: `${Math.max(1, f.high - f.low)}%` }} /><i style={{ left: `${f.score}%` }} /></span>
      <span className="dh-stat-s">Likely {f.low} to {f.high}{f.change ? ' · change since last week' : ''}</span>
    </a>
  );
}

// The subject being studied now: every topic in order, what is done, and the next one.
function StudyingNow({ topics, language }: { topics: TopicRow[]; language: Lang }) {
  const s = topics[0];
  const ticked = (t: TopicRow) => t.subtopics > 0 && t.subtopics_done === t.subtopics;
  const done = topics.filter(ticked).length;
  const att = topics.reduce((a, t) => a + t.attempted, 0), cor = topics.reduce((a, t) => a + t.correct, 0);
  const next = topics.find((t) => !ticked(t) && t.attempted < FEW) ?? topics.find((t) => !ticked(t));
  const shown = topics.length > 7 && next ? topics.slice(Math.max(0, Math.min(topics.indexOf(next) - 2, topics.length - 7)), Math.max(0, Math.min(topics.indexOf(next) - 2, topics.length - 7)) + 7) : topics.slice(0, 7);
  return (
    <section className="card dh-studying" aria-labelledby="dh-studying">
      <div className="card-head"><h2 id="dh-studying">Studying now</h2><Link href={`/performance/${s.subject_slug}`} className="hint">Performance</Link></div>
      <p className="dh-sub"><b>{biText(s.subject_en, s.subject_hi, language)}</b> · {done} of {topics.length} topics ticked{att >= FEW ? ` · ${pctOf(cor, att)}% right` : ''}</p>
      <span className="dh-sbar" aria-hidden="true"><i style={{ width: `${Math.round((100 * done) / topics.length)}%` }} /></span>
      <ol className="dh-topics">
        {shown.map((t) => {
          const p = t.attempted >= FEW ? pctOf(t.correct, t.attempted) : null;
          const state = ticked(t) ? 'done' : t === next ? 'next' : t.attempted > 0 ? 'started' : 'todo';
          return (
            <li key={t.topic_id} className={state}>
              <i aria-hidden="true">{state === 'done' ? '✓' : ''}</i>
              <Link href={`/learn/${t.topic_id}`}>{biText(t.name_en, t.name_hi, language)}</Link>
              {state === 'next' ? <span className="dh-tag next">Next</span>
                : p !== null ? <span className={`dh-tag ${p >= 80 ? 'good' : p >= 60 ? 'warn' : 'bad'}`}>{p}%</span>
                : t.attempted > 0 ? <span className="dh-tag">{t.attempted} tried</span> : null}
            </li>
          );
        })}
      </ol>
      {topics.length > shown.length && <Link href="/learn" className="hint dh-more">All {topics.length} topics →</Link>}
    </section>
  );
}

function Todo({ done, title, sub, href }: { done: boolean; title: string; sub: string; href: string }) {
  return (
    <li className={done ? 'done' : ''}>
      <i aria-hidden="true">{done ? '✓' : ''}</i>
      <div><Link href={href} className="todo-link">{title}</Link><small>{done ? 'Done today' : sub}</small></div>
    </li>
  );
}

function Goal({ done, goal, days, today, streak }: { done: number; goal: number; days: string[]; today: string; streak: number }) {
  const pct = Math.min(100, Math.round((100 * done) / goal));
  const C = 2 * Math.PI * 34;
  const base = Date.parse(`${today}T00:00:00Z`);
  const week = Array.from({ length: 7 }, (_, i) => new Date(base - (6 - i) * 86400000)).map((d) => ({ iso: d.toISOString().slice(0, 10), label: d.toLocaleDateString('en-IN', { weekday: 'narrow', timeZone: 'UTC' }) }));
  return (
    <div className="goal-row dh-goal">
      <div className={`dh-goal-ring${pct >= 100 ? ' done' : ''}`} aria-hidden="true">
        <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" className="t" /><circle cx="40" cy="40" r="34" className="f" strokeDasharray={`${(pct / 100) * C} ${C}`} opacity={pct > 0 ? 1 : 0} transform="rotate(-90 40 40)" /></svg>
        <span>{pct >= 100 ? <Icon name="check" size={24} /> : <><b>{pct}</b><small>%</small></>}</span>
      </div>
      <div className="goal-main">
        <div className="goal-line"><b>{done >= goal ? `${done} ${done === 1 ? 'question' : 'questions'} today` : `${done} of ${goal} questions`}</b><span className="muted">{pct >= 100 ? `Daily goal of ${goal} reached ✓` : `${goal - done} to go for your daily goal`}</span></div>
        <details className="goal-edit">
          <summary>Change goal</summary>
          <form action={setDailyGoal} style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <select name="goal" defaultValue={goal} aria-label="Daily goal">{[10, 20, 30, 50, 100].map((n) => <option key={n} value={n}>{n} questions</option>)}</select>
            <SubmitButton className="btn secondary" pendingText="…">Save</SubmitButton>
          </form>
        </details>
      </div>
      <div className="week-mini" role="img" aria-label={`Studied on ${days.length} of the last 7 days. Streak: ${streak} ${streak === 1 ? 'day' : 'days'}`}>
        {week.map((d) => <span key={d.iso} className={`ws-dot${days.includes(d.iso) ? ' on' : ''}${d.iso === today ? ' today' : ''}`}><i>{days.includes(d.iso) ? '✓' : ''}</i><small>{d.label}</small></span>)}
      </div>
    </div>
  );
}

// The topic's shared cards for Quick revision; the list shows five at a time and moves on each time it is opened.
// earlier: a topic from the subject studied before the current one, so it stays fresh.
async function QuickFacts({ topic, language, earlier = false }: { topic: TopicRow; language: Lang; day: string; earlier?: boolean }) {
  const cards = await topicCards(topic.topic_id, topic.name_en);
  return (
    <QuickFactsList
      topicId={topic.topic_id}
      heading={earlier ? 'Keep it fresh' : 'Quick revision'}
      title={`Facts on ${biText(topic.name_en, topic.name_hi, language)}`}
      facts={cards.map((c) => ({ id: c.id, front: <Bi en={c.front_en} hi={c.front_hi} lang={language} />, back: <Bi en={c.back_en} hi={c.back_hi} lang={language} /> }))}
    />
  );
}
