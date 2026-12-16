'use server';

import { createClient } from '@/lib/supabase/server';

// Saves how one card went, so it comes back on the right day. The database works out the day.
export async function rateCard(id: string, ok: boolean): Promise<{ ok: boolean }> {
  const { error } = await createClient().rpc('review_cards', { p_results: [{ id: String(id), ok: !!ok }] });
  return { ok: !error };
}
