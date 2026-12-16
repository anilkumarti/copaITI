'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Star or unstar a question. Returns the new state.
export async function toggleBookmark(questionId: string): Promise<{ ok: true; starred: boolean } | { ok: false; error: string }> {
  if (!UUID.test(questionId)) return { ok: false, error: 'Bad question' };
  const supabase = createClient();
  const user = await getSessionUser();
  if (!user) return { ok: false, error: 'Please sign in' };
  const { data: existing } = await supabase.from('question_bookmarks').select('question_id').eq('user_id', user.id).eq('question_id', questionId).maybeSingle();
  if (existing) {
    const { error } = await supabase.from('question_bookmarks').delete().eq('user_id', user.id).eq('question_id', questionId);
    if (error) return { ok: false, error: error.message };
    revalidatePath('/saved');
    return { ok: true, starred: false };
  }
  const { error } = await supabase.from('question_bookmarks').insert({ user_id: user.id, question_id: questionId });
  if (error) return { ok: false, error: error.message };
  revalidatePath('/saved');
  return { ok: true, starred: true };
}

export async function startBookmarksAttempt() {
  const { data, error } = await createClient().rpc('start_bookmarks_attempt', { p_count: 20 });
  if (error || !data) redirect(`/saved?error=${encodeURIComponent(error?.message ?? 'Could not start')}`);
  redirect(`/test/${data}`);
}
