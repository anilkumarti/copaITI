// Subject performance: turns subject_performance() (migration 0060) into the report on /performance/[subject].
// No imports, so the tests can run it directly. Works for any subject; nothing here is specific to Computer hardware.
//
// Definitions used on the page:
//   Accuracy    = right ÷ answered. Skipped questions are not in it.
//   Score       = marks obtained ÷ marks available, in the tests as they were marked (negative marking included where the test had it).
//   Completion  = answered ÷ questions shown.
// Overall question counts count each question once, by its latest answer, so a question seen in three tests is not counted three times.
// Score, marks and the test list use every test as it was taken.

export type PerfTopic = { id: string; slug: string; name_en: string; name_hi: string | null; fix?: number }; // fix: mistakes waiting in the revision queue
export type PerfTest = {
  id: string; at: string; track: string; mode: string; purpose: string | null; daily_day: string | null; batch: number | null;
  negative: boolean; sec: number | null; paper: string | null; topic: string | null; subject: string | null; all_q: number;
};
/** [test, question, topic, difficulty, state (0 skipped, 1 wrong, 2 right), confidence (0 none, 1 sure, 2 unsure, 3 guessed), marks, negative, ms] */
export type PerfAnswer = [number, number, number, number, 0 | 1 | 2, 0 | 1 | 2 | 3, number, number, number];
export type PerfMistake = {
  q: number; t: number; wrong: number; seen: number; guessed: number; last_wrong: string | null;
  sure_wrong?: number; lucky?: number; // wrong answers marked "sure"; guesses that were right (migration 0061)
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
  sureWrong: number; // wrong answers the student marked "sure"
};
export type Weak = { topic: PerfTopic; accuracy: number | null; priority: Priority; points: number; reasons: string[] };
export type Strong = { topic: PerfTopic; accuracy: number; reasons: string[] };
export type TrendPoint = { id: string; at: string; accuracy: number | null; scorePct: number; n: number; answered: number; correct: number; negative: boolean };
export type Bucket = { label: string; answered: number; correct: number; accuracy: number | null };

export type Report = {
  range: Range;
  tests: number;
  unique: { questions: number; correct: number; wrong: number; skipped: number };
  answers: { shown: number; answered: number; correct: number; wrong: number; skipped: number; guessed: number; rated: number; sureWrong: number; lucky: number };
  accuracy: number | null; // %, unique questions by latest answer
  scorePct: number | null; // %, all tests as marked
  marks: number; maxMarks: number;
  avgTestScore: number | null; // %, mean of each test's score
  completion: number | null; // %
  improvement: { now: number; before: number; delta: number } | null; // accuracy, last 5 tests vs the 5 before
  trend: TrendPoint[];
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

  const totals = { shown: answers.length, answered: 0, correct: 0, wrong: 0, skipped: 0, guessed: 0, rated: 0, sureWrong: 0, lucky: 0 };
  for (const a of answers) {
    if (a[4] === 2) { totals.correct++; totals.answered++; } else if (a[4] === 1) { totals.wrong++; totals.answered++; } else totals.skipped++;
    if (a[5] > 0 && a[4] !== 0) { totals.rated++; if (a[5] === 3) totals.guessed++; }
    if (a[5] === 1 && a[4] === 1) totals.sureWrong++;
    if (a[5] === 3 && a[4] === 2) totals.lucky++;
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
      sureWrong: answeredList.filter((a) => a[5] === 1 && a[4] === 1).length,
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
    if (r.sureWrong > 0) { reasons.push(`${r.sureWrong} wrong ${r.sureWrong === 1 ? 'answer' : 'answers'} you were sure of`); points += 4 * Math.min(r.sureWrong, 4); }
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
    trend: tests.slice(-40).map((r) => ({ id: r.test.id, at: r.test.at, accuracy: r.accuracy, scorePct: r.scorePct, n: r.shown, answered: r.answered, correct: r.correct, negative: r.test.negative })),
    weekly, monthly, levels, best, worst, topics, weak, strong,
    history: [...tests].reverse(),
  };
}

