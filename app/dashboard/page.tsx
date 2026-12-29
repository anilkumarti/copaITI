import QuickFactsList from '@/components/QuickFactsList';
import Link from 'next/link';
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
import './do-now.css';
import './home.css';
import { topicCards } from '@/lib/cards';
import { isOptional, shareKey, syllabusProgress, TOPIC_MARKS, weightText } from '@/lib/examWeights';
import { forecast, mockPercent, type ForecastRow } from '@/lib/forecast';
import { COUNTS_FROM } from '@/lib/mocks';
import { greetingNow } from '@/lib/format';
import { currentFirst, currentSubjects, previousSubject, topicToRevise, type Activity } from '@/lib/currentSubject';
import { doNow, nextTopic, planFor, revisionDone, weakTopics, type Now } from '@/lib/home';
import { asLang, Bi, biText, type Lang } from '@/lib/lang';
import { getHome, getMocks, pctOf, progressText, type TopicRow } from '@/lib/overview';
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
  const { data: invites } = user.guest ? { data: 0 } : await createClient().rpc('challenge_invites_count');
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
  const weak = currentFirst(weakTopics(home.topics), current, 3, 2);
  const planTopicToday = plan?.today[0] ? byId.get(plan.today[0].id) : undefined;
  const factsTopic = current.length
    ? topicToRevise(home.topics, current, activity, 'recent', [planTopicToday, nextTopic(home.topics.filter((t) => t.cards > 0), current)].filter((t): t is TopicRow => !!t))
    : planTopicToday ?? nextTopic(home.topics.filter((t) => t.cards > 0), focus);
  const earlierTopic = previous ? topicToRevise(home.topics, [previous], activity, 'earlier') : undefined;
  const fullMocks = mocks.filter((m) => m.answered >= COUNTS_FROM).map((m) => ({ at: m.at, pct: mockPercent(m) }));
  const fc = forecast(rows, TOPIC_MARKS, fullMocks);
  const answered = rows.reduce((a, t) => a + t.n, 0);

  // Today's plan beyond revision and the daily challenge, shown folded on the home page.
  const more: { key: string; done: boolean; title: string; sub: string; href: string }[] = [
    ...(plan?.today ?? []).flatMap((p) => {
      const t = byId.get(p.id);
      return t ? [{ key: p.id, done: p.done, title: biText(t.name_en, t.name_hi, language), sub: `${weightText(t.subject_slug, t.topic_slug)} · notes, cards and a quiz`, href: `/learn/${t.topic_id}` }] : [];
    }),
    ...(plan?.stage === 'last-week' ? LAST_WEEK_PLAN.filter((d) => d.day === plan.daysLeft).map((d) => ({ key: `lw-${d.day}`, done: false, title: d.what, sub: 'Last 7 days: no new topics', href: d.href })) : []),
    ...(plan && plan.mock !== 'done' && plan.stage !== 'last-week' ? [{ key: 'mock', done: false, title: 'Full mock this week', sub: '2 hours. Any day before Sunday ends', href: '/progress#mock' }] : []),
  ];

  return (
    <div className="dash">
      <div className="dh-head">
        <div>
          <h1>{greetingNow()}, {nameOf(user, profile)}</h1>
          <p>{plan && plan.daysLeft !== null && plan.daysLeft >= 0 ? (plan.daysLeft === 0 ? 'Last day of your plan. Good luck.' : `${plan.daysLeft} ${plan.daysLeft === 1 ? 'day' : 'days'} left in your plan`) : 'Here is what to do today.'}</p>
        </div>
        <div className="dh-pills">
          <span className={`dh-pill streak${streak > 0 ? ' on' : ''}`} title={`Best streak: ${home.streak?.best ?? streak} days`}><Icon name="flame" size={16} /> <b>{streak}</b> {streak === 1 ? 'day' : 'days'} streak</span>
          {!user.guest && (rank
            ? <Link href="/leaderboard" className="dh-pill rank"><Icon name="trophy" size={16} /> Rank <b>#{rank.rank}</b> of {rank.of}</Link>
            : <Link href="/leaderboard" className="dh-pill rank"><Icon name="trophy" size={16} /> Leaderboard</Link>)}
        </div>
      </div>

      {error && <div className="notice error" role="alert">{error}</div>}
      {home.announcements.map((a) => <div key={a.id} className="notice announce" role="status"><Icon name="megaphone" size={16} /> {a.message}</div>)}
      {Number(invites) > 0 && <div className="notice info" role="status"><Icon name="trophy" size={16} /> {Number(invites) === 1 ? 'A friend has challenged you.' : `${invites} friends have challenged you.`} <Link href="/challenges?tab=received">Reply now</Link></div>}
      {user.guest && <div className="notice info">You are a guest. Your results stay in this browser only and are lost if you sign out. <Link href="/signup">Create a free account</Link> to keep them.</div>}
      {home.today_answered >= goal && <Celebrate id={`goal-${home.today}`} message="Daily goal reached. Great work!" />}
      {milestone && <Celebrate id={`streak-${milestone}`} message={`${milestone}-day streak!`} />}

      <DoNow now={doNow(home, plan, focus, new Set(rows.filter((t) => t.n_wk !== undefined && t.n > t.n_wk).map((t) => t.topic_id)))} language={language} />
      {!user.guest && rehearsalSoon(rehearsals, Date.now()) && <RehearsalCard list={rehearsals} now={Date.now()} compact />}

      <section className="dh-today" aria-labelledby="dh-today">
        <span className="dh-blob a" aria-hidden="true" /><span className="dh-blob b" aria-hidden="true" />
        <div className="dh-today-card">
        <div className="dh-today-head"><h2 id="dh-today">Today</h2><Link href="/plan" className="dh-link">{plan ? 'See your plan' : 'Make a study plan'} <span aria-hidden="true">→</span></Link></div>
        <Goal done={home.today_answered} goal={goal} days={home.days} today={home.today} streak={streak} />
        {/* Always in view: revision and the daily challenge. The rest of today's plan folds away. */}
        <ul className="todo">
          <Todo done={revisionDone(home.review) && home.review.done_today > 0} title="Revise" sub={home.review.due_questions + home.review.due_cards > 0 ? `${home.review.due_questions + home.review.due_cards} due` : home.review.done_today > 0 ? 'Done for today' : 'Nothing due yet'} href="/revise" />
          {daily && (
            <li className={daily.status === 'submitted' ? 'done' : ''}>
              <i aria-hidden="true">{daily.status === 'submitted' ? '✓' : ''}</i>
              <form action={startDaily}>
                <SubmitButton className="todo-link" pendingText="Opening…">Daily challenge</SubmitButton>
                <small>{daily.status === 'submitted' ? `${daily.correct ?? 0} of ${daily.total} right` : daily.status === 'in_progress' ? 'Started. Finish the 10 questions' : '10 questions, about 5 minutes'}</small>
              </form>
            </li>
          )}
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

      <div className={`dh-grid${!user.guest && weak.length > 0 ? '' : ' one'}`}>
        {!user.guest && <SyllabusCard topics={home.topics} language={language} current={current} />}

        {weak.length > 0 && (
          <section className="card dh-weak" aria-labelledby="dh-weak">
            <div className="card-head"><h2 id="dh-weak">Weak topics</h2><Link href="/progress#weak" className="hint">All weak topics</Link></div>
            <ul className="dh-weak-list">
              {weak.map((t) => {
                const p = pctOf(t.correct, t.attempted);
                return (
                  <li key={t.topic_id}>
                    <span className={`dh-acc ${p < 40 ? 'bad' : 'warn'}`}>{p}%</span>
                    <Link href={`/learn/${t.topic_id}`} className="dh-weak-name"><b>{biText(t.name_en, t.name_hi, language)}</b><small>{t.attempted} answers · {weightText(t.subject_slug, t.topic_slug).toLowerCase()}</small></Link>
                    <form action={startTopicQuiz}><input type="hidden" name="topic" value={t.topic_id} /><SubmitButton className="btn secondary small" pendingText="…">Quiz</SubmitButton></form>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      {factsTopic && factsTopic.cards > 0 && (
        <div className="dh-facts">
          <Suspense fallback={null}><QuickFacts topic={factsTopic} language={language} day={home.today} /></Suspense>
          {earlierTopic && earlierTopic.cards > 0 && earlierTopic.topic_id !== factsTopic.topic_id && <Suspense fallback={null}><QuickFacts topic={earlierTopic} language={language} day={home.today} earlier /></Suspense>}
        </div>
      )}
      {!(factsTopic && factsTopic.cards > 0) && earlierTopic && earlierTopic.cards > 0 && <Suspense fallback={null}><QuickFacts topic={earlierTopic} language={language} day={home.today} earlier /></Suspense>}

      <ForecastCard f={fc} answered={answered} />
    </div>
  );
}

function DoNow({ now, language }: { now: Now; language: Lang }) {
  const tone = nowTone(now);
  let title: string, body: string, action: ReactNode;
  if (now.kind === 'resume') {
    const a = now.attempt;
    title = attemptTitle({ ...a, daily_day: a.daily ? 'today' : null, paper: a.title });
    const all = a.total > 0 && a.answered >= a.total;
    body = all ? `All ${a.total} answered. Submit to see your score.` : `You answered ${a.answered} of ${a.total}. Carry on from there.`;
    action = <Link href={`/test/${a.id}`} className="btn light">{all ? 'Submit your answers' : 'Continue'}</Link>;
  } else if (now.kind === 'daily') {
    title = 'Daily challenge';
    body = now.started ? 'You have started today\'s 10 questions. Finish them to keep your streak.' : 'Today\'s 10 questions, about 5 minutes. Same paper for everyone, so you can compare.';
    action = <form action={startDaily}><SubmitButton className="btn light" pendingText="Opening…">{now.started ? 'Continue' : 'Start'}</SubmitButton></form>;
  } else if (now.kind === 'weak') {
    const t = now.topic;
    title = `Fix a weak topic: ${biText(t.name_en, t.name_hi, language)}`;
    body = `${pctOf(t.correct, t.attempted)}% right in ${t.attempted} answers${now.recent ? ', studied this week' : ''}. ${weightText(t.subject_slug, t.topic_slug)}. A 10-question quiz.`;
    action = <form action={startTopicQuiz}><input type="hidden" name="topic" value={t.topic_id} /><SubmitButton className="btn light" pendingText="Opening…">Start quiz</SubmitButton></form>;
  } else if (now.kind === 'revise') {
    title = 'Revise what is due';
    body = `${now.due} ${now.due === 1 ? 'item is' : 'items are'} ready. About 10 minutes is enough.`;
    action = <Link href="/revise" className="btn light">Revise</Link>;
  } else if (now.kind === 'mock') {
    title = 'Take a full mock';
    body = '100 questions in 2 hours, like the real exam.';
    action = <form action={startFullMock}><SubmitButton className="btn light" pendingText="Opening…">Open the mock</SubmitButton></form>;
  } else {
    const t = now.topic;
    title = biText(t.name_en, t.name_hi, language);
    body = `${now.planned ? 'Next in your plan' : t.attempted >= 10 ? 'Your biggest chance to gain marks' : 'A good topic to study next'}. ${weightText(t.subject_slug, t.topic_slug)}. ${progressText(t)}.`;
    action = <Link href={`/learn/${t.topic_id}`} className="btn light">Open topic</Link>;
  }
  return (
    <section className={`next-step glass tone-${tone}`} aria-labelledby="do-now">
      <div>
        <div className="next-eyebrow">Do this now{!title.toLowerCase().startsWith(TONE_LABEL[tone].toLowerCase()) && <span className="next-kind">{TONE_LABEL[tone]}</span>}</div>
        <h2 className="next-title" id="do-now" style={{ color: 'inherit' }}>{title}</h2>
        <div className="next-body">{body}</div>
      </div>
      <div className="next-actions">{action}</div>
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
        <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" className="t" /><circle cx="40" cy="40" r="34" className="f" strokeDasharray={`${(pct / 100) * C} ${C}`} transform="rotate(-90 40 40)" /></svg>
        <span>{pct >= 100 ? <Icon name="check" size={24} /> : <><b>{pct}</b><small>%</small></>}</span>
      </div>
      <div className="goal-main">
        <div className="goal-line"><b>{done} of {goal} questions</b><span className="muted">{pct >= 100 ? 'Daily goal reached' : `${goal - done} to go for your daily goal`}</span></div>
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
      title={`${earlier ? 'Keep fresh: ' : ''}Facts on ${biText(topic.name_en, topic.name_hi, language)}`}
      facts={cards.map((c) => ({ id: c.id, front: <Bi en={c.front_en} hi={c.front_hi} lang={language} />, back: <Bi en={c.back_en} hi={c.back_hi} lang={language} /> }))}
    />
  );
}

// Weighted syllabus completion from the student's own ticks (same rule as the Syllabus tracker).
// Unfinished topics: two from the subject being studied now (when it has any left), then the biggest elsewhere.
function SyllabusCard({ topics, language, current }: { topics: TopicRow[]; language: Lang; current: string[] }) {
  const done = (t: TopicRow) => t.subtopics > 0 && t.subtopics_done === t.subtopics;
  const p = syllabusProgress(topics.map((t) => ({ subject: t.subject_slug, topic: t.topic_slug, done: done(t) })));
  const subjects = [...new Map(topics.filter((t) => !isOptional(t.subject_slug)).sort((a, b) => Number(b.track === 'trade') - Number(a.track === 'trade') || a.subject_order - b.subject_order).map((t) => [t.subject_slug, t])).values()];
  const left = topics
    .filter((t) => !isOptional(t.subject_slug) && !done(t))
    .sort((a, b) => (p.shares.get(shareKey(b.subject_slug, b.topic_slug))?.share ?? 0) - (p.shares.get(shareKey(a.subject_slug, a.topic_slug))?.share ?? 0));
  const next = currentFirst(left, current, 3, 2);
  const ownFirst = next.some((t) => current.includes(t.subject_id));
  return (
    <div className="card dash-syl">
      <div className="card-head"><h2>Syllabus progress</h2><Link href="/syllabus" className="hint">Open tracker</Link></div>
      <div className="dash-syl-top">
        <span className="dh-syl-ring" style={{ ['--p' as string]: p.pct }} role="progressbar" aria-label="Syllabus completed" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100}><b>{p.pct}%</b></span>
        <span className="muted">completed · {100 - p.pct}% remaining<br />{p.completed} of {p.topics} topics done · {p.topics - p.completed} to go</span>
      </div>
      {next.length > 0 && (
        <div className="mini-list">
          <small className="muted">{ownFirst ? 'Not done yet: your current subject first' : 'Not done yet, biggest first'}</small>
          {next.map((t) => (
            <div key={t.topic_id} className="mini-row">
              <Link href={`/learn/${t.topic_id}`}><b>{biText(t.name_en, t.name_hi, language)}</b><small>{biText(t.subject_en, t.subject_hi, language)} · {weightText(t.subject_slug, t.topic_slug).toLowerCase()}</small></Link>
            </div>
          ))}
        </div>
      )}
      <details className="dash-syl-subjects">
        <summary>Subject-wise progress</summary>
        <ul>
          {subjects.map((t) => {
            const b = p.bySubject.get(t.subject_slug);
            return (
              <li key={t.subject_slug}>
                <span>{biText(t.subject_en, t.subject_hi, language)}</span>
                <span className="bar" aria-hidden="true"><span style={{ width: `${b?.pct ?? 0}%` }} /></span>
                <span className="muted">{b?.pct ?? 0}%</span>
              </li>
            );
          })}
        </ul>
      </details>
    </div>
  );
}
