// Subject performance: turns subject_performance() (migration 0060) into the report on /performance/[subject].
// No imports, so the tests can run it directly. Works for any subject; nothing here is specific to Computer hardware.
//
// Definitions used on the page:
//   Accuracy    = right ÷ answered. Skipped questions are not in it.
//   Score       = marks obtained ÷ marks available, in the tests as they were marked (negative marking included where the test had it).
//   Completion  = answered ÷ questions shown.
// Overall question counts count each question once, by its latest answer, so a question seen in three tests is not counted three times.
// Score, marks and the test list use every test as it was taken.

export type PerfTopic = { id: string; slug: string; name_en: string; name_hi: string | null };
export type PerfTest = {
  id: string; at: string; track: string; mode: string; purpose: string | null; daily_day: string | null; batch: number | null;
  negative: boolean; sec: number | null; paper: string | null; topic: string | null; subject: string | null; all_q: number;
};
/** [test, question, topic, difficulty, state (0 skipped, 1 wrong, 2 right), confidence (0 none, 1 sure, 2 unsure, 3 guessed), marks, negative, ms] */
export type PerfAnswer = [number, number, number, number, 0 | 1 | 2, 0 | 1 | 2 | 3, number, number, number];
export type PerfMistake = {
  q: number; t: number; wrong: number; seen: number; guessed: number; last_wrong: string | null;
  stem: string; options: { key: string; en: string }[]; correct: string; explanation: string | null; chosen: string | null; latest_ok: boolean;
};
export type PerfData = {
  subject: { id: string; slug: string; name_en: string; name_hi: string | null; track: string };
  topics: PerfTopic[]; tests: PerfTest[]; answers: PerfAnswer[]; mistakes: PerfMistake[];
};

export type Range = '7d' | '30d' | '90d' | 'all';
export const RANGES: { key: Range; label: string; days: number | null }[] = [
  { key: '7d', label: 'Last 7 days', days: 7 }, { key: '30d', label: 'Last 30 days', days: 30 },
  { key: '90d', label: 'Last 3 months', days: 90 }, { key: 'all', label: 'All time', days: null },
];
export const asRange = (v: string | undefined): Range => (RANGES.some((r) => r.key === v) ? (v as Range) : 'all');
export const LEVEL_NAMES = ['', 'More easy', 'Easy', 'Tough', 'More tough'];

export type Status = 'strong' | 'average' | 'weak' | 'new';
export type Priority = 'high' | 'medium' | 'low';
export type TestRow = {
  test: PerfTest; shown: number; answered: number; correct: number; wrong: number; skipped: number;
  accuracy: number | null; marks: number; max: number; scorePct: number; timeSec: number;
};
export type TopicRow = {
  topic: PerfTopic; weight: number; unique: number; correct: number; wrong: number; skipped: number; answers: number;
  accuracy: number | null; tests: number; trend: number | null; status: Status;
  repeated: number; guessRate: number | null; rated: number; hard: { answered: number; correct: number };
};
export type Weak = { topic: PerfTopic; accuracy: number | null; priority: Priority; points: number; reasons: string[] };
export type Strong = { topic: PerfTopic; accuracy: number; reasons: string[] };
export type Bucket = { label: string; answered: number; correct: number; accuracy: number | null };

export type Report = {
  range: Range;
  tests: number;
  unique: { questions: number; correct: number; wrong: number; skipped: number };
  answers: { shown: number; answered: number; correct: number; wrong: number; skipped: number; guessed: number; rated: number };
  accuracy: number | null; // %, unique questions by latest answer
  scorePct: number | null; // %, all tests as marked
  marks: number; maxMarks: number;
  avgTestScore: number | null; // %, mean of each test's score
  completion: number | null; // %
  improvement: { now: number; before: number; delta: number } | null; // accuracy, last 5 tests vs the 5 before
  trend: { id: string; at: string; accuracy: number | null; scorePct: number; n: number }[];
  weekly: Bucket[]; monthly: Bucket[];
  levels: { level: number; name: string; answered: number; correct: number; accuracy: number | null }[];
  best: TestRow | null; worst: TestRow | null;
  topics: TopicRow[]; weak: Weak[]; strong: Strong[];
  history: TestRow[]; // newest first
};

const pct = (a: number, b: number) => (b > 0 ? Math.round((100 * a) / b) : null);
const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100; // marks: a deduction can be 0.25
const DAY = 86_400_000;
const IST = 5.5 * 3_600_000;
const MIN_TOPIC = 5; // different questions before a topic gets a status
const MIN_TEST = 5; // questions in a test before it can be a best or weakest test

