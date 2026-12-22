// PYQ & Question Bank: the pure rules shared by the extractor script, the server and the tests.
// No imports, so Node can run this file directly (scripts/qb-extract.mjs and tests/qb.test.mjs).
// This module is separate from the main question bank: nothing here reads or writes the `questions` table.

export const QB_FORMAT = 'copa-iti-questions/v1';
export const QB_EXTRACTOR = 'qb-extract 1';
export const COPA_SECTION = /computer operator and programming assistant/i;

export type QbOption = { key: string; en: string; hi?: string };
export type QbMeta = {
  no: number;
  official_id: string | null;
  page: number | null;
  section: string | null;
  confidence: number; // 0 to 1: how cleanly the question came out of the PDF
  flags: string[];
  answer_status: 'official' | 'unverified';
};
export type QbQuestion = {
  track?: 'trade' | 'non_trade';
  subject?: string;
  topic?: string;
  stem_en: string;
  stem_hi?: string;
  options: QbOption[];
  correct: string;
  explanation_en?: string;
  explanation_hi?: string;
  marks?: number;
  negative_marks?: number;
  difficulty?: 1 | 2 | 3 | 4;
  source_year?: number;
  pyq: QbMeta;
};
export type QbPaperInfo = {
  paper_id: string;
  exam: string;
  year: number;
  exam_date: string | null; // yyyy-mm-dd
  shift: string | null;
  source_file: string;
  source_sha256: string | null;
  pages: [number, number] | null;
  extracted_at: string;
  extractor: string;
  /** Response sheets carry the board's provisional key; the final key can change a few answers after objections. */
  answer_key?: 'provisional' | 'final';
};
export type QbPaper = { format: typeof QB_FORMAT; title: string; pyq_paper: QbPaperInfo; questions: QbQuestion[] };

// ---------- Extraction from the board's question-bank PDF (text from `pdftotext -raw`) ----------

const DEV = /[\u0900-\u097F]/;
const MONTHS: Record<string, string> = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' };
const JUNK = [
  /^MPESB \d{4}$/, /Department of Technical Education/i, /Recruitment Test/i, /^Moderato/i, /View (Report|QP|Challenged|Candidate)/i,
  /शिकायती प्रश्न/, /^Logout$/i, /^Print$/i, /^Submit$/i, /loggedin/i, /^Training officer/i, /Extra Questions Report/i, /Print Objection/i,
];

export function isoDate(s: string): string | null {
  const m = s.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})$/);
  const mm = m && MONTHS[m[2].toLowerCase()];
  return m && mm ? `${m[3]}-${mm}-${m[1].padStart(2, '0')}` : null;
}

// pdftotext puts a stray space after "िं" in some words (हैकिं ग). Rejoin only that case, which never ends a real word.
export function fixHindiSpacing(s: string): { text: string; changed: boolean } {
  const text = s.replace(/िं (?=[\u0915-\u0939\u0958-\u095F])/g, 'िं');
  return { text, changed: text !== s };
}

const tidy = (lines: string[]) => lines.join(' ').replace(/\s+/g, ' ').trim();

// Lines between two option letters: the English text comes first, then the Hindi.
function splitEnHi(lines: string[]): { en: string; hi: string; clean: boolean } {
  if (!lines.length) return { en: '', hi: '', clean: false };
  const firstHi = lines.findIndex((l) => DEV.test(l));
  if (firstHi > 0) return { en: tidy(lines.slice(0, firstHi)), hi: tidy(lines.slice(firstHi)), clean: true };
  if (firstHi === 0) return { en: '', hi: tidy(lines), clean: false };
  // No Devanagari: symbols, commands or code look the same in both languages.
  if (lines.length === 2) return { en: lines[0].trim(), hi: lines[1].trim(), clean: true };
  if (lines.length === 1) return { en: lines[0].trim(), hi: '', clean: true };
  const half = Math.floor(lines.length / 2);
  return { en: tidy(lines.slice(0, lines.length - half)), hi: tidy(lines.slice(lines.length - half)), clean: lines.length % 2 === 0 };
}

export type Extracted = { papers: QbPaper[]; problems: string[] };
export type ExtractOpts = { file: string; sha256?: string | null; exam?: string; firstPage?: number; now?: string };

