// Sums for the insights on /challenges. Only type imports, so the tests can run it directly.
import type { ChallengeRow } from './challenges.ts';

/** One finished challenge on the score chart: both scores as a % of the test's marks. */
export type TrendPoint = { id: string; title: string; date: string; me: number; them: number; out: 'Won' | 'Lost' | 'Draw' };

/** Finished challenges where both scores are known, oldest first, the last `limit` of them. */
export function scoreTrend(rows: ChallengeRow[], limit = 15): TrendPoint[] {
  const pct = (s: number, max: number) => Math.max(0, Math.min(100, Math.round((100 * s) / max)));
  return rows
    .filter((r) => r.status === 'completed' && r.me?.score != null && r.them?.score != null && (r.me?.max ?? 0) > 0)
    .sort((a, b) => (a.completed_at ?? a.created_at).localeCompare(b.completed_at ?? b.created_at))
    .slice(-limit)
    .map((r) => {
      const max = r.me!.max as number;
      return {
        id: r.id, title: r.title, date: r.completed_at ?? r.created_at,
        me: pct(r.me!.score as number, max), them: pct(r.them!.score as number, max),
        out: r.decided_by === 'draw' ? 'Draw' : r.won ? 'Won' : 'Lost',
      };
    });
}

/** A row from challenge_insights(): correct answers on the same questions for the student and their opponents. */
export type InsightLine = { subject_id: string; subject: string; track: string; topic_id: string; topic: string; n: number; mine: number; theirs: number };
export type SubjectLine = { id: string; name: string; n: number; me: number; them: number };
export type TopicGap = { id: string; name: string; subject: string; n: number; me: number; them: number; gap: number };

const pctOf = (a: number, n: number) => (n > 0 ? Math.round((100 * a) / n) : 0);

/** Accuracy by subject for both sides, most questions first. */
export function bySubjectLines(lines: InsightLine[]): SubjectLine[] {
  const m = new Map<string, { id: string; name: string; n: number; mine: number; theirs: number }>();
  for (const l of lines) {
    const s = m.get(l.subject_id) ?? { id: l.subject_id, name: l.subject, n: 0, mine: 0, theirs: 0 };
    s.n += l.n; s.mine += l.mine; s.theirs += l.theirs;
    m.set(l.subject_id, s);
  }
  return [...m.values()].sort((a, b) => b.n - a.n).map((s) => ({ id: s.id, name: s.name, n: s.n, me: pctOf(s.mine, s.n), them: pctOf(s.theirs, s.n) }));
}

/**
 * Topics with at least `min` questions, split into where the student is ahead and where opponents are ahead,
 * biggest gaps first. Equal topics are left out.
 */
export function topicGaps(lines: InsightLine[], min = 3, take = 4): { ahead: TopicGap[]; behind: TopicGap[] } {
  const all = lines.filter((l) => l.n >= min).map((l) => {
    const me = pctOf(l.mine, l.n), them = pctOf(l.theirs, l.n);
    return { id: l.topic_id, name: l.topic, subject: l.subject, n: l.n, me, them, gap: me - them };
  });
  return {
    ahead: all.filter((t) => t.gap > 0).sort((a, b) => b.gap - a.gap || b.n - a.n).slice(0, take),
    behind: all.filter((t) => t.gap < 0).sort((a, b) => a.gap - b.gap || b.n - a.n).slice(0, take),
  };
}

/** The current run of wins (positive) or losses (negative), newest first; draws end a run. */
export function streak(points: TrendPoint[]): number {
  let n = 0;
  for (let i = points.length - 1; i >= 0; i--) {
    const o = points[i].out;
    if (o === 'Draw') break;
    if (n === 0) n = o === 'Won' ? 1 : -1;
    else if ((n > 0) === (o === 'Won')) n += n > 0 ? 1 : -1;
    else break;
  }
  return n;
}
