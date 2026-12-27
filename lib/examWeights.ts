// How many of the 100 questions each subject and topic is likely to carry, and how sure we are.
// Official: only 75 trade + 25 general (MPESB rulebooks 2022, 2024 and 2026).
// General part: the board's own 2022 and 2024 answer files label every question's section, so those counts are read, not guessed.
// Trade part: estimated. The 675 trade questions of the 9 official COPA papers of 2022 and 2024 were sorted by subject by this app
// (docs/weightage-research.md, labels in docs/weightage-labels.csv), pooled, and scaled to 75.
// The subject totals are also the full mock's split (start_full_mock; a test checks that they agree).
// Topics marked hidden carry a number only so the study plan can rank them; students see "not officially available".

export const TOPIC_MARKS: Record<string, Record<string, number>> = {
  'word-ppt': { word: 9, presentations: 4 },
  // Networking split into ten topics (migration 0067). The 13 marks follow the 41 networking questions of the three
  // 2024 papers in the repo, sorted into the new topics by the same rules, and scaled to 13: a small sample, so low confidence.
  networking: {
    'network-basics': 2.2, internet: 2.2, 'osi-tcpip': 1.9, 'protocols-ports': 1.6, 'transmission-media': 1.3, devices: 1.3,
    'ip-addressing': 1.3, 'email-communication': 0.6, 'wireless-mobile': 0.3, 'commands-troubleshooting': 0.3,
  },
  'os-hardware': { windows: 6, linux: 2, dos: 0.5, powershell: 0.25, hardware: 0.25 },
  spreadsheets: { 'basic-formulas': 6.8, advanced: 2, 'power-query': 0.2 },
  'computer-hardware': {
    fundamentals: 1.9, 'data-representation-logic-gates': 1.4, 'storage-devices': 1.1, 'input-devices': 1, cpu: 0.7, memory: 0.5,
    'output-devices': 0.4, 'bios-uefi-cmos-post': 0.3, 'ports-connectors': 0.1, 'power-smps-ups': 0.1, 'safety-first-aid-ewaste': 0.1, troubleshooting: 0.1,
    motherboard: 0.05, 'pc-assembly': 0.05, 'network-hardware': 0.05, 'laptops-mobile': 0.05, 'preventive-maintenance': 0.05, 'tools-lab-equipment': 0.05,
  },
  'cyber-security': { security: 6.5, 'it-act': 0.5 },
  mysql: { 'ddl-dml': 2, queries: 2 },
  'html-css': { html: 2.5, css: 0.5 },
  javascript: { basics: 1, dom: 1 },
  python: { basics: 1, 'control-flow': 1 },
  java: { basics: 1, oop: 1 },
  'cloud-sdlc': { cloud: 1.8, sdlc: 0.2 },
  ecommerce: { basics: 1 },
  'ai-tools': { basics: 0 }, // not in the exam syllabus
  'general-knowledge': { india: 4.5, 'mp-history': 1.5 },
  'basic-computer': { fundamentals: 4, 'networks-web': 2 },
  reasoning: { series: 4, logic: 2 },
  'maths-science': { arithmetic: 4, science: 3 },
};

export type Confidence = 'high' | 'medium' | 'low';
export type WeightKind = 'estimate' | 'paper' | 'none' | 'optional';
export type Weight = { kind: WeightKind; marks: number | null; conf: Confidence | null; label: string; short: string; tag: string; tip: string };

const SOURCE = 'the 9 official MPESB COPA papers of 2022 and 2024';
const CONF_TEXT: Record<Confidence, string> = { high: 'High', medium: 'Medium', low: 'Low' };