// ---- Question lists ------------------------------------------------------------------------------

export type QuestionLists = { sureWrong: PerfMistake[]; keepMissing: PerfMistake[]; lucky: PerfMistake[]; otherWrong: PerfMistake[] };

/** The questions behind the student's mistakes, each in one list only, the most telling list first. All time. */
export function questionLists(data: PerfData): QuestionLists {
  const used = new Set<number>();
  const take = (keep: (m: PerfMistake) => boolean) => data.mistakes.filter((m) => !used.has(m.q) && keep(m)).map((m) => { used.add(m.q); return m; });
  const sureWrong = take((m) => (m.sure_wrong ?? 0) > 0).sort((a, b) => (b.sure_wrong ?? 0) - (a.sure_wrong ?? 0) || b.wrong - a.wrong);
  const keepMissing = take((m) => m.wrong >= 2);
  const lucky = take((m) => (m.lucky ?? 0) > 0);
  const otherWrong = take((m) => m.wrong > 0);
  return { sureWrong, keepMissing, lucky, otherWrong };
}

export const optionText = (m: PerfMistake, key: string | null) => (key ? (m.options ?? []).find((o) => o.key === key)?.en ?? key : null);

// ---- AI improvement prompts ---------------------------------------------------------------------

const INSTRUCTIONS = (subject: string) => `You are an expert instructor preparing students for the MP ITI Training Officer (COPA) 2027 examination.
Below is my real ${subject} performance data from my exam-prep app. My goal: higher accuracy in ${subject} in the exam.
Find the concepts I keep getting wrong, explain why I make these mistakes, and teach each weak topic so I stop making them.

For every weak topic, cover:
1. The core concept, from the basics, in simple words.
2. The concept behind each of my wrong answers in it: why my answer was wrong and why the correct one is right.
3. Look-alikes I confuse, as "X vs Y: the one deciding difference".
4. A real-world example, or how to identify the thing in practice, where that helps.
5. The exam facts to remember: numbers, full forms, shortcuts, commands, ports.
6. A memory trick where one genuinely helps.
7. How the exam tends to ask it, and the trap in the wrong options.
8. Its priority, by how many exam questions it carries.

How to answer:
- Start straight away: no introduction, no praise, no closing offer.
- Questions I was sure of but got wrong are real misconceptions: fix those first. Treat lucky guesses as not yet known.
- Skip topics I have already mastered, except where a weak topic needs them.
- The correct answers below are the app's answer key. Teach them. If you are sure one is wrong, say so in one line with the reason.
- State only facts you are sure of. Where a fact depends on the version (Windows, MS Office) or the source, say which.
- Do not invent data or exam weightage beyond what is given.
- Use headings, short bullets and small tables. Aim at my actual exam performance, not generic notes.`;

const STATUS_TEXT: Record<Status, string> = { strong: 'Strong', average: 'Average', weak: 'Weak', new: 'Too few answers' };
const qs = (n: number) => `${n} ${n === 1 ? 'question' : 'questions'}`;
const times = (n: number) => `${n} ${n === 1 ? 'time' : 'times'}`;

function questionBlock(m: PerfMistake, topic: string, n: number): string {
  const opts = (m.options ?? []).map((o) => `   ${o.key}) ${o.en}`).join('\n');
  const chosen = optionText(m, m.chosen);
  const facts = [
    m.wrong ? `wrong ${m.wrong} of ${times(m.seen)}` : `answered ${times(m.seen)}`,
    m.sure_wrong ? `marked "sure" but wrong ${times(m.sure_wrong)}` : '',
    m.lucky ? `guessed right ${times(m.lucky)} without knowing` : m.guessed ? `guessed ${times(m.guessed)}` : '',
    m.latest_ok ? 'right on my latest try' : 'still wrong on my latest try',
  ].filter(Boolean).join('; ');
  return `${n}. [${topic}] ${m.stem}\n${opts}\n   My wrong answer: ${chosen ? `${m.chosen}) ${chosen}` : 'none (I guessed it right)'} · Correct: ${m.correct}) ${optionText(m, m.correct)} · ${facts}${m.explanation ? `\n   Explanation in the app: ${m.explanation}` : ''}`;
}

