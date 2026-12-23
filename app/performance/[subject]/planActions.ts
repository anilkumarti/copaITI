'use server';

import { shareKey, topicShares } from '@/lib/examWeights';
import { COACH_CHAIN, GroqUnavailable, groqConfigured, groqJsonAny } from '@/lib/groq';
import { getTopics } from '@/lib/overview';
import { analyse, questionLists, type PerfData } from '@/lib/performance';
import { planCheck, planInput, PLAN_SYSTEM, type PerfPlan } from '@/lib/perfPlan';
import { getSessionUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

export type PlanResult = { ok: true; plan: PerfPlan } | { ok: false; error: string };

// A study plan for one subject, made by the AI from the student's own answers. Up to 3 a day; the page keeps the last one.
export async function makePlan(slug: string, expected: { got: number; max: number } | null): Promise<PlanResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: 'Please sign in again.' };
  if (user.guest) return { ok: false, error: 'Sign up for a free account to get an AI study plan.' };
  if (!/^[a-z0-9-]{2,60}$/.test(slug)) return { ok: false, error: 'Subject not found.' };
  const supabase = createClient();

  const [{ data, error }, allTopics] = await Promise.all([supabase.rpc('subject_performance', { p_subject: slug }), getTopics()]);
  if (error || !data) return { ok: false, error: 'Could not load your results.' };
  const d = data as PerfData;
  const shares = topicShares(allTopics.map((t) => ({ subject: t.subject_slug, topic: t.topic_slug })));
  const all = analyse(d, { range: 'all', weights: d.topics.map((t) => shares.get(shareKey(d.subject.slug, t.slug))?.share ?? 0) });
  if (all.tests === 0) return { ok: false, error: `Answer some ${d.subject.name_en} questions first.` };
  const safeExpected = expected && Number.isFinite(expected.got) && Number.isFinite(expected.max) ? { got: Math.round(expected.got * 10) / 10, max: Math.round(expected.max * 10) / 10 } : null;
  const input = planInput(d.subject.name_en, all, questionLists(d), (i) => d.topics[i]?.name_en ?? 'Other', safeExpected);
  if (!input.weak_topics.length && !input.sure_but_wrong.length && !input.keep_missing.length) {
    return { ok: true, plan: { summary: `No weak area stands out in ${d.subject.name_en}.`, focus: [], misconceptions: [], today: 'Take a full mock or a mixed test to check your speed and keep this level.' } };
  }

  if (!groqConfigured()) return { ok: false, error: 'AI help is not switched on yet.' };
  const { data: allowed } = await supabase.rpc('ai_take_call', { p_kind: 'perfplan', p_user_cap: 3, p_global_cap: 800 });
  if (!allowed) return { ok: false, error: "You have used today's 3 AI study plans. Try again tomorrow." };
  try {
    const raw = await groqJsonAny(COACH_CHAIN, PLAN_SYSTEM, JSON.stringify(input), 900, { temperature: 0.2 });
    return { ok: true, plan: planCheck(raw, input) };
  } catch (e) {
    console.error('[perfplan] AI call failed:', e instanceof Error ? e.message : e);
    await supabase.rpc('ai_refund_call', { p_kind: 'perfplan' });
    return { ok: false, error: e instanceof GroqUnavailable ? 'The AI is busy right now. Try again in a minute.' : 'Something went wrong. Try again.' };
  }
}
