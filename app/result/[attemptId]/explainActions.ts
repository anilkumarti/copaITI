'use server';

import { createHash } from 'node:crypto';
import { FAST_CHAIN, GroqUnavailable, groqConfigured, groqJsonAny } from '@/lib/groq';
import { createClient } from '@/lib/supabase/server';

type Opt = { key: string; en: string };
type Row = { question_no: number; stem_en: string; options: Opt[]; selected_key: string | null; correct_key: string; explanation_en: string | null; is_correct: boolean; topic_name_en: string };
export type Explanation = { why: string; remember: string };
export type ExplainResult = { ok: true; explanation: Explanation; cached: boolean } | { ok: false; error: string };

const SYSTEM = `You are a patient exam tutor. A student answered one multiple-choice question wrongly.
Explain, in simple English:
- "why": why their chosen option is wrong and why the correct option is right (max 55 words).
- "remember": one short memory hook or rule so they do not repeat the mistake (max 25 words).
Use only the question, options and official explanation given. Do not add facts you are not sure of. No greetings, no markdown.
Reply with JSON only: {"why": string, "remember": string}`;

const clip = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

// Explains one wrong answer from a submitted attempt. Saved per student, so each is generated once.
export async function explainMistake(attemptId: string, questionNo: number): Promise<ExplainResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Please sign in again.' };
  if (user.is_anonymous) return { ok: false, error: 'Sign up for a free account to get AI explanations.' };

  // get_result only answers for the student's own submitted attempt, so the answer key is never exposed early.
  const { data: rows, error } = await supabase.rpc('get_result', { p_attempt: attemptId });
  if (error) return { ok: false, error: 'Could not load this result.' };
  const row = ((rows ?? []) as Row[]).find((r) => r.question_no === questionNo);
  if (!row || row.selected_key === null || row.is_correct) return { ok: false, error: 'Only wrong answers can be explained.' };

  const key = createHash('sha256').update(`${row.stem_en}|${row.selected_key}|${row.correct_key}`).digest('hex').slice(0, 32);
  const { data: saved } = await supabase.from('ai_explanations').select('body').eq('user_id', user.id).eq('cache_key', key).maybeSingle();
  if (saved) {
    try {
      return { ok: true, explanation: JSON.parse(saved.body) as Explanation, cached: true };
    } catch {
      /* fall through and regenerate */
    }
  }

  if (!groqConfigured()) return { ok: false, error: 'AI explanations are not switched on yet.' };
  const { data: allowed } = await supabase.rpc('ai_take_call', { p_kind: 'explain', p_user_cap: 20, p_global_cap: 800 });
  if (!allowed) return { ok: false, error: 'You have used today\'s AI explanations. Try again tomorrow.' };

  const picked = row.options.find((o) => o.key === row.selected_key)?.en ?? '';
  const correct = row.options.find((o) => o.key === row.correct_key)?.en ?? '';
  const user_msg = JSON.stringify({
    topic: row.topic_name_en,
    question: row.stem_en,
    options: row.options.map((o) => `${o.key}. ${o.en}`),
    student_chose: `${row.selected_key}. ${picked}`,
    correct_answer: `${row.correct_key}. ${correct}`,
    official_explanation: row.explanation_en ?? null,
  });

  try {
    const raw = (await groqJsonAny(FAST_CHAIN, SYSTEM, user_msg, 260)) as Record<string, unknown>;
    const explanation: Explanation = { why: clip(raw?.why, 420), remember: clip(raw?.remember, 200) };
    if (!explanation.why) {
      await supabase.rpc('ai_refund_call', { p_kind: 'explain' });
      return { ok: false, error: 'The AI did not give a usable answer. Try again.' };
    }
    await supabase.from('ai_explanations').upsert({ user_id: user.id, cache_key: key, body: JSON.stringify(explanation) });
    return { ok: true, explanation, cached: false };
  } catch (e) {
    console.error('[explain] Groq call failed:', e instanceof Error ? e.message : e);
    await supabase.rpc('ai_refund_call', { p_kind: 'explain' });
    return { ok: false, error: e instanceof GroqUnavailable ? 'The AI is busy right now. Try again in a minute.' : 'Something went wrong. Try again.' };
  }
}