/** Reads every paper in the text. `pages` is the text of each page, in order, starting at `firstPage`. */
export function extractPapers(pages: string[], opts: ExtractOpts): Extracted {
  const first = opts.firstPage ?? 1;
  const starts: number[] = [];
  let text = '';
  for (const p of pages) { starts.push(text.length); text += `${p}\n`; }
  const pageAt = (pos: number) => { let lo = 0; for (let i = 0; i < starts.length; i++) if (starts[i] <= pos) lo = i; return first + lo; };

  const heads = [...text.matchAll(/Testdate\s+(\d{1,2}\s+[A-Za-z]+\s+\d{4})/g)].map((m) => ({ pos: m.index ?? 0, date: m[1] }));
  const papers: QbPaper[] = [];
  const problems: string[] = [];
  heads.forEach((h, i) => {
    const seg = text.slice(h.pos, i + 1 < heads.length ? heads[i + 1].pos : text.length);
    const shiftM = seg.match(/TestSlot\s+(Shift\s*\d+)/i);
    const shift = shiftM ? shiftM[1].replace(/\s+/, ' ') : null;
    const date = isoDate(h.date);
    const year = date ? Number(date.slice(0, 4)) : 0;
    const paperId = `${date ?? 'undated'}-${shift ? `s${shift.replace(/\D/g, '')}` : 'x'}`;
    const qs: QbQuestion[] = [];
    const marks = [...seg.matchAll(/Q\.No:\s*(\d+)/g)];
    marks.forEach((m, j) => {
      const from = (m.index ?? 0) + m[0].length;
      const block = seg.slice(from, j + 1 < marks.length ? marks[j + 1].index : seg.length);
      const q = parseBlock(Number(m[1]), block, pageAt(h.pos + (m.index ?? 0)));
      q.source_year = year || undefined;
      qs.push(q);
    });
    const nos = new Set(qs.map((q) => q.pyq.no));
    if (nos.size !== qs.length) problems.push(`${paperId}: repeated question numbers`);
    papers.push({
      format: QB_FORMAT,
      title: `MPESB ITI Training Officer ${year || ''} · ${h.date}${shift ? ` ${shift}` : ''}`.replace(/\s+/g, ' ').trim(),
      pyq_paper: {
        paper_id: paperId, exam: opts.exam ?? 'MP ITI Training Officer (MPESB)', year, exam_date: date, shift,
        source_file: opts.file, source_sha256: opts.sha256 ?? null,
        pages: qs.length ? [qs[0].pyq.page ?? first, qs[qs.length - 1].pyq.page ?? first] : null,
        extracted_at: opts.now ?? new Date().toISOString(), extractor: QB_EXTRACTOR,
      },
      questions: qs,
    });
  });
  if (!heads.length) problems.push('No "Testdate" header found: this does not look like an MPESB question-bank file.');
  return { papers, problems };
}