function istDate(at: string | number): Date { return new Date((typeof at === 'number' ? at : Date.parse(at)) + IST); }
function weekStart(at: number): number { const d = istDate(at); const day = (d.getUTCDay() + 6) % 7; return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day); }
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Rows of the tests in the data, in date order (the order of data.tests). */
export function testRows(data: PerfData, answers = data.answers): Map<number, TestRow> {
  const rows = new Map<number, TestRow>();
  for (const [ti, , , , state, , marks, neg, ms] of answers) {
    const r = rows.get(ti) ?? { test: data.tests[ti], shown: 0, answered: 0, correct: 0, wrong: 0, skipped: 0, accuracy: null, marks: 0, max: 0, scorePct: 0, timeSec: 0 };
    r.shown++; r.max += marks; r.timeSec += ms / 1000;
    if (state === 2) { r.correct++; r.answered++; r.marks += marks; }
    else if (state === 1) { r.wrong++; r.answered++; r.marks -= neg; }
    else r.skipped++;
    rows.set(ti, r);
  }
  for (const r of rows.values()) {
    r.accuracy = pct(r.correct, r.answered);
    r.scorePct = r.max > 0 ? Math.round((100 * r.marks) / r.max) : 0;
    r.marks = round2(r.marks); r.max = round2(r.max); r.timeSec = Math.round(r.timeSec);
  }
  return rows;
}

