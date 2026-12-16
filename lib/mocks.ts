// What full mocks say about the student. Only real results are shown: no invented "readiness" percentage.
export type MockSubject = { id: string; name: string; track: string; correct: number; total: number };
export type Mock = {
  id: string; at: string; score: number; max: number; sec: number | null; blank: number; answered: number;
  trade: number; trade_total: number; general: number; general_total: number; subjects: MockSubject[];
};

export const COUNTS_FROM = 50; // a mock with fewer answers was abandoned, and says nothing
const outOf100 = (m: Mock) => (m.max > 0 ? Math.round((100 * Math.max(0, m.score)) / m.max) : 0);
const mean = (list: number[]) => Math.round(list.reduce((a, b) => a + b, 0) / list.length);

export type MockSummary = {
  scores: { id: string; at: string; score: number }[]; // counted mocks, oldest first
  average: number | null; // of the last three, once there are two
  of: number; // how many mocks that average is from
  change: number | null; // against the up to three mocks before those
  skipped: number;
  trade: { correct: number; total: number } | null;
  general: { correct: number; total: number } | null;
  weakest: (MockSubject & { pct: number })[]; // lowest first, over the same mocks
};

/** @param mocks newest first */
export function summariseMocks(mocks: Mock[]): MockSummary {
  const real = mocks.filter((m) => m.answered >= COUNTS_FROM);
  const last = real.slice(0, 3);
  const before = real.slice(3, 6);
  const enough = real.length >= 2;
  const average = enough ? mean(last.map(outOf100)) : null;
  const subjects = new Map<string, MockSubject>();
  for (const s of last.flatMap((m) => m.subjects)) {
    const sum = subjects.get(s.id) ?? { ...s, correct: 0, total: 0 };
    sum.correct += s.correct;
    sum.total += s.total;
    subjects.set(s.id, sum);
  }
  const add = (a: 'trade' | 'general') => ({
    correct: mean(last.map((m) => m[a])),
    total: mean(last.map((m) => (a === 'trade' ? m.trade_total : m.general_total))),
  });
  return {
    scores: [...real].reverse().map((m) => ({ id: m.id, at: m.at, score: outOf100(m) })),
    average,
    of: last.length,
    change: average !== null && before.length ? average - mean(before.map(outOf100)) : null,
    skipped: mocks.length - real.length,
    trade: last.length ? add('trade') : null,
    general: last.length ? add('general') : null,
    weakest: [...subjects.values()].map((s) => ({ ...s, pct: Math.round((100 * s.correct) / s.total) })).sort((a, b) => a.pct - b.pct || b.total - a.total),
  };
}

const WORDS = ['', 'one', 'two', 'three'];

// The headline, in words a student can check against their own tests.
export function mockHeadline(s: MockSummary): string {
  if (s.average !== null) return `Your last ${WORDS[s.of]} mocks averaged ${s.average}`;
  if (s.scores.length === 1) return `You scored ${s.scores[0].score} in your first full mock`;
  return 'Take a full mock to see where you stand';
}