function parseBlock(no: number, block: string, page: number): QbQuestion {
  const flags: string[] = [];
  let lines = block
    .replace(/([A-D])(Correct Ans\s*:)/g, '$1\n$2')
    .replace(/^([A-D])([A-D])$/gm, '$1\n$2')
    .split('\n').map((l) => l.trim()).filter((l) => l && !JUNK.some((r) => r.test(l)));
  const ansAt = lines.findIndex((l) => /^Correct Ans\s*:/i.test(l));
  const subAt = lines.findIndex((l) => /^Subject\s*:/i.test(l));
  const answerRaw = ansAt >= 0 ? lines[ansAt].replace(/^Correct Ans\s*:\s*/i, '').trim() : '';
  const section = subAt >= 0 ? lines[subAt].replace(/^Subject\s*:\s*/i, '').trim() : null;
  lines = lines.slice(0, ansAt >= 0 ? ansAt : subAt >= 0 ? subAt : lines.length);

  let official: string | null = null;
  const idAt = lines.findIndex((l) => /^\d{6,8}$/.test(l));
  if (idAt >= 0 && idAt <= 2) { official = lines[idAt]; lines = [...lines.slice(0, idAt), ...lines.slice(idAt + 1)]; } else flags.push('no_official_id');

  // Option letters must come in order A, B, C, D. A letter can carry its English text on the same line.
  const letters = ['A', 'B', 'C', 'D'];
  const at: { i: number; inline: string }[] = [];
  for (let i = 0, k = 0; i < lines.length && k < 4; i++) {
    const m = lines[i].match(/^([A-D])(?:\s+(.+))?$/);
    // Option A never starts the block: a question can begin with "A ..." (A DDoS attack is…).
    if (m && m[1] === letters[k] && (k > 0 || i > 0) && (!m[2] || !DEV.test(m[2]))) { at.push({ i, inline: m[2] ?? '' }); k++; }
  }
  const stem = splitEnHi(lines.slice(0, at.length ? at[0].i : lines.length));
  if (!stem.en && stem.hi && !at.length) flags.push('stem_unclear');
  const options: QbOption[] = at.map((a, k) => {
    const body = lines.slice(a.i + 1, k + 1 < at.length ? at[k + 1].i : lines.length);
    let en = '', hi = '', clean = true;
    if (a.inline) {
      // "B DistributedDistributed": the same text in both languages, run together.
      const t = a.inline, h = t.length / 2;
      if (!body.length && t.length % 2 === 0 && t.slice(0, h) === t.slice(h)) { en = t.slice(0, h); hi = en; }
      else { en = t; hi = tidy(body); }
    } else ({ en, hi, clean } = splitEnHi(body));
    if (!clean) flags.push(`option_${letters[k]}_unclear`);
    const fixed = fixHindiSpacing(hi);
    if (fixed.changed) flags.push('hi_respaced');
    return { key: letters[k], en, ...(fixed.text ? { hi: fixed.text } : {}) };
  });

  const stemHi = fixHindiSpacing(stem.hi);
  if (stemHi.changed && !flags.includes('hi_respaced')) flags.push('hi_respaced');
  let stemEn = stem.en;
  if (!stemEn) flags.push('no_english');
  if (!stemHi.text) flags.push('no_hindi');
  if (options.length !== 4) flags.push('options_missing');
  if (options.length === 4 && options.every((o) => !o.en)) flags.push('options_are_images');
  else if (options.some((o) => !o.en)) flags.push('option_text_missing');
  if (options.length === 4 && options.some((o) => !o.hi)) flags.push('option_hindi_missing');
  const correct = /^[A-D]$/.test(answerRaw) ? answerRaw : '';
  if (!correct) flags.push(answerRaw ? 'answer_unclear' : 'answer_missing');
  if (!section) flags.push('no_section');

  let c = 1;
  if (flags.includes('no_official_id')) c -= 0.2;
  if (['options_missing', 'option_text_missing', 'options_are_images', 'no_english'].some((f) => flags.includes(f))) c -= 0.5;
  if (flags.includes('no_hindi')) c -= 0.15;
  if (flags.includes('option_hindi_missing')) c -= 0.1;
  if (flags.some((f) => /_unclear$/.test(f))) c -= 0.2;
  if (!correct) c -= 0.3;
  stemEn = stemEn.replace(/\s+/g, ' ');

  const hint = sectionHint(section);
  return {
    track: hint.track,
    ...(hint.subject ? { subject: hint.subject } : {}),
    ...(hint.topic ? { topic: hint.topic } : {}),
    stem_en: stemEn,
    ...(stemHi.text ? { stem_hi: stemHi.text } : {}),
    options,
    correct,
    marks: 1,
    negative_marks: 0,
    pyq: { no, official_id: official, page, section, confidence: Math.max(0, Math.round(c * 100) / 100), flags, answer_status: correct ? 'official' : 'unverified' },
  };
}

/** The board labels each question's section. The general sections map straight onto this app's subjects. */
export function sectionHint(section: string | null): { track: 'trade' | 'non_trade'; subject?: string; topic?: string } {
  const s = (section ?? '').toLowerCase();
  if (COPA_SECTION.test(s)) return { track: 'trade' };
  if (/general knowledge|g\.?k/.test(s)) return { track: 'non_trade', subject: 'general-knowledge' };
  if (/general computer|computer knowledge/.test(s)) return { track: 'non_trade', subject: 'basic-computer' };
  if (/logical|reasoning/.test(s)) return { track: 'non_trade', subject: 'reasoning' };
  if (/math/.test(s)) return { track: 'non_trade', subject: 'maths-science', topic: 'arithmetic' };
  if (/science/.test(s)) return { track: 'non_trade', subject: 'maths-science', topic: 'science' };
  return section ? { track: 'non_trade' } : { track: 'trade' };
}

export const isCopaPaper = (p: QbPaper) => p.questions.some((q) => COPA_SECTION.test(q.pyq.section ?? '') || /COPA trade/.test(q.pyq.section ?? ''));

// ---------- Extraction from a candidate response sheet (2026 onwards) ----------
// MPESB's online exams give each candidate a "Candidate Response Sheet": every question with its Question ID,
// the four options with their Option IDs, the candidate's own answer and the board's correct answer.
// Only the questions and the board's answers are kept. The candidate's name, roll number and own answers are dropped.

/** MPESB paper codes whose trade is confirmed. 2026: Paper F was COPA (15 and 16 March). */
export const PAPER_TRADES: Record<string, string> = { F: 'COPA' };

export const isResponseSheet = (text: string) => /Candidate Response Sheet/i.test(text) || /Question ID\s*:-/i.test(text);

