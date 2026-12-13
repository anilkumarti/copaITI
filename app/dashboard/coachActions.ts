'use server';

import { revalidatePath } from 'next/cache';
import { COACH_MODEL, GroqUnavailable, groqConfigured, groqJson } from '@/lib/groq';
import { COACH_SYSTEM, MIN_ANSWERS_FOR_COACH, validateCoach, type CoachInput } from '@/lib/coach';
import { createClient } from '@/lib/supabase/server';

const FRESH_HOURS = 6;
const MIN_NEW_ANSWERS = 10;

export type CoachResult = { status: 'updated' | 'fresh' | 'skipped' | 'unavailable' };

// Writes a new AI coach report if the student has practised enough since the last one.
// Called by the dashboard in the background; the dashboard never waits for it.
export async function generateCoach(): Promise<CoachResult> {
  if (!groqConfigured()) return { status: 'unavailable' };
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || user.is_anonymous) return { status: 'skipped' };

  const { data: inputData } = await supabase.rpc('my_coach_input');
  const input = inputData as CoachInput | null;
  if (!input || input.answered_total < MIN_ANSWERS_FOR_COACH) return { status: 'skipped' };

  const { data: existing } = await supabase.from('ai_insights').select('answered_at, created_at').eq('user_id', user.id).eq('kind', 'coach').maybeSingle();
  if (existing) {
    const ageH = (Date.now() - new Date(existing.created_at).getTime()) / 3600000;
    const fresh = input.answered_total - existing.answered_at < MIN_NEW_ANSWERS || ageH < FRESH_HOURS;
    if (fresh) return { status: 'fresh' };
  }

  const { data: ok } = await supabase.rpc('ai_take_call', { p_kind: 'coach', p_user_cap: 3, p_global_cap: 800 });
  if (!ok) return { status: 'unavailable' };

  try {
    const raw = await groqJson(COACH_MODEL, COACH_SYSTEM, JSON.stringify(input), 700);
    const out = validateCoach(raw, input);
    if (!out) return { status: 'unavailable' };
    await supabase.from('ai_insights').upsert({ user_id: user.id, kind: 'coach', answered_at: input.answered_total, output: out, created_at: new Date().toISOString() });
    revalidatePath('/dashboard');
    return { status: 'updated' };
  } catch (e) {
    if (e instanceof GroqUnavailable) return { status: 'unavailable' };
    return { status: 'unavailable' };
  }
}