export type PromptExtra = { expected?: { got: number; max: number } | null; bank?: { available: number; seen: number }[] }; // bank: by topic index

export function improvementPrompt(data: PerfData, all: Report, kind: 'full' | 'weak', extra: PromptExtra = {}): string {
  const name = data.subject.name_en;
  const topicName = (i: number) => data.topics[i]?.name_en ?? 'Other';
  const weight = (i: number) => all.topics[i]?.weight ?? 0;
  const examQs = all.topics.reduce((s, t) => s + t.weight, 0);
  const weakIdx = new Set(all.weak.map((w) => data.topics.findIndex((t) => t.id === w.topic.id)));
  const full = kind === 'full';
  const L: string[] = [INSTRUCTIONS(name), ''];

  if (!full) L.push(`This time focus ONLY on my weakest ${name} topics, the misconceptions and the questions I keep getting wrong. Keep it short and practical.`, '');

  L.push('=== THE EXAM ===');
  L.push('MP ESB ITI Training Officer, COPA trade: 100 multiple-choice questions in 2 hours (75 trade + 25 general), 1 mark each, no negative marking. Questions come in Hindi and English.');
  if (examQs >= 1) L.push(`${name} is expected to carry about ${Math.round(examQs)} of the 100 questions (estimate from past MPESB papers).`);
  L.push('');

  L.push('=== HOW TO READ MY DATA ===');
  L.push('- Accuracy = right ÷ answered. Each different question is counted once, by my latest answer.');
  L.push('- "Marked sure but wrong" = I was confident and still wrong. These are real misconceptions: treat them as the top priority.');
  L.push('- "Guessed right" = a lucky guess. I do not really know these, so teach them as if I got them wrong.');
  L.push('- "Exam Qs" = how many of the 100 exam questions are expected from that topic.');
  L.push('');

  L.push(`=== MY ${name.toUpperCase()} PERFORMANCE (all time, real data from my tests) ===`);
  L.push(`Tests with ${name} questions: ${all.tests}`);
  L.push(`Different questions attempted: ${all.unique.questions} (right ${all.unique.correct}, wrong ${all.unique.wrong}, skipped ${all.unique.skipped})`);
  L.push(`Accuracy: ${all.accuracy ?? '-'}% · Score with each test's marking: ${all.scorePct ?? '-'}% (${all.marks} of ${all.maxMarks} marks) · Skipped ${all.answers.skipped} of ${all.answers.shown} questions shown`);
  if (extra.bank) {
    const av = extra.bank.reduce((s, b) => s + b.available, 0), sn = extra.bank.reduce((s, b) => s + Math.min(b.seen, b.available), 0);
    if (av > 0) L.push(`Question bank in the app: ${av} ${name} questions; I have attempted ${sn} and never attempted ${av - sn}.`);
  }
  if (extra.expected) L.push(`Expected marks from ${name} in the real exam at my current level: about ${extra.expected.got} of ${extra.expected.max}.`);
  if (all.answers.rated > 0) L.push(`Confidence: ${all.answers.sureWrong} wrong answers I was sure of; ${all.answers.guessed} of ${all.answers.rated} rated answers were guesses (${all.answers.lucky} of them happened to be right).`);
  if (all.improvement) L.push(`Recent trend: ${all.improvement.now}% accuracy in my last 5 tests vs ${all.improvement.before}% in the 5 before (${all.improvement.delta >= 0 ? '+' : ''}${all.improvement.delta} points).`);
  const lv = all.levels.filter((l) => l.answered > 0).map((l) => `${l.name} ${l.accuracy}% (${l.answered} answers)`);
  if (lv.length) L.push(`By difficulty: ${lv.join(', ')}`);
  L.push('');

  if (full) {
    L.push('=== TOPIC BY TOPIC (syllabus topics) ===');
    all.topics.forEach((r, i) => {
      const b = extra.bank?.[i];
      const w = `${weight(i) >= 0.5 ? ` · ≈${Math.round(weight(i))} exam Qs` : ''}${b && b.available > 0 ? ` · ${Math.max(0, b.available - b.seen)} of ${b.available} bank questions never attempted` : ''}`;
      if (r.unique === 0) { L.push(`- ${r.topic.name_en}: not practised yet${w}`); return; }
      L.push(`- ${r.topic.name_en}${w}: ${r.accuracy ?? '-'}% accuracy (${r.correct} right, ${r.wrong} wrong, ${r.skipped} skipped, ${r.tests} tests), ${STATUS_TEXT[r.status]}${r.trend !== null ? `, trend ${r.trend >= 0 ? '+' : ''}${r.trend} points` : ''}${r.sureWrong ? `, ${r.sureWrong} sure-but-wrong` : ''}${r.guessRate !== null ? `, ${r.guessRate}% guessed` : ''}`);
    });
    L.push('');
  }

  L.push('=== WEAKEST TOPICS (highest priority first) ===');
  if (!all.weak.length) L.push('None stands out yet.');
  all.weak.slice(0, full ? 10 : 6).forEach((w, i) => L.push(`${i + 1}. ${w.topic.name_en} (${w.priority} priority): ${w.reasons.join('; ')}`));
  L.push('');

  if (full) {
    L.push('=== STRONGEST TOPICS (already mastered: do not re-teach) ===');
    L.push(all.strong.length ? all.strong.map((s) => `- ${s.topic.name_en}: ${s.reasons.join('; ')}`).join('\n') : 'None yet.');
    L.push('');
  }

  const lists = questionLists(data);
  const focus = (m: PerfMistake) => full || weakIdx.has(m.t) || (m.sure_wrong ?? 0) > 0 || m.wrong >= 2;
  const sections: [string, PerfMistake[], number][] = [
    ['CONFIDENT BUT WRONG (my misconceptions)', lists.sureWrong.filter(focus), full ? 15 : 8],
    ['QUESTIONS I KEEP GETTING WRONG', lists.keepMissing.filter(focus), full ? 15 : 8],
    ['LUCKY GUESSES (right, but I did not know)', lists.lucky.filter(focus), full ? 10 : 4],
    ...(full ? [['OTHER QUESTIONS I GOT WRONG', lists.otherWrong, 15] as [string, PerfMistake[], number]] : []),
  ];
  let n = 0;
  for (const [title, list, max] of sections) {
    if (!list.length) continue;
    const shown = list.slice(0, max);
    L.push(`=== ${title}: ${shown.length}${list.length > shown.length ? ` of ${list.length}` : ''} ===`);
    for (const m of shown) L.push(questionBlock(m, topicName(m.t), ++n));
    L.push('');
  }
  if (n === 0) L.push('(No wrong or guessed questions recorded yet.)', '');

  L.push('=== WHAT I WANT FROM YOU, IN THIS ORDER ===');
  L.push('1. Diagnosis: the 5 most important misconceptions behind my wrong answers (start with the "confident but wrong" ones). For each: what I seem to believe, what is actually true, and why the two get confused.');
  if (full) L.push('2. Priority plan: my weak topics in the order to study them, with the exam questions at stake and the reason.');
  L.push(`${full ? 3 : 2}. Revision notes for each weak topic, following points 1 to 8 above. Short sentences, comparison tables for look-alike items, and the Hindi term in brackets for key words.`);
  L.push(`${full ? 4 : 3}. ${full ? 20 : 10} new exam-style MCQs on my weak areas and misconceptions: 4 options each, mixed difficulty, with tricky look-alike options. Put all answers with one-line explanations together at the very end, so I can test myself first.`);
  L.push(`${full ? 5 : 4}. A ${full ? 7 : 3}-day revision plan, about 45 minutes a day, ending with a short mixed test.`);
  L.push('Use only facts that are correct for the COPA syllabus (for example 1 KB = 1024 bytes). If an answer key in my data looks wrong, say so instead of teaching it.');
  return L.join('\n');
}