const RS_JUNK = [
  /PLEASE DO NOT REFRESH/i, /\(?Candidate Response Sheet\)?/i, /^ITI\s*TO\s*RT\b/i, /^Roll Number\b/i, /^Name of the\b/i, /^Candidate\b/i,
  /^Examination Name\b/i, /^Exam Date & Time\b/i, /^Options\s*:-?$/i, /^Page \d+( of \d+)?$/i,
];

/** "SSD / एसएसडी" → English and Hindi. Text with no Devanagari on the right (code, numbers) is the same in both. */
export function splitSlash(raw: string): { en: string; hi: string; clean: boolean } {
  const t = raw.replace(/\s+/g, ' ').trim();
  const parts = t.split(' / ');
  if (parts.length >= 2) {
    // The longest English part that has no Devanagari, so "a / b / ए / बी" splits in the middle.
    for (let i = parts.length - 1; i >= 1; i--) {
      const left = parts.slice(0, i).join(' / '), right = parts.slice(i).join(' / ');
      if (!DEV.test(left) && DEV.test(right)) return { en: left, hi: right, clean: true };
    }
    if (parts.length % 2 === 0) {
      const h = parts.length / 2, left = parts.slice(0, h).join(' / '), right = parts.slice(h).join(' / ');
      if (left === right) return { en: left, hi: right, clean: true };
    }
  }
  if (!DEV.test(t)) return { en: t, hi: '', clean: true };
  return { en: '', hi: t, clean: false };
}

export type SheetOpts = ExtractOpts & { trade?: string; ocr?: boolean };

// Text read from pictures: watermarks and the Hindi lines (which the reader cannot read) come out as noise.
const OCR_NOISE = [/a?dda ?247/i, /GET IT ON/i, /Google Play/i, /^[*•·\-–—_.,|]+$/];
/** Lines worth keeping from picture text: no watermark, no letters the reader invented for Hindi (à, ộ, ...). */
export function ocrKeep(line: string): boolean {
  const t = line.trim();
  if (!t || OCR_NOISE.some((r) => r.test(t))) return false;
  if (/[\u00C0-\u024F\u1E00-\u1EFF]/.test(t)) return false;
  if (/^[A-Za-z]$/.test(t)) return false;
  return true;
}
/** "decrease / Te+i" read from a picture: the part after the slash was Hindi, so only the English is kept. */
export function ocrEnglish(text: string): string {
  const t = text.replace(/\s+/g, ' ').trim();
  // The sheet writes "English / Hindi" with spaces; the reader sometimes drops one of them.
  const spaced = t.search(/ \/|\/ /);
  if (spaced > 0) return t.slice(0, spaced).trim();
  // "14.55% profit/14.55% लाभ": an unspaced slash splits only when the Hindi side repeats the English start (numbers, symbols).
  const i = t.lastIndexOf('/');
  if (i > 0) {
    const left = t.slice(0, i).trim(), right = t.slice(i + 1).trim();
    if (right && left.split(' ')[0] === right.split(' ')[0]) return left;
  }
  return t; // "TCP/IP"
}

