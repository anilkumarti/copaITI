'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function joinLeaderboard(formData: FormData) {
  const nick = String(formData.get('nick') ?? '').trim();
  const { error } = await createClient().rpc('set_leaderboard', { p_opt: true, p_nick: nick });
  if (error) redirect(`/leaderboard?error=${encodeURIComponent(error.message.replace(/^.*?:\s*/, ''))}`);
  revalidatePath('/leaderboard');
  redirect('/leaderboard?ok=You+are+on+the+leaderboard');
}

export async function leaveLeaderboard() {
  const { error } = await createClient().rpc('set_leaderboard', { p_opt: false, p_nick: null });
  if (error) redirect(`/leaderboard?error=${encodeURIComponent(error.message)}`);
  revalidatePath('/leaderboard');
  redirect('/leaderboard?ok=You+are+no+longer+shown+on+the+leaderboard');
}
