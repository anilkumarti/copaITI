// The AI coach. The database does all the analysis (my_coach_input). The AI only writes it up in plain
// language and picks priorities. If the AI is unavailable, buildFallbackCoach writes a similar report from rules.

export type CoachTopic = {
  topic_id: string;
  name: string;
  subject: string;
  n: number;
  c: number;
  avg_sec: number | null;
  fast_wrong: number;
  levels: { level: number; n: number; c: number }[] | null;
};

export type CoachInput = {
  answered_total: number;
  accuracy: number | null;
  avg_sec: number | null;
  wrong: number;
  fast_wrong: number;
  exam_skip_pct: number | null;
  trend: number[];
  days_to_exam: number | null;
  streak: number | null;
  weak: CoachTopic[];
  strong: CoachTopic[];
  missed: string[];
};

export type CoachAction = { action: 'retry_mistakes' | 'practise_topic' | 'read_notes' | 'full_test'; topic_id: string | null; reason: string };
export type CoachOutput = {
  headline: string;
  findings: { title: string; detail: string; tone: 'risk' | 'watch' | 'good' }[];
  focus_today: CoachAction[];
  tip: string;
};

export const MIN_ANSWERS_FOR_COACH = 10;
const LEVEL_NAME: Record<number, string> = { 1: 'More easy', 2: 'Easy', 3: 'Tough', 4: 'More tough' };
const pct = (c: number, n: number) => (n > 0 ? Math.round((100 * c) / n) : 0);

export const COACH_SYSTEM = `You are a warm, honest exam coach for a student preparing for the MP ITI Training Officer (COPA) recruitment exam.
You are given analysed numbers about one student's practice. Write a short coaching report.
Rules:
- Use only the numbers and topics in the data. Never invent scores, topics, or facts.
- Be specific: name topics, give percentages, say what the pattern means for the exam.
- Fast wrong answers (answered in under 8 seconds and wrong) suggest guessing. Slow answers suggest a knowledge gap.
- Simple English, short sentences. Encouraging but direct. No greetings, no markdown.
- Reply with JSON only, in exactly this shape:
{"headline": string (max 140 chars),
 "findings": [{"title": string (max 60), "detail": string (max 220), "tone": "risk" | "watch" | "good"}] (3 or 4 items, most important first),
 "focus_today": [{"action": "retry_mistakes" | "practise_topic" | "read_notes" | "full_test", "topic_id": string or null, "reason": string (max 120)}] (2 or 3 items),
 "tip": string (max 160 chars, one practical study or exam-technique tip based on the data)}
topic_id must be copied exactly from the data's "weak" or "strong" lists, or null for full_test.`;

const clip = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

// Checks the AI's reply. Anything off-schema, or pointing at a topic that is not in the data, is dropped.
export function validateCoach(raw: unknown, input: CoachInput): CoachOutput | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const ids = new Set([...input.weak, ...input.strong].map((t) => t.topic_id));
  const headline = clip(r.headline, 140);
  const findings = (Array.isArray(r.findings) ? r.findings : [])
    .map((f) => {
      const o = (f ?? {}) as Record<string, unknown>;
      const tone: 'risk' | 'watch' | 'good' = o.tone === 'risk' || o.tone === 'good' ? o.tone : 'watch';
      return { title: clip(o.title, 60), detail: clip(o.detail, 220), tone };
    })
    .filter((f) => f.title && f.detail)
    .slice(0, 4);
  const actions = (Array.isArray(r.focus_today) ? r.focus_today : [])
    .map((a): CoachAction | null => {
      const o = (a ?? {}) as Record<string, unknown>;
      const action = o.action;
      if (action !== 'retry_mistakes' && action !== 'practise_topic' && action !== 'read_notes' && action !== 'full_test') return null;
      const topic = typeof o.topic_id === 'string' && ids.has(o.topic_id) ? o.topic_id : null;
      if (action !== 'full_test' && action !== 'retry_mistakes' && !topic) return null;
      return { action, topic_id: action === 'full_test' ? null : topic, reason: clip(o.reason, 120) };
    })
    .filter((a): a is CoachAction => !!a && !!a.reason)
    .slice(0, 3);
  if (!headline || findings.length < 2 || actions.length < 1) return null;
  return { headline, findings, focus_today: actions, tip: clip(r.tip, 160) };
}

