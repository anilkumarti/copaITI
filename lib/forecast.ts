// Expected exam score out of 100, from the student's own practice and full mocks. No imports, so the tests can run it directly.
//
// How it works (the card's "How this is worked out" says the same in plain words):
// 1. Each topic's share of the paper (lib/examWeights.ts TOPIC_MARKS) is multiplied by the student's accuracy in it.
//    Accuracy uses only the first answer to each question (forecast_data, migration 0059), weighted by how recent it is,
//    so repeats after seeing the answer don't inflate it and last week counts more than two months ago.
//    Accuracy from few answers is pulled toward the student's overall accuracy, so 2 lucky answers don't count as mastery.
// 2. A topic never practised is counted between a blind guess (1 in 4; no negative marking) and the student's usual accuracy.
// 3. Recent full mocks (blank answers counted as guesses, as the student would guess on the day) are a second estimate.
//    The two are combined by how much each can be trusted (inverse-variance weighting).
// 4. The range is an 80% range: it adds the normal day-to-day swing of a 100-question paper to the uncertainty above.

export type ForecastRow = {
  topic_id: string; topic_slug: string; name_en: string;
  subject_id: string; subject_slug: string; subject_en: string;
  n: number; c: number; // first answers, and how many were right
  w: number; wc: number; // the same, weighted by recency
  n_wk?: number; w_wk?: number; wc_wk?: number; // as things stood 7 days ago (absent when unknown)
};
export type MockResult = { at: string; pct: number }; // pct: out of 100, blanks counted as guesses
export type Gain = { topicId: string; subjectId: string; name: string; subject: string; marks: number; pct: number | null; gain: number };
export type SubjectLine = { slug: string; name: string; general: boolean; max: number; expected: number; n: number; pct: number | null };
export type Confidence = 'high' | 'medium' | 'low';
export type Forecast = {
  ready: boolean; // enough answers to say anything
  score: number; low: number; high: number; // low..high is an 80% range
  sd: number;
  confidence: Confidence;
  practice: number; // the estimate from topic accuracy alone
  mock: number | null; // the recency-weighted average of recent full mocks
  mocks: number; // how many full mocks were used
  trade: { expected: number; max: number };
  general: { expected: number; max: number };
  subjects: SubjectLine[]; // biggest share of the paper first
  answered: number; // first answers in all
  unpractised: number; // marks of the paper in topics never practised
  unseen: number; // accuracy assumed for those topics, out of 100
  gains: Gain[]; // where the most marks can be won, best first
  change: number | null; // against the same forecast 7 days ago
  tip: string | null; // the one thing that would make the forecast more reliable
};

export const GUESS = 0.25;
export const GOOD = 0.85; // a realistic accuracy to aim for in a topic
export const PULL = 6; // answers' worth of weight given to the overall accuracy
export const MIN_ANSWERS = 30;
export const HALF_LIFE_DAYS = 30; // also in forecast_data()
export const MOCKS_USED = 5;
export const GENERAL_SUBJECTS = ['general-knowledge', 'basic-computer', 'reasoning', 'maths-science'];
const Z80 = 1.2816; // an 80% two-sided range
const PRACTICE_BIAS = 4; // marks: practice is untimed and topic by topic, so it is never a perfect guide to the paper
const PAPER_SWING = 3; // marks: one paper is easier or harder than another
const UNSEEN_SD = 0.2; // how unsure the accuracy of a never-practised topic is

const round1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const DAY = 86_400_000;

type Estimate = {
  ready: boolean; score: number; sd: number; practice: number; mock: number | null; mocks: number;
  trade: number; tradeMax: number; general: number; generalMax: number;
  answered: number; unpractised: number; unseen: number; subjects: SubjectLine[]; gains: Gain[];
  practiceVar: number; mockVar: number | null;
};