export function analyse(data: PerfData, opts: { range: Range; now?: number; weights?: number[] }): Report {
  const now = opts.now ?? Date.now();
  const days = RANGES.find((r) => r.key === opts.range)?.days ?? null;
  const from = days === null ? -Infinity : now - days * DAY;
  const at = data.tests.map((t) => Date.parse(t.at));
  const answers = data.answers.filter((a) => at[a[0]] >= from);
  const weights = opts.weights ?? [];

  const rows = testRows(data, answers);
  const tests = [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([, r]) => r);

  // Each question once, by its latest answer (a skip only counts if it was never answered).
  const latest = new Map<number, { state: number; topic: number }>();
  for (const [, q, topic, , state] of answers) {
    const prev = latest.get(q);
    if (!prev || state !== 0 || prev.state === 0) latest.set(q, { state, topic });
  }
  const unique = { questions: latest.size, correct: 0, wrong: 0, skipped: 0 };
  for (const v of latest.values()) { if (v.state === 2) unique.correct++; else if (v.state === 1) unique.wrong++; else unique.skipped++; }

  const totals = { shown: answers.length, answered: 0, correct: 0, wrong: 0, skipped: 0, guessed: 0, rated: 0 };
  for (const a of answers) {
    if (a[4] === 2) { totals.correct++; totals.answered++; } else if (a[4] === 1) { totals.wrong++; totals.answered++; } else totals.skipped++;
    if (a[5] > 0 && a[4] !== 0) { totals.rated++; if (a[5] === 3) totals.guessed++; }
  }
  const marks = round2(tests.reduce((s, r) => s + r.marks, 0));
  const maxMarks = round2(tests.reduce((s, r) => s + r.max, 0));

  // Improvement: accuracy over the last 5 tests against the 5 before them.
  const pool = (list: TestRow[]) => { const c = list.reduce((s, r) => s + r.correct, 0), n = list.reduce((s, r) => s + r.answered, 0); return { c, n }; };
  const last5 = pool(tests.slice(-5)), prev5 = pool(tests.slice(-10, -5));
  const improvement = last5.n >= 10 && prev5.n >= 10
    ? { now: pct(last5.c, last5.n)!, before: pct(prev5.c, prev5.n)!, delta: pct(last5.c, last5.n)! - pct(prev5.c, prev5.n)! } : null;

  // Weekly (last 8 weeks) and monthly (last 6 months) buckets, India time.
  const weekly: Bucket[] = [];
  const thisWeek = weekStart(now);
  for (let i = 7; i >= 0; i--) {
    const d = new Date(thisWeek - i * 7 * DAY);
    weekly.push({ label: `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`, answered: 0, correct: 0, accuracy: null });
  }
  const nowIst = istDate(now);
  const monthly: Bucket[] = [];
  for (let i = 5; i >= 0; i--) {
    const m = new Date(Date.UTC(nowIst.getUTCFullYear(), nowIst.getUTCMonth() - i, 1));
    monthly.push({ label: `${MONTHS[m.getUTCMonth()]} ${String(m.getUTCFullYear()).slice(2)}`, answered: 0, correct: 0, accuracy: null });
  }
  for (const a of answers) {
    if (a[4] === 0) continue;
    const t = at[a[0]];
    const w = 7 - Math.round((thisWeek - weekStart(t)) / (7 * DAY));
    if (w >= 0 && w < 8) { weekly[w].answered++; if (a[4] === 2) weekly[w].correct++; }
    const d = istDate(t);
    const mi = 5 - ((nowIst.getUTCFullYear() - d.getUTCFullYear()) * 12 + nowIst.getUTCMonth() - d.getUTCMonth());
    if (mi >= 0 && mi < 6) { monthly[mi].answered++; if (a[4] === 2) monthly[mi].correct++; }
  }
  for (const b of [...weekly, ...monthly]) b.accuracy = pct(b.correct, b.answered);

  const levels = [1, 2, 3, 4].map((level) => {
    const list = answers.filter((a) => a[3] === level && a[4] !== 0);
    const correct = list.filter((a) => a[4] === 2).length;
    return { level, name: LEVEL_NAMES[level], answered: list.length, correct, accuracy: pct(correct, list.length) };
  });

  const ranked = tests.filter((r) => r.shown >= MIN_TEST && r.answered > 0);
  const best = ranked.length >= 2 ? ranked.reduce((b, r) => (r.scorePct > b.scorePct ? r : b)) : null;
  const worst = ranked.length >= 2 ? ranked.reduce((w, r) => (r.scorePct < w.scorePct ? r : w)) : null;

  // ---- topics
  const wrongTimes = new Map<number, number>();
  for (const a of answers) if (a[4] === 1) wrongTimes.set(a[1], (wrongTimes.get(a[1]) ?? 0) + 1);
  const topics: TopicRow[] = data.topics.map((topic, ti) => {
    const list = answers.filter((a) => a[2] === ti);
    const qs = new Map<number, number>();
    for (const [, q, , , state] of list) { const p = qs.get(q); if (p === undefined || state !== 0 || p === 0) qs.set(q, state); }
    let correct = 0, wrong = 0, skipped = 0;
    for (const s of qs.values()) { if (s === 2) correct++; else if (s === 1) wrong++; else skipped++; }
    const answeredList = list.filter((a) => a[4] !== 0);
    let trend: number | null = null;
    if (answeredList.length >= 8) {
      const half = Math.floor(answeredList.length / 2);
      const acc = (l: PerfAnswer[]) => l.filter((a) => a[4] === 2).length / l.length;
      trend = Math.round(100 * (acc(answeredList.slice(half)) - acc(answeredList.slice(0, half))));
    }
    const rated = answeredList.filter((a) => a[5] > 0);
    const hard = answeredList.filter((a) => a[3] >= 3);
    const accuracy = pct(correct, correct + wrong);
    const status: Status = correct + wrong < MIN_TOPIC || accuracy === null ? 'new' : accuracy >= 80 ? 'strong' : accuracy >= 60 ? 'average' : 'weak';
    return {
      topic, weight: round1(weights[ti] ?? 0), unique: qs.size, correct, wrong, skipped, answers: list.length, accuracy,
      tests: new Set(list.map((a) => a[0])).size, trend, status,
      repeated: [...qs.keys()].filter((q) => (wrongTimes.get(q) ?? 0) >= 2).length,
      guessRate: rated.length >= 4 ? pct(rated.filter((a) => a[5] === 3).length, rated.length) : null, rated: rated.length,
      hard: { answered: hard.length, correct: hard.filter((a) => a[4] === 2).length },
    };
  });

  // ---- weak areas, ranked by how many marks they are likely costing
  const weak: Weak[] = [];
  for (const r of topics) {
    const reasons: string[] = [];
    let points = 0;
    const tried = r.correct + r.wrong;
    if (r.accuracy !== null && tried >= MIN_TOPIC && r.accuracy < 75) { reasons.push(`${r.accuracy}% accuracy over ${tried} ${tried === 1 ? 'question' : 'questions'}`); points += 80 - r.accuracy; }
    if (r.repeated > 0) { reasons.push(`${r.repeated} ${r.repeated === 1 ? 'question' : 'questions'} got wrong more than once`); points += 4 * Math.min(r.repeated, 5); }
    if (r.guessRate !== null && r.guessRate >= 25) { reasons.push(`marked ${r.guessRate}% of answers as guesses`); points += 10; }
    if (r.trend !== null && r.trend <= -10) { reasons.push(`accuracy down ${-r.trend} points in recent answers`); points += 10; }
    if (r.weight >= 1 && tried < 10) {
      reasons.push(tried === 0 ? `not practised yet, though about ${Math.round(r.weight)} exam ${Math.round(r.weight) === 1 ? 'question comes' : 'questions come'} from it` : `only ${tried} ${tried === 1 ? 'question' : 'questions'} practised for about ${Math.round(r.weight)} exam ${Math.round(r.weight) === 1 ? 'question' : 'questions'}`);
      points += 15;
    }
    if (!reasons.length) continue;
    points = Math.round(points * (0.7 + (Math.min(r.weight, 6) / 6) * 0.6));
    if (points < 8) continue;
    weak.push({ topic: r.topic, accuracy: r.accuracy, points, reasons, priority: points >= 30 ? 'high' : points >= 15 ? 'medium' : 'low' });
  }
  weak.sort((a, b) => b.points - a.points);

  const strong: Strong[] = [];
  const weakIds = new Set(weak.map((w) => w.topic.id)); // a topic is never shown as both
  for (const r of topics) {
    if (r.accuracy === null || r.accuracy < 70 || weakIds.has(r.topic.id)) continue;
    const reasons: string[] = [];
    const tried = r.correct + r.wrong;
    if (tried >= 10 && r.accuracy >= 80) reasons.push(`${r.accuracy}% over ${tried} questions`);
    if (r.trend !== null && r.trend >= 10 && r.accuracy >= 65) reasons.push(`up ${r.trend} points in recent answers`);
    if (r.hard.answered >= 5 && r.hard.correct / r.hard.answered >= 0.7) reasons.push(`${pct(r.hard.correct, r.hard.answered)}% right on tough questions`);
    if (reasons.length) strong.push({ topic: r.topic, accuracy: r.accuracy, reasons });
  }
  strong.sort((a, b) => b.reasons.length - a.reasons.length || b.accuracy - a.accuracy);

  return {
    range: opts.range, tests: tests.length, unique, answers: totals,
    accuracy: pct(unique.correct, unique.correct + unique.wrong),
    scorePct: maxMarks > 0 ? Math.round((100 * marks) / maxMarks) : null, marks, maxMarks,
    avgTestScore: tests.length ? Math.round(tests.reduce((s, r) => s + r.scorePct, 0) / tests.length) : null,
    completion: pct(totals.answered, totals.shown),
    improvement,
    trend: tests.slice(-40).map((r) => ({ id: r.test.id, at: r.test.at, accuracy: r.accuracy, scorePct: r.scorePct, n: r.shown })),
    weekly, monthly, levels, best, worst, topics, weak, strong,
    history: [...tests].reverse(),
  };
}

