'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

const BACK = '/admin/syllabus';
const fail = (m: string): never => redirect(`${BACK}?error=${encodeURIComponent(m)}`);
const done = (): never => {
  revalidatePath(BACK);
  revalidatePath('/syllabus');
  return redirect(BACK);
};
const TABLE = { subject: 'subjects', topic: 'topics', subtopic: 'syllabus_subtopics' } as const;
type Kind = keyof typeof TABLE;
const kindOf = (v: FormDataEntryValue | null): Kind => (v === 'subject' || v === 'topic' || v === 'subtopic' ? v : fail('Unknown item type'));
const imp = (v: FormDataEntryValue | null) => (v === 'high' || v === 'low' ? v : 'medium');
const slugOf = (name: string) => `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'item'}-${Math.random().toString(36).slice(2, 6)}`;

// The database only lets admins write these tables; the checks here are for friendly messages.
export async function addSyllabusItem(formData: FormData) {
  const supabase = createClient();
  const kind = kindOf(formData.get('kind'));
  const name = String(formData.get('name') ?? '').trim();
  const parent = String(formData.get('parent') ?? '');
  if (name.length < 2 || name.length > 160) fail('Name must be 2 to 160 characters');

  if (kind === 'subject') {
    const track = formData.get('track') === 'non_trade' ? 'non_trade' : 'trade';
    const { data: ref } = await supabase.from('subjects').select('exam_id, trade_id, sort_order').eq('track', track).order('sort_order', { ascending: false }).limit(1).maybeSingle();
    if (!ref) fail('Add the first subject of this category in the database first');
    const { error } = await supabase.from('subjects').insert({ exam_id: ref!.exam_id, trade_id: ref!.trade_id, track, slug: slugOf(name), name_en: name, sort_order: (ref!.sort_order ?? 0) + 1, source: 'estimated' });
    if (error) fail(error.message);
  } else {
    const table = TABLE[kind];
    const parentCol = kind === 'topic' ? 'subject_id' : 'topic_id';
    if (!parent) fail('Missing parent');
    const { data: last } = await supabase.from(table).select('sort_order').eq(parentCol, parent).order('sort_order', { ascending: false }).limit(1).maybeSingle();
    const row: Record<string, unknown> = { [parentCol]: parent, name_en: name, sort_order: (last?.sort_order ?? 0) + 1, source: 'estimated' };
    if (kind === 'topic') row.slug = slugOf(name);
    if (kind === 'subtopic') row.est_minutes = Math.min(2400, Math.max(0, Number(formData.get('minutes')) || 60));
    const { error } = await supabase.from(table).insert(row);
    if (error) fail(error.message);
  }
  done();
}

export async function updateSyllabusItem(formData: FormData) {
  const kind = kindOf(formData.get('kind'));
  const id = String(formData.get('id') ?? '');
  const name = String(formData.get('name') ?? '').trim();
  if (name.length < 2 || name.length > 160) fail('Name must be 2 to 160 characters');
  const patch: Record<string, unknown> = { name_en: name, importance: imp(formData.get('importance')), source: formData.get('source') === 'official' ? 'official' : 'estimated' };
  if (kind === 'subtopic') patch.est_minutes = Math.min(2400, Math.max(0, Math.round(Number(formData.get('minutes')) || 0)));
  const { error } = await createClient().from(TABLE[kind]).update(patch).eq('id', id);
  if (error) fail(error.message);
  done();
}

// Subjects and topics own questions and papers, so they can only be deleted once those are gone.
export async function deleteSyllabusItem(formData: FormData) {
  const supabase = createClient();
  const kind = kindOf(formData.get('kind'));
  const id = String(formData.get('id') ?? '');
  if (kind !== 'subtopic') {
    const col = kind === 'subject' ? 'subject_id' : 'topic_id';
    const { count } = await supabase.from('questions').select('id', { count: 'exact', head: true }).eq(col, id);
    if ((count ?? 0) > 0) fail(`This ${kind} still has ${count} questions. Retire or move them first.`);
    if (kind === 'subject') {
      const { count: tc } = await supabase.from('topics').select('id', { count: 'exact', head: true }).eq('subject_id', id);
      if ((tc ?? 0) > 0) fail('Delete or move this subject\'s topics first.');
    }
  }
  const { error } = await supabase.from(TABLE[kind]).delete().eq('id', id);
  if (error) fail(error.message);
  done();
}

// Swaps an item with its neighbour, then renumbers the group so the order stays clean.
export async function moveSyllabusItem(formData: FormData) {
  const supabase = createClient();
  const kind = kindOf(formData.get('kind'));
  const id = String(formData.get('id') ?? '');
  const dir = formData.get('dir') === 'up' ? -1 : 1;
  const table = TABLE[kind];
  const parentCol = kind === 'subject' ? 'track' : kind === 'topic' ? 'subject_id' : 'topic_id';
  const { data: me } = await supabase.from(table).select(`id, ${parentCol}`).eq('id', id).maybeSingle();
  if (!me) fail('Item not found');
  const { data: sibs } = await supabase.from(table).select('id').eq(parentCol, (me as unknown as Record<string, string>)[parentCol]).order('sort_order').order('id');
  const ids = (sibs ?? []).map((s) => s.id as string);
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i >= 0 && j >= 0 && j < ids.length) {
    [ids[i], ids[j]] = [ids[j], ids[i]];
    for (let k = 0; k < ids.length; k++) await supabase.from(table).update({ sort_order: k + 1 }).eq('id', ids[k]);
  }
  done();
}
