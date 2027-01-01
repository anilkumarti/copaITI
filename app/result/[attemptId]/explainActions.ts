'use server';

import { createHash } from 'node:crypto';
import { FAST_CHAIN, GroqUnavailable, groqConfigured, groqJsonAny } from '@/lib/groq';
import { serverKey } from '@/lib/serverKey';
import { getSessionUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

type Opt = { key: string; en: string };
type Row = { question_no: number; stem_en: string; options: Opt[]; selected_key: string | null; correct_key: string; explanation_en: string | null; is_correct: boolean; topic_name_en: string };
export type Explanation = { why: string; remember: string };
export type ExplainResult = { ok: true; explanation: Explanation; cached: boolean } | { ok: false; error: string };

const SYSTEM = `You are a patient tutor for the MP ITI Training Officer (COPA) exam. A student answered one multiple-choice question wrongly.
The input has the topic, the question, the four options, the option the student chose, the correct answer and, when there is one, the app's official explanation.

The correct answer given is the answer key. Always explain why it is right; never argue for another option.

Write two fields:
- "why": at most 55 words. First, one sentence on why the chosen option is wrong: what that option really is or does. Then why the correct option is right. Name both options by their words, not only by letter.
- "remember": at most 25 words. One true rule, difference or memory hook that would stop this mistake next time, written as a plain statement (for example "X does this; Y does that.").

Use only the question, the options, the official explanation and basic textbook facts about this topic. Leave out any detail you are not sure of. Memory units follow the COPA syllabus: 1 KB = 1024 bytes, 1 MB = 1024 KB.
Simple English, short sentences. No greetings, no praise, no markdown.
Reply with JSON only: {"why": string, "remember": string}`;

const clip = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

const parse = (body: string | null | undefined): Explanation | null => {
  try {
    const e = JSON.parse(body ?? '') as Explanation;
    return e?.why ? e : null;
  } catch {
    return null;
  }
};

// Explains one wrong answer from a submitted attempt. Each question and wrong option is explained once and then
// shared with every student who makes the same mistake, so most students get it at once and without using their limit.
export async function explainMistake(attemptId: string, questionNo: number): Promise<ExplainResult> {
  const supabase = createClient();
  const user = await getSessionUser();
  if (!user) return { ok: false, error: 'Please sign in again.' };

  const { data: shared } = await supabase.rpc('shared_explanation', { p_attempt: attemptId, p_position: questionNo });
  const ready = parse(shared as string | null);
  if (ready) return { ok: true, explanation: ready, cached: true };
  if (user.guest) return { ok: false, error: 'Sign up for a free account to get AI explanations.' };

  // get_result only answers for the student's own submitted attempt, so the answer key is never exposed early.
  const { data: rows, error } = await supabase.rpc('get_result', { p_attempt: attemptId });
  if (error) return { ok: false, error: 'Could not load this result.' };
  const row = ((rows ?? []) as Row[]).find((r) => r.question_no === questionNo);
  if (!row || row.selected_key === null || row.is_correct) return { ok: false, error: 'Only wrong answers can be explained.' };

  const key = createHash('sha256').update(`${row.stem_en}|${row.selected_key}|${row.correct_key}`).digest('hex').slice(0, 32);
  const { data: saved } = await supabase.from('ai_explanations').select('body').eq('user_id', user.id).eq('cache_key', key).maybeSingle();
  const mine = parse(saved?.body);
  if (mine) return { ok: true, explanation: mine, cached: true };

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
    const body = JSON.stringify(explanation);
    const { data: isShared } = await supabase.rpc('save_shared_explanation', { p_key: serverKey(), p_attempt: attemptId, p_position: questionNo, p_body: body });
    if (!isShared) await supabase.from('ai_explanations').upsert({ user_id: user.id, cache_key: key, body }); // the student's own copy
    return { ok: true, explanation, cached: false };
  } catch (e) {
    console.error('[explain] Groq call failed:', e instanceof Error ? e.message : e);
    await supabase.rpc('ai_refund_call', { p_kind: 'explain' });
    return { ok: false, error: e instanceof GroqUnavailable ? 'The AI is busy right now. Try again in a minute.' : 'Something went wrong. Try again.' };
  }
}
