// The next question still to answer after the one at `from`, going round to the start. -1 when all are answered.
export function nextOpen(qs: { correct_key: string | null }[], from: number): number {
  for (let i = 1; i <= qs.length; i++) {
    const j = (from + i) % qs.length;
    if (!qs[j].correct_key) return j;
  }
  return -1;
}

// Exam pace: the real paper is 100 questions in 2 hours.
export const PACE_SECONDS = 72;

export type Every = 'visit' | '3h' | 'day';

// Whether the set should open by itself now. `last` is when it last did (ms, as text), or null.
// 'visit' is kept per tab, so the caller stores it for the tab only and any earlier value means "already opened".
export function dueToOpen(every: Every, last: string | null, now: number): boolean {
  const t = Number(last);
  if (!last || !Number.isFinite(t)) return true;
  if (every === 'visit') return false;
  if (every === '3h') return now - t >= 3 * 60 * 60 * 1000;
  return new Date(t).toDateString() !== new Date(now).toDateString();
}

// Why a question is in the set, shown beside it.
export function whyPicked(q: { mistake: boolean; check?: boolean; review?: boolean; seen: boolean; topic_pct: number | null }): { kind: 'mistake' | 'check' | 'review' | 'new' | 'seen'; label: string; title: string } {
  const pct = q.topic_pct == null ? '' : ` You get ${q.topic_pct}% right in this topic.`;
  if (q.mistake) return { kind: 'mistake', label: 'Mistake to fix', title: `Your last answer to this was wrong.${pct}` };
  if (q.check) return { kind: 'check', label: 'Check again', title: `You fixed this mistake before. Answer it right again to show it has stuck.${pct}` };
  if (q.review) return { kind: 'review', label: 'Was unsure', title: `Last time you guessed or were unsure.${pct}` };
  if (!q.seen) return { kind: 'new', label: q.topic_pct == null ? 'New' : `New · ${q.topic_pct}%`, title: `A question you have not seen yet.${pct}` };
  return { kind: 'seen', label: 'Seen before', title: `You answered this a while ago.${pct}` };
}

type Answered = { topic_id: string; topic_en: string; topic_hi: string | null; picked: string | null; correct_key: string | null; mistake: boolean };

// The score by topic at the end of a set (weakest first), and how many old mistakes were answered right this time.
export function setSummary(qs: Answered[]) {
  const by = new Map<string, { id: string; name: string; name_hi: string | null; right: number; total: number }>();
  let right = 0;
  let fixed = 0;
  for (const q of qs) {
    const ok = !!q.correct_key && q.picked === q.correct_key;
    if (ok) right++;
    if (ok && q.mistake) fixed++;
    const t = by.get(q.topic_id) ?? { id: q.topic_id, name: q.topic_en, name_hi: q.topic_hi, right: 0, total: 0 };
    t.total++;
    if (ok) t.right++;
    by.set(q.topic_id, t);
  }
  const topics = [...by.values()].sort((a, b) => a.right / a.total - b.right / b.total || b.total - a.total || a.name.localeCompare(b.name));
  return { total: qs.length, right, fixed, topics };
}
