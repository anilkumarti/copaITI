import Link from 'next/link';
import { savePlan, stopPlan } from '@/app/actions';
import SubmitButton from '@/components/SubmitButton';
import { marksLabel, topicMarks } from '@/lib/examWeights';
import { planFor } from '@/lib/home';
import { asLang, biText } from '@/lib/lang';
import { getHome, progressText, type TopicRow } from '@/lib/overview';
import { LAST_WEEK_PLAN, TOPIC_MINUTES, type Plan } from '@/lib/plan';
import { getProfile, requireUser } from '@/lib/session';

export const metadata = { title: 'Study plan' };

const MINUTES = [[30, '30 minutes'], [45, '45 minutes'], [60, '1 hour'], [90, '1 hour 30 minutes'], [120, '2 hours'], [180, '3 hours']] as const;
const SHOWN_DAYS = 7;

const dayLabel = (today: string, n: number) =>
  n === 1 ? 'Tomorrow' : new Date(Date.parse(`${today}T00:00:00Z`) + n * 86400000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

export default async function PlanPage(props: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { error, ok } = await props.searchParams;
  await requireUser();
  const [home, profile] = await Promise.all([getHome(), getProfile()]);
  if (!home) return null;
  const plan = profile?.plan_minutes ? planFor(home, profile.plan_minutes, profile.target_date) : null;
  const language = asLang(profile?.language);
  const byId = new Map(home.topics.map((t) => [t.topic_id, t]));
  const form = <PlanForm today={home.today} minutes={profile?.plan_minutes ?? 60} target={profile?.target_date ?? null} button={plan ? 'Update plan' : 'Make my plan'} />;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Study plan</h1>
          <div className="sub">{plan ? planLine(plan) : 'Tell us your date and your time. Topics that bring the most marks come first.'}</div>
        </div>
      </div>
      {error && <div className="notice error" role="alert">{error}</div>}
      {ok && <div className="notice ok" role="status">{ok}</div>}

      {!plan && <div className="card">{form}</div>}
      {plan?.stage === 'over' && <div className="notice info">Your exam date has passed. Set a new date below to carry on.</div>}
      {plan && plan.lateCount > 0 && (
        <div className="notice info">
          {plan.lateCount} {plan.lateCount === 1 ? 'topic does' : 'topics do'} not fit before your last week at this pace. {plan.minutesNeeded && plan.minutesNeeded <= 240 ? `About ${plan.minutesNeeded} minutes a day would fit them all.` : 'That is fine: the plan puts the topics with the most marks first.'}
        </div>
      )}

      {plan?.stage === 'last-week' && <LastWeek daysLeft={plan.daysLeft ?? 0} />}

      {plan && plan.stage !== 'last-week' && plan.stage !== 'over' && (
        <div className="card">
          <div className="card-head"><h2>Next 7 days</h2><span className="hint">{plan.covered} of {plan.total} topics covered</span></div>
          <ol className="plan-days">
            <li className="now"><b>Today</b><Topics list={plan.today.map((t) => ({ ...t, topic: byId.get(t.id) }))} language={language} empty="Every topic is covered. Use today for a mock." /></li>
            {Array.from({ length: SHOWN_DAYS - 1 }, (_, i) => i + 1).map((d) => {
              const list = plan.ahead.filter((a) => a.day === d).map((a) => ({ id: a.id, done: false, topic: byId.get(a.id) }));
              return list.length > 0 && <li key={d}><b>{dayLabel(home.today, d)}</b><Topics list={list} language={language} empty="" /></li>;
            })}
          </ol>
          <p className="muted" style={{ marginBottom: 0 }}>
            Every day also has revision first. {plan.mock === 'done' ? 'This week’s mock is done.' : <>Take <Link href="/practice#mock">one full mock</Link> this week.</>} If you miss a day, its topics move to the next one.
          </p>
        </div>
      )}

      {plan && (
        <details className="plain-fold">
          <summary>How this plan is made</summary>
          <p>Each topic takes about {TOPIC_MINUTES} minutes: read the note, go through the cards and take a 10-question quiz. Two thirds of your time goes to topics and one third to revision and tests.</p>
          <p>Topics are ordered by the marks you can still gain, using the 2024 papers and your own results. A topic counts as covered at 80% in 10 or more answers, or when you tick all its parts in the syllabus tracker. The last 7 days have no new topics.</p>
        </details>
      )}
      {plan && (
        <details className="plain-fold" open={plan.stage === 'over'}>
          <summary>Change your date or time</summary>
          {form}
          <form action={stopPlan} style={{ marginTop: 12 }}><SubmitButton className="btn ghost" pendingText="…">Stop using a plan</SubmitButton></form>
        </details>
      )}
    </>
  );
}

function planLine(p: Plan): string {
  if (p.daysLeft === null) return `${p.covered} of ${p.total} topics covered.`;
  if (p.daysLeft < 0) return 'Your date has passed.';
  if (p.daysLeft === 0) return 'Today is the day. Good luck.';
  return `${p.daysLeft} ${p.daysLeft === 1 ? 'day' : 'days'} left. ${p.stage === 'last-week' ? 'No new topics now.' : `${p.perDay} ${p.perDay === 1 ? 'topic' : 'topics'} a day.`}`;
}

function Topics({ list, language, empty }: { list: { id: string; done: boolean; topic?: TopicRow }[]; language: ReturnType<typeof asLang>; empty: string }) {
  if (list.length === 0) return <span className="muted">{empty}</span>;
  return (
    <div className="mini-list">
      {list.map(({ id, done, topic: t }) => t && (
        <div className="mini-row" key={id}>
          <Link href={`/learn/${id}`}><b>{done && '✓ '}{biText(t.name_en, t.name_hi, language)}</b><small>{marksLabel(topicMarks(t.subject_slug, t.topic_slug))} · {done ? 'studied today' : progressText(t).toLowerCase()}</small></Link>
        </div>
      ))}
    </div>
  );
}

function LastWeek({ daysLeft }: { daysLeft: number }) {
  return (
    <div className="card">
      <div className="card-head"><h2>Last 7 days</h2><span className="hint">Two mocks, then only what you have studied</span></div>
      <ol className="plan-days">
        {LAST_WEEK_PLAN.map((d) => (
          <li key={d.day} className={d.day === daysLeft ? 'now' : d.day > daysLeft ? 'past' : ''}>
            <b>{d.day === daysLeft ? 'Today' : `${d.day} ${d.day === 1 ? 'day' : 'days'} left`}</b>
            <span>{d.what}</span>
            {d.day <= daysLeft && <Link href={d.href} className="btn secondary">{d.action}</Link>}
          </li>
        ))}
      </ol>
    </div>
  );
}

function PlanForm({ today, minutes, target, button }: { today: string; minutes: number; target: string | null; button: string }) {
  return (
    <form action={savePlan} className="plan-choices">
      <label className="field">
        Your exam date, if you know it
        <input type="date" name="target_date" min={today} defaultValue={target && target >= today ? target : ''} />
      </label>
      <label className="field">
        Time you can study each day
        <select name="minutes" defaultValue={minutes}>{MINUTES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      </label>
      <div><SubmitButton className="btn" pendingText="Making your plan…">{button}</SubmitButton></div>
      <div>
        <p className="muted" style={{ margin: '4px 0 8px' }}>No date yet? Plan to finish the syllabus in:</p>
        <div className="plan-presets">{[30, 60, 90].map((n) => <SubmitButton key={n} className="btn secondary" name="preset" value={String(n)} pendingText="…">{n} days</SubmitButton>)}</div>
      </div>
    </form>
  );
}
