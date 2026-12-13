'use server';

import { revalidatePath } from 'next/cache';
import { COACH_MODEL, GroqUnavailable, groqConfigured, groqJson } from '@/lib/groq';
import { buildCoachView, buildFallbackCoach, COACH_SYSTEM, MIN_ANSWERS_FOR_COACH, validateCoach, type CoachInput, type CoachOutput, type CoachView } from '@/lib/coach';
import { createClient } from '@/lib/supabase/server';

const FRESH_HOURS = 6;
const MIN_NEW_ANSWERS = 10;

export type CoachResult = { status: 'updated' | 'fresh' | 'skipped' | 'unavailable'; reason?: string };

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
    const raw = await groqJson(COACH_MODEL, COACH_SYSTEM, JSON.stringify(input), 1200);
    const out = validateCoach(raw, input);
    if (!out) {
      console.error('[coach] AI reply did not match the expected shape');
      await supabase.rpc('ai_refund_call', { p_kind: 'coach' });
      return { status: 'unavailable', reason: 'reply did not match the expected format' };
    }
    await supabase.from('ai_insights').upsert({ user_id: user.id, kind: 'coach', answered_at: input.answered_total, output: out, created_at: new Date().toISOString() });
    revalidatePath('/dashboard');
    return { status: 'updated' };
  } catch (e) {
    const reason = e instanceof Error ? e.message : 'request failed';
    console.error('[coach] Groq call failed:', reason);
    await supabase.rpc('ai_refund_call', { p_kind: 'coach' });
    return { status: 'unavailable', reason };
  }
}

export type CoachPayload = {
  status: 'ready' | 'locked';
  answered: number;
  report: CoachOutput | null;
  view: CoachView | null;
  source: 'ai' | 'rules';
  updatedLabel: string | null;
  shouldRefresh: boolean;
  guest: boolean;
  paperByTopic: Record<string, string>;
  topicName: Record<string, string>;
};

// What the coach window shows: the saved AI report if there is one, otherwise a rule-based report.
// It says whether a background refresh is worth trying, but never waits for the AI itself.
export async function loadCoach(): Promise<CoachPayload | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const guest = !!user.is_anonymous;

  const [{ data: inputData }, { data: row }] = await Promise.all([
    supabase.rpc('my_coach_input'),
    supabase.from('ai_insights').select('output, answered_at, created_at').eq('user_id', user.id).eq('kind', 'coach').maybeSingle(),
  ]);
  const input = inputData as CoachInput | null;
  const answered = input?.answered_total ?? 0;
  if (!input || answered < MIN_ANSWERS_FOR_COACH) {
    return { status: 'locked', answered, report: null, view: null, source: 'rules', updatedLabel: null, shouldRefresh: false, guest, paperByTopic: {}, topicName: {} };
  }

  const saved = row ? (row.output as CoachOutput) : null;
  const report = saved ?? buildFallbackCoach(input);
  const ageH = row ? (Date.now() - new Date(row.created_at).getTime()) / 3600000 : null;
  const shouldRefresh = !guest && groqConfigured() && (!row || (answered - row.answered_at >= MIN_NEW_ANSWERS && (ageH ?? 0) >= FRESH_HOURS));

  const topicIds = report.focus_today.map((a) => a.topic_id).filter((t): t is string => !!t);
  const { data: papers } = topicIds.length
    ? await supabase.from('papers').select('id, topic_id').eq('status', 'published').in('topic_id', topicIds)
    : { data: [] as { id: string; topic_id: string }[] };
  const paperByTopic: Record<string, string> = {};
  for (const p of papers ?? []) if (!paperByTopic[p.topic_id]) paperByTopic[p.topic_id] = p.id;
  const topicName: Record<string, string> = {};
  for (const t of [...input.weak, ...input.strong, ...(input.untouched ?? [])]) topicName[t.topic_id] = t.name;

  const updatedLabel = ageH === null ? null : ageH < 1 ? 'just now' : ageH < 24 ? `${Math.round(ageH)} h ago` : `${Math.round(ageH / 24)} d ago`;
  return { status: 'ready', answered, report, view: buildCoachView(input), source: saved ? 'ai' : 'rules', updatedLabel, shouldRefresh, guest, paperByTopic, topicName };
}
