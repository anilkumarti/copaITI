import { createClient } from '@/lib/supabase/server';

export type StudyCard = { id: string; topic_id: string; topic_name: string; front_en: string; back_en: string; front_hi: string | null; back_hi: string | null; is_new: boolean };

// Cards due today plus a few new ones from topics the student has started.
export async function dueCards(limit = 15, fresh = 5): Promise<StudyCard[]> {
  const { data } = await createClient().rpc('cards_due', { p_limit: limit, p_new: fresh });
  return (data ?? []) as StudyCard[];
}

// Every published card of one topic, in order.
export async function topicCards(topicId: string, topicName: string): Promise<StudyCard[]> {
  const { data } = await createClient()
    .from('flashcards').select('id, topic_id, front_en, back_en, front_hi, back_hi, hi_status')
    .eq('topic_id', topicId).eq('status', 'published').order('sort_order').order('created_at');
  return (data ?? []).map((c) => ({
    id: c.id, topic_id: c.topic_id, topic_name: topicName, front_en: c.front_en, back_en: c.back_en, is_new: false,
    front_hi: c.hi_status === 'approved' ? c.front_hi : null, back_hi: c.hi_status === 'approved' ? c.back_hi : null,
  }));
}