// Trade subjects: confidence, questions found (2022 + 2024), and the average a paper in each year.
const TRADE: Record<string, { conf: Confidence; n: number; y22: number; y24: number; note?: string }> = {
  'word-ppt': { conf: 'high', n: 111, y22: 13.8, y24: 11.2 },
  networking: { conf: 'medium', n: 110, y22: 8.2, y24: 15.4, note: 'It rose sharply in 2024.' },
  'os-hardware': { conf: 'high', n: 78, y22: 7.8, y24: 9.4 },
  spreadsheets: { conf: 'high', n: 77, y22: 8.2, y24: 8.8 },
  'computer-hardware': { conf: 'medium', n: 73, y22: 9.5, y24: 7.0 },
  'cyber-security': { conf: 'medium', n: 63, y22: 4.2, y24: 9.2, note: 'It doubled in 2024.' },
  mysql: { conf: 'medium', n: 33, y22: 3.8, y24: 3.6 },
  'html-css': { conf: 'medium', n: 28, y22: 2.5, y24: 3.6 },
  javascript: { conf: 'medium', n: 21, y22: 2.2, y24: 2.4 },
  'cloud-sdlc': { conf: 'low', n: 22, y22: 4.2, y24: 1.0 },
  ecommerce: { conf: 'low', n: 6, y22: 1.2, y24: 0.2 },
  python: { conf: 'low', n: 36, y22: 6.5, y24: 2.0, note: 'These figures are for Python, Java and general programming together (about 4 a paper); the app splits them 2 and 2.' },
  java: { conf: 'low', n: 36, y22: 6.5, y24: 2.0, note: 'These figures are for Python, Java and general programming together (about 4 a paper); the app splits them 2 and 2.' },
};

// General subjects: what the board's section labels showed in every 2024 paper, and in every 2022 paper.
const GENERAL: Record<string, { y24: number; y22: number; label: string }> = {
  'general-knowledge': { y24: 6, y22: 5, label: 'General Knowledge' },
  'basic-computer': { y24: 6, y22: 5, label: 'General Computer' },
  reasoning: { y24: 6, y22: 5, label: 'Logical knowledge (2022: General Reasoning)' },
  'maths-science/arithmetic': { y24: 4, y22: 5, label: 'Maths' },
  'maths-science/science': { y24: 3, y22: 5, label: 'Science' },
};

// Topic splits that the past papers support, with their confidence. Any other topic is not shown.
const TOPIC_CONF: Record<string, Confidence> = {
  'word-ppt/word': 'high', 'word-ppt/presentations': 'medium',
  ...Object.fromEntries(Object.keys(TOPIC_MARKS.networking).map((t) => [`networking/${t}`, 'low' as Confidence])),
  'os-hardware/windows': 'high', 'os-hardware/linux': 'low', 'os-hardware/dos': 'low',
  'spreadsheets/basic-formulas': 'high', 'spreadsheets/advanced': 'low', 'spreadsheets/power-query': 'low',
  'cyber-security/security': 'medium', 'cyber-security/it-act': 'low',
  'html-css/html': 'low', 'html-css/css': 'low', 'cloud-sdlc/cloud': 'low', 'cloud-sdlc/sdlc': 'low',
  'ecommerce/basics': 'low',
  ...Object.fromEntries(Object.keys(TOPIC_MARKS['computer-hardware']).map((t) => [`computer-hardware/${t}`, 'low' as Confidence])),
};

export const topicMarks = (subject: string, topic: string) => TOPIC_MARKS[subject]?.[topic] ?? 0;
export const subjectMarks = (subject: string) => Math.round(Object.values(TOPIC_MARKS[subject] ?? {}).reduce((a, b) => a + b, 0) * 10) / 10;
export const isOptional = (subject: string) => subject === 'ai-tools';

export function marksLabel(marks: number): string {
  if (marks <= 0) return 'Not in the syllabus';
  if (marks < 1) return 'Under 1 mark';
  const n = Math.round(marks);
  return `About ${n} ${n === 1 ? 'mark' : 'marks'}`;
}

// 100 questions, 1 mark each, so marks, questions and percent are the same number.
function amount(m: number, exact: boolean) {
  if (m < 1) return { label: 'Under 1% · under 1 Q', short: 'under 1%' };
  const n = Math.round(m);
  return { label: `${exact ? '' : '≈'}${n}% · ${exact ? '' : 'about '}${n} ${n === 1 ? 'Q' : 'Qs'}`, short: `${exact ? '' : '≈'}${n}%` };
}

const NONE = (tip: string): Weight => ({ kind: 'none', marks: null, conf: null, label: 'Weightage not officially available', short: 'not officially available', tag: '', tip });

