'use server';

import { createHash } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { fetchSheet } from '@/lib/googleSheet';
import { PAPER_FORMAT, resolvePaper, type Catalog, type PaperJson } from '@/lib/questionPaper';
import { readPyq, type PyqPaper, type PyqRejected, type PyqRow } from '@/lib/pyqImport';
import { getProfile } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

const MAX_ROWS = 600;
const MAX_TEXT = 900_000;

export type PyqGroup = {
  paper: PyqPaper; known: boolean; title: string; add: number; same: number; different: number[]; publish: boolean;
  official: number; unofficial: number; unverified: number; cancelled: number;
};
export type PyqPreview = { hash: string; groups: PyqGroup[]; rejected: PyqRejected[] };
type Placed = PyqRow & { topicId: string };
type Read = { hash: string; groups: (PyqGroup & { rows: Placed[] })[]; rejected: PyqRejected[] };
export type PyqInput = { link?: string; text?: string };

async function read(input: PyqInput): Promise<Read | { error: string }> {
  if ((await getProfile())?.role !== 'admin') return { error: 'This account is not an admin.' };
  let text = String(input.text ?? '').slice(0, MAX_TEXT + 1);
  if (input.link) {
    const got = await fetchSheet(String(input.link).slice(0, 500));
    if (!got.ok) return { error: got.error };
    text = got.csv;
  } else if (text.length > MAX_TEXT) return { error: 'This is too large for one import. Send one paper at a time.' };
  const { rows, rejected, error } = readPyq(text);
  if (error) return { error };
  if (rows.length > MAX_ROWS) return { error: `There are ${rows.length} questions. Import up to ${MAX_ROWS} at a time.` };

  const supabase = createClient();
  const refs = [...new Set(rows.map((r) => r.paper.ref))];
  const [{ data: subjects }, { data: topics }, { data: papers }, { data: keys }] = await Promise.all([
    supabase.from('subjects').select('id, track, slug, name_en'), supabase.from('topics').select('id, subject_id, slug, name_en'),
    supabase.from('exam_papers').select('ref, name, exam_year, exam_date, shift, source_url, source_type, question_count').in('ref', refs),
    supabase.from('exam_paper_keys').select('ref, answers, official_ids, cancelled').in('ref', refs),
  ]);
  const cat: Catalog = { subjects: subjects ?? [], topics: topics ?? [] };
  const groups: Read['groups'] = [];
  for (const ref of refs) {
    const p = papers?.find((x) => x.ref === ref);
    const k = keys?.find((x) => x.ref === ref);
    const mine = rows.filter((r) => r.paper.ref === ref);
    const first = mine[0].paper;
    const fail = (r: PyqRow, why: string) => { rejected.push({ line: r.line, text: r.item.stem_en.slice(0, 120), why }); };
    const missing = p ? [] : (['name', 'exam_year', 'source_url'] as const).filter((f) => !first[f]);
    if (missing.length) {
      for (const r of mine) fail(r, `${ref} is not a paper on record. A new paper needs ${missing.map((m) => (m === 'name' ? 'paper_name' : m)).join(', ')}.`);
      continue;
    }
    const { data: saved } = await supabase.from('questions').select('pyq_no, current_version_id').eq('exam_ref', ref);
    const { data: stems } = saved?.length ? await supabase.from('question_versions').select('id, stem_en').in('id', saved.map((s) => s.current_version_id)) : { data: [] };
    const stemOf = new Map((saved ?? []).map((s) => [s.pyq_no as number, stems?.find((v) => v.id === s.current_version_id)?.stem_en as string]));

    const g: Read['groups'][number] = {
      paper: p ? { ref, name: p.name, exam_year: p.exam_year, exam_date: p.exam_date ?? '', shift: p.shift ?? '', source_url: p.source_url } : first,
      known: !!p, title: '', add: 0, same: 0, different: [], publish: false, official: 0, unofficial: 0, unverified: 0, cancelled: 0, rows: [],
    };
    for (const r of mine) {
      const { no } = r.item;
      const key = k?.answers[no - 1];
      if (no > (p?.question_count ?? 100)) { fail(r, `This paper has ${p?.question_count ?? 100} questions.`); continue; }
      if (p && ((r.paper.exam_year && r.paper.exam_year !== p.exam_year) || (r.paper.exam_date && p.exam_date && r.paper.exam_date !== p.exam_date))) { fail(r, `${ref} was held on ${p.exam_date}. The row has another date.`); continue; }
      if (key && r.item.correct && r.item.correct !== key) { fail(r, `The sheet says ${r.item.correct}, but the official key says ${key}.`); continue; }
      if (!key && !r.item.correct) { fail(r, 'The answer is blank, and no official key is on record for this paper.'); continue; }
      if (k?.official_ids && r.item.official_id && r.item.official_id !== k.official_ids[no - 1]) { fail(r, `The board’s id for question ${no} is ${k.official_ids[no - 1]}. Check that this is the right question.`); continue; }
      const placed = resolvePaper({ format: PAPER_FORMAT, title: 'x', questions: [{ ...r.place, stem_en: r.item.stem_en, options: r.item.options, correct: 'A' }] } as PaperJson, { track: '', subjectId: '', topicId: '' }, cat);
      if (!placed.ok) { fail(r, placed.errors[0].message.replace(/^Question 1:\s*/, '')); continue; }
      const old = stemOf.get(no);
      if (old !== undefined) { if (old === r.item.stem_en) g.same += 1; else g.different.push(no); continue; }
      g.rows.push({ ...r, topicId: placed.placements[0].topicId });
      g.add += 1;
      g[key ? 'official' : r.item.answer_status === 'unverified' ? 'unverified' : r.item.answer_status === 'official' && p?.source_type === 'official' ? 'official' : 'unofficial'] += 1;
      if (r.item.cancelled || k?.cancelled?.includes(no)) g.cancelled += 1;
    }
    g.title = `${g.paper.name}, ${g.paper.exam_date || g.paper.exam_year}${g.paper.shift ? `, ${g.paper.shift}` : ''}`;
    g.publish = g.rows.length > 0 && g.rows.every((r) => r.publish);
    if (g.add || g.same || g.different.length) groups.push(g);
  }
  rejected.sort((a, b) => a.line - b.line);
  return { hash: createHash('sha256').update(text).digest('hex'), groups, rejected };
}

