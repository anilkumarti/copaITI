import { cache } from 'react';
import type { Rehearsal } from '@/lib/rehearsal';
import { createClient } from '@/lib/supabase/server';

// Empty until migration 0062 has run, so pages keep working before it.
export const getRehearsals = cache(async (limit = 12): Promise<Rehearsal[]> => {
  const { data, error } = await createClient().rpc('my_rehearsals', { p_limit: limit });
  return error ? [] : ((data ?? []) as Rehearsal[]);
});