/** Reads one response sheet: one paper, one shift. Returns no paper when the header cannot be read. */
export function extractResponseSheet(pages: string[], opts: SheetOpts): Extracted {
  const problems: string[] = [];
  let text = pages.join('\n');
  // The candidate's own details: found once, then scrubbed from every line before anything else is read.
  const personal: string[] = [];
  const roll = text.match(/Roll Number\s*[:\-]?\s*(\d{6,})/i)?.[1];
  if (roll) personal.push(roll);
  const name = text.match(/Name of the\s*\n?\s*Candidate\s*[:\-]?\s*([^\n]+)/i)?.[1]?.trim();
  if (name && /[A-Za-z\u0900-\u097F]{2}/.test(name) && !/Examination Name/i.test(name)) personal.push(name);
  const name2 = text.match(/Name of the\s+(?!Candidate)([^\n]+)\n\s*Candidate\b/i)?.[1]?.trim();
  if (name2 && /[A-Za-z\u0900-\u097F]{2}/.test(name2)) personal.push(name2);
  for (const v of personal) text = text.split(v).join(' ');

  const exam = text.match(/ITITO\s+(\d{4})\s+Paper\s+([A-Z]{1,2})\s+(\d{1,2}\s+[A-Za-z]{3}\s+\d{4})\s+S(\d)/i);
  const dt = text.match(/(\d{2})-(\d{2})-(\d{4})\s+(\d{2}):(\d{2})/);
  const code = exam?.[2]?.toUpperCase() ?? null;
  const date = exam ? isoDate(exam[3]) : dt ? `${dt[3]}-${dt[2]}-${dt[1]}` : null;
  const shiftNo = exam?.[4] ?? (dt ? (Number(dt[4]) < 12 ? '1' : '2') : null);
  if (!date) { problems.push('The exam date was not found in the sheet header.'); return { papers: [], problems }; }
  const year = Number(date.slice(0, 4));
  const trade = opts.trade ?? (code ? PAPER_TRADES[code] : undefined);
  if (!trade) problems.push(`Paper ${code ?? '?'}: its trade is not confirmed, so its questions are kept as "trade" without naming COPA.`);

  const lines = text.split('\n').map((l) => l.trim()).filter((l) => l && !RS_JUNK.some((r) => r.test(l)) && (!opts.ocr || ocrKeep(l)));
  const qs: QbQuestion[] = [];
  let section: string | null = null;
  let cur: { id: string; section: string | null; body: string[] } | null = null;
  const flush = () => { if (cur) { qs.push(parseSheetBlock(qs.length + 1, cur.id, cur.section, cur.body, year, trade, !!opts.ocr)); cur = null; } };
  for (const l of lines) {
    const sec = l.match(/^Section\s*:\s*([^,]+),?/i);
    if (sec) { flush(); section = sec[1].trim(); continue; }
    const qid = l.match(/^Question ID\s*:-?\s*(\d+)/i);
    if (qid) { flush(); cur = { id: qid[1], section, body: [] }; continue; }
    if (cur) cur.body.push(l);
  }
  flush();
  if (!qs.length) problems.push('No "Question ID" found: this does not look like a candidate response sheet.');
  const ids = new Set(qs.map((q) => q.pyq.official_id));
  if (ids.size !== qs.length) problems.push('Some Question IDs appear twice in the sheet.');
  const shift = shiftNo ? `Shift ${shiftNo}` : null;
  const paperId = `${date}-${shiftNo ? `s${shiftNo}` : 'x'}${code ? `-${code.toLowerCase()}` : ''}`;
  const label = `${Number(date.slice(8))} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(date.slice(5, 7)) - 1]} ${year}`;
  return {
    papers: qs.length ? [{
      format: QB_FORMAT,
      title: `MPESB ITI Training Officer ${year} · ${label}${shift ? ` ${shift}` : ''}${code ? ` · Paper ${code}${trade ? ` (${trade})` : ''}` : ''}`,
      pyq_paper: {
        paper_id: paperId, exam: opts.exam ?? 'MP ITI Training Officer (MPESB)', year, exam_date: date, shift,
        source_file: opts.file, source_sha256: opts.sha256 ?? null, pages: null,
        extracted_at: opts.now ?? new Date().toISOString(), extractor: `${QB_EXTRACTOR} response-sheet`, answer_key: 'provisional',
      },
      questions: qs,
    }] : [],
    problems,
  };
}