// ---- Trend insights (the accuracy chart) ---------------------------------------------------------
// Small sets swing a lot (1 of 5 is 20 points), so averages here are weighted by questions answered.
export const SHORT_SET = 10;
export type TrendInsights = {
  average: number | null; // all answers in these tests
  rolling: (number | null)[]; // per test: accuracy over it and up to 4 tests before, by answers
  recent: { now: number; before: number; delta: number; size: number } | null; // last N tests vs the N before
  best: { i: number; accuracy: number } | null; worst: { i: number; accuracy: number } | null; // tests of 10+ questions when there are some
  steady: 'steady' | 'mixed' | 'swings' | null; // spread of the weighted line around the average
  short: number; // tests of fewer than 10 questions
  scoreDiffers: boolean; // negative marking changed some score, so the score line says something
  headline: string;
};

const wacc = (ps: TrendPoint[]) => {
  const a = ps.reduce((s, p) => s + p.answered, 0);
  return a ? (100 * ps.reduce((s, p) => s + p.correct, 0)) / a : null;
};

export function trendInsights(points: TrendPoint[]): TrendInsights {
  const answered = points.filter((p) => p.answered > 0);
  const avg = wacc(answered);
  const rolling = points.map((p, i) => {
    if (!p.answered) return null;
    const v = wacc(points.slice(Math.max(0, i - 4), i + 1).filter((q) => q.answered > 0));
    return v === null ? null : Math.round(v);
  });
  const size = answered.length >= 20 ? 10 : answered.length >= 8 ? Math.floor(answered.length / 2) : 0;
  let recent: TrendInsights['recent'] = null;
  if (size) {
    const now = wacc(answered.slice(-size)), before = wacc(answered.slice(-2 * size, -size));
    if (now !== null && before !== null) recent = { now: Math.round(now), before: Math.round(before), delta: Math.round(now) - Math.round(before), size };
  }
  const full = points.map((p, i) => ({ p, i })).filter(({ p }) => p.accuracy !== null && p.n >= SHORT_SET);
  const pool = full.length ? full : points.map((p, i) => ({ p, i })).filter(({ p }) => p.accuracy !== null);
  const pick = (better: (a: number, b: number) => boolean) => pool.reduce<{ i: number; accuracy: number } | null>((m, { p, i }) => (!m || better(p.accuracy as number, m.accuracy) ? { i, accuracy: p.accuracy as number } : m), null);
  const vals = rolling.filter((v): v is number => v !== null);
  let steady: TrendInsights['steady'] = null;
  if (avg !== null && vals.length >= 5) {
    const sd = Math.sqrt(vals.reduce((s, v) => s + (v - avg) ** 2, 0) / vals.length);
    steady = sd <= 6 ? 'steady' : sd <= 12 ? 'mixed' : 'swings';
  }
  const average = avg === null ? null : Math.round(avg);
  const short = points.filter((p) => p.n < SHORT_SET).length;
  let headline = '';
  if (average === null) headline = 'Answer some questions to see your trend.';
  else if (recent && recent.delta >= 5) headline = `Improving: ${recent.now}% in your last ${recent.size} tests, up ${recent.delta} points from the ${recent.size} before.`;
  else if (recent && recent.delta <= -5) headline = `Slipping: ${recent.now}% in your last ${recent.size} tests, down ${-recent.delta} points from the ${recent.size} before.`;
  else if (recent) headline = `Holding steady around ${recent.now}% in your last ${recent.size} tests (${recent.delta >= 0 ? '+' : ''}${recent.delta} points).`;
  else headline = `${average}% of your answers right so far. A few more tests will show which way you are going.`;
  return { average, rolling, recent, best: pick((a, b) => a > b), worst: pick((a, b) => a < b), steady, short, scoreDiffers: points.some((p) => p.accuracy !== null && Math.abs(p.scorePct - p.accuracy) >= 1 && p.negative), headline };
}

