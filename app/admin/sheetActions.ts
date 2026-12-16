'use server';

import { revalidatePath } from 'next/cache';
import { PAPER_FORMAT, parsePaper, resolvePaper, type Catalog, type PaperQuestion } from '@/lib/questionPaper';
import { fetchSheet } from '@/lib/googleSheet';
import { readSheet, type SheetRow } from '@/lib/sheetImport';
import { getProfile } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

const MAX_ROWS = 500;

export type Change = { field: string; from: string; to: string };
export type SheetPreview = {
  fresh: { line: number; q: PaperQuestion; place: string }[];
  changed: { line: number; q: PaperQuestion; id: string; version: string; changes: Change[] }[];
  same: number;
  rejected: { line: number; text: string; why: string }[];
};
type Match = { item_no: number; question_id: string; version_id: string; topic_id: string; stem_en: string; options: { key: string; en: string }[]; correct_key: string; explanation_en: string | null; difficulty: number };
type Placed = SheetRow & { topicId: string; place: string };

async function catalog(): Promise<Catalog> {
  const supabase = createClient();
  const [{ data: subjects }, { data: topics }] = await Promise.all([
    supabase.from('subjects').select('id, track, slug, name_en'),
    supabase.from('topics').select('id, subject_id, slug, name_en'),
  ]);
  return { subjects: subjects ?? [], topics: topics ?? [] };
}

// Checks one row with the same rules as a pasted paper, and finds its topic.
function place(row: SheetRow, cat: Catalog): Placed | string {
  const parsed = parsePaper(JSON.stringify({ format: PAPER_FORMAT, title: 'x', questions: [row.q] }));
  if (!parsed.ok) return parsed.errors[0].message.replace(/^Question 1[:,]?\s*/, '');
  const placed = resolvePaper(parsed.paper, { track: '', subjectId: '', topicId: '' }, cat);
  if (!placed.ok) return placed.errors[0].message.replace(/^Question 1:\s*/, '');
  return { ...row, topicId: placed.placements[0].topicId, place: `${placed.placements[0].subjectName} / ${placed.placements[0].topicName}` };
}

function compare(m: Match, r: Placed): Change[] {
  const out: Change[] = [];
  const add = (field: string, from: string, to: string) => { if (from.trim() !== to.trim()) out.push({ field, from, to }); };
  add('Question', m.stem_en, r.q.stem_en);
  const text = (o: { key: string; en: string }[]) => o.map((x) => `${x.key}. ${x.en.trim()}`).join('  ');
  add('Options', text(m.options), text(r.q.options));
  add('Correct answer', m.correct_key, r.q.correct);
  // A blank cell never deletes what is saved.
  if (r.q.explanation_en) add('Explanation', m.explanation_en ?? '', r.q.explanation_en);
  if (r.q.difficulty) add('Difficulty', String(m.difficulty), String(r.q.difficulty));
  if (m.topic_id !== r.topicId) out.push({ field: 'Topic', from: 'another topic', to: r.place });
  return out;
}

async function sort(rows: SheetRow[], rejected: SheetPreview['rejected']): Promise<SheetPreview | { error: string }> {
  const cat = await catalog();
  const good: Placed[] = [];
  const seen = new Map<string, number>();
  for (const r of rows) {
    const p = place(r, cat);
    const key = r.q.stem_en.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (typeof p === 'string') rejected.push({ line: r.line, text: r.q.stem_en.slice(0, 120), why: p });
    else if (key && seen.has(key)) rejected.push({ line: r.line, text: r.q.stem_en.slice(0, 120), why: `Same question as row ${seen.get(key)}.` });
    else { good.push(p); if (key) seen.set(key, r.line); }
  }
  const { data, error } = good.length
    ? await createClient().rpc('admin_match_questions', { p_items: good.map((r) => ({ id: r.id, stem_en: r.q.stem_en })) })
    : { data: [], error: null };
  if (error) return { error: error.message };
  const match = new Map(((data ?? []) as Match[]).map((m) => [m.item_no, m]));
  const out: SheetPreview = { fresh: [], changed: [], same: 0, rejected };
  good.forEach((r, i) => {
    const m = match.get(i + 1);
    if (!m && r.id) { out.rejected.push({ line: r.line, text: r.q.stem_en.slice(0, 120), why: 'No saved question has this id. Leave the id blank to add a new question.' }); return; }
    if (!m) { out.fresh.push({ line: r.line, q: r.q, place: r.place }); return; }
    const changes = compare(m, r);
    if (changes.length) out.changed.push({ line: r.line, q: r.q, id: m.question_id, version: m.version_id, changes });
    else out.same += 1;
  });
  out.rejected.sort((a, b) => a.line - b.line);
  return out;
}