function estimate(rows: ForecastRow[], marks: Record<string, Record<string, number>>, mocks: MockResult[], now: number): Estimate {
  const byKey = new Map(rows.map((r) => [`${r.subject_slug}/${r.topic_slug}`, r]));
  const sumW = rows.reduce((a, r) => a + r.w, 0);
  const sumWC = rows.reduce((a, r) => a + r.wc, 0);
  const answered = rows.reduce((a, r) => a + r.n, 0);
  // Overall accuracy, itself pulled a little toward a middling 50% while there are few answers.
  const overall = (sumWC + 0.5 * PULL) / (sumW + PULL);
  const unseen = GUESS + 0.5 * Math.max(0, overall - GUESS);

  let practice = 0, estVar = 0, dayVar = 0, unpractised = 0;
  let trade = 0, tradeMax = 0, general = 0, generalMax = 0;
  const gains: Gain[] = [];
  const subjects: SubjectLine[] = [];
  for (const [subject, topics] of Object.entries(marks)) {
    const isGeneral = GENERAL_SUBJECTS.includes(subject);
    const line: SubjectLine = { slug: subject, name: subject, general: isGeneral, max: 0, expected: 0, n: 0, pct: null };
    let lineC = 0;
    for (const [topic, m] of Object.entries(topics)) {
      if (!m) continue;
      const r = byKey.get(`${subject}/${topic}`);
      const tried = !!r && r.w > 0;
      const acc = tried ? (r.wc + PULL * overall) / (r.w + PULL) : unseen;
      estVar += m * m * (tried ? (acc * (1 - acc)) / (r.w + PULL) : UNSEEN_SD * UNSEEN_SD);
      dayVar += m * acc * (1 - acc);
      if (!tried) unpractised += m;
      practice += m * acc;
      line.max += m; line.expected += m * acc;
      if (r) { line.name = r.subject_en; line.n += r.n; lineC += r.c; }
      if (isGeneral) { general += m * acc; generalMax += m; } else { trade += m * acc; tradeMax += m; }
      if (r && m >= 1) {
        gains.push({
          topicId: r.topic_id, subjectId: r.subject_id, name: r.name_en, subject: r.subject_en, marks: round1(m),
          pct: r.n > 0 ? Math.round((100 * r.c) / r.n) : null, gain: round1(m * Math.max(0, GOOD - acc)),
        });
      }
    }
    if (line.max > 0) subjects.push({ ...line, max: round1(line.max), expected: round1(line.expected), pct: line.n > 0 ? Math.round((100 * lineC) / line.n) : null });
  }

  const practiceVar = estVar + PRACTICE_BIAS ** 2;
  // Recent full mocks, newest first, weighted by age like the answers are.
  const used = mocks.slice(0, MOCKS_USED);
  let mock: number | null = null, mockVar: number | null = null;
  if (used.length) {
    const ws = used.map((m) => 0.5 ** (Math.max(0, now - Date.parse(m.at)) / DAY / HALF_LIFE_DAYS));
    const W = ws.reduce((a, b) => a + b, 0);
    mock = used.reduce((a, m, i) => a + ws[i] * m.pct, 0) / W;
    const kEff = (W * W) / ws.reduce((a, b) => a + b * b, 0);
    // How much one mock swings: the paper's own day-to-day swing, or what this student's mocks actually show if that is more.
    let perMock = dayVar + PAPER_SWING ** 2;
    if (used.length >= 3) {
      const mean = used.reduce((a, m) => a + m.pct, 0) / used.length;
      perMock = Math.max(perMock, used.reduce((a, m) => a + (m.pct - mean) ** 2, 0) / (used.length - 1));
    }
    mockVar = perMock / kEff;
  }
  const score = mock === null ? practice : (practice / practiceVar + mock / mockVar!) / (1 / practiceVar + 1 / mockVar!);
  const knowVar = mock === null ? practiceVar : 1 / (1 / practiceVar + 1 / mockVar!);
  const sd = Math.sqrt(knowVar + dayVar + PAPER_SWING ** 2);
  // Practice and mocks agree on the paper total; split it between trade and general in the same proportion.
  const k = practice > 0 ? score / practice : 1;
  subjects.sort((a, b) => b.max - a.max);
  return {
    ready: answered >= MIN_ANSWERS || used.length > 0,
    score, sd, practice, mock, mocks: used.length,
    trade: trade * k, tradeMax, general: general * k, generalMax,
    answered, unpractised, unseen, subjects, practiceVar, mockVar,
    gains: gains.filter((g) => g.gain >= 0.3).sort((a, b) => b.gain - a.gain),
  };
}

export function forecast(
  rows: ForecastRow[],
  marks: Record<string, Record<string, number>>,
  mocks: MockResult[], // newest first
  now = Date.now(),
): Forecast {
  const e = estimate(rows, marks, mocks, now);
  const score = clamp(e.score);
  const half = Z80 * e.sd;

  // The same forecast as it stood a week ago, when the week-old figures are known.
  let change: number | null = null;
  if (rows.every((r) => r.n_wk !== undefined)) {
    const weekAgo = now - 7 * DAY;
    const old = estimate(
      rows.map((r) => ({ ...r, n: r.n_wk ?? 0, c: 0, w: r.w_wk ?? 0, wc: r.wc_wk ?? 0 })),
      marks, mocks.filter((m) => Date.parse(m.at) < weekAgo), weekAgo,
    );
    if (old.answered >= MIN_ANSWERS) change = score - clamp(old.score);
  }

  // Confidence needs both a narrow range and enough real evidence behind it.
  const confidence: Confidence = e.sd <= 6.8 && e.mocks >= 2 && e.answered >= 300 ? 'high'
    : e.sd <= 8.5 && (e.answered >= 150 || e.mocks >= 1) ? 'medium' : 'low';
  let tip: string | null = null;
  if (e.mocks === 0) tip = 'Take a full mock. It is the best single guide to your real score.';
  else if (e.unpractised >= 8) tip = `About ${Math.round(e.unpractised)} marks are in topics you have not practised yet. A short quiz in each makes the forecast sharper.`;
  else if (e.mocks < 3) tip = `Take ${3 - e.mocks} more full ${3 - e.mocks === 1 ? 'mock' : 'mocks'}. Three recent mocks make the forecast much steadier.`;
  else if (e.answered < 300) tip = 'Keep practising new questions. More answers make the forecast steadier.';

  return {
    ready: e.ready,
    score, low: clamp(e.score - half), high: clamp(e.score + half), sd: round1(e.sd), confidence,
    practice: clamp(e.practice), mock: e.mock === null ? null : clamp(e.mock), mocks: e.mocks,
    trade: { expected: Math.round(e.trade), max: Math.round(e.tradeMax) },
    general: { expected: Math.round(e.general), max: Math.round(e.generalMax) },
    subjects: e.subjects,
    answered: e.answered,
    unpractised: round1(e.unpractised), unseen: Math.round(100 * e.unseen),
    gains: e.gains, change, tip,
  };
}

/** A full mock as the forecast counts it: out of 100 with no negative marking, blank answers counted as guesses. */
export function mockPercent(m: { trade: number; general: number; trade_total: number; general_total: number; blank: number }): number {
  const total = m.trade_total + m.general_total;
  return total > 0 ? (100 * (m.trade + m.general + GUESS * Math.max(0, m.blank))) / total : 0;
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