// ---- Where marks go: why answers are wrong, what is being forgotten, blanks, and a target -------------
// The real exam: 100 questions in 120 minutes (72 seconds each), 4 options, no negative marking.
export const PACE_SEC = 72;
const RUSHED_MS = 20_000; // a wrong answer this quick, not marked as a guess, is treated as careless
const SLOW_MS = 120_000; // an answer this slow costs time the exam does not give

export type LossKind = 'careless' | 'unknown' | 'slow' | 'unrated';
export type LossTopic = { topic: PerfTopic; n: number };
export type Losses = {
  wrong: number; // wrong answers in the period
  kinds: Record<LossKind, { n: number; topics: LossTopic[] }>;
  slowAll: number; timed: number; // answers (right or wrong) over SLOW_MS, out of the timed ones
  avgSec: number | null; // average seconds per answered question, timed ones only
};

// Every wrong answer gets one reason, using the confidence the student gave and the time it took.
//  careless: marked "sure", or answered in under 20 s without calling it a guess
//  unknown:  marked "unsure" or "guess"
//  slow:     over 2 minutes (and none of the above)
//  unrated:  none of these signals
export function lossReasons(data: PerfData, answers: PerfAnswer[]): Losses {
  const per: Record<LossKind, Map<number, number>> = { careless: new Map(), unknown: new Map(), slow: new Map(), unrated: new Map() };
  let wrong = 0, slowAll = 0, timed = 0, msSum = 0, msN = 0;
  for (const a of answers) {
    const [, , topic, , state, conf, , , ms] = a;
    if (state !== 0 && ms > 0) { timed++; msSum += ms; msN++; if (ms >= SLOW_MS) slowAll++; }
    if (state !== 1) continue;
    wrong++;
    const kind: LossKind = conf === 1 || (conf === 0 && ms > 0 && ms < RUSHED_MS) ? 'careless'
      : conf === 2 || conf === 3 ? 'unknown'
      : ms >= SLOW_MS ? 'slow' : 'unrated';
    per[kind].set(topic, (per[kind].get(topic) ?? 0) + 1);
  }
  const kinds = {} as Losses['kinds'];
  for (const k of Object.keys(per) as LossKind[]) {
    const topics = [...per[k].entries()].map(([t, n]) => ({ topic: data.topics[t], n })).filter((x) => x.topic).sort((a, b) => b.n - a.n);
    kinds[k] = { n: topics.reduce((s, x) => s + x.n, 0), topics: topics.slice(0, 3) };
  }
  return { wrong, kinds, slowAll, timed, avgSec: msN ? Math.round(msSum / msN / 1000) : null };
}

