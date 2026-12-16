'use server';

import { COACH_CHAIN, groqConfigured, groqJsonAny } from '@/lib/groq';
import { getSessionUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

export type ChallengeResult = { ok: true; attemptId: string } | { ok: false; error: string };
type Opt = { key: string; en: string };
type Item = { stem_en: string; options: Opt[]; correct: string; explanation_en: string };

const KEYS = ['A', 'B', 'C', 'D'];
const clip = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// A different model family checks the answers, so one model's blind spot is less likely to slip through.
const VERIFY_CHAIN = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile', 'openai/gpt-oss-20b'];
const TIMEOUT = { timeoutMs: 40000 };

const WRITER = `You write multiple-choice questions for the MP ITI Training Officer (COPA) recruitment exam, in the style of the sample questions given.
Rules:
- Write NEW questions only on the given subject and topic, at the requested difficulty (3 = tough, 4 = very tough: needs reasoning, edge cases or close distractors).
- Test understanding, not trivia. Prefer facts that are stable and widely documented. If you are not certain of the answer, do not write the question.
- Exactly 4 options labelled A to D, exactly one correct, plausible distractors, no "all of the above" or "none of the above".
- Every question must be self-contained, in plain English, under 60 words, with one clearly correct answer.
- "explanation_en": one or two sentences saying why the answer is right.
Reply with JSON only: {"questions":[{"stem_en":string,"options":[{"key":"A","en":string},{"key":"B","en":string},{"key":"C","en":string},{"key":"D","en":string}],"correct":"A"|"B"|"C"|"D","explanation_en":string}]}`;

const SOLVER = `You are a careful subject expert. Solve each multiple-choice question yourself and pick the single best option.
If a question is ambiguous, has no correct option, or more than one, answer "X" for it.
Reply with JSON only: {"answers":[{"i":number,"answer":"A"|"B"|"C"|"D"|"X"}]}`;

function cleanItems(raw: unknown): Item[] {
  const list = (raw as { questions?: unknown[] } | null)?.questions;
  if (!Array.isArray(list)) return [];
  const out: Item[] = [];
  for (const q of list) {
    const r = q as { stem_en?: unknown; options?: unknown; correct?: unknown; explanation_en?: unknown };
    const stem = clip(r.stem_en, 700);
    const opts = Array.isArray(r.options) ? r.options : [];
    if (stem.length < 10 || opts.length !== 4) continue;
    const options = opts.map((o, i) => ({ key: KEYS[i], en: clip(typeof o === 'string' ? o : (o as { en?: unknown; text?: unknown }).en ?? (o as { text?: unknown }).text, 300).replace(/^[A-Da-d][.)]\s+/, '') }));
    if (options.some((o) => !o.en) || new Set(options.map((o) => norm(o.en))).size !== 4) continue;
    const correct = String(r.correct ?? '').trim().toUpperCase().slice(0, 1);
    if (!KEYS.includes(correct)) continue;
    out.push({ stem_en: stem, options, correct, explanation_en: clip(r.explanation_en, 500) });
  }
  return out;
}

