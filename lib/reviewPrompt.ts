// Builds the "Copy AI Review Prompt" text from a student's real, submitted attempt.
// Pure and import-free so the tests can run it directly. Nothing here invents data:
// every number and question comes from the caller, and missing details are left out, not guessed.

export type Confidence = 'sure' | 'unsure' | 'guessed' | null;

export type PromptQuestion = {
  no: number;
  /** The app's question id, when there is one. */
  id?: string | null;
  stem: string;
  options: { key: string; text: string }[];
  /** The final submitted answer; null when left blank. */
  selected: string | null;
  correct: string;
  isCorrect: boolean;
  explanation?: string | null;
  subject?: string | null;
  topic: string;
  difficulty?: string | null;
  confidence?: Confidence;
  /** A verified previous-year source, e.g. "MPESB 2024 · 3 Oct Shift 1 · Q12". Never a guess. */
  source?: string | null;
  aiWritten?: boolean;
  /** Not scored: cancelled by the board or no verified answer. Left out of the revision list. */
  unscored?: boolean;
  /** How many times before this attempt the student answered this same question wrongly. */
  pastWrong?: number;
};

export type TopicHistory = { topic: string; attempted: number; correct: number };

export type PromptInput = {
  title: string;
  date?: string | null;
  total: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  score: number;
  maxScore: number;
  accuracy: number | null;
  timeSec: number | null;
  /** Negative marking used in this attempt, per wrong answer. 0 = none. */
  negative?: number;
  /** True when the app asked the student how sure they were. */
  tracksConfidence: boolean;
  questions: PromptQuestion[];
  /** All-time accuracy per topic, for the topics in this attempt. */
  history?: TopicHistory[];
  language?: 'en' | 'hi';
};

export const EXAM = 'MP ITI Training Officer (COPA) 2027';
/** A part this long still pastes into the free tiers of the common AI chat tools. */
export const PART_LIMIT = 28_000;

type Kind = 'incorrect' | 'guessed' | 'skipped';
type Need = PromptQuestion & { kind: Kind };

/** Questions that need revision, in question order: wrong, guessed or unsure (even if right), and blank. */
export function needsRevision(qs: PromptQuestion[]): Need[] {
  const out: Need[] = [];
  for (const q of qs) {
    if (q.unscored) continue;
    if (q.selected === null) out.push({ ...q, kind: 'skipped' });
    else if (!q.isCorrect) out.push({ ...q, kind: 'incorrect' });
    else if (q.confidence === 'guessed' || q.confidence === 'unsure') out.push({ ...q, kind: 'guessed' });
  }
  return out;
}

export type TopicLine = { topic: string; subject: string | null; incorrect: number; guessed: number; skipped: number; total: number; inTest: number; history?: TopicHistory };

/** Weak topics, most in need first: most questions to revise, then most wrong, then weakest all-time accuracy. */
export function weakTopics(input: PromptInput): TopicLine[] {
  const need = needsRevision(input.questions);
  const hist = new Map((input.history ?? []).map((h) => [h.topic, h]));
  const lines = new Map<string, TopicLine>();
  for (const q of input.questions) {
    if (q.unscored) continue;
    const l = lines.get(q.topic) ?? { topic: q.topic, subject: q.subject ?? null, incorrect: 0, guessed: 0, skipped: 0, total: 0, inTest: 0, history: hist.get(q.topic) };
    l.inTest += 1;
    lines.set(q.topic, l);
  }
  for (const q of need) {
    const l = lines.get(q.topic)!;
    l[q.kind] += 1;
    l.total += 1;
  }
  const acc = (l: TopicLine) => (l.history && l.history.attempted ? l.history.correct / l.history.attempted : 1);
  return [...lines.values()].filter((l) => l.total > 0).sort((a, b) => b.total - a.total || b.incorrect - a.incorrect || acc(a) - acc(b) || a.topic.localeCompare(b.topic));
}

const pct = (n: number, d: number) => (d ? `${Math.round((n * 100) / d)}%` : '–');
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const minutes = (s: number | null) => (s ? `${Math.max(1, Math.round(s / 60))} min` : null);
const clean = (s: string | null | undefined) => (s ?? '').replace(/\s+\n/g, '\n').trim();

