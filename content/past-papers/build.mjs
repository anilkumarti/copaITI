// Turns the .txt files in this folder into question banks (JSON for the admin importer, SQL for a direct load).
// Run from the project folder: node content/past-papers/build.mjs
// New questions go in as DRAFT papers: an admin checks the keys and publishes them.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const here = new URL('.', import.meta.url);
const banks = new URL('../../supabase/question-banks/', import.meta.url);
const SETS = [
  { file: '2024-09-30-shift-2', title: 'Based on the 2024 paper: 30 Sep, shift 2', year: 2024, shift: '30 Sep, shift 2' },
  { file: '2024-10-01-shift-1', title: 'Based on the 2024 paper: 1 Oct, shift 1', year: 2024, shift: '1 Oct, shift 1' },
  { file: '2024-10-01-shift-2', title: 'Based on the 2024 paper: 1 Oct, shift 2', year: 2024, shift: '1 Oct, shift 2' },
  { file: 'gap-set-1', title: 'Most asked areas: practice set 1' },
];
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// The same question always gets the same option order.
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h; };

const template = readFileSync(new URL('word-ppt.sql', banks), 'utf8');
const bodySql = template.slice(template.indexOf('\nbegin\n'));
const seen = new Map(); const count = {}; const keys = { A: 0, B: 0, C: 0, D: 0 }; let total = 0; let longest = 0;

// Hindi drafts sit in content/hindi, one line for each question in the same order. They stay drafts until an admin approves them.
function hindiLines(file) {
  const url = new URL(`../hindi/${file}.txt`, here);
  return existsSync(url) ? readFileSync(url, 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')) : null;
}

for (const set of SETS) {
  const hindi = hindiLines(set.file);
  const questions = readFileSync(new URL(`${set.file}.txt`, here), 'utf8').split('\n').map((l, i) => [l.trim(), i + 1]).filter(([l]) => l && !l.startsWith('#')).map(([line, n], row) => {
    const f = line.split('|');
    const [place, level, stem, right, w1, w2, w3] = f; const expl = f.slice(7).join('|');
    const where = `${set.file}:${n}`;
    const [subject, topic] = place.split('/');
    const opts = [right, w1, w2, w3];
    if (!topic || !expl || opts.some((o) => !o?.trim())) throw new Error(`${where}: a field is missing`);
    if (new Set(opts).size !== 4) throw new Error(`${where}: two options are the same`);
    if (!/^[1-5]$/.test(level)) throw new Error(`${where}: bad level`);
    if (seen.has(norm(stem))) throw new Error(`${where}: same question as ${seen.get(norm(stem))}`);
    seen.set(norm(stem), where);
    if (right.length > Math.max(w1.length, w2.length, w3.length) * 1.3 + 2) longest += 1;
    const order = [0, 1, 2, 3].sort((a, b) => hash(stem + opts[a]) - hash(stem + opts[b]));
    const h = hindi?.[row]?.split('|');
    if (hindi && (!h || h.length < 6)) throw new Error(`${where}: the Hindi line is missing or short`);
    const options = order.map((o, i) => ({ key: 'ABCD'[i], en: opts[o], ...(h ? { hi: h[o + 1] === '=' ? opts[o] : h[o + 1] } : {}) }));
    const correct = 'ABCD'[order.indexOf(0)];
    keys[correct] += 1; total += 1; count[subject] = (count[subject] ?? 0) + 1;
    return { subject, topic, stem_en: stem, options, correct, explanation_en: expl, ...(h ? { stem_hi: h[0], explanation_hi: h.slice(5).join('|') } : {}), marks: 1, negative_marks: 0, difficulty: Number(level), ...(set.year ? { source_year: set.year } : {}) };
  });
  if (hindi && hindi.length !== questions.length) throw new Error(`${set.file}: ${hindi.length} Hindi lines for ${questions.length} questions`);
  writeFileSync(new URL(`${set.file}.json`, banks), JSON.stringify({ format: 'copa-iti-questions/v1', title: set.title, questions }, null, 1) + '\n');
  const q = (s) => (s === undefined ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
  const tag = set.file;
  const sql = `-- ${set.title}. Built by content/past-papers/build.mjs; do not edit here.
do $q$
declare
  v_exam uuid := (select id from exams where slug = 'mp-iti-to');
  v_title text := ${q(set.title)};
  v_status text := 'draft';
  v_paper uuid; v_item jsonb; v_topic uuid; v_subject uuid; v_track text;
  v_q uuid; v_v uuid; v_n int := 0; v_skip int := 0;
  v_items jsonb := $j$${JSON.stringify(questions)}$j$::jsonb;` + bodySql
    .replaceAll('word-ppt', tag)
    .replace("insert into papers (title, status, question_count, published_at) values (v_title, 'published', 0, now())",
      `insert into papers (title, status, question_count, published_at, kind, exam_year, exam_shift)\n    values (v_title, v_status, 0, case when v_status = 'published' then now() end, ${set.year ? `'previous_year', ${set.year}, ${q(set.shift)}` : "'practice', null, null"})`)
    .replace("insert into questions (exam_id, track, subject_id, topic_id, status, source, difficulty, paper_id)", 'insert into questions (exam_id, track, subject_id, topic_id, status, source, source_year, difficulty, paper_id)')
    .replace("insert into question_versions (question_id, version, stem_en, options,", "insert into question_versions (question_id, version, stem_hi, hi_status, stem_en, options,")
    .replace("values (v_q, 1, v_item->>'stem_en'", "values (v_q, 1, v_item->>'stem_hi', case when v_item ? 'stem_hi' then 'draft' else 'none' end, v_item->>'stem_en'")
    .replace("(question_version_id, correct_key, explanation_en) values (v_v, v_item->>'correct', v_item->>'explanation_en')", "(question_version_id, correct_key, explanation_en, explanation_hi) values (v_v, v_item->>'correct', v_item->>'explanation_en', v_item->>'explanation_hi')")
    .replace("v_topic, 'published', v_title, (v_item", "v_topic, v_status, v_title, (v_item->>'source_year')::int, (v_item");
  if (!sql.includes('hi_status, stem_en') || !sql.includes("v_item->>'explanation_hi'")) throw new Error('the SQL template changed');
  if (!sql.includes('v_topic, v_status') || !sql.includes('values (v_title, v_status')) throw new Error('the SQL template changed');
  writeFileSync(new URL(`${tag}.sql`, banks), sql);
  console.log(set.title, questions.length);
}
console.log({ total, count, keys, rightOptionClearlyLongest: longest });