function parseSheetBlock(no: number, id: string, section: string | null, body: string[], year: number, trade?: string, ocr = false): QbQuestion {
  const flags: string[] = ocr ? ['ocr_text'] : [];
  const optIdRe = /^,?\s*Option ID\s*:\s*-?\s*(\d+),?$/i;
  const givenAt = body.findIndex((l) => /^Answer Given by Candidate/i.test(l));
  const correctAt = body.findIndex((l) => /^Correct Answer\s*:?-?/i.test(l));
  const main = body.slice(0, givenAt >= 0 ? givenAt : correctAt >= 0 ? correctAt : body.length);
  // The board's answer is named by its Option ID, which is matched to one of the four options.
  const keyId = correctAt >= 0 ? body.slice(correctAt).map((l) => l.match(/Option ID\s*:\s*-?\s*(\d+)/i)?.[1]).find(Boolean) ?? null : null;

  const BULLET = /^[▪■•●]\s*/;
  const optEnds = main.map((l, i) => (optIdRe.test(l) ? i : -1)).filter((i) => i >= 0);
  const stemLines: string[] = [];
  const optionTexts: { id: string; text: string }[] = [];
  if (optEnds.length) {
    const firstEnd = optEnds[0];
    const pre = main.slice(0, firstEnd);
    // Each option starts with a bullet mark. Without one, the first option starts at the first "English / हिंदी" line,
    // or else is the one line just before its Option ID.
    let stemEnd = pre.findIndex((l) => BULLET.test(l));
    if (stemEnd < 0) {
      const slash = pre.findIndex((l, i) => i > 0 && / \/ /.test(l) && DEV.test(l));
      stemEnd = slash > 0 ? slash : Math.max(1, pre.length - 1);
    }
    stemLines.push(...pre.slice(0, stemEnd));
    let start = stemEnd;
    optEnds.forEach((end) => {
      const text = main.slice(start, end).map((l) => l.replace(BULLET, '')).filter(Boolean).join(' ');
      optionTexts.push({ id: main[end].match(optIdRe)![1], text });
      start = end + 1;
    });
  } else stemLines.push(...main.map((l) => l.replace(BULLET, '')).filter(Boolean));

  const stem = ocr ? { en: stemLines.join(' ').replace(/\s+/g, ' ').trim(), hi: '', clean: true } : splitEnHi(stemLines);
  if (!stem.clean) flags.push('stem_unclear');
  const letters = ['A', 'B', 'C', 'D'];
  const options: QbOption[] = optionTexts.slice(0, 4).map((o, k) => {
    const sp = ocr ? { en: ocrEnglish(o.text), hi: '', clean: true } : splitSlash(o.text);
    if (!sp.clean) flags.push(`option_${letters[k]}_unclear`);
    return { key: letters[k], en: sp.en, ...(sp.hi ? { hi: sp.hi } : {}) };
  });
  const k = keyId ? optionTexts.slice(0, 4).findIndex((o) => o.id === keyId) : -1;
  const correct = k >= 0 ? letters[k] : '';
  if (!keyId) flags.push('answer_missing'); else if (k < 0) flags.push('answer_unclear');
  if (optionTexts.length !== 4) flags.push('options_missing');
  if (options.length === 4 && options.every((o) => !o.en)) flags.push('options_are_images');
  else if (options.some((o) => !o.en)) flags.push('option_text_missing');
  if (!ocr && options.length === 4 && options.some((o) => !o.hi)) flags.push('option_hindi_missing');
  if (!stem.en) flags.push('no_english');
  if (!stem.hi) flags.push('no_hindi');

  let c = 1;
  if (['options_missing', 'option_text_missing', 'options_are_images', 'no_english'].some((f) => flags.includes(f))) c -= 0.5;
  if (flags.includes('no_hindi')) c -= 0.15;
  if (flags.includes('option_hindi_missing')) c -= 0.1;
  if (flags.some((f) => /_unclear$/.test(f))) c -= 0.2;
  if (!correct) c -= 0.3;
  if (ocr) c -= 0.15;
  // Section A is the 25 general questions; Section B the 75 trade questions.
  const isTrade = /\bB\b/.test(section ?? '');
  const sectionName = section ? `${section}${isTrade ? (trade ? ` · ${trade} trade` : ' · trade') : ' · general'}` : null;
  return {
    track: isTrade ? 'trade' : 'non_trade',
    stem_en: stem.en,
    ...(stem.hi ? { stem_hi: stem.hi } : {}),
    options,
    correct,
    marks: 1,
    negative_marks: 0,
    source_year: year || undefined,
    pyq: { no, official_id: id, page: null, section: sectionName, confidence: Math.max(0, Math.round(c * 100) / 100), flags, answer_status: correct ? 'official' : 'unverified' },
  };
}

// ---------- Checking a paper file ----------

export type Checked = { ok: true; paper: QbPaper; warnings: string[] } | { ok: false; errors: string[] };

export function checkPaper(raw: unknown): Checked {
  const errors: string[] = [];
  const warnings: string[] = [];
  const p = raw as QbPaper;
  if (!p || typeof p !== 'object') return { ok: false, errors: ['The file is not JSON.'] };
  if (p.format !== QB_FORMAT) errors.push(`"format" must be "${QB_FORMAT}".`);
  const info = p.pyq_paper;
  if (!info || typeof info !== 'object') errors.push('"pyq_paper" is missing: make the file with the PYQ extractor.');
  else {
    if (!/^[\w-]{3,60}$/.test(info.paper_id ?? '')) errors.push('"pyq_paper.paper_id" is missing or has odd characters.');
    if (info.exam_date && !/^\d{4}-\d{2}-\d{2}$/.test(info.exam_date)) errors.push('"pyq_paper.exam_date" must be yyyy-mm-dd.');
  }
  if (!Array.isArray(p.questions) || !p.questions.length) errors.push('"questions" is empty.');
  else {
    if (p.questions.length > 300) errors.push('More than 300 questions in one paper.');
    const seen = new Set<number>();
    p.questions.forEach((q, i) => {
      const at = `Question ${i + 1}`;
      const no = q?.pyq?.no;
      if (!Number.isInteger(no) || no < 1 || no > 300) errors.push(`${at}: "pyq.no" must be a whole number from 1 to 300.`);
      else if (seen.has(no)) errors.push(`${at}: question number ${no} appears twice.`);
      else seen.add(no);
      if (typeof q?.stem_en !== 'string') errors.push(`${at}: "stem_en" is missing.`);
      if (!Array.isArray(q?.options)) errors.push(`${at}: "options" is missing.`);
      else if (q.options.length !== 4) warnings.push(`${at}: has ${q.options.length} options.`);
      // Options missing from the PDF (images, lost text) do not block the file: the question goes to "needs correction".
      if (q?.correct && !(q.options ?? []).some((o) => o.key === q.correct)) warnings.push(`${at}: the answer "${q.correct}" has no option text yet.`);
    });
  }
  return errors.length ? { ok: false, errors } : { ok: true, paper: p, warnings };
}