export async function previewSheet(link: string): Promise<{ ok: true; preview: SheetPreview } | { ok: false; error: string }> {
  if ((await getProfile())?.role !== 'admin') return { ok: false, error: 'This account is not an admin.' };
  const got = await fetchSheet(String(link ?? '').slice(0, 500));
  if (!got.ok) return got;
  const { rows, rejected, headerError } = readSheet(got.csv);
  if (headerError) return { ok: false, error: headerError };
  if (rows.length > MAX_ROWS) return { ok: false, error: `This sheet has ${rows.length} rows. Import up to ${MAX_ROWS} at a time.` };
  const preview = await sort(rows, rejected);
  return 'error' in preview ? { ok: false, error: preview.error } : { ok: true, preview };
}

// Saves what the admin saw in the preview. Every row is checked again, and the database refuses a question that
// someone else changed in the meantime.
export async function applySheet(input: { title: string; publish: boolean; fresh: SheetPreview['fresh']; changed: SheetPreview['changed'] }): Promise<{ ok: boolean; message: string }> {
  if ((await getProfile())?.role !== 'admin') return { ok: false, message: 'This account is not an admin.' };
  const supabase = createClient();
  const cat = await catalog();
  const check = (line: number, q: PaperQuestion) => place({ line, id: '', q }, cat);
  const fresh: Placed[] = [];
  for (const r of input.fresh.slice(0, MAX_ROWS)) {
    const p = check(r.line, r.q);
    if (typeof p === 'string') return { ok: false, message: `Row ${r.line}: ${p} Nothing was saved.` };
    fresh.push(p);
  }
  const done: string[] = [];
  const problems: string[] = [];
  const title = input.title.trim().slice(0, 140) || 'From Google Sheets';
  for (let i = 0; i < fresh.length; i += 200) {
    const items = fresh.slice(i, i + 200).map(({ q, topicId }) => {
      const { track: _t, subject: _s, topic: _p, ...rest } = q;
      return { ...rest, topic_id: topicId };
    });
    const { error } = await supabase.rpc('admin_import_paper', { p_title: i === 0 ? title : `${title} (part ${i / 200 + 1})`, p_publish: input.publish, p_items: items });
    if (error) { problems.push(`New questions: ${error.message}`); break; }
    done.push(`${items.length} new ${input.publish ? 'published' : 'saved as a draft paper'}`);
  }
  let updated = 0;
  for (const c of input.changed.slice(0, MAX_ROWS)) {
    const p = check(c.line, c.q);
    if (typeof p === 'string') { problems.push(`Row ${c.line}: ${p}`); continue; }
    const { data: now } = await supabase.from('questions').select('difficulty, source_year').eq('id', c.id).maybeSingle();
    const { data: key } = await supabase.from('question_keys').select('explanation_en').eq('question_version_id', c.version).maybeSingle();
    const { error } = await supabase.rpc('admin_save_question', {
      p_question: c.id, p_version: c.version, p_resolve: false,
      p_item: {
        stem_en: p.q.stem_en, options: p.q.options, correct: p.q.correct, topic_id: p.topicId,
        explanation_en: p.q.explanation_en ?? key?.explanation_en ?? '', difficulty: p.q.difficulty ?? now?.difficulty ?? 2, source_year: p.q.source_year ?? now?.source_year ?? '',
      },
    });
    if (error) problems.push(`Row ${c.line}: ${error.message}`); else updated += 1;
  }
  if (updated) done.push(`${updated} updated`);
  revalidatePath('/admin');
  revalidatePath('/admin/questions');
  return { ok: problems.length === 0, message: [done.length ? `Done: ${done.join(', ')}.` : '', ...problems.slice(0, 5)].filter(Boolean).join(' ') };
}