export function weightOf(subject: string, topic?: string): Weight {
  if (isOptional(subject)) return { kind: 'optional', marks: 0, conf: null, label: 'Not in the exam syllabus', short: 'not in the syllabus', tag: 'Optional', tip: 'AI tools are in the DGT training course, but not in the MPESB exam syllabus.' };
  const g = GENERAL[topic ? `${subject}/${topic}` : subject] ?? (!topic && subject === 'maths-science' ? { y24: 7, y22: 10, label: 'Maths and Science' } : undefined);
  if (g) {
    return { kind: 'paper', marks: g.y24, conf: 'high', ...amount(g.y24, true), tag: 'From past papers',
      tip: `Every 2024 MPESB COPA paper had exactly ${g.y24} questions labelled “${g.label}” (2022: ${g.y22}). Read from the board's own answer files. The board does not promise the same split next time.` };
  }
  if (GENERAL[subject] || subject === 'maths-science') return NONE('The board labels only the section, not topics inside it, so this topic has no separate figure.');
  const s = TRADE[subject];
  if (!s) return NONE('No past-paper data for this subject.');
  const years = `2022: ${s.y22} a paper, 2024: ${s.y24} a paper.`;
  if (!topic) {
    const m = subjectMarks(subject);
    return { kind: 'estimate', marks: m, conf: s.conf, ...amount(m, false), tag: 'Estimated',
      tip: `Estimate from ${SOURCE}: ${s.n} questions found, sorted by subject by this app. ${years}${s.note ? ` ${s.note}` : ''} The board does not publish a subject split. Confidence: ${CONF_TEXT[s.conf]}. Real papers can differ.` };
  }
  const c = TOPIC_CONF[`${subject}/${topic}`];
  if (!c) return NONE(`Too few past questions to split this subject by topic. The whole subject is about ${Math.round(subjectMarks(subject))} of the 75 trade questions (estimate).`);
  const m = topicMarks(subject, topic);
  return { kind: 'estimate', marks: m, conf: c, ...amount(m, false), tag: 'Estimated',
    tip: `Estimate from ${SOURCE}, sorted by topic by this app. The board does not publish topic weightage. Confidence: ${CONF_TEXT[c]}. Real papers can differ.` };
}

// One line for small text, such as "≈9% of the exam (estimate)".
export function weightText(subject: string, topic?: string): string {
  const w = weightOf(subject, topic);
  if (w.kind === 'none') return 'Weightage not officially available';
  if (w.kind === 'optional') return 'Optional. Not in the exam syllabus';
  return `${w.short === 'under 1%' ? 'Under 1%' : w.short} of the exam${w.kind === 'estimate' ? ' (estimate)' : ''}`;
}

export const WEIGHT_METHOD = {
  official: 'Official: 75 trade questions and 25 general questions, 1 mark each, no negative marking (MPESB rulebook 2026).',
  general: 'General part: the 2022 and 2024 papers label each question’s section. Every 2024 paper had 6 general knowledge, 6 general computer, 6 reasoning, 4 maths and 3 science.',
  trade: `Trade part: the board publishes no subject split. This app sorted the 675 trade questions of ${SOURCE} by subject and scaled the counts to 75. These are estimates with a confidence level, not a forecast.`,
  none: '“Weightage not officially available” means there were too few past questions to give a fair figure.',
};

// ---- Syllabus progress and importance -------------------------------------------------------------
// Each exam topic gets a share of the 100 marks:
//   - its own figure where the papers support one (estimate or paper label), otherwise
//   - an equal split of what is left of its subject's figure (the "equal share" fallback).
// Shares are normalised so all exam topics add up to exactly 100. AI tools is outside the syllabus and gets 0.
export type Importance = 'high' | 'medium' | 'low';
export type TopicShare = { share: number; basis: 'figure' | 'equal-share' | 'optional'; importance: Importance; reason: string };
export const shareKey = (subject: string, topic: string) => `${subject}/${topic}`;

const level = (m: number): Importance => (m >= 4 ? 'high' : m >= 1.5 ? 'medium' : 'low');
const LEVEL_TEXT: Record<Importance, string> = { high: 'High', medium: 'Medium', low: 'Low' };
const round1 = (n: number) => Math.round(n * 10) / 10;