// A rule-based report from the same numbers, used when the AI is unavailable, limited, or for guests.
export function buildFallbackCoach(i: CoachInput): CoachOutput {
  const findings: CoachOutput['findings'] = [];
  const acc = i.accuracy ?? 0;
  // Only a topic under 80% counts as a weak spot; otherwise the student is doing well everywhere.
  const worst = i.weak[0] && pct(i.weak[0].c, i.weak[0].n) < 80 ? i.weak[0] : undefined;
  const best = i.strong[0] ?? (i.weak[0] && !worst ? i.weak[0] : undefined);

  if (worst) {
    const lv = (worst.levels ?? []).filter((l) => l.n >= 3).map((l) => ({ ...l, p: pct(l.c, l.n) }));
    const low = lv.length > 1 ? lv.reduce((a, b) => (b.p < a.p ? b : a)) : null;
    findings.push({
      title: `${worst.name} needs work`,
      detail: `You are at ${pct(worst.c, worst.n)}% over ${worst.n} questions in ${worst.subject}.${low && low.p < 80 ? ` The ${LEVEL_NAME[low.level] ?? 'harder'} questions are hardest (${low.p}%).` : ''}`,
      tone: pct(worst.c, worst.n) < 60 ? 'risk' : 'watch',
    });
  }
  if (i.wrong >= 5 && i.fast_wrong / i.wrong >= 0.4) {
    findings.push({
      title: 'Many fast wrong answers',
      detail: `${i.fast_wrong} of your ${i.wrong} wrong answers took under 8 seconds. That usually means guessing. Read all four options before choosing.`,
      tone: 'risk',
    });
  } else if (i.avg_sec !== null && i.avg_sec > 72) {
    findings.push({ title: 'You are slower than the exam allows', detail: `You average ${i.avg_sec} seconds a question and the exam allows 72. Practise timed tests to build speed.`, tone: 'watch' });
  } else if (i.avg_sec !== null) {
    findings.push({ title: 'Your pace is fine', detail: `You average ${i.avg_sec} seconds a question, within the 72 the exam allows.`, tone: 'good' });
  }
  if (i.exam_skip_pct !== null && i.exam_skip_pct >= 15) {
    findings.push({ title: 'You skip too many questions in exams', detail: `${i.exam_skip_pct}% of exam questions were left blank. With a small negative mark, an informed guess usually pays.`, tone: 'watch' });
  }
  if (i.trend.length >= 3) {
    const half = Math.floor(i.trend.length / 2);
    const early = i.trend.slice(0, half).reduce((a, b) => a + b, 0) / half;
    const late = i.trend.slice(half).reduce((a, b) => a + b, 0) / (i.trend.length - half);
    if (late - early >= 5) findings.push({ title: 'Your scores are rising', detail: `Recent tests average ${Math.round(late)}%, up from ${Math.round(early)}%. Keep the routine going.`, tone: 'good' });
    else if (early - late >= 5) findings.push({ title: 'Your scores are slipping', detail: `Recent tests average ${Math.round(late)}%, down from ${Math.round(early)}%. Revisit your weak topics before new ones.`, tone: 'risk' });
  }
  if (best && findings.length < 4) findings.push({ title: `${best.name} is a strength`, detail: `You are at ${pct(best.c, best.n)}% over ${best.n} questions. Keep it fresh with a quick review.`, tone: 'good' });

  const actions: CoachAction[] = [];
  if (worst) {
    if (i.missed.length > 0) actions.push({ action: 'retry_mistakes', topic_id: worst.topic_id, reason: `Retry what you missed in ${worst.name}.` });
    actions.push({ action: 'read_notes', topic_id: worst.topic_id, reason: `Read the ${worst.name} notes.` });
    actions.push({ action: 'practise_topic', topic_id: worst.topic_id, reason: `Practise the ${worst.name} paper again.` });
  } else {
    actions.push({ action: 'full_test', topic_id: null, reason: acc >= 80 ? 'Take a Tough or mixed paper to keep raising the bar.' : 'Take a mixed paper to find your next weak spot.' });
  }

  return {
    headline: worst
      ? `You are at ${acc}% overall. ${worst.name} is the best place to gain marks.`
      : acc >= 80
        ? `You are at ${acc}% overall across ${i.answered_total} questions, with no weak topics. Try Tough and mixed papers next.`
        : `You are at ${acc}% overall across ${i.answered_total} questions. Keep practising to uncover weak spots.`,
    findings: findings.slice(0, 4),
    focus_today: actions.slice(0, 3),
    tip: i.fast_wrong > 3 ? 'Before answering, cover the options and say the answer in your head first.' : 'Review every wrong answer after a test. That is where the marks are.',
  };
}
