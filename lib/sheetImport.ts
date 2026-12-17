// Turns a pasted or uploaded spreadsheet (CSV, or tab-separated text copied from Excel / Google Sheets)
// into the question paper JSON, so the same preview, checks and import are used for both.
import type { PaperJson, PaperQuestion } from './questionPaper';

const FORMAT: PaperJson['format'] = 'copa-iti-questions/v1';

export const SHEET_COLUMNS = ['id', 'subject', 'topic', 'question', 'A', 'B', 'C', 'D', 'E', 'F', 'correct', 'explanation', 'difficulty', 'marks', 'negative_marks', 'track', 'year'];

export const SHEET_TEMPLATE =
  'subject\ttopic\tquestion\tA\tB\tC\tD\tcorrect\texplanation\tdifficulty\tmarks\n' +
  'python\tbasics\tWhich keyword defines a function in Python?\tfunc\tdef\tfunction\tdefine\tB\tdef starts a function definition.\t1\t1\n';

// Splits text into rows of cells. Handles quoted cells that contain separators, quotes and line breaks.
export function parseDelimited(raw: string): string[][] {
  const text = raw.replace(/^﻿/, '');
  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  const sep = firstLine.includes('\t') ? '\t' : firstLine.includes(';') && !firstLine.includes(',') ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
      } else cell += c;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x.trim() !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim() !== '')) rows.push(row);
  return rows;
}

const ALIASES: Record<string, string> = {
  stem: 'question', stem_en: 'question', question_text: 'question', questions: 'question', q: 'question',
  option_a: 'A', option_b: 'B', option_c: 'C', option_d: 'D', option_e: 'E', option_f: 'F',
  answer: 'correct', ans: 'correct', correct_answer: 'correct', correct_option: 'correct', key: 'correct',
  explanation_en: 'explanation', reason: 'explanation', solution: 'explanation',
  level: 'difficulty', negative: 'negative_marks', negative_mark: 'negative_marks', source_year: 'year', category: 'track',
};
const canon = (h: string) => {
  const k = h.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (ALIASES[k]) return ALIASES[k];
  const up = k.toUpperCase();
  return ['A', 'B', 'C', 'D', 'E', 'F'].includes(up) ? up : k;
};

export type SheetRow = { line: number; id: string; q: PaperQuestion };
export type SheetRows = { rows: SheetRow[]; rejected: { line: number; text: string; why: string }[]; headerError: string | null };
export type SheetResult = { ok: true; json: string; count: number; notes: string[] } | { ok: false; errors: string[] };

// Reads every row it can. Rows with a problem are listed with the reason, so one bad cell never stops the rest.
export function readSheet(raw: string): SheetRows {
  const rows = parseDelimited(raw);
  const bad = (headerError: string): SheetRows => ({ rows: [], rejected: [], headerError });
  if (rows.length < 2) return bad('Paste the header row and at least one question row.');
  const header = rows[0].map(canon);
  if (header.includes('question_id') && header.includes('exam_year')) return bad('This tab holds previous-year questions. Import it from Admin, PYQ papers, so they keep their source.');
  const col = (name: string) => header.indexOf(name);
  const missing = ['question', 'A', 'B', 'correct'].filter((c) => col(c) < 0);
  if (missing.length) return bad(`Missing column${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}. The header row needs: ${SHEET_COLUMNS.slice(1, 13).join(', ')}.`);

  const out: SheetRows = { rows: [], rejected: [], headerError: null };
  rows.slice(1).forEach((r, idx) => {
    const line = idx + 2;
    const get = (name: string) => (col(name) >= 0 ? (r[col(name)] ?? '').trim() : '');
    const reject = (why: string) => { out.rejected.push({ line, text: get('question').slice(0, 120), why }); };
    const opts = (['A', 'B', 'C', 'D', 'E', 'F'] as const).map((k) => ({ key: k, en: get(k) }));
    let last = opts.length;
    while (last > 0 && !opts[last - 1].en) last--;
    const options = opts.slice(0, last);
    if (options.some((o) => !o.en)) { reject('An option is blank between filled options.'); return; }

    // correct: a letter, a number 1-6, or the full text of one option
    let correct = get('correct').toUpperCase();
    if (/^[1-6]$/.test(correct)) correct = 'ABCDEF'[Number(correct) - 1];
    if (!/^[A-F]$/.test(correct)) {
      const byText = options.find((o) => o.en.toLowerCase() === get('correct').toLowerCase());
      correct = byText?.key ?? correct;
    }

    const q: PaperQuestion = { stem_en: get('question'), options, correct };
    const subject = get('subject').toLowerCase();
    const topic = get('topic').toLowerCase();
    if (subject) q.subject = subject;
    if (topic) q.topic = topic;
    const track = get('track').toLowerCase().replace(/[\s-]+/g, '_');
    if (track === 'trade' || track === 'non_trade') q.track = track;
    if (get('explanation')) q.explanation_en = get('explanation');
    const num = (name: string) => { const v = get(name); return v === '' ? undefined : Number(v); };
    const d = num('difficulty'); if (d !== undefined) q.difficulty = d as PaperQuestion['difficulty'];
    const m = num('marks'); if (m !== undefined) q.marks = m;
    const n = num('negative_marks'); if (n !== undefined) q.negative_marks = n;
    const y = num('year'); if (y !== undefined) q.source_year = y;
    if (!q.stem_en) { reject('The question is blank.'); return; }
    out.rows.push({ line, id: get('id').toLowerCase(), q });
  });
  return out;
}

export function sheetToPaperJson(raw: string, title: string): SheetResult {
  const { rows, rejected, headerError } = readSheet(raw);
  if (headerError) return { ok: false, errors: [headerError] };
  if (rejected.length) return { ok: false, errors: rejected.map((r) => `Row ${r.line}: ${r.why}`) };
  const questions = rows.map((r) => r.q);
  const paper: PaperJson = { format: FORMAT, title: title.trim() || 'Imported questions', questions };
  return { ok: true, json: JSON.stringify(paper, null, 2), count: questions.length, notes: [`${questions.length} rows read.`] };
}