function summary(input: PromptInput): string {
  const answered = input.correct + input.incorrect;
  const need = needsRevision(input.questions);
  const guessed = input.questions.filter((q) => q.selected !== null && !q.unscored && (q.confidence === 'guessed' || q.confidence === 'unsure'));
  const luckyRight = guessed.filter((q) => q.isCorrect).length;
  const unscored = input.questions.filter((q) => q.unscored).length;
  const subjects = [...new Set(input.questions.map((q) => q.subject).filter(Boolean))] as string[];
  const topics = [...new Set(input.questions.map((q) => q.topic))];
  const lines = [
    `- Exam / paper: ${input.title}${input.date ? ` (${input.date})` : ''}`,
    subjects.length ? `- Subjects: ${subjects.join(', ')}` : null,
    `- Topics covered: ${topics.join(', ')}`,
    `- Total questions: ${input.total}`,
    `- Attempted: ${answered}`,
    `- Correct: ${input.correct}`,
    `- Incorrect: ${input.incorrect}`,
    `- Not attempted (skipped): ${input.unattempted}`,
    input.tracksConfidence
      ? `- Marked as guessed or unsure: ${guessed.length} (${luckyRight} of them were correct)`
      : '- Confidence: not recorded for this test',
    `- Marks: ${input.score} / ${input.maxScore}${input.negative ? ` (with −${input.negative} for each wrong answer, a practice setting)` : ''}`,
    `- Accuracy: ${input.accuracy !== null ? `${Math.round(input.accuracy)}%` : pct(input.correct, answered)} of the questions attempted`,
    minutes(input.timeSec) ? `- Time taken: ${minutes(input.timeSec)}` : null,
    unscored ? `- Not scored: ${plural(unscored, 'question')} (cancelled by the board or no verified answer), left out below` : null,
    `- Questions requiring revision in this test: ${need.length}`,
  ];
  return lines.filter(Boolean).join('\n');
}

function topicTable(input: PromptInput, topics: TopicLine[]): string {
  if (!topics.length) return 'No incorrect, guessed or skipped questions in this test.';
  return topics
    .map((l, i) => {
      const parts = [l.incorrect && `${l.incorrect} incorrect`, l.guessed && `${l.guessed} guessed`, l.skipped && `${l.skipped} skipped`].filter(Boolean).join(', ');
      const hist = l.history && l.history.attempted >= 5 ? `; all-time accuracy in this topic ${pct(l.history.correct, l.history.attempted)} over ${l.history.attempted} questions` : '';
      return `${i + 1}. ${l.topic}${l.subject ? ` — ${l.subject}` : ''}: ${plural(l.total, 'question')} requiring revision out of ${l.inTest} in this test (${parts})${hist}`;
    })
    .join('\n');
}

function repeated(input: PromptInput, topics: TopicLine[]): string | null {
  const need = needsRevision(input.questions).filter((q) => (q.pastWrong ?? 0) > 0);
  const weakAgain = topics.filter((l) => l.incorrect > 0 && l.history && l.history.attempted >= 10 && l.history.correct / l.history.attempted < 0.7);
  if (!need.length && !weakAgain.length) return null;
  const out: string[] = [];
  for (const q of need) out.push(`- Question ${q.no} (${q.topic}): answered wrongly ${plural(q.pastWrong!, 'time')} before this test as well.`);
  for (const l of weakAgain) out.push(`- ${l.topic}: mistakes again in this test, and all-time accuracy is only ${pct(l.history!.correct, l.history!.attempted)} over ${l.history!.attempted} questions.`);
  return out.join('\n');
}

const KIND_LABEL: Record<Kind, string> = { incorrect: 'INCORRECT', guessed: 'GUESSED / UNSURE (answer was correct)', skipped: 'SKIPPED (not answered)' };

function questionBlock(q: Need): string {
  const opt = (k: string | null) => (k ? `${k}. ${q.options.find((o) => o.key === k)?.text ?? ''}`.trim() : 'Not answered');
  const meta = [
    q.subject && `Subject: ${q.subject}`,
    `Topic: ${q.topic}`,
    q.difficulty && `Difficulty: ${q.difficulty}`,
    q.id && `Question ID: ${q.id}`,
  ].filter(Boolean).join(' | ');
  const lines = [
    `### Question ${q.no}: ${KIND_LABEL[q.kind]}${q.kind === 'incorrect' && (q.confidence === 'guessed' || q.confidence === 'unsure') ? ` (I marked it as ${q.confidence})` : ''}`,
    meta,
    q.source ? `Source: ${q.source} (verified previous-year question)` : q.aiWritten ? 'Source: AI-written practice question, not a previous-year question' : 'Source: practice question, not verified as a previous-year question',
    '',
    clean(q.stem),
    '',
    ...q.options.map((o) => `${o.key}. ${clean(o.text)}`),
    '',
    `My final answer: ${opt(q.selected)}`,
    `Correct answer: ${opt(q.correct)}`,
    (q.pastWrong ?? 0) > 0 ? `I also answered this question wrongly ${plural(q.pastWrong!, 'time')} in earlier tests.` : null,
    q.explanation ? `Explanation given in the app: ${clean(q.explanation)}` : 'Explanation given in the app: none',
  ];
  return lines.filter((l) => l !== null).join('\n');
}