// ---------- Admin edits on top of the file ----------

export type QbOverride = Partial<Pick<QbQuestion, 'stem_en' | 'stem_hi' | 'options' | 'correct' | 'explanation_en' | 'explanation_hi'>>;

/** The question as students see it: the extracted text with the admin's corrections laid over it. */
export function effective(q: QbQuestion, o: QbOverride | null | undefined): QbQuestion {
  if (!o) return q;
  return { ...q, ...Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null)) } as QbQuestion;
}

/** Only the fields that differ from the file, so a later re-extraction still shows through where nobody edited. */
export function diffOverride(base: QbQuestion, next: QbOverride): QbOverride {
  const out: QbOverride = {};
  const same = (a: unknown, b: unknown) => JSON.stringify(a ?? '') === JSON.stringify(b ?? '');
  (['stem_en', 'stem_hi', 'correct', 'explanation_en', 'explanation_hi'] as const).forEach((k) => {
    if (next[k] !== undefined && !same(next[k], base[k])) (out as Record<string, unknown>)[k] = next[k];
  });
  if (next.options && !same(next.options, base.options)) out.options = next.options;
  return out;
}

/** Ready for students: question text, four option texts and an answer that is one of them. */
export function isComplete(q: Pick<QbQuestion, 'stem_en' | 'options' | 'correct'>): boolean {
  return !!q.stem_en.trim() && q.options.length >= 4 && q.options.every((o) => o.en.trim()) && q.options.some((o) => o.key === q.correct);
}

// ---------- Repeats and duplicates ----------

const STOP = new Set('the a an of to in is are was were which following what for and or by with on as at be it this that from given all none above below used use'.split(' '));
export const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\u0900-\u097F]+/g, ' ').trim();
// Light stemming, so "sends" and "send", "used" and "use" count as the same word.
const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w);
const words = (s: string) => new Set(norm(s).split(' ').filter((w) => w && !STOP.has(w)).map(stem));
function jaccard(a: Set<string>, b: Set<string>) {
  if (!a.size || !b.size) return 0;
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n / (a.size + b.size - n);
}

export type QbRef = { key: string; paper: string; q: Pick<QbQuestion, 'stem_en' | 'options' | 'correct'> };
export type Repeat = { exact: string[]; similar: string[]; papers: string[] };

/** Exact: same question and same options. Similar: most of the question's words match. Counted, never guessed. */
export function findRepeats(items: QbRef[], threshold = 0.7): Map<string, Repeat> {
  // Questions whose options are pictures can share their wording and still differ, so they are never matched.
  const prep = items.filter((it) => it.q.options.filter((o) => o.en.trim()).length >= 2).map((it) => ({
    it,
    full: `${norm(it.q.stem_en)}|${it.q.options.map((o) => norm(o.en)).sort().join('|')}`,
    w: words(it.q.stem_en),
    ow: words(it.q.options.map((o) => o.en).join(' ')),
  }));
  const out = new Map<string, Repeat>(items.map((it) => [it.key, { exact: [], similar: [], papers: [] }]));
  for (let i = 0; i < prep.length; i++) {
    for (let j = i + 1; j < prep.length; j++) {
      const a = prep[i], b = prep[j];
      let kind: 'exact' | 'similar' | null = null;
      if (a.full === b.full && a.full.length > 3) kind = 'exact';
      else if (jaccard(a.w, b.w) >= threshold && jaccard(a.ow, b.ow) >= 0.5) kind = 'similar';
      if (!kind) continue;
      const ra = out.get(a.it.key)!, rb = out.get(b.it.key)!;
      ra[kind].push(b.it.key); rb[kind].push(a.it.key);
      if (a.it.paper !== b.it.paper) {
        if (!ra.papers.includes(b.it.paper)) ra.papers.push(b.it.paper);
        if (!rb.papers.includes(a.it.paper)) rb.papers.push(a.it.paper);
      }
    }
  }
  return out;
}

// ---------- Relevance and importance ----------

