// "Make my study plan" on the subject performance page: what is sent to the AI, and the checks on what comes back.
// Pure functions (type-only imports), so they can be tested without the AI.
import type { PerfMistake, Report } from './performance';

export type PerfPlan = {
  summary: string;
  focus: { topic: string; why: string; steps: string[] }[];
  misconceptions: { wrong: string; right: string }[];
  today: string;
};
type Q = { topic: string; q: string; my_answer: string; right: string; why: string; note: string };
export type PlanInput = {
  subject: string;
  accuracy: number | null;
  expected: string | null;
  weak_topics: { topic: string; priority: string; reasons: string[] }[];
  strong_topics: string[];
  sure_but_wrong: Q[];
  keep_missing: Q[];
  lucky_guesses: Q[];
};

export const PLAN_SYSTEM = `You are a strict, practical exam coach for the MP ITI Training Officer (COPA) exam
(100 MCQs, no negative marking). You get one student's real results in one subject: weak topics with reasons, questions
they were sure of but got wrong, questions they keep missing and lucky guesses, each with the right answer and the
app's explanation. Make a short, specific study plan.
Rules:
- "summary": max 40 words: where the student stands and the single biggest problem.
- "focus": up to 4 items, most important first. "topic" must be a weak topic name exactly as given.
  "why": max 25 words, from the data. "steps": 2 or 3 concrete actions, max 20 words each
  (a fact or difference to learn, a comparison to make, a 10-question quiz on the topic).
- "misconceptions": up to 4, from the questions given, sure-but-wrong first. "wrong": what the student seems to
  believe, max 20 words. "right": the correct fact, max 25 words, taken ONLY from the right answers and explanations.
- "today": one line, max 25 words: what to do in the next 30 minutes.
- Never add facts that are not in the right answers or explanations. Memory units: 1 KB = 1024 bytes.
No greetings, no markdown. Reply with JSON only:
{"summary": string, "focus": [{"topic": string, "why": string, "steps": [string]}], "misconceptions": [{"wrong": string, "right": string}], "today": string}`;

export const clip = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

const question = (m: PerfMistake, topic: string): Q => {
  const opt = (k: string | null) => (k ? clip((m.options ?? []).find((o) => o.key === k)?.en ?? k, 90) : 'none');
  const note = [m.sure_wrong ? `sure but wrong ${m.sure_wrong}x` : '', m.wrong >= 2 ? `wrong ${m.wrong} of ${m.seen}` : '', m.lucky ? 'lucky guess' : ''].filter(Boolean).join(', ');
  return { topic, q: clip(m.stem, 200), my_answer: opt(m.chosen), right: opt(m.correct), why: clip(m.explanation, 220), note };
};

export function planInput(
  subject: string, all: Report, lists: { sureWrong: PerfMistake[]; keepMissing: PerfMistake[]; lucky: PerfMistake[] },
  topicName: (i: number) => string, expected: { got: number; max: number } | null,
): PlanInput {
  return {
    subject,
    accuracy: all.accuracy,
    expected: expected ? `about ${expected.got} of ${expected.max} exam marks from this subject` : null,
    weak_topics: all.weak.slice(0, 6).map((w) => ({ topic: w.topic.name_en, priority: w.priority, reasons: w.reasons })),
    strong_topics: all.strong.slice(0, 6).map((s) => s.topic.name_en),
    sure_but_wrong: lists.sureWrong.slice(0, 8).map((m) => question(m, topicName(m.t))),
    keep_missing: lists.keepMissing.slice(0, 8).map((m) => question(m, topicName(m.t))),
    lucky_guesses: lists.lucky.slice(0, 4).map((m) => question(m, topicName(m.t))),
  };
}

/** Keeps only what fits the rules; throws if nothing useful is left. */
export function planCheck(raw: unknown, input: PlanInput): PerfPlan {
  const r = (raw ?? {}) as Record<string, unknown>;
  const names = new Map(input.weak_topics.map((w) => [w.topic.toLowerCase(), w.topic]));
  const focus = (Array.isArray(r.focus) ? r.focus : []).flatMap((f) => {
    const x = (f ?? {}) as Record<string, unknown>;
    const topic = names.get(clip(x.topic, 120).toLowerCase());
    const steps = (Array.isArray(x.steps) ? x.steps : []).map((s) => clip(s, 160)).filter(Boolean).slice(0, 3);
    return topic && steps.length ? [{ topic, why: clip(x.why, 200), steps }] : [];
  }).slice(0, 4);
  const misconceptions = (Array.isArray(r.misconceptions) ? r.misconceptions : []).flatMap((m) => {
    const x = (m ?? {}) as Record<string, unknown>;
    const wrong = clip(x.wrong, 180), right = clip(x.right, 220);
    return wrong && right ? [{ wrong, right }] : [];
  }).slice(0, 4);
  const plan = { summary: clip(r.summary, 300), focus, misconceptions, today: clip(r.today, 200) };
  if (!plan.focus.length && !plan.misconceptions.length) throw new Error('empty plan');
  return plan;
}
