// Reads original previous-year questions from the PYQ sheet tab or from JSON. Both use the same names for every field.
import { PAPER_FORMAT, type PaperQuestion } from './questionPaper';
import { parseDelimited } from './sheetImport';

export const PYQ_COLUMNS = [
  'question_id', 'track', 'subject', 'topic', 'stem_en', 'stem_hi', 'option_a', 'option_b', 'option_c', 'option_d', 'answer', 'explanation',
  'exam_year', 'exam_date', 'shift', 'paper_name', 'language', 'source_url', 'answer_verified', 'status',
] as const;
const EXTRA = ['official_id', 'cancelled', 'options', 'correct', 'explanation_en', 'explanation_hi', 'difficulty',
  'option_a_hi', 'option_b_hi', 'option_c_hi', 'option_d_hi'];
const KNOWN = new Set<string>([...PYQ_COLUMNS, ...EXTRA]);
const LETTERS = ['A', 'B', 'C', 'D'] as const;

export type PyqPaper = { ref: string; name: string; exam_year: number | null; exam_date: string; shift: string; source_url: string };
export type PyqItem = {
  no: number; official_id?: string; stem_en: string; stem_hi?: string; options: { key: string; en: string; hi?: string }[]; correct: string;
  explanation_en?: string; explanation_hi?: string; original_language: 'en' | 'hi' | 'both'; translated?: 'en' | 'hi';
  answer_status: 'official' | 'unofficial' | 'unverified'; cancelled?: boolean; difficulty?: number;
};
export type PyqRow = { line: number; paper: PyqPaper; item: PyqItem; place: Pick<PaperQuestion, 'track' | 'subject' | 'topic'>; publish: boolean };
export type PyqRejected = { line: number; text: string; why: string };
export type PyqRead = { rows: PyqRow[]; rejected: PyqRejected[]; error: string | null };

const LANGUAGES: Record<string, Pick<PyqItem, 'original_language' | 'translated'>> = {
  en: { original_language: 'en' }, english: { original_language: 'en' },
  hi: { original_language: 'hi' }, hindi: { original_language: 'hi' },
  '': { original_language: 'both' }, both: { original_language: 'both' }, 'en+hi': { original_language: 'both' }, 'english and hindi': { original_language: 'both' },
  'en, hi translated': { original_language: 'en', translated: 'hi' }, 'hi, en translated': { original_language: 'hi', translated: 'en' },
};
const VERIFIED: Record<string, PyqItem['answer_status']> = {
  official: 'official', yes: 'official', true: 'official', verified: 'official',
  unofficial: 'unofficial', unverified: 'unverified', no: 'unverified', false: 'unverified', '': 'unverified',
};
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** "copa-2024-09-30-s1-q012" is question 12 of paper copa-2024-09-30-s1. */
export function splitId(id: string): { ref: string; no: number } | null {
  const m = /^([a-z0-9]+(?:-[a-z0-9]+)*)-q(\d{1,3})$/.exec(id.trim().toLowerCase());
  return m && Number(m[2]) >= 1 ? { ref: m[1], no: Number(m[2]) } : null;
}
export const questionId = (ref: string, no: number) => `${ref}-q${String(no).padStart(3, '0')}`;

type Raw = Record<string, unknown>;
const str = (v: unknown) => (v === null || v === undefined ? '' : String(v).trim());

// One row, whichever way it came in. The text is kept exactly as it was typed, apart from spaces at the ends.
function readRow(raw: Raw, line: number): PyqRow | string {
  const get = (k: string) => str(raw[k]);
  const id = splitId(get('question_id'));
  if (!id) return 'question_id must be the paper’s reference and the question number, such as copa-2024-09-30-s1-q012.';

  let options: PyqItem['options'];
  if (Array.isArray(raw.options)) options = (raw.options as Raw[]).map((o) => ({ key: str(o?.key), en: str(o?.en), ...(str(o?.hi) ? { hi: str(o?.hi) } : {}) }));
  else options = LETTERS.map((k) => { const hi = get(`option_${k.toLowerCase()}_hi`); return { key: k, en: get(`option_${k.toLowerCase()}`), ...(hi ? { hi } : {}) }; });
  if (options.length !== 4 || options.some((o, i) => o.key !== LETTERS[i])) return 'A real question needs options A, B, C and D, in the order of the paper.';

  const lang = LANGUAGES[get('language').toLowerCase()];
  if (!lang) return 'language must be en, hi, both, “en, hi translated” or “hi, en translated”.';
  const verified = VERIFIED[get('answer_verified').toLowerCase()];
  if (!verified) return 'answer_verified must be official, unofficial or unverified.';
  const status = get('status').toLowerCase();
  if (!['', 'draft', 'published'].includes(status)) return 'status must be draft or published.';

  const stemHi = get('stem_hi');
  // A paper set only in Hindi has no English text, so its own wording is shown to everyone.
  const stem = get('stem_en') || (lang.original_language === 'hi' && !lang.translated ? stemHi : '');
  if (!stem) return 'The question text is blank.';
  const blank = options.find((o) => !o.en && !o.hi);
  if (blank) return `Option ${blank.key} is blank.`;
  options = options.map((o) => ({ ...o, en: o.en || (o.hi as string), ...(stemHi && !o.hi ? { hi: o.en } : {}) }));

  const correct = (get('answer') || get('correct')).toUpperCase();
  if (correct && !/^[A-D]$/.test(correct)) return 'answer must be A, B, C or D.';
  const date = get('exam_date');
  if (date && (!DATE.test(date) || Number.isNaN(Date.parse(date)))) return 'exam_date must look like 2024-09-30.';
  const year = get('exam_year') || date.slice(0, 4);
  if (year && !/^(19|20)\d\d$/.test(year)) return 'exam_year must be a year such as 2024.';
  if (date && year !== date.slice(0, 4)) return 'exam_year and exam_date do not agree.';
  const url = get('source_url');
  if (url && !/^https:\/\/\S+$/.test(url)) return 'source_url must start with https://';
  const track = get('track').toLowerCase().replace(/[\s-]+/g, '_');
  if (track && track !== 'trade' && track !== 'non_trade') return 'track must be trade or non_trade.';
  const level = get('difficulty');
  if (level && !/^[1-4]$/.test(level)) return 'difficulty must be 1 to 4.';

  return {
    line,
    paper: { ref: id.ref, name: get('paper_name'), exam_year: year ? Number(year) : null, exam_date: date, shift: get('shift'), source_url: url },
    item: {
      no: id.no, stem_en: stem, options, correct, ...lang, answer_status: verified,
      ...(get('official_id') ? { official_id: get('official_id') } : {}),
      ...(stemHi ? { stem_hi: stemHi } : {}),
      ...(get('explanation') || get('explanation_en') ? { explanation_en: get('explanation') || get('explanation_en') } : {}),
      ...(get('explanation_hi') ? { explanation_hi: get('explanation_hi') } : {}),
      ...(['yes', 'true', '1'].includes(get('cancelled').toLowerCase()) ? { cancelled: true } : {}),
      ...(level ? { difficulty: Number(level) } : {}),
    },
    place: { ...(track ? { track: track as 'trade' | 'non_trade' } : {}), subject: get('subject').toLowerCase(), topic: get('topic').toLowerCase() },
    publish: status === 'published',
  };
}