function instructions(language: 'en' | 'hi'): string {
  return `You are an expert instructor preparing students for the ${EXAM} examination.
Analyze my actual exam performance below and prepare personalized revision notes.
My main objective is to understand the concepts behind my mistakes and avoid repeating them in future exams.

Instructions:
1. Go through every incorrect, guessed and skipped question listed below and name the exact concept or subtopic it tests.
2. For each: why my answer was wrong (if I answered), why the correct answer is right, and the concept behind it. Teach the idea; do not just repeat the question and answer.
3. Treat a guessed correct answer as not yet known.
4. Give extra weight to topics with several mistakes and to questions I have got wrong before.
5. Cover the related syllabus points of each weak topic that the ${EXAM} examination could ask, with facts, commands, definitions, comparisons, examples and exam traps. Leave out textbook detail and advanced material outside the syllabus.
6. Where the data does not show why I went wrong, explain the concept without guessing at my reasoning.
7. Do not invent syllabus weightage, and do not call a question a PYQ unless its source is marked as verified below.
8. The correct answers are the app's answer key. If you are sure one is wrong, say so clearly with the reason, instead of silently changing it.
9. State only facts you are sure of. Where a fact depends on the version (Windows, MS Office) or the source, say which. Follow Indian ITI textbook conventions, such as 1 KB = 1024 bytes.
10. Start straight away, with no introduction. Put the practice MCQs' answers together after the last question, so I can test myself first.

Required output:
A. Overall performance diagnosis.
B. Topic-wise weak-area analysis, ranked by revision priority.
C. Personalized notes for every weak topic, covering the relevant syllabus.
D. Detailed explanations of incorrect and guessed questions.
E. Important facts and concepts to memorize.
F. Common mistakes and confusing concepts to avoid.
G. A quick revision sheet for the weak topics.
H. 15–20 new practice MCQs based on my weak areas, with answers and explanations.

Make the notes useful for improving my next mock-test performance, not just for understanding this particular paper.
${language === 'hi' ? 'Write the notes in simple Hindi, keeping technical terms, commands and shortcuts in English.' : 'Write the notes in simple English.'}`;
}

/**
 * The full review prompt. One part when it fits; otherwise several parts split by topic, each complete
 * with the instructions and the performance summary, so no question is ever cut off.
 */
export function buildReviewPrompts(input: PromptInput, limit = PART_LIMIT): { title: string; text: string }[] {
  const lang = input.language ?? 'en';
  const topics = weakTopics(input);
  const need = needsRevision(input.questions);
  const rep = repeated(input, topics);
  const head = (partNote: string | null) => [
    instructions(lang),
    '',
    partNote,
    partNote ? '' : null,
    '## My exam details',
    summary(input),
    '',
    '## Weak topics (questions requiring revision, most first)',
    topicTable(input, topics),
    rep ? '\n## Repeated mistakes across tests' : null,
    rep,
    '',
    '## Questions requiring revision',
    input.tracksConfidence ? null : 'Confidence was not recorded for this test, so guessed questions cannot be shown.',
  ].filter((l) => l !== null).join('\n');

  if (!need.length) {
    return [{ title: 'Review prompt', text: `${head(null)}\nNone: every scored question was answered correctly${input.tracksConfidence ? ' and with confidence' : ''}. Give me notes that go one step deeper on these topics, and the practice MCQs.` }];
  }

  const blocks = new Map<string, string[]>();
  for (const t of topics) blocks.set(t.topic, []);
  for (const q of need) blocks.get(q.topic)!.push(questionBlock(q));
  const all = [...blocks.values()].flat();
  const single = `${head(null)}\n\n${all.join('\n\n')}`;
  if (single.length <= limit) return [{ title: 'Review prompt', text: single }];

  // Too long for one paste: fill parts topic by topic, splitting a topic only when it alone is too big.
  const room = Math.max(4000, limit - head('Part 99 of 99. Covers: ' + 'x'.repeat(300)).length - 200);
  type Part = { topics: string[]; blocks: string[]; size: number };
  const parts: Part[] = [];
  let cur: Part = { topics: [], blocks: [], size: 0 };
  const push = () => { if (cur.blocks.length) parts.push(cur); cur = { topics: [], blocks: [], size: 0 }; };
  for (const [topic, bs] of blocks) {
    const size = bs.reduce((n, b) => n + b.length + 2, 0);
    if (cur.size + size > room) push();
    for (const b of bs) {
      if (cur.size + b.length + 2 > room && cur.blocks.length) push();
      if (!cur.topics.includes(topic)) cur.topics.push(topic);
      cur.blocks.push(b);
      cur.size += b.length + 2;
    }
  }
  push();
  return parts.map((p, i) => {
    const note = `This is part ${i + 1} of ${parts.length} of my review. This part covers: ${p.topics.join(', ')}. The performance summary is the same in every part; explain only the questions in this part.`;
    return { title: `Part ${i + 1} of ${parts.length}: ${p.topics.join(', ')}`, text: `${head(note)}\n\n${p.blocks.join('\n\n')}` };
  });
}

