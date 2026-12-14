// The one JSON format for question papers. The admin screen validates against this live,
// and the server action validates again before anything is saved.

export const PAPER_FORMAT = 'copa-iti-questions/v1';
export const MAX_QUESTIONS = 200; // per AI prompt and per stored paper
export const MAX_IMPORT = 600; // one upload; stored as parts of up to 200

export type PaperOption = { key: string; en: string; hi?: string };
export type PaperQuestion = {
  track?: 'trade' | 'non_trade';
  subject?: string;
  topic?: string;
  stem_en: string;
  stem_hi?: string;
  options: PaperOption[];
  correct: string;
  explanation_en?: string;
  explanation_hi?: string;
  marks?: number;
  negative_marks?: number;
  difficulty?: 1 | 2 | 3 | 4; // 1 more easy, 2 easy, 3 tough, 4 more tough
  source_year?: number;
};
export type PaperJson = {
  format: typeof PAPER_FORMAT;
  title: string;
  track?: 'trade' | 'non_trade';
  subject?: string;
  topic?: string;
  questions: PaperQuestion[];
};

export type Issue = { path: string; message: string };
export type ParseResult =
  | { ok: true; paper: PaperJson; warnings: Issue[] }
  | { ok: false; errors: Issue[] };

export const SAMPLE_PAPER = `{
  "format": "${PAPER_FORMAT}",
  "title": "Mixed basics - Paper 1",
  "questions": [
    {
      "subject": "python",
      "topic": "control-flow",
      "stem_en": "Which keyword defines a function in Python?",
      "options": [
        { "key": "A", "en": "func" },
        { "key": "B", "en": "def" },
        { "key": "C", "en": "function" },
        { "key": "D", "en": "define" }
      ],
      "correct": "B",
      "explanation_en": "Python uses the def keyword to define a function.",
      "marks": 1,
      "negative_marks": 0.25,
      "difficulty": 1
    },
    {
      "subject": "html-css",
      "topic": "html",
      "stem_en": "Which HTML tag creates a hyperlink?",
      "options": [
        { "key": "A", "en": "<link>" },
        { "key": "B", "en": "<a>" },
        { "key": "C", "en": "<href>" },
        { "key": "D", "en": "<url>" }
      ],
      "correct": "B",
      "explanation_en": "The anchor tag <a> creates a hyperlink; href holds the address."
    }
  ]
}`;

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];
const TOP_FIELDS = new Set(['format', 'title', 'track', 'subject', 'topic', 'questions']);
const SLUG = /^[a-z0-9][a-z0-9-]*$/;
const TRACKS = ['trade', 'non_trade'];
const Q_FIELDS = new Set([
  'track', 'subject', 'topic', 'stem_en', 'stem_hi', 'options', 'correct', 'explanation_en', 'explanation_hi',
  'marks', 'negative_marks', 'difficulty', 'source_year',
]);
const OPT_FIELDS = new Set(['key', 'en', 'hi']);

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

const ENTITIES: Record<string, string> = { nbsp: ' ', quot: '"', apos: "'", lt: '<', gt: '>' };

function decodeEntities(t: string): string {
  return t
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&(nbsp|quot|apos|lt|gt);/g, (_, n) => ENTITIES[n])
    .replace(/&amp;/g, '&');
}

