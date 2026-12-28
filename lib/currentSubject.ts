// What the student is studying now, so Home can put it first.
// Current: the "Currently studying" choice on the profile; with none chosen, the subjects with the most
// new answers in the last 7 days (at least a few), else the subjects practised today.
// Previous: the subject studied most before the last 7 days (recent weeks count more), if it is not current.
// Kept free of app imports so the tests can load it directly.

export type StudyTopic = { topic_id: string; subject_id: string };
// Per topic: first answers in the last 7 days, and the recency-weighted first answers from before that.
export type Activity = { recent: number; earlier: number };

export const RECENT_ENOUGH = 5; // new answers in a week that make a subject "current" when none is chosen

export function currentSubjects(topics: StudyTopic[], focus: string[], activity: Map<string, Activity> | null, todayTopics: string[] = []): string[] {
  const ids = new Set(topics.map((t) => t.subject_id));
  const chosen = focus.filter((id) => ids.has(id));
  if (chosen.length) return chosen;
  const bySubject = new Map<string, number>();
  for (const t of topics) {
    const n = activity?.get(t.topic_id)?.recent ?? 0;
    if (n > 0) bySubject.set(t.subject_id, (bySubject.get(t.subject_id) ?? 0) + n);
  }
  const top = [...bySubject].filter(([, n]) => n >= RECENT_ENOUGH).sort((a, b) => b[1] - a[1]);
  if (top.length) return top.slice(0, 2).map(([id]) => id);
  const subjectOf = new Map(topics.map((t) => [t.topic_id, t.subject_id]));
  return [...new Set(todayTopics.map((id) => subjectOf.get(id)).filter((s): s is string => !!s))].slice(0, 2);
}

export function previousSubject(topics: StudyTopic[], current: string[], activity: Map<string, Activity> | null): string | null {
  const bySubject = new Map<string, number>();
  for (const t of topics) {
    if (current.includes(t.subject_id)) continue;
    const w = activity?.get(t.topic_id)?.earlier ?? 0;
    if (w > 0) bySubject.set(t.subject_id, (bySubject.get(t.subject_id) ?? 0) + w);
  }
  const top = [...bySubject].sort((a, b) => b[1] - a[1])[0];
  return top && top[1] >= 1 ? top[0] : null;
}

/** Up to `max` items: `mine` of them from the current subjects (when there are enough), the rest from anywhere, order kept. */
export function currentFirst<T extends { subject_id: string }>(list: T[], current: string[], max: number, mine: number): T[] {
  if (!current.length) return list.slice(0, max);
  const own = list.filter((t) => current.includes(t.subject_id)).slice(0, mine);
  const rest = list.filter((t) => !own.includes(t)).slice(0, max - own.length);
  return [...own, ...rest];
}

/** The topic to revise from a set of subjects: the one studied most recently, else the first of the fallback order. */
export function topicToRevise<T extends StudyTopic & { cards: number }>(topics: T[], subjects: string[], activity: Map<string, Activity> | null, key: 'recent' | 'earlier', fallback: T[] = []): T | undefined {
  const pool = topics.filter((t) => t.cards > 0 && subjects.includes(t.subject_id));
  const score = (t: T) => activity?.get(t.topic_id)?.[key] ?? 0;
  const best = [...pool].sort((a, b) => score(b) - score(a))[0];
  if (best && score(best) > 0) return best;
  return fallback.find((t) => t.cards > 0 && subjects.includes(t.subject_id)) ?? pool[0];
}

/** The topic in these subjects the student answered most in the last 7 days, among those that pass `ok`; none if no answers. */
export function recentTopic<T extends StudyTopic>(topics: T[], subjects: string[], activity: Map<string, Activity> | null, ok: (t: T) => boolean = () => true): T | undefined {
  const score = (t: T) => activity?.get(t.topic_id)?.recent ?? 0;
  const best = topics.filter((t) => subjects.includes(t.subject_id) && ok(t)).sort((a, b) => score(b) - score(a))[0];
  return best && score(best) > 0 ? best : undefined;
}