// ---- AI improvement prompts ---------------------------------------------------------------------

const INSTRUCTIONS = (subject: string) => `You are an expert instructor preparing students for the MP ITI Training Officer (COPA) 2027 examination.
Analyse my actual ${subject} performance data below.
My objective is to improve my understanding and accuracy in ${subject}.
Identify the concepts I repeatedly get wrong, explain why I am making these mistakes, and prepare comprehensive but easy-to-understand revision notes.
For every weak topic:
1. Explain the fundamental concepts.
2. Explain the concepts behind my incorrect answers.
3. Highlight commonly confused components and technical differences.
4. Provide real-world examples and practical identification wherever relevant.
5. Identify important exam facts.
6. Give memory tricks where useful.
7. Prepare new MCQs based on my weak areas.
8. Prioritise topics according to MP ITI Training Officer COPA examination relevance.
Do not waste time explaining concepts I have already mastered unless they are necessary for understanding a weak topic.
Focus on improving my actual examination performance rather than providing generic notes.`;

const STATUS_TEXT: Record<Status, string> = { strong: 'Strong', average: 'Average', weak: 'Weak', new: 'Too few answers' };

function questionBlock(m: PerfMistake, topic: string, n: number): string {
  const opts = (m.options ?? []).map((o) => `   ${o.key}) ${o.en}`).join('\n');
  const chosen = m.chosen ? (m.options ?? []).find((o) => o.key === m.chosen)?.en ?? m.chosen : null;
  const right = (m.options ?? []).find((o) => o.key === m.correct)?.en ?? m.correct;
  const facts = [
    `wrong ${m.wrong} of ${m.seen} ${m.seen === 1 ? 'time' : 'times'}`,
    m.guessed ? `guessed ${m.guessed} ${m.guessed === 1 ? 'time' : 'times'}` : '',
    m.latest_ok ? 'right on my latest try' : 'still wrong on my latest try',
  ].filter(Boolean).join('; ');
  return `${n}. [${topic}] ${m.stem}\n${opts}\n   My answer: ${chosen ? `${m.chosen}) ${chosen}` : 'guessed right but unsure'} · Correct: ${m.correct}) ${right} · ${facts}${m.explanation ? `\n   Explanation given: ${m.explanation}` : ''}`;
}

