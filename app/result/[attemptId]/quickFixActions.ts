'use server';

import { COACH_CHAIN, GroqUnavailable, groqConfigured, groqJsonAny } from '@/lib/groq';
import { getSessionUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

type Opt = { key: string; en: string };
type Row = { question_no: number; stem_en: string; options: Opt[]; selected_key: string | null; correct_key: string; explanation_en: string | null; is_correct: boolean; topic_name_en: string };
export type QuickFix = { fixes: { topic: string; fix: string }[]; next: string };
export type QuickFixResult = { ok: true; fix: QuickFix } | { ok: false; error: string };

const SYSTEM = `You are a strict, brief exam coach for the MP ITI Training Officer (COPA) exam.
You get the questions a student got wrong or skipped in one test, grouped by topic, with the right answers.
Find the real gaps behind the mistakes and say exactly what to fix. Be short and concrete:
- "fixes": at most 5 items, the topics that lost the most marks first. Each "fix" is one line, max 22 words,
  naming the exact fact, rule or difference to learn (e.g. "RAM is volatile, ROM is not; cache sits between CPU and RAM").
- "next": one line, max 22 words: what to do in the next 30 minutes.
Use only the questions, answers and explanations given. Do not invent facts. No greetings, no markdown.
Reply with JSON only: {"fixes": [{"topic": string, "fix": string}], "next": string}`;

const clip = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

function parse(body: string | null | undefined): QuickFix | null {
  try {
    const f = JSON.parse(body ?? '') as QuickFix;
    return Array.isArray(f?.fixes) && f.fixes.length ? f : null;
  } catch {
    return null;
  }
}

// A short, in-app list of what to fix after a test, made once per test and kept for the student.
export async function quickFix(attemptId: string): Promise<QuickFixResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: 'Please sign in again.' };
  if (user.guest) return { ok: false, error: 'Sign up for a free account to get the AI fix list.' };
  if (!/^[0-9a-f-]{36}$/i.test(attemptId)) return { ok: false, error: 'Test not found.' };
  const supabase = createClient();

  const key = `fix:${attemptId}`;
  const { data: saved } = await supabase.from('ai_explanations').select('body').eq('user_id', user.id).eq('cache_key', key).maybeSingle();
  const ready = parse(saved?.body);
  if (ready) return { ok: true, fix: ready };

  // get_result only answers for the student's own submitted test.
  const { data: rows, error } = await supabase.rpc('get_result', { p_attempt: attemptId });
  if (error || !rows) return { ok: false, error: 'Could not load this result.' };
  const missed = (rows as Row[]).filter((r) => !r.is_correct);
  if (!missed.length) return { ok: true, fix: { fixes: [{ topic: 'All topics', fix: 'Every answer was right. Try a harder paper or a full mock next.' }], next: 'Take a timed full mock to test speed.' } };

  if (!groqConfigured()) return { ok: false, error: 'AI help is not switched on yet.' };
  const { data: allowed } = await supabase.rpc('ai_take_call', { p_kind: 'quickfix', p_user_cap: 10, p_global_cap: 800 });
  if (!allowed) return { ok: false, error: "You have used today's AI fix lists. Try again tomorrow." };

  // Topics with the most misses first; at most 40 questions so the request stays small.
  const byTopic = new Map<string, Row[]>();
  for (const r of missed) byTopic.set(r.topic_name_en, [...(byTopic.get(r.topic_name_en) ?? []), r]);
  const topics = [...byTopic.entries()].sort((a, b) => b[1].length - a[1].length);
  let budget = 40;
  const input = topics.map(([topic, qs]) => ({
    topic,
    missed: qs.length,
    questions: qs.splice(0, Math.max(0, Math.min(qs.length, budget, 8))).map((r) => {
      budget--;
      const ans = r.options.find((o) => o.key === r.correct_key)?.en ?? '';
      return { q: clip(r.stem_en, 180), chose: r.selected_key ? clip(r.options.find((o) => o.key === r.selected_key)?.en, 80) : 'skipped', right: clip(ans, 80), why: clip(r.explanation_en, 160) };
    }),
  })).filter((t) => t.questions.length);

  try {
    const raw = (await groqJsonAny(COACH_CHAIN, SYSTEM, JSON.stringify(input), 450)) as Record<string, unknown>;
    const fixes = (Array.isArray(raw?.fixes) ? raw.fixes : []).slice(0, 5)
      .map((f: { topic?: unknown; fix?: unknown }) => ({ topic: clip(f?.topic, 50), fix: clip(f?.fix, 170) }))
      .filter((f) => f.topic && f.fix);
    const fix: QuickFix = { fixes, next: clip(raw?.next, 170) };
    if (!fixes.length) {
      await supabase.rpc('ai_refund_call', { p_kind: 'quickfix' });
      return { ok: false, error: 'The AI did not give a usable answer. Try again.' };
    }
    let body = JSON.stringify(fix);
    while (body.length > 1200 && fix.fixes.length > 1) { fix.fixes.pop(); body = JSON.stringify(fix); }
    await supabase.from('ai_explanations').upsert({ user_id: user.id, cache_key: key, body });
    return { ok: true, fix };
  } catch (e) {
    console.error('[quickfix] Groq call failed:', e instanceof Error ? e.message : e);
    await supabase.rpc('ai_refund_call', { p_kind: 'quickfix' });
    return { ok: false, error: e instanceof GroqUnavailable ? 'The AI is busy right now. Try again in a minute.' : 'Something went wrong. Try again.' };
  }
}
