'use server';

import { FAST_CHAIN, groqConfigured, groqJsonAny } from '@/lib/groq';
import { createClient } from '@/lib/supabase/server';

export type Card = { q: string; a: string };
export type Deck = { cards: Card[]; source: 'ai' | 'notes'; fromNotes: boolean };

const SYSTEM = `You make flashcards for students preparing for the MP ESB "ITI Training Officer" exam, COPA trade (Computer Operator and Programming Assistant).
You get one topic, its study notes and some sample exam questions.
Write 10 flashcards about THIS topic. Each card is a short question or prompt on the front and a short, exact answer on the back.
Rules:
- Cover facts, definitions, commands, full forms, rules and numbers that an MCQ exam would ask.
- Base cards on the notes first, then on the sample questions. Use only well-established facts. If unsure a fact is correct, leave it out.
- Front max 110 characters. Back max 160 characters. Plain English, no markdown, no numbering, no emojis.
- No duplicates. No advice or motivation.
Reply with ONLY this JSON: {"cards":[{"q":"...","a":"..."}]}`;

const clip = (s: unknown, n: number) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

// Cards the notes already spell out: "Term: meaning" or "Term - meaning" lines, then headings with their next line.
function ruleCards(text: string): Card[] {
  const out: Card[] = [];
  for (const raw of text.split(/\n+/)) {
    const line = raw.replace(/^[-*•\d.)\s#]+/, '').trim();
    const m = line.match(/^([^:–—-]{3,70}?)\s*[:–—-]\s+(.{12,})$/);
    if (m) out.push({ q: `What is: ${clip(m[1], 90)}?`, a: clip(m[2], 160) });
  }
  return out.slice(0, 12);
}

// Flashcards for one topic. AI-written once per student per topic (cached for two weeks), with a notes-based fallback.
export async function loadDeck(topicId: string): Promise<Deck | null> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const kind = `flash:${topicId}`;

    const { data: saved } = await supabase.from('ai_insights').select('output, created_at').eq('user_id', user.id).eq('kind', kind).maybeSingle();
    const cached = saved?.output as Deck | undefined;
    if (cached?.cards?.length && Date.now() - new Date(saved!.created_at).getTime() < 14 * 86400000) return cached;

    const { data: topic } = await supabase.from('topics').select('name_en, subjects(name_en)').eq('id', topicId).maybeSingle();
    if (!topic) return null;
    const subject = (topic.subjects as unknown as { name_en: string } | null)?.name_en ?? '';

    const [{ data: notes }, { data: qs }] = await Promise.all([
      supabase.from('notes').select('title, body').eq('topic_id', topicId).eq('status', 'published').order('official', { ascending: false }).limit(3),
      supabase.from('questions').select('current_version_id').eq('topic_id', topicId).eq('status', 'published').limit(60),
    ]);
    const vids = ((qs ?? []) as { current_version_id: string | null }[]).map((q) => q.current_version_id).filter((v): v is string => !!v);
    const { data: vers } = vids.length ? await supabase.from('question_versions').select('stem_en').in('id', vids) : { data: [] as { stem_en: string }[] };
    const stems = ((vers ?? []) as { stem_en: string }[]).map((v) => clip(v.stem_en, 160)).filter(Boolean);
    const noteText = ((notes ?? []) as { title: string; body: string }[]).map((n) => `${n.title}\n${n.body}`).join('\n\n').slice(0, 4000);
    const fromNotes = noteText.length > 0;

    if (groqConfigured() && !user.is_anonymous && (fromNotes || stems.length)) {
      const { data: ok } = await supabase.rpc('ai_take_call', { p_kind: 'flashcards', p_user_cap: 8, p_global_cap: 400 });
      if (ok) {
        try {
          const sample = [...stems].sort((a, b) => hash(a) - hash(b)).slice(0, 14);
          const raw = (await groqJsonAny(FAST_CHAIN, SYSTEM, JSON.stringify({ subject, topic: topic.name_en, notes: noteText, sample_questions: sample }), 1400, { timeoutMs: 20000, temperature: 0.3 })) as { cards?: unknown };
          const seen = new Set<string>();
          const cards: Card[] = [];
          for (const c of Array.isArray(raw?.cards) ? raw.cards : []) {
            const o = (c ?? {}) as Record<string, unknown>;
            const q = clip(o.q, 120);
            const a = clip(o.a, 170);
            if (q.length < 6 || a.length < 2 || seen.has(q.toLowerCase())) continue;
            seen.add(q.toLowerCase());
            cards.push({ q, a });
          }
          if (cards.length >= 5) {
            const deck: Deck = { cards: cards.slice(0, 12), source: 'ai', fromNotes };
            await supabase.from('ai_insights').upsert({ user_id: user.id, kind, answered_at: 0, output: deck, created_at: new Date().toISOString() });
            return deck;
          }
        } catch (e) {
          console.error('[flashcards] Groq failed:', e instanceof Error ? e.message : 'error');
          await supabase.rpc('ai_refund_call', { p_kind: 'flashcards' });
        }
      }
    }
    const cards = ruleCards(noteText);
    return cards.length ? { cards, source: 'notes', fromNotes } : null;
  } catch (e) {
    console.error('[flashcards] failed:', e instanceof Error ? e.message : 'error');
    return null;
  }
}
