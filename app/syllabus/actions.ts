'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

type Res = { ok: true } | { ok: false; error: string };

// All writes go through database functions that check the caller is a real member and only touch their own rows.
async function call(fn: string, args: Record<string, unknown>): Promise<Res> {
  const { error } = await createClient().rpc(fn, args);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/syllabus');
  revalidatePath('/dashboard');
  return { ok: true };
}

export async function setSubtopicStatus(id: string, status: string) {
  return call('syllabus_set_status', { p_subtopic: id, p_status: status });
}
export async function setTopicStatus(id: string, status: string) {
  return call('syllabus_set_topic_status', { p_topic: id, p_status: status });
}
export async function saveTopicNote(id: string, note: string) {
  return call('syllabus_save_note', { p_topic: id, p_note: note.slice(0, 500) });
}
export async function markRevised(id: string) {
  return call('syllabus_mark_revised', { p_topic: id });
}
export async function resetSyllabus() {
  return call('syllabus_reset', {});
}