// Repairs common damage from copying JSON out of a chat window. Only used when the text is not
// valid JSON as it stands. Returns the repaired text and what was fixed, or null if it still fails.
export function repairJson(raw: string): { text: string; note: string } | null {
  const base = raw
    .replace(/^\uFEFF/, '')
    .replace(/^\s*```[a-zA-Z]*\s*$/gm, '') // code fences
    .replace(/\u00a0/g, ' ');
  const steps: [string, (t: string) => string][] = [
    ['stray backslashes at line ends', (t) => t.replace(/\\[ \t]*$/gm, '')],
    ['HTML codes such as &#x20;', decodeEntities],
    ['curly quotes and trailing commas', (t) =>
      t.replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/,(\s*[}\]])/g, '$1')],
  ];
  let text = base;
  const done: string[] = base !== raw ? ['code fences or odd spaces'] : [];
  for (const [label, fn] of steps) {
    const next = fn(text);
    if (next !== text) { text = next; done.push(label); }
    try {
      JSON.parse(text);
      return { text, note: `The pasted text was cleaned up automatically (fixed ${done.join(', ')}). Check the preview.` };
    } catch {
      /* try the next repair */
    }
  }
  return null;
}

export function parsePaper(raw: string): ParseResult {
  if (!raw.trim()) return { ok: false, errors: [{ path: '', message: 'Paste the question paper JSON first.' }] };

  let data: unknown;
  let repairNote = '';
  try {
    data = JSON.parse(raw);
  } catch (e) {
    // Text copied from a chat window is often damaged. Try to repair it before giving up.
    const fixed = repairJson(raw);
    if (!fixed) return { ok: false, errors: [{ path: '', message: `Not valid JSON: ${(e as Error).message}` }] };
    data = JSON.parse(fixed.text);
    repairNote = fixed.note;
  }

  const errors: Issue[] = [];
  const warnings: Issue[] = repairNote ? [{ path: '', message: repairNote }] : [];
  const err = (path: string, message: string) => errors.push({ path, message });

  if (!isObj(data)) return { ok: false, errors: [{ path: '', message: 'The top level must be a JSON object.' }] };

  for (const k of Object.keys(data)) if (!TOP_FIELDS.has(k)) err(k, `Unknown field "${k}".`);
  if (data.format !== PAPER_FORMAT) err('format', `"format" must be "${PAPER_FORMAT}".`);
  const title = text(data.title);
  if (!title) err('title', '"title" is required.');
  else if (title.length > 160) err('title', '"title" must be 160 characters or fewer.');

  const place = (o: Record<string, unknown>, where: string, path: (f: string) => string) => {
    if (o.track !== undefined && !TRACKS.includes(o.track as string)) err(path('track'), `${where}: "track" must be "trade" or "non_trade".`);
    for (const f of ['subject', 'topic'] as const) {
      if (o[f] !== undefined && !(typeof o[f] === 'string' && SLUG.test(o[f] as string))) {
        err(path(f), `${where}: "${f}" must be a name such as "python" (lower case letters, digits, hyphens).`);
      }
    }
  };
  place(data, 'Paper', (f) => f);

  const qs = data.questions;
  if (!Array.isArray(qs)) {
    err('questions', '"questions" must be an array.');
  } else {
    if (qs.length === 0) err('questions', 'Add at least one question.');
    if (qs.length > MAX_IMPORT) err('questions', `One import can hold at most ${MAX_IMPORT} questions.`);
    const seen = new Map<string, number>();

    qs.forEach((q, i) => {
      const at = (f: string) => `questions[${i}].${f}`;
      const n = i + 1;
      if (!isObj(q)) return err(`questions[${i}]`, `Question ${n} must be an object.`);
      for (const k of Object.keys(q)) if (!Q_FIELDS.has(k)) err(at(k), `Question ${n}: unknown field "${k}".`);

      place(q, `Question ${n}`, at);

      const stem = text(q.stem_en);
      if (!stem) err(at('stem_en'), `Question ${n}: "stem_en" is required.`);
      else if (stem.length > 2000) err(at('stem_en'), `Question ${n}: "stem_en" is too long (max 2000).`);
      else {
        const dup = seen.get(stem.toLowerCase());
        if (dup) err(at('stem_en'), `Question ${n} repeats the text of question ${dup}.`);
        else seen.set(stem.toLowerCase(), n);
      }

      const keys: string[] = [];
      if (!Array.isArray(q.options)) {
        err(at('options'), `Question ${n}: "options" must be an array.`);
      } else {
        if (q.options.length < 2 || q.options.length > 6) err(at('options'), `Question ${n}: give 2 to 6 options (usually 4).`);
        q.options.forEach((o, j) => {
          if (!isObj(o)) return err(at(`options[${j}]`), `Question ${n}, option ${j + 1} must be an object.`);
          for (const k of Object.keys(o)) if (!OPT_FIELDS.has(k)) err(at(`options[${j}].${k}`), `Question ${n}, option ${j + 1}: unknown field "${k}".`);
          const key = typeof o.key === 'string' ? o.key : '';
          if (!OPTION_KEYS.includes(key)) err(at(`options[${j}].key`), `Question ${n}, option ${j + 1}: "key" must be one of A to F.`);
          else if (keys.includes(key)) err(at(`options[${j}].key`), `Question ${n}: option key "${key}" is used twice.`);
          else if (key !== OPTION_KEYS[j]) err(at(`options[${j}].key`), `Question ${n}: options must run A, B, C... in order (found "${key}" at position ${j + 1}).`);
          keys.push(key);
          if (!text(o.en)) err(at(`options[${j}].en`), `Question ${n}, option ${key || j + 1}: "en" text is required.`);
        });
      }

      if (typeof q.correct !== 'string' || !keys.includes(q.correct)) {
        err(at('correct'), `Question ${n}: "correct" must match one of the option keys${keys.length ? ` (${keys.join(', ')})` : ''}.`);
      }
      if (q.explanation_en !== undefined && typeof q.explanation_en !== 'string') err(at('explanation_en'), `Question ${n}: "explanation_en" must be text.`);
      if (!text(q.explanation_en)) warnings.push({ path: at('explanation_en'), message: `Question ${n} has no explanation.` });

      if (q.marks !== undefined && !(typeof q.marks === 'number' && q.marks > 0 && q.marks <= 10)) err(at('marks'), `Question ${n}: "marks" must be a number above 0 and up to 10.`);
      if (q.negative_marks !== undefined && !(typeof q.negative_marks === 'number' && q.negative_marks >= 0 && q.negative_marks <= 10)) err(at('negative_marks'), `Question ${n}: "negative_marks" must be a number from 0 to 10.`);
      if (q.difficulty !== undefined && ![1, 2, 3, 4].includes(q.difficulty as number)) err(at('difficulty'), `Question ${n}: "difficulty" must be 1, 2, 3 or 4 (1 more easy, 2 easy, 3 tough, 4 more tough).`);
      if (q.source_year !== undefined && !(Number.isInteger(q.source_year) && (q.source_year as number) >= 1990 && (q.source_year as number) <= 2100)) err(at('source_year'), `Question ${n}: "source_year" must be a year such as 2023.`);
    });
  }

  if (errors.length) return { ok: false, errors };
  return { ok: true, paper: data as unknown as PaperJson, warnings };
}

// ---------------------------------------------------------------- where each question goes

export type Catalog = {
  subjects: { id: string; track: string; slug: string; name_en: string }[];
  topics: { id: string; subject_id: string; slug: string; name_en: string }[];
};
export type Defaults = { track: string; subjectId: string; topicId: string };
export type Placement = { track: string; subjectId: string; topicId: string; subjectName: string; topicName: string };

// Priority for each question: its own fields, then the paper-level fields, then the dropdown choices.
export function resolvePaper(
  paper: PaperJson,
  defaults: Defaults,
  catalog: Catalog,
): { ok: true; placements: Placement[] } | { ok: false; errors: Issue[] } {
  const errors: Issue[] = [];
  const placements: Placement[] = [];
  const defSubject = catalog.subjects.find((s) => s.id === defaults.subjectId);
  const defTopic = catalog.topics.find((t) => t.id === defaults.topicId);

  paper.questions.forEach((q, i) => {
    const n = i + 1;
    const fail = (message: string) => errors.push({ path: `questions[${i}]`, message: `Question ${n}: ${message}` });

    const track = q.track ?? paper.track ?? (defaults.track || undefined);
    const subjectSlug = q.subject ?? paper.subject ?? defSubject?.slug;
    if (!subjectSlug) return fail('no subject. Add "subject" in the JSON or choose one in step 2.');

    const candidates = catalog.subjects.filter((s) => s.slug === subjectSlug && (!track || s.track === track));
    if (candidates.length === 0) {
      const exists = catalog.subjects.some((s) => s.slug === subjectSlug);
      return fail(exists ? `subject "${subjectSlug}" is not in the "${track}" category.` : `unknown subject "${subjectSlug}". See the name list in the format guide.`);
    }
    if (candidates.length > 1) return fail(`subject "${subjectSlug}" exists in both categories. Add "track".`);
    const subject = candidates[0];

    // A paper-level or dropdown topic only applies to questions in that same subject.
    const inheritsPaper = q.subject === undefined || q.subject === paper.subject;
    let topicSlug = q.topic ?? (inheritsPaper ? paper.topic : undefined);
    if (!topicSlug && defTopic && defTopic.subject_id === subject.id) topicSlug = defTopic.slug;
    if (!topicSlug) return fail(`no topic for ${subject.name_en}. Add "topic" in the JSON or choose one in step 2.`);

    const topic = catalog.topics.find((t) => t.subject_id === subject.id && t.slug === topicSlug);
    if (!topic) {
      const names = catalog.topics.filter((t) => t.subject_id === subject.id).map((t) => t.slug).join(', ');
      return fail(`unknown topic "${topicSlug}" for ${subject.name_en}. Available: ${names}.`);
    }
    placements.push({ track: subject.track, subjectId: subject.id, topicId: topic.id, subjectName: subject.name_en, topicName: topic.name_en });
  });

  return errors.length ? { ok: false, errors } : { ok: true, placements };
}

// Values the wizard can fill into its dropdowns from the JSON. Only what the JSON states clearly.
export function autoSelect(paper: PaperJson, catalog: Catalog): { track: string; subjectId: string; topicId: string } {
  const slugs = (pick: (q: PaperQuestion) => string | undefined, top: string | undefined) => {
    const set = new Set(paper.questions.map((q) => pick(q) ?? top));
    return set.size === 1 ? [...set][0] : undefined;
  };
  const track = paper.track ?? slugs((q) => q.track, undefined);
  const subjectSlug = slugs((q) => q.subject, paper.subject);
  const subject = subjectSlug ? catalog.subjects.find((s) => s.slug === subjectSlug && (!track || s.track === track)) : undefined;
  const topicSlug = subject ? slugs((q) => q.topic, paper.topic) : undefined;
  const topic = subject && topicSlug ? catalog.topics.find((t) => t.subject_id === subject.id && t.slug === topicSlug) : undefined;
  return { track: subject?.track ?? track ?? '', subjectId: subject?.id ?? '', topicId: topic?.id ?? '' };
}

// ---------------------------------------------------------------- AI prompt

export type PromptInput = {
  count: number;
  level: 'mixed' | 'easy' | 'medium' | 'hard';
  track: string;
  subjectSlug: string;
  subjectName: string;
  topicSlug: string;
  topicName: string;
};

const LEVEL_TEXT = {
  mixed: 'spread over four levels, with some questions at each (difficulty 1 = more easy, 2 = easy, 3 = tough, 4 = more tough)',
  easy: 'easy (difficulty 2)',
  medium: 'tough (difficulty 3)',
  hard: 'more tough (difficulty 4)',
} as const;

// One-question example of the exact structure, with the real track, subject and topic filled in.
export function promptExample(i: Pick<PromptInput, 'track' | 'subjectSlug' | 'topicSlug'>): string {
  return `{
  "format": "${PAPER_FORMAT}",
  "title": "<short paper title>",
  "track": "${i.track}",
  "subject": "${i.subjectSlug}",
  "topic": "${i.topicSlug}",
  "questions": [
    {
      "stem_en": "<question text>",
      "options": [
        { "key": "A", "en": "<option>" },
        { "key": "B", "en": "<option>" },
        { "key": "C", "en": "<option>" },
        { "key": "D", "en": "<option>" }
      ],
      "correct": "B",
      "explanation_en": "<one or two sentences>",
      "marks": 1,
      "negative_marks": 0.25,
      "difficulty": 1
    }
  ]
}`;
}

export function buildPrompt(i: PromptInput): string {
  const n = Math.max(1, Math.min(MAX_QUESTIONS, Math.floor(i.count) || 1));
  return `Write ${n} multiple-choice question${n === 1 ? '' : 's'} for the MP ITI Training Officer (COPA) exam.
Subject: ${i.subjectName}
Topic: ${i.topicName}
Level: ${LEVEL_TEXT[i.level]}

Reply with ONLY valid JSON: no markdown fences, no text before or after. Use exactly this structure and keep the track, subject and topic values exactly as shown:

${promptExample(i)}

Rules:
- The "questions" array must contain exactly ${n} question${n === 1 ? '' : 's'}, each different from the others.
- Each question has exactly 4 options with keys A, B, C, D, and exactly one correct answer. "correct" is a single letter.
- Questions must be factual, unambiguous and suited to the ${i.topicName} topic. Do not repeat the answer in the question.
- Write a short, accurate explanation for every question.
- Do not add any field that is not in the structure above.
- Before replying, check every answer key and make sure the JSON is valid.`;
}