// Writes tougher exam-style questions for a topic, has a second model solve them blind, keeps only the
// ones where both agree, saves them privately for this student and starts a test from them.
export async function generateChallenge(input: { subjectId: string; topicId: string | null; count: number; level: 3 | 4; mode: 'practice' | 'exam' }): Promise<ChallengeResult> {
  const supabase = createClient();
  const user = await getSessionUser();
  if (!user) return { ok: false, error: 'Please sign in again.' };
  if (user.guest) return { ok: false, error: 'Sign up for a free account to use AI tests.' };
  if (!groqConfigured()) return { ok: false, error: 'AI tests are not switched on yet.' };

  const count = Math.min(15, Math.max(5, Math.round(Number(input.count) || 10)));
  const level = input.level === 4 ? 4 : 3;
  const mode = input.mode === 'exam' ? 'exam' : 'practice';

  const { data: topics } = await supabase.from('topics').select('id, name_en, subjects(name_en)').eq('subject_id', input.subjectId);
  const list = (topics ?? []) as unknown as { id: string; name_en: string; subjects: { name_en: string } | null }[];
  if (list.length === 0) return { ok: false, error: 'This subject has no topics yet.' };
  const topic = input.topicId ? list.find((t) => t.id === input.topicId) : list[Math.floor(Math.random() * list.length)];
  if (!topic) return { ok: false, error: 'Unknown topic.' };

  const start = async (): Promise<ChallengeResult> => {
    const { data, error } = await supabase.rpc('start_ai_attempt', { p_topic: topic.id, p_count: count, p_mode: mode });
    if (error || !data) return { ok: false, error: error?.message ?? 'Could not start the test.' };
    return { ok: true, attemptId: data as string };
  };

  // Enough unused AI questions already saved for this topic? Start straight away, no AI call.
  const { data: have } = await supabase.rpc('ai_pool_count', { p_topic: topic.id });
  if (((have as number) ?? 0) >= count) return start();

  const { data: allowed } = await supabase.rpc('ai_take_call', { p_kind: 'challenge', p_user_cap: 3, p_global_cap: 300 });
  if (!allowed) return { ok: false, error: "You have used today's AI tests. Try again tomorrow, or take a normal custom test." };

  const refund = () => supabase.rpc('ai_refund_call', { p_kind: 'challenge' });
  try {
    // Real questions from the same topic show the writer your level and style, and help avoid repeats.
    const { data: samples } = await supabase
      .from('questions')
      .select('question_versions!questions_current_version_fk(stem_en, options)')
      .eq('topic_id', topic.id)
      .eq('status', 'published')
      .limit(40);
    const known = ((samples ?? []) as unknown as { question_versions: { stem_en: string; options: Opt[] } | null }[])
      .map((s) => s.question_versions)
      .filter((v): v is { stem_en: string; options: Opt[] } => !!v);
    const seen = new Set(known.map((k) => norm(k.stem_en)));
    const styleExamples = known.sort(() => Math.random() - 0.5).slice(0, 4).map((k) => ({ stem_en: k.stem_en, options: k.options.map((o) => o.en) }));

    const want = Math.min(15, count - ((have as number) ?? 0) + 4);
    const writerUser = JSON.stringify({ subject: topic.subjects?.name_en, topic: topic.name_en, difficulty: level, how_many: want, sample_questions_for_style: styleExamples });
    const written = cleanItems(await groqJsonAny(COACH_CHAIN, WRITER, writerUser, 400 * want, { ...TIMEOUT, temperature: 0.5 }));
    const fresh: Item[] = [];
    for (const it of written) {
      const k = norm(it.stem_en);
      if (seen.has(k)) continue;
      seen.add(k);
      fresh.push(it);
    }
    if (fresh.length < 3) {
      console.error('[challenge] too few usable questions; written:', written.length, 'raw keys sample');
      await refund();
      return { ok: false, error: 'The AI could not write enough good questions this time. Please try again.' };
    }

    const solved = (await groqJsonAny(VERIFY_CHAIN, SOLVER, JSON.stringify(fresh.map((q, i) => ({ i, question: q.stem_en, options: q.options }))), 60 * fresh.length + 200, { ...TIMEOUT, temperature: 0 })) as { answers?: { i?: number; answer?: string }[] };
    const answers = new Map<number, string>();
    for (const a of solved.answers ?? []) if (typeof a.i === 'number') answers.set(a.i, String(a.answer ?? '').toUpperCase());
    const agreed = fresh.filter((q, i) => answers.get(i) === q.correct);
    if (agreed.length < 3) {
      await refund();
      return { ok: false, error: 'The AI could not write enough reliable questions this time. Please try again.' };
    }

    const { error } = await supabase.rpc('ai_add_questions', { p_topic: topic.id, p_difficulty: level, p_items: agreed });
    if (error) {
      await refund();
      return { ok: false, error: error.message };
    }
    const res = await start();
    if (!res.ok && /not enough/i.test(res.error)) return { ok: false, error: 'Only a few reliable questions were ready. Tap Generate again to add more.' };
    return res;
  } catch (e) {
    const reason = e instanceof Error ? e.message : 'request failed';
    console.error('[challenge] failed:', reason);
    await refund();
    return { ok: false, error: `The AI is busy right now. Please try again in a minute. (${reason.slice(0, 120)})` };
  }
}

export async function reportAiQuestion(attemptId: string, position: number, reason: string): Promise<{ ok: boolean; error?: string }> {
  const supabase = createClient();
  const { error } = await supabase.rpc('ai_report_question', { p_attempt: attemptId, p_position: position, p_reason: reason });
  return error ? { ok: false, error: error.message } : { ok: true };
}
