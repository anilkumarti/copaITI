// The one JSON format for question papers. The admin screen validates against this live,
// and the server action validates again before anything is saved.

export const PAPER_FORMAT = 'copa-iti-questions/v1';
export const MAX_QUESTIONS = 200;

export type PaperOption = { key: string; en: string; hi?: string };
export type PaperQuestion = {
  stem_en: string;
  stem_hi?: string;
  options: PaperOption[];
  correct: string;
  explanation_en?: string;
  explanation_hi?: string;
  marks?: number;
  negative_marks?: number;
  difficulty?: 1 | 2 | 3;
  source_year?: number;
};
export type PaperJson = { format: typeof PAPER_FORMAT; title: string; questions: PaperQuestion[] };

export type Issue = { path: string; message: string };
export type ParseResult =
  | { ok: true; paper: PaperJson; warnings: Issue[] }
  | { ok: false; errors: Issue[] };

export const SAMPLE_PAPER = `{
  "format": "${PAPER_FORMAT}",
  "title": "Python basics - Paper 1",
  "questions": [
    {
      "stem_en": "Which keyword defines a function in Python?",
      "options": [
        { "key": "A", "en": "func" },
        { "key": "B", "en": "def" },
        { "key": "C", "en": "function" },
        { "key": "D", "en": "fun" }
      ],
      "correct": "B",
      "explanation_en": "Python uses the def keyword to define a function.",
      "marks": 1,
      "negative_marks": 0.25,
      "difficulty": 1
    }
  ]
}`;

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];
const TOP_FIELDS = new Set(['format', 'title', 'questions']);
const Q_FIELDS = new Set([
  'stem_en', 'stem_hi', 'options', 'correct', 'explanation_en', 'explanation_hi',
  'marks', 'negative_marks', 'difficulty', 'source_year',
]);
const OPT_FIELDS = new Set(['key', 'en', 'hi']);

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

export function parsePaper(raw: string): ParseResult {
  if (!raw.trim()) return { ok: false, errors: [{ path: '', message: 'Paste the question paper JSON first.' }] };

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    return { ok: false, errors: [{ path: '', message: `Not valid JSON: ${(e as Error).message}` }] };
  }

  const errors: Issue[] = [];
  const warnings: Issue[] = [];
  const err = (path: string, message: string) => errors.push({ path, message });

  if (!isObj(data)) return { ok: false, errors: [{ path: '', message: 'The top level must be a JSON object.' }] };

  for (const k of Object.keys(data)) if (!TOP_FIELDS.has(k)) err(k, `Unknown field "${k}".`);
  if (data.format !== PAPER_FORMAT) err('format', `"format" must be "${PAPER_FORMAT}".`);
  const title = text(data.title);
  if (!title) err('title', '"title" is required.');
  else if (title.length > 160) err('title', '"title" must be 160 characters or fewer.');

  const qs = data.questions;
  if (!Array.isArray(qs)) {
    err('questions', '"questions" must be an array.');
  } else {
    if (qs.length === 0) err('questions', 'Add at least one question.');
    if (qs.length > MAX_QUESTIONS) err('questions', `A paper can hold at most ${MAX_QUESTIONS} questions.`);
    const seen = new Map<string, number>();

    qs.forEach((q, i) => {
      const at = (f: string) => `questions[${i}].${f}`;
      const n = i + 1;
      if (!isObj(q)) return err(`questions[${i}]`, `Question ${n} must be an object.`);
      for (const k of Object.keys(q)) if (!Q_FIELDS.has(k)) err(at(k), `Question ${n}: unknown field "${k}".`);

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
      if (q.difficulty !== undefined && ![1, 2, 3].includes(q.difficulty as number)) err(at('difficulty'), `Question ${n}: "difficulty" must be 1, 2 or 3.`);
      if (q.source_year !== undefined && !(Number.isInteger(q.source_year) && (q.source_year as number) >= 1990 && (q.source_year as number) <= 2100)) err(at('source_year'), `Question ${n}: "source_year" must be a year such as 2023.`);
    });
  }

  if (errors.length) return { ok: false, errors };
  return { ok: true, paper: data as unknown as PaperJson, warnings };
}