export type Importance = 'very_high' | 'high' | 'medium' | 'low' | 'not_relevant' | 'needs_review';
export const IMPORTANCE_LABEL: Record<Importance, string> = {
  very_high: 'Very high', high: 'High', medium: 'Medium', low: 'Low', not_relevant: 'Not relevant', needs_review: 'Needs review',
};
export const DIFFICULTY_LABEL: Record<number, string> = { 1: 'More easy', 2: 'Easy', 3: 'Tough', 4: 'More tough' };
export const QTYPES = ['conceptual', 'factual', 'practical', 'numerical', 'application', 'command', 'code'] as const;
export type QType = (typeof QTYPES)[number];
export const QTYPE_LABEL: Record<QType, string> = {
  conceptual: 'Conceptual', factual: 'Factual', practical: 'Practical', numerical: 'Numerical', application: 'Application-based',
  command: 'Command / shortcut', code: 'Programming / code',
};

export type ScoreParts = { ai: number; syllabus: number; repeat: number };
/**
 * 0 to 100. Half the AI's judgement of how central the concept is, 30% how much its subject is likely to carry in the paper
 * (the app's estimate from past papers), 20% whether it was actually asked in more than one paper. Each part is shown to the admin.
 */
export function relevanceScore(aiRelevance: number, subjectMarks: number, papersRepeated: number): { score: number; parts: ScoreParts } {
  const ai = Math.max(0, Math.min(100, Math.round(aiRelevance)));
  const syllabus = Math.round(Math.min(1, subjectMarks / 13) * 100);
  const repeat = papersRepeated >= 2 ? 100 : papersRepeated === 1 ? 60 : 0;
  return { score: Math.round(ai * 0.5 + syllabus * 0.3 + repeat * 0.2), parts: { ai, syllabus, repeat } };
}

export function importanceFrom(score: number, inSyllabus: boolean, confidence: number): Importance {
  if (confidence < 0.5) return 'needs_review';
  if (!inSyllabus) return 'not_relevant';
  if (score >= 75) return 'very_high';
  if (score >= 60) return 'high';
  if (score >= 40) return 'medium';
  if (score >= 20) return 'low';
  return 'not_relevant';
}

export function frequencyLabel(r: { exact: number; similar: number; papers: number }): string {
  if (r.papers >= 2) return `Similar question in ${r.papers + 1} papers`;
  if (r.papers === 1) return r.exact ? 'Asked in 2 papers' : 'Repeated concept (2 papers)';
  if (r.exact || r.similar) return 'Repeated within one paper';
  return 'Asked once';
}

// ---------- Marking ----------

export type Graded = { correct: number; wrong: number; skipped: number; score: number; max: number };
/** +1 right, minus `negative` wrong, 0 skipped. The MPESB exam itself has no negative marking, so `negative` defaults to 0. */
export function grade(keys: { key: string; correct: string }[], answers: Record<string, string | undefined>, negative = 0): Graded {
  let correct = 0, wrong = 0, skipped = 0;
  for (const k of keys) {
    const a = answers[k.key];
    if (!a) skipped++;
    else if (a === k.correct) correct++;
    else wrong++;
  }
  return { correct, wrong, skipped, score: Math.round((correct - wrong * negative) * 100) / 100, max: keys.length };
}

// ---------- Spreadsheet round trip ----------

export const CSV_COLUMNS = [
  'source', 'paper', 'q_no', 'official_id', 'status', 'subject', 'topic', 'importance', 'relevance', 'difficulty', 'qtype',
  'stem_en', 'stem_hi', 'A_en', 'A_hi', 'B_en', 'B_hi', 'C_en', 'C_hi', 'D_en', 'D_hi', 'correct', 'answer_status',
  'explanation_en', 'explanation_hi', 'admin_note',
] as const;

const cell = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCsv = (rows: unknown[][]) => `\uFEFF${rows.map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;

/** CSV from Excel or Google Sheets, or tab-separated text pasted from either. */
export function parseCsv(raw: string): string[][] {
  const text = raw.replace(/^\uFEFF/, '');
  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  const sep = firstLine.includes('\t') && !firstLine.includes(',') ? '\t' : ',';
  const rows: string[][] = [];
  let row: string[] = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field === '') quoted = true;
    else if (ch === sep) { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((c) => c.trim())) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((c) => c.trim())) rows.push(row);
  return rows;
}

// ---------- Drive links ----------

/** Accepts a Drive share link, an "open?id=" link or the bare file id. */
export function driveId(input: string): string | null {
  const s = input.trim();
  const m = s.match(/\/d\/([\w-]{20,})/) || s.match(/[?&]id=([\w-]{20,})/) || s.match(/^([\w-]{20,})$/);
  return m ? m[1] : null;
}