export async function previewPyq(input: PyqInput): Promise<{ ok: true; preview: PyqPreview } | { ok: false; error: string }> {
  const r = await read(input);
  if ('error' in r) return { ok: false, error: r.error };
  return { ok: true, preview: { hash: r.hash, rejected: r.rejected, groups: r.groups.map(({ rows: _rows, ...g }) => g) } };
}

// Reads the same input again and saves only if it is still what the admin saw. The database checks every answer once more.
export async function savePyq(input: PyqInput & { hash: string }): Promise<{ ok: boolean; message: string }> {
  const r = await read(input);
  if ('error' in r) return { ok: false, message: r.error };
  if (r.hash !== input.hash) return { ok: false, message: 'The sheet changed after the preview. Preview it again.' };
  const supabase = createClient();
  const done: string[] = [];
  for (const g of r.groups) {
    if (!g.rows.length) continue;
    const { error } = await supabase.rpc('admin_import_official', {
      p_paper: g.paper, p_publish: g.publish, p_items: g.rows.map((x) => ({ ...x.item, topic_id: x.topicId })),
    });
    if (error) return { ok: false, message: `${g.title}: ${error.message}. Nothing from this paper was saved.${done.length ? ` Saved before it: ${done.join('; ')}.` : ''}` };
    done.push(`${g.add} from ${g.title}${g.publish ? ', published' : ', as a draft'}`);
  }
  revalidatePath('/admin');
  revalidatePath('/admin/pyq');
  return { ok: done.length > 0, message: done.length ? `Saved: ${done.join('; ')}.` : 'There was nothing new to save.' };
}
