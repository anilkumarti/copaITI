// Expected exam score out of 100, from the student's own practice and full mocks. No imports, so the tests can run it directly.
// Each topic's share of the paper (lib/examWeights.ts TOPIC_MARKS) is multiplied by the student's accuracy in it.
// A topic never practised counts as a guess: the exam has no negative marking, so a blind answer is right 1 time in 4.
// Accuracy from few answers is pulled toward the student's overall accuracy, so 2 lucky answers don't count as mastery.

export type ForecastRow = {
  topic_id: string; topic_slug: string; name_en: string;
  subject_id: string; subject_slug: string; subject_en: string;
  attempted: number; correct: number;
};
export type Gain = { topicId: string; subjectId: string; name: string; subject: string; marks: number; pct: number | null; gain: number };
export type Forecast = {
  ready: boolean; // enough answers to say anything
  score: number; low: number; high: number;
  practice: number; // the part from topic accuracy alone
  mock: number | null; // average of recent full mocks, out of 100
  unpractised: number; // marks of the paper in topics never practised
  gains: Gain[]; // where the most marks can be won, best first
};

export const GUESS = 0.25;
export const GOOD = 0.85; // a realistic accuracy to aim for in a topic
const PULL = 6; // answers' worth of weight given to the overall accuracy
export const MIN_ANSWERS = 30;

const round1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function forecast(
  rows: ForecastRow[],
  marks: Record<string, Record<string, number>>,
  mock: { average: number | null; count: number },
): Forecast {
  const byKey = new Map(rows.map((r) => [`${r.subject_slug}/${r.topic_slug}`, r]));
  const totalA = rows.reduce((a, r) => a + r.attempted, 0);
  const totalC = rows.reduce((a, r) => a + r.correct, 0);
  const overall = totalA ? totalC / totalA : GUESS;

  let practice = 0;
  let unpractised = 0;
  const gains: Gain[] = [];
  for (const [subject, topics] of Object.entries(marks)) {
    for (const [topic, m] of Object.entries(topics)) {
      if (!m) continue;
      const r = byKey.get(`${subject}/${topic}`);
      const tried = r && r.attempted > 0;
      const acc = tried ? (r.correct + PULL * overall) / (r.attempted + PULL) : GUESS;
      if (!tried) unpractised += m;
      practice += m * acc;
      if (r && m >= 1) {
        gains.push({
          topicId: r.topic_id, subjectId: r.subject_id, name: r.name_en, subject: r.subject_en, marks: round1(m),
          pct: tried ? Math.round((100 * r.correct) / r.attempted) : null, gain: round1(m * Math.max(0, GOOD - acc)),
        });
      }
    }
  }

  const avg = mock.count > 0 ? mock.average : null;
  const mix = avg === null ? 0 : mock.count >= 2 ? 0.6 : 0.4;
  const score = avg === null ? practice : mix * avg + (1 - mix) * practice;
  const spread = (totalA < 150 ? 12 : totalA < 500 ? 8 : 5) - (mock.count >= 2 ? 2 : 0);
  return {
    ready: totalA >= MIN_ANSWERS || mock.count > 0,
    score: clamp(score), low: clamp(score - spread), high: clamp(score + spread),
    practice: clamp(practice), mock: avg, unpractised: round1(unpractised),
    gains: gains.filter((g) => g.gain >= 0.3).sort((a, b) => b.gain - a.gain),
  };
}

/** The fewest top topics whose gains add up to the marks still needed (or all of them, if they don't). */
export function closeGap(gains: Gain[], needed: number): { topics: Gain[]; covers: boolean } {
  if (needed <= 0) return { topics: [], covers: true };
  const out: Gain[] = [];
  let sum = 0;
  for (const g of gains) {
    out.push(g);
    sum += g.gain;
    if (sum >= needed || out.length === 5) break;
  }
  return { topics: out, covers: sum >= needed };
}