export type RetentionTopic = { topic: PerfTopic; checked: number; kept: number; pct: number; waiting: number };
export type Retention = { checked: number; kept: number; pct: number | null; topics: RetentionTopic[]; waiting: number };

// Still remember it? A question counts once it was right, and is checked again by the next answer to it at least
// `gapDays` later: kept if that answer is right. "Waiting" are questions right once, over `gapDays` ago, not seen since.
export function retention(data: PerfData, opts: { now?: number; gapDays?: number } = {}): Retention {
  const now = opts.now ?? Date.now();
  const gap = (opts.gapDays ?? 7) * DAY;
  const at = data.tests.map((t) => Date.parse(t.at));
  const byQ = new Map<number, { t: number; ok: boolean; topic: number }[]>();
  for (const a of data.answers) {
    if (a[4] === 0) continue;
    const l = byQ.get(a[1]) ?? [];
    l.push({ t: at[a[0]], ok: a[4] === 2, topic: a[2] });
    byQ.set(a[1], l);
  }
  const per = new Map<number, { checked: number; kept: number; waiting: number }>();
  const bump = (topic: number) => { let p = per.get(topic); if (!p) { p = { checked: 0, kept: 0, waiting: 0 }; per.set(topic, p); } return p; };
  for (const list of byQ.values()) {
    list.sort((a, b) => a.t - b.t);
    const first = list.findIndex((x) => x.ok);
    if (first < 0) continue;
    const later = list.slice(first + 1).find((x) => x.t - list[first].t >= gap);
    const p = bump(list[first].topic);
    if (later) { p.checked++; if (later.ok) p.kept++; }
    else if (list.length === first + 1 && now - list[first].t >= gap) p.waiting++;
  }
  const topics = [...per.entries()]
    .filter(([t]) => data.topics[t])
    .map(([t, p]) => ({ topic: data.topics[t], ...p, pct: p.checked ? Math.round((100 * p.kept) / p.checked) : 100 }))
    .sort((a, b) => (a.checked >= 3 ? a.pct : 101) - (b.checked >= 3 ? b.pct : 101) || b.waiting - a.waiting);
  const checked = topics.reduce((s, x) => s + x.checked, 0), kept = topics.reduce((s, x) => s + x.kept, 0);
  return { checked, kept, pct: checked ? Math.round((100 * kept) / checked) : null, topics, waiting: topics.reduce((s, x) => s + x.waiting, 0) };
}

