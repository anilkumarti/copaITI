'use server';

import { FAST_CHAIN, groqConfigured, groqJsonAny } from '@/lib/groq';
import { getFocus, istDay } from '@/lib/focus';
import { createClient } from '@/lib/supabase/server';

export type Revision = {
  subject: string;
  topic: string;
  topicId: string;
  lines: string[];
  source: 'ai' | 'notes';
  day: string;
};

const SYSTEM = `You write a quick revision snippet for students preparing for the MP ESB "ITI Training Officer" exam, COPA trade (Computer Operator and Programming Assistant).
You are given one subject and topic, some study notes and sample exam questions from that topic.
Write exactly 5 short revision lines about THIS topic.
Rules:
- Each line is one fact, definition, command, rule or number that is likely to be asked in an MCQ exam. Max 150 characters.
- Prefer what the notes and sample questions point to. Use only well-established facts. If you are not sure a fact is correct, leave it out.
- Plain English, no markdown, no numbering, no emojis, no quotes around lines.
- No advice, no motivation, no mention of the student or their performance.
Reply with ONLY this JSON: {"lines":["...","...","...","...","..."]}`;

const clip = (s: unknown, n: number) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

// A short, exam-oriented revision snippet for the topic the student is studying today.
// Cached per student per day, so Groq is called at most once a day. Never throws.
export async function loadRevision(): Promise<Revision | null> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const day = istDay();

    const { data: saved } = await supabase.from('ai_insights').select('output').eq('user_id', user.id).eq('kind', 'revision').maybeSingle();
    const cached = saved?.output as Revision | undefined;
    if (cached && cached.day === day && Array.isArray(cached.lines) && cached.lines.length) return cached;

    // Pick today's topic: from the subjects the student said they are studying, else any trade subject.
    const focus = await getFocus(supabase, user.id);
    const { data: subs } = await supabase.from('subjects').select('id, name_en, track').order('sort_order');
    const all = (subs ?? []) as { id: string; name_en: string; track: string }[];
    let pool = all.filter((s) => focus.subjects.includes(s.id));
    if (!pool.length) pool = all.filter((s) => s.track === 'trade');
    if (!pool.length) return null;
    const { data: tops } = await supabase.from('topics').select('id, name_en, subject_id').in('subject_id', pool.map((s) => s.id)).order('name_en');
    const topics = (tops ?? []) as { id: string; name_en: string; subject_id: string }[];
    if (!topics.length) return null;
    const topic = topics[hash(user.id + day) % topics.length];
    const subject = all.find((s) => s.id === topic.subject_id)!.name_en;

    const [{ data: notes }, { data: qs }] = await Promise.all([
      supabase.from('notes').select('title, body').eq('topic_id', topic.id).eq('status', 'published').order('official', { ascending: false }).limit(2),
      supabase.from('questions').select('current_version_id').eq('topic_id', topic.id).eq('status', 'published').limit(60),
    ]);
    const vids = ((qs ?? []) as { current_version_id: string | null }[]).map((q) => q.current_version_id).filter((v): v is string => !!v);
    const { data: vers } = vids.length ? await supabase.from('question_versions').select('stem_en').in('id', vids) : { data: [] as { stem_en: string }[] };
    const stems = ((vers ?? []) as { stem_en: string }[]).map((v) => clip(v.stem_en, 160)).filter(Boolean);
    const noteText = ((notes ?? []) as { title: string; body: string }[]).map((n) => `${n.title}\n${n.body}`).join('\n\n').slice(0, 3000);

    let lines: string[] = [];
    let source: Revision['source'] = 'notes';
    if (groqConfigured() && !user.is_anonymous) {
      const { data: ok } = await supabase.rpc('ai_take_call', { p_kind: 'revision', p_user_cap: 3, p_global_cap: 600 });
      if (ok) {
        try {
          const sample = [...stems].sort((a, b) => hash(a + day) - hash(b + day)).slice(0, 14);
          const raw = (await groqJsonAny(FAST_CHAIN, SYSTEM, JSON.stringify({ subject, topic: topic.name_en, notes: noteText, sample_questions: sample }), 500, { timeoutMs: 15000, temperature: 0.3 })) as { lines?: unknown };
          lines = (Array.isArray(raw?.lines) ? raw.lines : []).map((l) => clip(l, 170)).filter((l) => l.length >= 12).slice(0, 5);
          if (lines.length >= 3) source = 'ai';
          else lines = [];
        } catch (e) {
          console.error('[revision] Groq failed:', e instanceof Error ? e.message : 'error');
          await supabase.rpc('ai_refund_call', { p_kind: 'revision' });
        }
      }
    }
    if (!lines.length) {
      // No AI (guest, limit reached, or Groq down): use the topic's own notes.
      lines = noteText
        .split(/\n+|(?<=[.!?])\s+/)
        .map((l) => clip(l.replace(/^[-*•\d.)\s]+/, ''), 170))
        .filter((l) => l.length >= 25)
        .slice(0, 5);
    }
    if (!lines.length) return null;

    const out: Revision = { subject, topic: topic.name_en, topicId: topic.id, lines, source, day };
    if (source === 'ai') await supabase.from('ai_insights').upsert({ user_id: user.id, kind: 'revision', answered_at: 0, output: out, created_at: new Date().toISOString() });
    return out;
  } catch (e) {
    console.error('[revision] failed:', e instanceof Error ? e.message : 'error');
    return null;
  }
}
