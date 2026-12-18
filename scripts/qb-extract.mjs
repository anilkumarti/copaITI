// PYQ & Question Bank extractor.
// Reads an MPESB question-bank PDF and writes one JSON file per COPA paper, ready to upload to Google Drive.
//
//   npm run qb:extract -- <file.pdf> [output folder] [--all]
//
// Needs poppler's pdftotext and pdfinfo (macOS: `brew install poppler`). No npm packages.
// The PDF is read 40 pages at a time, so a 800-page file never sits in memory as one piece.
// --all keeps every trade's papers, not only COPA. Nothing is uploaded anywhere: you choose what goes to Drive.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { extractPapers, isCopaPaper } from '../lib/qbCore.ts';

const args = process.argv.slice(2);
const all = args.includes('--all');
const [pdf, outArg] = args.filter((a) => !a.startsWith('--'));
if (!pdf) {
  console.error('Usage: npm run qb:extract -- <file.pdf> [output folder] [--all]');
  process.exit(1);
}
const out = resolve(outArg ?? 'qb-out');
const run = (cmd, a) => execFileSync(cmd, a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

let total;
try {
  total = Number(run('pdfinfo', [pdf]).match(/Pages:\s+(\d+)/)?.[1] ?? 0);
} catch {
  console.error('pdfinfo was not found or could not read the file. Install poppler (macOS: brew install poppler).');
  process.exit(1);
}
const sha256 = createHash('sha256').update(readFileSync(pdf)).digest('hex');
console.log(`${basename(pdf)}: ${total} pages, sha256 ${sha256.slice(0, 12)}…`);

const pages = [];
const BATCH = 40;
for (let from = 1; from <= total; from += BATCH) {
  const to = Math.min(total, from + BATCH - 1);
  const text = run('pdftotext', ['-f', String(from), '-l', String(to), '-raw', '-enc', 'UTF-8', pdf, '-']);
  const parts = text.split('\f');
  for (let i = 0; i <= to - from; i++) pages.push(parts[i] ?? '');
  process.stdout.write(`\r  read pages ${to} of ${total}`);
}
process.stdout.write('\n');

const { papers, problems } = extractPapers(pages, { file: basename(pdf), sha256 });
const keep = all ? papers : papers.filter(isCopaPaper);
mkdirSync(out, { recursive: true });
const report = [`Source: ${basename(pdf)} (${total} pages, sha256 ${sha256})`, `Papers found: ${papers.length}; written: ${keep.length}${all ? '' : ' (COPA only)'}`, ''];
for (const p of keep) {
  const file = join(out, `qb-${p.pyq_paper.paper_id}.json`);
  writeFileSync(file, JSON.stringify(p, null, 1));
  const qs = p.questions;
  const low = qs.filter((q) => q.pyq.confidence < 0.8);
  const noKey = qs.filter((q) => !q.correct);
  const flags = {};
  qs.forEach((q) => q.pyq.flags.forEach((f) => { flags[f] = (flags[f] ?? 0) + 1; }));
  report.push(
    `${basename(file)}  ${p.title}`,
    `  pages ${p.pyq_paper.pages?.join('-')}, ${qs.length} questions, ${qs.filter((q) => q.track === 'trade').length} trade, ${qs.filter((q) => q.stem_hi).length} with Hindi`,
    `  answers missing or unclear: ${noKey.length ? noKey.map((q) => q.pyq.no).join(', ') : 'none'}`,
    `  low confidence (<0.8): ${low.length ? low.map((q) => q.pyq.no).join(', ') : 'none'}`,
    `  flags: ${Object.entries(flags).map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}`,
    '',
  );
}
if (problems.length) report.push('Problems:', ...problems.map((p) => `  ${p}`));
writeFileSync(join(out, 'report.txt'), `${report.join('\n')}\n`);
console.log(report.join('\n'));
console.log(`Files are in ${out}. Upload the qb-*.json files to your Drive folder, share them as "Anyone with the link", then add each link in Admin > PYQ Bank.`);