export function topicShares(list: { subject: string; topic: string }[]): Map<string, TopicShare> {
  const bySubject = new Map<string, string[]>();
  for (const { subject, topic } of list) bySubject.set(subject, [...(bySubject.get(subject) ?? []), topic]);
  const raw = new Map<string, { m: number; basis: TopicShare['basis']; conf: Confidence | null; subj: number; kind: WeightKind }>();
  for (const [subject, topics] of bySubject) {
    if (isOptional(subject)) { for (const t of topics) raw.set(shareKey(subject, t), { m: 0, basis: 'optional', conf: null, subj: 0, kind: 'optional' }); continue; }
    const subj = weightOf(subject).marks ?? 0;
    const own = topics.map((t) => ({ t, w: weightOf(subject, t) }));
    const shown = own.filter((x) => x.w.kind === 'estimate' || x.w.kind === 'paper');
    const rest = own.length - shown.length;
    const left = Math.max(0, subj - shown.reduce((a, x) => a + (x.w.marks ?? 0), 0));
    for (const { t, w } of own) {
      const isShown = w.kind === 'estimate' || w.kind === 'paper';
      raw.set(shareKey(subject, t), { m: isShown ? w.marks ?? 0 : rest > 0 ? left / rest : 0, basis: isShown ? 'figure' : 'equal-share', conf: w.conf, subj, kind: w.kind });
    }
  }
  const total = [...raw.values()].reduce((a, x) => a + x.m, 0);
  const out = new Map<string, TopicShare>();
  for (const [k, x] of raw) {
    const share = total > 0 ? (x.m * 100) / total : 0;
    if (x.basis === 'optional') { out.set(k, { share: 0, basis: 'optional', importance: 'low', reason: 'Not in the exam syllabus, so it does not count towards your progress.' }); continue; }
    const imp = level(x.m);
    const reason = x.basis === 'figure'
      ? `${LEVEL_TEXT[imp]}: about ${round1(x.m)} of the 100 questions${x.kind === 'paper' ? ', as labelled in the 2022 and 2024 papers' : ` in the 2022 and 2024 papers (estimate, ${x.conf ?? 'low'} confidence)`}.`
      : `${LEVEL_TEXT[imp]}: the papers do not split this subject by topic, so this topic gets an equal share of its subject's ${round1(x.subj)} questions (about ${round1(x.m)}).`;
    out.set(k, { share, basis: x.basis, importance: imp, reason });
  }
  return out;
}

export function subjectImportance(subject: string): { importance: Importance; reason: string } {
  if (isOptional(subject)) return { importance: 'low', reason: 'Not in the exam syllabus.' };
  const w = weightOf(subject);
  const m = w.marks ?? 0;
  const imp: Importance = m >= 8 ? 'high' : m >= 4 ? 'medium' : 'low';
  return { importance: imp, reason: `${LEVEL_TEXT[imp]}: about ${round1(m)} of the 100 questions${w.kind === 'paper' ? ' (2024 paper labels)' : ` (estimate, ${w.conf ?? 'low'} confidence)`}.` };
}

// Completion = sum of the shares of completed topics, out of 100. Parent subjects are never counted on their own.
export function syllabusProgress<T extends { subject: string; topic: string; done: boolean }>(items: T[]) {
  const shares = topicShares(items);
  let done = 0;
  const bySubject = new Map<string, { share: number; done: number; topics: number; completed: number }>();
  for (const it of items) {
    const s = shares.get(shareKey(it.subject, it.topic))?.share ?? 0;
    const b = bySubject.get(it.subject) ?? { share: 0, done: 0, topics: 0, completed: 0 };
    b.share += s; b.topics++;
    if (it.done) { done += s; b.done += s; b.completed++; }
    bySubject.set(it.subject, b);
  }
  const counted = items.filter((it) => !isOptional(it.subject));
  return {
    pct: counted.length > 0 && counted.every((it) => it.done) ? 100 : Math.min(99, Math.floor(done)), // 100 only when everything is ticked
    exact: done,
    topics: counted.length,
    completed: counted.filter((it) => it.done).length,
    shares,
    bySubject: new Map([...bySubject].map(([k, b]) => [k, { ...b, pct: b.completed === b.topics ? 100 : b.share > 0 ? Math.min(99, Math.floor((b.done / b.share) * 100)) : 0 }])),
  };
}
