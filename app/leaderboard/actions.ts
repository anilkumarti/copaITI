'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function setNameHidden(formData: FormData) {
  const hidden = formData.get('hidden') === '1';
  const { error } = await createClient().rpc('set_leaderboard_hidden', { p_hidden: hidden });
  if (error) redirect(`/leaderboard?error=${encodeURIComponent(error.message)}`);
  revalidatePath('/leaderboard');
  redirect(`/leaderboard?ok=${encodeURIComponent(hidden ? 'Your name is hidden on the leaderboard' : 'Your name is shown on the leaderboard')}`);
}
