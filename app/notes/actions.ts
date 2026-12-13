'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type FormState = { error?: string };

function readNote(formData: FormData): { error: string } | { topic: string; title: string; body: string; difficulty: number } {
  const topic = String(formData.get('topic_id') ?? '');
  const title = String(formData.get('title') ?? '').trim();
  const body = String(formData.get('body') ?? '').replace(/\r/g, '').trim();
  const difficulty = Number(formData.get('difficulty') ?? 2);
  if (!topic) return { error: 'Choose a topic first' };
  if (title.length < 3 || title.length > 120) return { error: 'The title should be 3 to 120 characters' };
  if (body.length < 20) return { error: 'Write at least 20 characters in the note' };
  if (body.length > 8000) return { error: 'The note is too long. Keep it under 8000 characters.' };
  if (![1, 2, 3, 4].includes(difficulty)) return { error: 'Choose a difficulty' };
  return { topic, title, body, difficulty };
}

const friendly = (m: string) => (/violates check|value too long/i.test(m) ? 'Please check the title and note length' : m);

export async function createNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const n = readNote(formData);
  if ('error' in n) return n;
  const supabase = createClient();
  const { data, error } = await supabase.from('notes').insert({ topic_id: n.topic, title: n.title, body: n.body, difficulty: n.difficulty }).select('id').single();
  if (error || !data) return { error: friendly(error?.message ?? 'Could not save the note') };
  revalidatePath('/notes');
  redirect(`/notes/${data.id}`);
}

export async function updateNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = String(formData.get('id') ?? '');
  const n = readNote(formData);
  if ('error' in n) return n;
  const { data, error } = await createClient().from('notes').update({ topic_id: n.topic, title: n.title, body: n.body, difficulty: n.difficulty }).eq('id', id).select('id');
  if (error || !data?.length) return { error: friendly(error?.message ?? 'You can only edit your own notes') };
  revalidatePath('/notes');
  redirect(`/notes/${id}`);
}

export async function deleteNote(formData: FormData) {
  const id = String(formData.get('id') ?? '');
  const topic = String(formData.get('topic_id') ?? '');
  await createClient().from('notes').delete().eq('id', id);
  revalidatePath('/notes');
  redirect(topic ? `/notes/topic/${topic}` : '/notes');
}

export async function toggleHelpful(formData: FormData) {
  const id = String(formData.get('id') ?? '');
  const { error } = await createClient().rpc('toggle_note_like', { p_note: id });
  if (error) redirect(`/notes/${id}?error=${encodeURIComponent(error.message)}`);
  revalidatePath(`/notes/${id}`);
  redirect(`/notes/${id}`);
}

export async function reportNote(formData: FormData) {
  const id = String(formData.get('id') ?? '');
  const reason = String(formData.get('reason') ?? '').trim();
  const { error } = await createClient().rpc('report_note', { p_note: id, p_reason: reason || null });
  if (error) redirect(`/notes/${id}?error=${encodeURIComponent(error.message)}`);
  redirect(`/notes/${id}?ok=${encodeURIComponent('Thanks. An admin will review this note.')}`);
}

export async function setNoteStatus(formData: FormData) {
  const id = String(formData.get('id') ?? '');
  const status = String(formData.get('status') ?? '');
  await createClient().rpc('admin_set_note_status', { p_note: id, p_status: status });
  revalidatePath('/admin/notes');
  redirect('/admin/notes');
}