export type FreeMarks = {
  shown: number; skipped: number; skippedPct: number | null; perTest: number | null; tests: number; // tests with a blank
  guesses: { n: number; right: number; pct: number | null }; // answers marked "guess"
  worth: number; // marks a guess on each blank would bring on average (1 in 4)
};

// Blank answers cost marks in the real exam, which has no negative marking: a guess is right 1 time in 4 on average.
export function freeMarks(answers: PerfAnswer[]): FreeMarks {
  const tests = new Set<number>();
  let skipped = 0, gn = 0, gr = 0;
  for (const a of answers) {
    if (a[4] === 0) { skipped++; tests.add(a[0]); }
    if (a[5] === 3 && a[4] !== 0) { gn++; if (a[4] === 2) gr++; }
  }
  const all = new Set(answers.map((a) => a[0])).size;
  return {
    shown: answers.length, skipped, skippedPct: pct(skipped, answers.length), tests: tests.size,
    perTest: all ? round1(skipped / all) : null,
    guesses: { n: gn, right: gr, pct: pct(gr, gn) },
    worth: round1(skipped / 4),
  };
}

export type PlanStep = { topic: PerfTopic; weight: number; from: number; to: number; gain: number; tried: number };
export type TargetPlan = { target: number; now: number; gap: number; steps: PlanStep[]; reachable: boolean };

// Target planner for one subject. target is out of max (the subject's share of the 100 exam marks). Each topic can be
// raised to `ceiling` accuracy; the topics that add most marks come first, until the gap is covered.
export function targetPlan(topics: TopicRow[], now: number, max: number, targetPct: number, ceiling = 90): TargetPlan {
  const target = round1((max * targetPct) / 100);
  const gap = round1(target - now);
  const base = (() => { const c = topics.reduce((s, r) => s + r.correct, 0), n = topics.reduce((s, r) => s + r.correct + r.wrong, 0); return n ? (100 * c) / n : 50; })();
  const options = topics
    .filter((r) => r.weight > 0)
    .map((r) => {
      const tried = r.correct + r.wrong;
      const from = Math.round(r.accuracy !== null && tried >= 3 ? r.accuracy : base); // too few answers: assume the subject's level
      const to = Math.max(from, ceiling);
      return { topic: r.topic, weight: r.weight, from, to, gain: round1((r.weight * (to - from)) / 100), tried };
    })
    .filter((s) => s.gain >= 0.1)
    .sort((a, b) => b.gain - a.gain);
  const steps: PlanStep[] = [];
  let sum = 0;
  for (const s of options) { if (sum >= gap) break; steps.push(s); sum += s.gain; }
  return { target, now, gap, steps: gap > 0 ? steps : [], reachable: gap <= 0 || sum >= gap - 0.05 };
}

// The answers inside a period, as analyse() uses them.
export function answersIn(data: PerfData, range: Range, now = Date.now()): PerfAnswer[] {
  const days = RANGES.find((r) => r.key === range)?.days ?? null;
  if (days === null) return data.answers;
  const from = now - days * DAY;
  const at = data.tests.map((t) => Date.parse(t.at));
  return data.answers.filter((a) => at[a[0]] >= from);
}
