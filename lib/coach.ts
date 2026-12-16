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
  subjects?: { name: string; n: number; c: number }[];
  levels?: { level: number; n: number; c: number }[];
  coverage?: { topics_total: number; topics_practised: number; topics_solid: number; papers_total: number; papers_done: number };
  untouched?: { topic_id: string; name: string; subject: string; questions: number }[];
  recent?: { n7: number; c7: number; n_prev: number; c_prev: number; active7: number; active14: number };
  stuck?: { still_wrong: number; fixed: number };
  tests?: { n: number; exams: number; best: number | null };
};

// Deterministic numbers shown above the written report (same for AI and rule-based reports).
export type CoachView = {
  tiles: { label: string; value: string; sub: string; tone: 'good' | 'watch' | 'risk' | 'neutral' }[];
  subjects: { name: string; pct: number; n: number }[];
  coverage: { done: number; total: number; pct: number; solid: number } | null;
  plan: string | null;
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
topic_id must be copied exactly from the data's "weak", "strong" or "untouched" lists, or null for full_test.
Also use, when present: coverage (syllabus and papers done), subjects (accuracy per subject), levels (accuracy by difficulty 1 easiest to 4 hardest), recent (this week vs last week, active days), stuck (questions still wrong after 2+ tries, and questions fixed), untouched (topics never tried), days_to_exam.
Prefer insights a student would not see by themselves: a pattern across topics or subjects, a gap between difficulty levels, consistency, coverage versus time left. Do not just repeat the overall accuracy.`;

const clip = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

// Checks the AI's reply. Anything off-schema, or pointing at a topic that is not in the data, is dropped.
export function validateCoach(raw: unknown, input: CoachInput): CoachOutput | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const ids = new Set([...input.weak, ...input.strong, ...(input.untouched ?? [])].map((t) => t.topic_id));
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

const LVL = (l: number) => LEVEL_NAME[l] ?? `Level ${l}`;

export function buildCoachView(i: CoachInput): CoachView {
  const acc = i.accuracy ?? 0;
  const cov = i.coverage;
  const rec = i.recent;
  const tiles: CoachView['tiles'] = [
    { label: 'Accuracy', value: `${acc}%`, sub: `${i.answered_total} answered`, tone: acc >= 80 ? 'good' : acc >= 60 ? 'watch' : 'risk' },
  ];
  if (cov && cov.topics_total > 0) {
    const p = pct(cov.topics_practised, cov.topics_total);
    tiles.push({ label: 'Syllabus tried', value: `${p}%`, sub: `${cov.topics_practised} of ${cov.topics_total} topics`, tone: p >= 70 ? 'good' : p >= 35 ? 'watch' : 'risk' });
  }
  if (rec) {
    tiles.push({ label: 'Active days', value: `${rec.active7}/7`, sub: 'this week', tone: rec.active7 >= 5 ? 'good' : rec.active7 >= 3 ? 'watch' : 'risk' });
  }
  if (i.avg_sec !== null) {
    tiles.push({ label: 'Pace', value: `${i.avg_sec}s`, sub: 'per question (72s limit)', tone: i.avg_sec > 72 ? 'risk' : 'good' });
  }
  const subjects = [...(i.subjects ?? [])].filter((s) => s.n >= 3).sort((a, b) => a.c / a.n - b.c / b.n).map((s) => ({ name: s.name, pct: pct(s.c, s.n), n: s.n }));
  const coverage = cov && cov.papers_total > 0 ? { done: cov.papers_done, total: cov.papers_total, pct: pct(cov.papers_done, cov.papers_total), solid: cov.topics_solid } : null;
  let plan: string | null = null;
  if (cov && coverage && i.days_to_exam !== null && i.days_to_exam > 0) {
    const left = cov.papers_total - cov.papers_done;
    if (left <= 0) plan = `You have tried every paper. Use the ${i.days_to_exam} days left to repeat weak topics and take timed mixed tests.`;
    else {
      const perWeek = Math.max(1, Math.ceil(left / Math.max(1, i.days_to_exam / 7)));
      plan = `${left} papers are still untried and ${i.days_to_exam} days remain. About ${perWeek} paper${perWeek > 1 ? 's' : ''} a week finishes them in time.`;
    }
  } else if (coverage && coverage.total - coverage.done > 0) {
    plan = `${coverage.total - coverage.done} papers are still untried. Set your exam date in Profile to get a weekly target.`;
  }
  return { tiles, subjects, coverage, plan };
}

// A rule-based report from the same numbers, used when the AI is unavailable, limited, or for guests.
// Findings are scored by importance so the few shown are the ones that matter most.
export function buildFallbackCoach(i: CoachInput): CoachOutput {
  type F = CoachOutput['findings'][number] & { score: number };
  const found: F[] = [];
  const add = (score: number, title: string, detail: string, tone: F['tone']) => found.push({ score, title, detail, tone });
  const acc = i.accuracy ?? 0;
  const worst = i.weak[0] && pct(i.weak[0].c, i.weak[0].n) < 80 ? i.weak[0] : undefined;
  const best = i.strong[0];
  const cov = i.coverage;
  const rec = i.recent;

  if (worst) {
    const lv = (worst.levels ?? []).filter((l) => l.n >= 3).map((l) => ({ ...l, p: pct(l.c, l.n) }));
    const low = lv.length > 1 ? lv.reduce((a, b) => (b.p < a.p ? b : a)) : null;
    const p = pct(worst.c, worst.n);
    const second = i.weak.filter((t) => t !== worst && pct(t.c, t.n) < 80)[0];
    add(p < 60 ? 100 : 80, `${worst.name} is costing you marks`,
      `${p}% over ${worst.n} questions in ${worst.subject}.${low && low.p < 80 ? ` ${LVL(low.level)} questions are the hardest (${low.p}%).` : ''}${second ? ` Next in line: ${second.name} (${pct(second.c, second.n)}%).` : ''}`, p < 60 ? 'risk' : 'watch');
  }
  if (i.wrong >= 5 && i.fast_wrong / i.wrong >= 0.4) {
    add(90, 'You are guessing too fast', `${i.fast_wrong} of ${i.wrong} wrong answers took under 8 seconds. Read all four options before you pick.`, 'risk');
  } else if (i.avg_sec !== null && i.avg_sec > 72) {
    add(85, 'You are slower than the exam allows', `You average ${i.avg_sec}s a question and the exam gives 72s. Take timed tests to build speed.`, 'watch');
  }
  if (i.stuck && i.stuck.still_wrong >= 2) {
    add(88, `${i.stuck.still_wrong} questions keep beating you`, `You got these wrong more than once and still miss them. Read the explanation, then retry them today.${i.stuck.fixed ? ` You have already fixed ${i.stuck.fixed} earlier mistakes, so this works.` : ''}`, 'risk');
  } else if (i.stuck && i.stuck.fixed >= 3) {
    add(40, 'You learn from mistakes', `${i.stuck.fixed} questions you once got wrong are now correct. Retrying mistakes works for you.`, 'good');
  }
  if (cov && cov.topics_total > 0) {
    const p = pct(cov.topics_practised, cov.topics_total);
    const left = cov.topics_total - cov.topics_practised;
    const un = (i.untouched ?? []).slice(0, 3).map((t) => t.name).join(', ');
    if (p < 60 && left > 0) {
      const urgent = i.days_to_exam !== null && i.days_to_exam < 90;
      add(urgent ? 92 : 70, `${left} topics are still untouched`, `You have tried ${cov.topics_practised} of ${cov.topics_total} topics (${p}%). The exam covers everything.${un ? ` Start with ${un}.` : ''}`, urgent ? 'risk' : 'watch');
    }
  }
  if (i.levels && i.levels.length) {
    const ranked = i.levels.filter((l) => l.n >= 5);
    const hard = ranked.find((l) => l.level >= 3);
    const easy = ranked.find((l) => l.level <= 2);
    if (easy && hard && pct(easy.c, easy.n) - pct(hard.c, hard.n) >= 20) {
      add(75, 'Tough questions drag you down', `${pct(easy.c, easy.n)}% on ${LVL(easy.level)} but ${pct(hard.c, hard.n)}% on ${LVL(hard.level)}. The exam has hard questions, so do more of them in your strong topics.`, 'watch');
    } else if (easy && !hard && pct(easy.c, easy.n) >= 80) {
      add(65, 'Time to raise the difficulty', `You are strong on ${LVL(easy.level)} questions but have barely tried Tough ones. Try a Tough batch so the real exam holds no surprise.`, 'watch');
    }
  }
  const subs = (i.subjects ?? []).filter((s) => s.n >= 8).map((s) => ({ ...s, p: pct(s.c, s.n) })).sort((a, b) => a.p - b.p);
  if (subs.length >= 2 && subs[subs.length - 1].p - subs[0].p >= 20) {
    add(72, `${subs[0].name} lags behind`, `${subs[0].p}% there, against ${subs[subs.length - 1].p}% in ${subs[subs.length - 1].name}. Balanced subjects score more than one strong subject.`, 'watch');
  }
  if (rec) {
    if (rec.n_prev >= 10 && rec.n7 < rec.n_prev * 0.5) add(78, 'Your practice has dropped', `${rec.n7} questions this week against ${rec.n_prev} the week before. Even 15 a day keeps your memory warm.`, 'risk');
    else if (rec.n7 === 0 && i.answered_total > 0) add(82, 'No practice this week', 'You have not answered a question in the last 7 days. A short session today restarts your streak.', 'risk');
    else if (rec.n7 >= 10 && rec.n_prev >= 10 && rec.n7 >= rec.n_prev * 1.3) add(35, 'You are practising more', `${rec.n7} questions this week, up from ${rec.n_prev}. Keep the pace.`, 'good');
    if (rec.n7 >= 10 && rec.n_prev >= 10) {
      const d = pct(rec.c7, rec.n7) - pct(rec.c_prev, rec.n_prev);
      if (d >= 8) add(45, 'Accuracy is climbing', `${pct(rec.c7, rec.n7)}% this week, up ${d} points on last week.`, 'good');
      else if (d <= -8) add(74, 'Accuracy dipped this week', `${pct(rec.c7, rec.n7)}% this week, down ${-d} points. Slow down and review mistakes before new papers.`, 'risk');
    }
  }
  if (i.exam_skip_pct !== null && i.exam_skip_pct >= 15) {
    add(73, 'You leave too many exam questions blank', `${i.exam_skip_pct}% were skipped. The exam has no negative marking, so a blank can only lose marks. Answer every question.`, 'watch');
  }
  if (i.trend.length >= 3) {
    const half = Math.floor(i.trend.length / 2);
    const early = i.trend.slice(0, half).reduce((a, b) => a + b, 0) / half;
    const late = i.trend.slice(half).reduce((a, b) => a + b, 0) / (i.trend.length - half);
    if (early - late >= 5) add(76, 'Test scores are slipping', `Recent tests average ${Math.round(late)}%, down from ${Math.round(early)}%.`, 'risk');
    else if (late - early >= 5) add(44, 'Test scores are rising', `Recent tests average ${Math.round(late)}%, up from ${Math.round(early)}%.`, 'good');
  }
  if (best) add(30, `${best.name} is a strength`, `${pct(best.c, best.n)}% over ${best.n} questions. A quick review every few days is enough.`, 'good');
  if (found.length === 0) add(10, 'Good start', `${acc}% over ${i.answered_total} questions. Keep practising to uncover weak spots.`, acc >= 80 ? 'good' : 'watch');

  found.sort((a, b) => b.score - a.score);
  const top = found.filter((f) => f.tone !== 'good').slice(0, 3);
  const good = found.find((f) => f.tone === 'good');
  const findings = [...top, ...(good ? [good] : []), ...found.filter((f) => !top.includes(f) && f !== good)].slice(0, 4).map(({ title, detail, tone }) => ({ title, detail, tone }));

  const actions: CoachAction[] = [];
  const untouched = (i.untouched ?? [])[0];
  if (worst) {
    if (i.missed.length > 0) actions.push({ action: 'retry_mistakes', topic_id: worst.topic_id, reason: `Retry what you missed in ${worst.name}.` });
    actions.push({ action: 'read_notes', topic_id: worst.topic_id, reason: `Read the ${worst.name} notes before the next paper.` });
  } else if (i.stuck && i.stuck.still_wrong > 0) {
    actions.push({ action: 'retry_mistakes', topic_id: null, reason: 'Retry the questions you keep missing.' });
  }
  if (untouched && actions.length < 3 && cov && pct(cov.topics_practised, cov.topics_total) < 60) {
    actions.push({ action: 'practise_topic', topic_id: untouched.topic_id, reason: `Try ${untouched.name}: you have not touched it yet.` });
  }
  if (actions.length < 3 && worst) actions.push({ action: 'practise_topic', topic_id: worst.topic_id, reason: `Practise the ${worst.name} paper again.` });
  if (actions.length === 0) actions.push({ action: 'full_test', topic_id: null, reason: acc >= 80 ? 'Take a Tough or mixed paper to raise the bar.' : 'Take a mixed paper to find your next weak spot.' });

  const lead = findings.find((f) => f.tone !== 'good') ?? findings[0];
  const headline = worst
    ? `You are at ${acc}%. Fixing ${worst.name} is your quickest gain.`
    : lead.tone === 'good'
      ? `You are at ${acc}% with no weak topics. ${cov && pct(cov.topics_practised, cov.topics_total) < 60 ? 'Widen your coverage next.' : 'Raise the difficulty next.'}`
      : `You are at ${acc}%. Main focus: ${lead.title.charAt(0).toLowerCase()}${lead.title.slice(1)}.`;

  const tips = [
    i.fast_wrong / Math.max(1, i.wrong) >= 0.4 ? 'Before answering, cover the options and say the answer in your head first.' : null,
    i.exam_skip_pct !== null && i.exam_skip_pct >= 15 ? 'Cross out the two clearly wrong options, then guess between the rest.' : null,
    i.avg_sec !== null && i.avg_sec > 72 ? 'Give each question a hard limit of 60 seconds in practice, then move on.' : null,
    'Review every wrong answer after a test. That is where the marks are.',
  ].filter((t): t is string => !!t);
  return { headline: clip(headline, 140), findings, focus_today: actions.slice(0, 3), tip: tips[0] };
}
