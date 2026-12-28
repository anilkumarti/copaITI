// "Improve with AI": a revision prompt built from one finished set, for ChatGPT.
// Pure functions, so they can be tested and used on the server or in the browser.

export type AiQuestion = {
  topic: string;
  stem: string;
  stemHi?: string | null;
  options: { key: string; text: string; textHi?: string | null }[];
  picked: string | null; // null: not answered (time ran out)
  correct: string;
  explanation?: string | null;
  wrongBefore?: boolean; // the student had got this question wrong before this set
  confidence?: 'sure' | 'unsure' | 'guessed' | null;
  seconds?: number | null; // time spent on it, when recorded
};

export type AiSet = {
  title: string; // e.g. "Quick set" or the test name
  questions: AiQuestion[];
  fixedOldMistakes?: number;
  timeTaken?: string | null; // only when it is really known
  subject?: string | null;
  marks?: string | null; // e.g. "62 out of 100" when the marking is not 1 a question
  accuracy?: string | null;
  negativeMarking?: boolean;
};

const optionText = (q: AiQuestion, key: string | null) => {
  if (!key) return '';
  const o = q.options.find((x) => x.key === key);
  return o ? `${key}. ${o.text}${o.textHi ? ` / ${o.textHi}` : ''}` : key;
};

function block(q: AiQuestion, n: number, withMine: boolean): string {
  const lines = [
    `${n}. [${q.topic}] ${q.stem}${q.stemHi ? `\n   (Hindi: ${q.stemHi})` : ''}`,
    ...q.options.map((o) => `   ${o.key}. ${o.text}${o.textHi ? ` / ${o.textHi}` : ''}`),
  ];
  if (withMine) lines.push(`   My answer: ${optionText(q, q.picked)}`);
  if (q.seconds) lines.push(`   Time I spent: ${q.seconds} s`);
  lines.push(`   Correct answer: ${optionText(q, q.correct)}`);
  if (q.explanation) lines.push(`   Explanation given by the app: ${q.explanation}`);
  const notes = [q.wrongBefore && 'I had also got this wrong before', q.confidence === 'guessed' && 'I guessed', q.confidence === 'unsure' && 'I was unsure'].filter(Boolean);
  if (notes.length) lines.push(`   Note: ${notes.join('; ')}.`);
  return lines.join('\n');
}

export function buildImprovePrompt(set: AiSet): string {
  const qs = set.questions;
  const right = qs.filter((q) => q.picked === q.correct);
  const wrong = qs.filter((q) => q.picked && q.picked !== q.correct);
  const skipped = qs.filter((q) => !q.picked);
  const lowSure = right.filter((q) => q.confidence === 'guessed' || q.confidence === 'unsure');
  const repeated = wrong.filter((q) => q.wrongBefore).length;

  // Score by topic, weakest first.
  const topics = new Map<string, { right: number; total: number }>();
  for (const q of qs) {
    const t = topics.get(q.topic) ?? { right: 0, total: 0 };
    t.total++;
    if (q.picked === q.correct) t.right++;
    topics.set(q.topic, t);
  }
  const byTopic = [...topics.entries()].sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total || b[1].total - a[1].total);
  const struggled = byTopic.filter(([, t]) => t.right < t.total).map(([name]) => name);

  const stats = [
    `- Test: ${set.title}, ${qs.length} questions`,
    set.subject ? `- Subject: ${set.subject}` : null,
    set.marks ? `- Marks: ${set.marks}${set.negativeMarking ? ' (with negative marking)' : ' (no negative marking)'}` : `- Marks: ${right.length} out of ${qs.length} (1 mark each${set.negativeMarking ? ', with negative marking' : ', no negative marking'})`,
    set.accuracy ? `- Accuracy on the questions I answered: ${set.accuracy}` : null,
    `- Correct: ${right.length}`,
    `- Incorrect: ${wrong.length}`,
    `- Not answered: ${skipped.length}`,
    set.timeTaken ? `- Time taken: ${set.timeTaken}` : null,
    set.fixedOldMistakes ? `- Old mistakes answered right this time: ${set.fixedOldMistakes}` : null,
    repeated ? `- Questions I got wrong again (wrong before too): ${repeated}` : null,
    `- Score by topic: ${byTopic.map(([name, t]) => `${name} ${t.right}/${t.total}`).join(', ')}`,
    struggled.length ? `- Topics where I struggled: ${struggled.join(', ')}` : null,
  ].filter(Boolean).join('\n');

  const parts = [
    'You are an expert instructor preparing students for the MP ITI Training Officer (COPA) 2027 examination.',
    'I have just completed a test in my exam preparation app. Analyse my actual performance and help me improve.',
    `My Test Performance:\n${stats}`,
  ];
  if (wrong.length) parts.push(`My Incorrect Answers:\n${wrong.map((q, i) => block(q, i + 1, true)).join('\n\n')}`);
  if (skipped.length) parts.push(`My Skipped Questions (not answered):\n${skipped.map((q, i) => block(q, i + 1, false)).join('\n\n')}`);
  if (lowSure.length) parts.push(`My Guessed / Low-Confidence Answers (right, but I was not sure):\n${lowSure.map((q, i) => block(q, i + 1, true)).join('\n\n')}`);
  const sureRight = right.filter((q) => !lowSure.includes(q));
  if (sureRight.length) parts.push(`Questions I answered correctly (for context only, no need to explain):\n${sureRight.map((q) => `- [${q.topic}] ${q.stem}`).join('\n')}`);

  parts.push(`Your Task:
1. Identify the concepts and subtopics where I need improvement based on my mistakes.
2. Explain the underlying concepts in simple, exam-oriented language. Focus on understanding rather than memorising answers.
3. For each incorrect answer, briefly explain why my answer was wrong and why the correct answer is right.
4. Highlight important facts, technical differences, definitions and common exam traps that I should remember.
5. Identify whether my mistakes indicate a conceptual gap, confusion between similar concepts, or a careless error.
6. Give me 5 new practice MCQs based on my weakest areas, with answers and brief explanations at the end.`);
  parts.push(`Important Instructions:
- Focus on my actual weaknesses, not the entire syllabus.
- Do not repeat information I already understand unless it is necessary for clarification.
- Keep explanations clear, practical and relevant to the MP ITI Training Officer (COPA) examination.
- Use headings, bullet points and tables wherever they improve readability.
- Maintain a balanced level of detail: not too short that concepts remain unclear, and not so long that revision becomes boring.
- Prioritise high-value exam concepts.
- Do not invent questions, answers or performance data.
- If information is unavailable, work with the available data rather than making assumptions.`);
  parts.push('My objective is to understand my mistakes, strengthen weak concepts and avoid repeating the same mistakes in future tests.');
  return parts.join('\n\n');
}

