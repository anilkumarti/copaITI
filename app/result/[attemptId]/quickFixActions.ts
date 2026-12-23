'use server';

import { COACH_CHAIN, GroqUnavailable, groqConfigured, groqJsonAny } from '@/lib/groq';
import { qfBody, qfCheck, qfInput, QF_SYSTEM, type QfRow, type QuickFix } from '@/lib/quickFix';
import { getSessionUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

export type { QuickFix } from '@/lib/quickFix';
export type QuickFixResult = { ok: true; fix: QuickFix } | { ok: false; error: string };

function parse(body: string | null | undefined): QuickFix | null {
  try {
    const f = JSON.parse(body ?? '') as QuickFix;
    return Array.isArray(f?.fixes) && f.fixes.length ? f : null;
  } catch {
    return null;
  }
}

// A short, in-app list of what to fix after a test, made once per test and kept for the student.
// The "fix2:" key replaces lists made before the stricter checks, so those are made again.
export async function quickFix(attemptId: string): Promise<QuickFixResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: 'Please sign in again.' };
  if (user.guest) return { ok: false, error: 'Sign up for a free account to get the AI fix list.' };
  if (!/^[0-9a-f-]{36}$/i.test(attemptId)) return { ok: false, error: 'Test not found.' };
  const supabase = createClient();

  const key = `fix2:${attemptId}`;
  const { data: saved } = await supabase.from('ai_explanations').select('body').eq('user_id', user.id).eq('cache_key', key).maybeSingle();
  const ready = parse(saved?.body);
  if (ready) return { ok: true, fix: ready };

  // get_result only answers for the student's own submitted test.
  const { data: rows, error } = await supabase.rpc('get_result', { p_attempt: attemptId });
  if (error || !rows) return { ok: false, error: 'Could not load this result.' };
  const input = qfInput(rows as QfRow[]);
  if (!input.length) return { ok: true, fix: { fixes: [{ topic: 'All topics', fix: 'Every answer was right. Try a harder paper or a full mock next.' }], next: 'Take a timed full mock to test your speed.' } };

  if (!groqConfigured()) return { ok: false, error: 'AI help is not switched on yet.' };
  const { data: allowed } = await supabase.rpc('ai_take_call', { p_kind: 'quickfix', p_user_cap: 10, p_global_cap: 800 });
  if (!allowed) return { ok: false, error: "You have used today's AI fix lists. Try again tomorrow." };

  try {
    const raw = await groqJsonAny(COACH_CHAIN, QF_SYSTEM, JSON.stringify(input), 600, { temperature: 0.1 });
    const fix = qfCheck(raw, input);
    await supabase.from('ai_explanations').upsert({ user_id: user.id, cache_key: key, body: qfBody(fix) });
    return { ok: true, fix };
  } catch (e) {
    console.error('[quickfix] Groq call failed:', e instanceof Error ? e.message : e);
    await supabase.rpc('ai_refund_call', { p_kind: 'quickfix' });
    return { ok: false, error: e instanceof GroqUnavailable ? 'The AI is busy right now. Try again in a minute.' : 'Something went wrong. Try again.' };
  }
}