export function readPyq(text: string): PyqRead {
  const out: PyqRead = { rows: [], rejected: [], error: null };
  const bad = (error: string): PyqRead => ({ rows: [], rejected: [], error });
  let raws: { line: number; raw: Raw }[];

  if (/^\s*[{[]/.test(text.replace(/^﻿/, ''))) {
    let json: Raw;
    try { json = JSON.parse(text.replace(/^﻿/, '')); } catch { return bad('This is not valid JSON.'); }
    if (json.format !== PAPER_FORMAT || !Array.isArray(json.questions)) return bad(`The JSON needs "format": "${PAPER_FORMAT}" and a "questions" list.`);
    // Anything that is the same for every question, such as exam_year or source_url, can stand once in "paper".
    const shared = typeof json.paper === 'object' && json.paper ? (json.paper as Raw) : {};
    raws = (json.questions as Raw[]).map((q, i) => ({ line: i + 1, raw: { ...shared, ...q } }));
  } else {
    const rows = parseDelimited(text);
    if (rows.length < 2) return bad('The header row and at least one question are needed.');
    const header = rows[0].map((h) => h.trim().toLowerCase().replace(/[\s-]+/g, '_'));
    const missing = ['question_id', 'subject', 'topic', 'option_a', 'option_b', 'option_c', 'option_d'].filter((c) => !header.includes(c));
    if (missing.length) return bad(`Missing columns: ${missing.join(', ')}. If the link is right, open the PYQ tab of the sheet first and copy the address again.`);
    raws = rows.slice(1).map((r, i) => ({ line: i + 2, raw: Object.fromEntries(header.map((h, c) => [h, r[c] ?? ''])) }));
    // Starting rows that have not been filled in yet are skipped.
    raws = raws.filter(({ raw }) => ['stem_en', 'stem_hi', 'option_a', 'option_b'].some((k) => str(raw[k])));
    if (raws.length === 0) return bad('No row has a question in it yet.');
  }

  const seen = new Map<string, number>();
  const first = new Map<string, PyqRow>();
  for (const { line, raw } of raws) {
    const fail = (why: string) => { out.rejected.push({ line, text: (str(raw.stem_en) || str(raw.stem_hi)).slice(0, 120), why }); };
    const unknown = Object.keys(raw).filter((k) => k && !KNOWN.has(k) && str(raw[k]));
    if (unknown.length) { fail(`Unknown column: ${unknown.join(', ')}.`); continue; }
    const row = readRow(raw, line);
    if (typeof row === 'string') { fail(row); continue; }
    const id = questionId(row.paper.ref, row.item.no);
    if (seen.has(id)) { fail(`${id} is already used in row ${seen.get(id)}.`); continue; }
    const f = first.get(row.paper.ref);
    if (f && (['exam_date', 'shift', 'source_url'] as const).some((k) => row.paper[k] && f.paper[k] && row.paper[k] !== f.paper[k])) {
      fail(`The date, shift or source differs from row ${f.line}, which is the same paper.`); continue;
    }
    seen.set(id, line);
    if (!f) first.set(row.paper.ref, row);
    out.rows.push(row);
  }
  return out;
}

/** Rows to paste into the PYQ tab: everything about the paper is filled in, only the question itself is left to add. */
export function starterRows(p: { ref: string; name: string; exam_year: number; exam_date: string | null; shift: string | null; source_url: string; question_count: number; key_status: string }, have: Set<number>): string {
  const cell = (c: string, no: number) => ({
    question_id: questionId(p.ref, no), exam_year: String(p.exam_year), exam_date: p.exam_date ?? '', shift: p.shift ?? '', paper_name: p.name,
    language: 'both', source_url: p.source_url, answer_verified: p.key_status, status: 'draft',
  } as Record<string, string>)[c] ?? '';
  const rows = Array.from({ length: p.question_count }, (_, i) => i + 1).filter((n) => !have.has(n));
  return [PYQ_COLUMNS.join('\t'), ...rows.map((n) => PYQ_COLUMNS.map((c) => cell(c, n)).join('\t'))].join('\n');
}