export function improvementPrompt(data: PerfData, all: Report, kind: 'full' | 'weak'): string {
  const name = data.subject.name_en;
  const topicName = (i: number) => data.topics[i]?.name_en ?? 'Other';
  const lines: string[] = [INSTRUCTIONS(name), ''];
  const weakIds = new Set(all.weak.map((w) => w.topic.id));
  const weakIdx = new Set(data.topics.map((t, i) => (weakIds.has(t.id) ? i : -1)).filter((i) => i >= 0));

  if (kind === 'weak') {
    lines.push(`Focus ONLY on my weakest ${name} topics and the questions I keep getting wrong. Keep it short and practical.`, '');
  }
  lines.push(`=== MY ${name.toUpperCase()} PERFORMANCE (all time, real data from my tests) ===`);
  lines.push(`Tests with ${name} questions: ${all.tests}`);
  lines.push(`Different questions attempted: ${all.unique.questions} (right ${all.unique.correct}, wrong ${all.unique.wrong}, skipped ${all.unique.skipped}; each counted once by my latest answer)`);
  lines.push(`Accuracy: ${all.accuracy ?? '-'}% · Score with each test's marking: ${all.scorePct ?? '-'}% (${all.marks} of ${all.maxMarks} marks) · Skipped: ${all.answers.skipped} of ${all.answers.shown} questions shown`);
  if (all.answers.rated > 0) lines.push(`I marked ${all.answers.guessed} of ${all.answers.rated} rated answers as guesses.`);
  if (all.improvement) lines.push(`Recent trend: ${all.improvement.now}% accuracy in my last 5 tests vs ${all.improvement.before}% in the 5 before (${all.improvement.delta >= 0 ? '+' : ''}${all.improvement.delta} points).`);
  const lv = all.levels.filter((l) => l.answered > 0).map((l) => `${l.name} ${l.accuracy}% (${l.answered})`);
  if (lv.length) lines.push(`By difficulty: ${lv.join(', ')}`);
  lines.push('');

  if (kind === 'full') {
    lines.push('=== TOPIC-WISE (syllabus topics, different questions by latest answer) ===');
    for (const r of all.topics) {
      if (r.unique === 0) { lines.push(`- ${r.topic.name_en}: not practised yet${r.weight >= 1 ? ` (about ${Math.round(r.weight)} exam questions)` : ''}`); continue; }
      lines.push(`- ${r.topic.name_en}: ${r.accuracy ?? '-'}% accuracy, ${r.correct} right / ${r.wrong} wrong / ${r.skipped} skipped, ${r.tests} tests, ${STATUS_TEXT[r.status]}${r.trend !== null ? `, trend ${r.trend >= 0 ? '+' : ''}${r.trend} points` : ''}${r.guessRate !== null ? `, ${r.guessRate}% guessed` : ''}`);
    }
    lines.push('');
  }

  lines.push('=== WEAKEST TOPICS (highest priority first) ===');
  if (!all.weak.length) lines.push('None stands out yet.');
  all.weak.slice(0, kind === 'weak' ? 6 : 10).forEach((w, i) => lines.push(`${i + 1}. ${w.topic.name_en} (${w.priority} priority): ${w.reasons.join('; ')}`));
  lines.push('');

  if (kind === 'full') {
    lines.push('=== STRONGEST TOPICS (already mastered, do not re-teach) ===');
    lines.push(all.strong.length ? all.strong.map((s) => `- ${s.topic.name_en}: ${s.reasons.join('; ')}`).join('\n') : 'None yet.');
    lines.push('');
  }

  const mistakes = data.mistakes.filter((m) => kind === 'full' || weakIdx.has(m.t) || m.wrong >= 2);
  const list = mistakes.slice(0, kind === 'weak' ? 20 : 40);
  lines.push(`=== QUESTIONS I GOT WRONG OR GUESSED (${list.length}${mistakes.length > list.length ? ` of ${mistakes.length}` : ''}, most-missed first) ===`);
  if (!list.length) lines.push('None.');
  list.forEach((m, i) => lines.push(questionBlock(m, topicName(m.t), i + 1)));
  lines.push('', `Use these real mistakes to find the concepts I am confusing, then teach me and test me on exactly those.`);
  return lines.join('\n');
}