// Longer links can be refused, so above this the full prompt is copied instead (never cut short).
// chatgpt.com answered links of 60,000 characters (Dec 2026) and refused 80,000, which with a signed-in
// user's cookies is the server's header limit; 45,000 leaves room for those cookies.
// An English prompt of about 30k characters fits.
export const MAX_AI_URL = 45000;

export function chatGptUrl(prompt: string): string | null {
  const url = `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`;
  return url.length <= MAX_AI_URL ? url : null;
}

// "Improve with AI" on the weak-points sheet: the student's open mistakes, by topic.
// The sheet keeps the question, the right answer and why, and how often it was got wrong;
// not the options or which wrong answer was picked, so the prompt says so instead of guessing.
export type AiWeakItem = { stem: string; stemHi?: string | null; key: string; answer: string; answerHi?: string | null; explanation?: string | null; times: number };
export type AiWeakTopic = { name: string; subject: string; items: AiWeakItem[] };

export function buildWeakPointsPrompt(topics: AiWeakTopic[], all: { questions: number; topics: number }): string {
  const n = topics.reduce((s, t) => s + t.items.length, 0);
  const repeated = topics.reduce((s, t) => s + t.items.filter((q) => q.times > 1).length, 0);
  const scope = topics.length === all.topics ? 'all my weak topics' : topics.length === 1 ? 'one of my weak topics' : `my ${topics.length} weakest topics`;
  const stats = [
    `- These are questions I got wrong in practice and have not yet fixed (got right on two different days).`,
    `- This prompt covers ${scope}: ${n} questions in ${topics.length} ${topics.length === 1 ? 'topic' : 'topics'}. In all I have ${all.questions} such questions in ${all.topics} topics.`,
    repeated ? `- ${repeated} of these I got wrong more than once.` : null,
    `- By topic: ${topics.map((t) => `${t.name} (${t.subject}) ${t.items.length}`).join(', ')}`,
  ].filter(Boolean).join('\n');

  const sections = topics.map((t) => `Topic: ${t.name} (${t.subject})\n` + t.items.map((q, i) => [
    `${i + 1}. ${q.stem}${q.stemHi ? `\n   (Hindi: ${q.stemHi})` : ''}`,
    `   Correct answer: ${q.key}. ${q.answer}${q.answerHi ? ` / ${q.answerHi}` : ''}`,
    q.explanation ? `   Explanation given by the app: ${q.explanation}` : null,
    q.times > 1 ? `   Note: I got this wrong ${q.times} times.` : null,
  ].filter(Boolean).join('\n')).join('\n\n'));

  return [
    'You are an expert instructor preparing students for the MP ITI Training Officer (COPA) 2027 examination.',
    'Below are my weak points from my exam preparation app. Help me understand them and stop repeating these mistakes.',
    `My Weak Points:\n${stats}`,
    `My Incorrect Answers (the questions I keep getting wrong, with the right answer; my chosen wrong option was not recorded):\n\n${sections.join('\n\n')}`,
    `Your Task:
1. Identify the concepts and subtopics where I need improvement, based on these questions.
2. Explain the underlying concepts in simple, exam-oriented language. Focus on understanding rather than memorising answers.
3. For each question, briefly explain why the correct answer is right and which wrong options students usually confuse it with.
4. Highlight important facts, technical differences, definitions and common exam traps that I should remember.
5. Point out where these mistakes suggest a conceptual gap or confusion between similar concepts. Questions I got wrong more than once matter most.
6. Give me 5 new practice MCQs based on my weakest areas, with answers and brief explanations at the end.`,
    `Important Instructions:
- Focus on my actual weaknesses, not the entire syllabus.
- Keep explanations clear, practical and relevant to the MP ITI Training Officer (COPA) examination.
- Use headings, bullet points and tables wherever they improve readability.
- Maintain a balanced level of detail: not too short that concepts remain unclear, and not so long that revision becomes boring.
- Prioritise high-value exam concepts.
- Do not invent questions, answers or performance data.
- If information is unavailable, work with the available data rather than making assumptions.`,
    'My objective is to understand my mistakes, strengthen weak concepts and avoid repeating the same mistakes in future tests.',
  ].join('\n\n');
}
