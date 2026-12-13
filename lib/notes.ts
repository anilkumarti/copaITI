import type { SupabaseClient } from '@supabase/supabase-js';
import { buildNotePrompt } from './notePrompt';

export type NoteRow = {
  id: string;
  topic_id: string;
  topic_name: string;
  subject_id: string;
  subject_name: string;
  title: string;
  snippet: string;
  difficulty: number;
  official: boolean;
  author_id: string;
  author_name: string;
  status: 'published' | 'hidden';
  created_at: string;
  updated_at: string;
  likes: number;
  liked: boolean;
  reports: number;
};

export const NOTE_LEVELS = [
  { value: 1, label: 'More easy' },
  { value: 2, label: 'Easy' },
  { value: 3, label: 'Tough' },
  { value: 4, label: 'More tough' },
];
export const noteLevel = (n: number) => NOTE_LEVELS.find((l) => l.value === n)?.label ?? 'Easy';

export type TopicInfo = { id: string; name: string; syllabus: string | null; subjectId: string; subject: string; exam: string };

export const withCopa = (name?: string | null) => (name && /copa/i.test(name) ? name : `${name ?? 'MP ITI Training Officer'} (COPA)`);

export async function loadTopic(supabase: SupabaseClient, topicId: string): Promise<TopicInfo | null> {
  const { data } = await supabase
    .from('topics')
    .select('id, name_en, syllabus_ref, subjects(id, name_en, exams(name))')
    .eq('id', topicId)
    .maybeSingle();
  if (!data) return null;
  const subj = data.subjects as unknown as { id: string; name_en: string; exams: { name: string } | null } | null;
  return { id: data.id, name: data.name_en, syllabus: data.syllabus_ref, subjectId: subj?.id ?? '', subject: subj?.name_en ?? '', exam: withCopa(subj?.exams?.name) };
}

// The prompt for one topic, personalised with the student's accuracy and recent wrong questions.
export async function topicPrompt(supabase: SupabaseClient, topic: TopicInfo, userId: string): Promise<string> {
  const [{ data: stat }, { data: weak }, { data: profile }] = await Promise.all([
    supabase.from('topic_stats').select('attempted, correct').eq('user_id', userId).eq('topic_id', topic.id).maybeSingle(),
    supabase.rpc('topic_weak_questions', { p_topic: topic.id }),
    supabase.from('profiles').select('language').eq('id', userId).maybeSingle(),
  ]);
  const attempted = stat?.attempted ?? 0;
  return buildNotePrompt({
    exam: topic.exam,
    subject: topic.subject,
    topic: topic.name,
    syllabusRef: topic.syllabus,
    language: profile?.language === 'hi' ? 'hi' : 'en',
    accuracy: attempted > 0 ? Math.round((100 * (stat?.correct ?? 0)) / attempted) : null,
    attempted,
    weakQuestions: ((weak ?? []) as { stem: string }[]).map((w) => w.stem),
  });
}