/** The shorter prompt: performance and weak topics only, for broader notes. */
export function buildWeakTopicsPrompt(input: PromptInput): string {
  const lang = input.language ?? 'en';
  const topics = weakTopics(input);
  const rep = repeated(input, topics);
  return [
    `You are an expert instructor preparing students for the ${EXAM} examination.`,
    'Below is my actual performance in one test and the topics where I went wrong, guessed or skipped questions.',
    'Prepare broad revision notes for these weak topics, ranked by priority.',
    '',
    'For each weak topic give: the key concepts and definitions, important facts, commands or shortcuts, comparisons between easily confused ideas, common exam traps, and 5 practice MCQs with answers and short explanations.',
    'Cover the syllabus points of each topic that are likely to be asked, but avoid unrelated advanced material.',
    'Do not invent syllabus weightage, and do not label any question as a previous-year question.',
    'State only facts you are sure of, name the version (Windows, MS Office) where a fact depends on it, and follow Indian ITI textbook conventions such as 1 KB = 1024 bytes. Start straight away, with no introduction, and put the MCQ answers after the questions of each topic.',
    'Finish with a one-page quick revision sheet covering all the weak topics.',
    lang === 'hi' ? 'Write the notes in simple Hindi, keeping technical terms, commands and shortcuts in English.' : 'Write the notes in simple English.',
    '',
    '## My exam details',
    summary(input),
    '',
    '## Weak topics (most in need first)',
    topicTable(input, topics),
    rep ? '\n## Repeated mistakes across tests' : null,
    rep,
  ].filter((l) => l !== null).join('\n');
}

/**
 * The short prompt: every question to revise in one compact line, and instructions for a medium-length answer
 * (4 to 6 lines per question), shorter than full notes but with the reason behind each answer. Questions that do not fit are counted, not cut.
 */
export function buildShortPrompt(input: PromptInput, limit = PART_LIMIT): string {
  const lang = input.language ?? 'en';
  const need = needsRevision(input.questions);
  const opt = (q: Need, k: string | null) => (k ? `${k}. ${clean(q.options.find((o) => o.key === k)?.text)}` : 'not answered');
  const head = [
    `You are an expert instructor for the ${EXAM} examination.`,
    `Below are the questions I got wrong, guessed or skipped in a test (${input.correct}/${input.total} correct${input.accuracy !== null ? `, ${input.accuracy}% accuracy` : ''}).`,
    '',
    'Keep your answer MEDIUM LENGTH: clear and complete, but not long notes.',
    '- Group the questions by topic, with the topic name as a heading.',
    '- For each question, write 4 to 6 short lines (about 70 to 110 words):',
    '  1. The correct answer.',
    '  2. Why it is correct, in two or three simple sentences.',
    '  3. Why my answer was wrong, in one or two lines (leave this out if I did not answer).',
    '  4. One related fact the exam could also ask about this.',
    '  5. A fact, rule or memory trick to remember it.',
    '- Do not write introductions, conclusions or long theory.',
    '- End with "Must remember": 8 to 10 one-line facts from these mistakes.',
    '- If you are sure an answer key below is wrong, say so in one line with the reason.',
    '- State only facts you are sure of. Follow Indian ITI textbook conventions, such as 1 KB = 1024 bytes.',
    lang === 'hi' ? '- Write in simple Hindi, keeping technical terms in English.' : '- Write in simple English.',
    '',
    '## Questions',
  ].join('\n');
  if (!need.length) return `${head}\nNone: every scored question was answered correctly. Give me 5 one-line facts from these topics that are often asked.`;
  const lines: string[] = [];
  let size = head.length;
  for (const q of need) {
    const line = `- Q${q.no} [${q.topic}] ${clean(q.stem).replace(/\s*\n\s*/g, ' ')} | Options: ${q.options.map((o) => `${o.key}. ${clean(o.text)}`).join('; ')} | Mine: ${opt(q, q.selected)} | Correct: ${opt(q, q.correct)}`;
    if (size + line.length + 80 > limit) break;
    lines.push(line);
    size += line.length + 1;
  }
  const left = need.length - lines.length;
  return [head, ...lines, left > 0 ? `(${left} more questions left out to keep this short.)` : null].filter((l) => l !== null).join('\n');
}
