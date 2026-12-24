import { topicMarks } from '@/lib/examWeights';
import { FEW, pctOf, type HomeData, type TopicRow } from '@/lib/overview';
import { buildPlan, isCovered, gain, type Plan, type PlanTopic } from '@/lib/plan';

export const planTopic = (t: TopicRow): PlanTopic => ({
  id: t.topic_id, attempted: t.attempted, correct: t.correct, subtopics: t.subtopics, subtopicsDone: t.subtopics_done, marks: topicMarks(t.subject_slug, t.topic_slug),
});

export function planFor(home: HomeData, minutes: number, target: string | null): Plan {
  return buildPlan({
    today: home.today, target, minutes, topics: home.topics.map(planTopic), doneToday: home.today_topics,
    mocksThisWeek: home.mocks.week, mockToday: home.mocks.today > 0,
  });
}

// Topics with enough answers to judge and under 80%, the most marks to gain first.
export const weakTopics = (topics: TopicRow[]) =>
  topics.filter((t) => t.attempted >= FEW && pctOf(t.correct, t.attempted) < 80).sort((a, b) => gain(planTopic(b)) - gain(planTopic(a)));

// The best topic to open when there is no plan: the student's own subjects first, then by marks to gain.
export const nextTopic = (topics: TopicRow[], focus: string[]) =>
  topics
    .filter((t) => topicMarks(t.subject_slug, t.topic_slug) > 0 && !isCovered(planTopic(t)))
    .sort((a, b) => Number(focus.includes(b.subject_id)) - Number(focus.includes(a.subject_id)) || gain(planTopic(b)) - gain(planTopic(a)))[0] as TopicRow | undefined;

export const REVISED_ENOUGH = 10; // items revised in a day that count as today's revision
export const revisionDone = (r: HomeData['review']) => r.done_today >= REVISED_ENOUGH || r.due_questions + r.due_cards === 0;

export type Now =
  | { kind: 'resume'; attempt: NonNullable<HomeData['open_attempt']> }
  | { kind: 'daily'; started: boolean }
  | { kind: 'weak'; topic: TopicRow; recent: boolean }
  | { kind: 'revise'; due: number }
  | { kind: 'topic'; topic: TopicRow; planned: boolean }
  | { kind: 'mock' };

// Weak topics the student has studied, the ones practised recently first, then the most marks to gain.
export const weakStudied = (topics: TopicRow[], recent: Set<string>) =>
  weakTopics(topics).sort((a, b) => Number(recent.has(b.topic_id)) - Number(recent.has(a.topic_id)));

// The one thing to do now, as a daily routine: each step gives way to the next once it is done today.
// Unfinished test, daily challenge, a quiz on a weak topic already studied, revision, then the plan.
export function doNow(home: HomeData, plan: Plan | null, focus: string[], recent: Set<string> = new Set()): Now {
  if (home.open_attempt) return { kind: 'resume', attempt: home.open_attempt };
  if (home.daily && home.daily.status !== 'submitted') return { kind: 'daily', started: home.daily.status === 'in_progress' };
  const weak = weakStudied(home.topics, recent);
  const practisedToday = new Set(home.today_topics.filter((t) => t.n > 0).map((t) => t.topic_id));
  if (weak.length > 0 && !weak.some((t) => practisedToday.has(t.topic_id))) return { kind: 'weak', topic: weak[0], recent: recent.has(weak[0].topic_id) };
  if (!revisionDone(home.review)) return { kind: 'revise', due: home.review.due_questions + home.review.due_cards };
  const byId = new Map(home.topics.map((t) => [t.topic_id, t]));
  const planned = plan?.today.find((t) => !t.done);
  if (plan?.mock === 'today') return { kind: 'mock' };
  if (planned && byId.has(planned.id)) return { kind: 'topic', topic: byId.get(planned.id)!, planned: true };
  const next = nextTopic(home.topics, focus);
  return next ? { kind: 'topic', topic: next, planned: false } : { kind: 'mock' };
}
