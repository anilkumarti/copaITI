import { cache } from 'react';
import type { Mock } from '@/lib/mocks';
import { createClient } from '@/lib/supabase/server';

// One row per topic with everything the student has done in it (topic_overview in the database).
export type TopicRow = {
  topic_id: string; topic_slug: string; name_en: string; name_hi: string | null;
  subject_id: string; subject_slug: string; subject_en: string; subject_hi: string | null;
  track: 'trade' | 'non_trade'; subject_order: number; topic_order: number;
  available: number; attempted: number; correct: number; seen: number;
  subtopics: number; subtopics_done: number; cards: number; note_id: string | null;
};

export type ReviewStatus = {
  due_questions: number; due_cards: number; mistakes: number; guesses: number; scheduled: number; learned: number;
  tomorrow: number; next_due: string | null; done_today: number;
};

export type HomeData = {
  today: string;
  today_answered: number;
  days: string[];
  streak: { current: number; best: number } | null;
  open_attempt: { id: string; mode: string; track: string; purpose: string | null; title: string | null; daily: boolean; total: number; answered: number } | null;
  review: ReviewStatus;
  mocks: { n: number; week: number; last_on: string | null; today: number };
  daily: { day: string; attempt_id: string | null; status: string | null; score: number | null; max: number | null; correct: number | null; total: number; streak: number; done_today: number } | null;
  today_topics: { topic_id: string; n: number; correct: number }[];
  topics: TopicRow[];
  announcements: { id: string; message: string }[];
  board_ready: boolean;
};

export const getTopics = cache(async (): Promise<TopicRow[]> => {
  const { data } = await createClient().rpc('topic_overview');
  return (data ?? []) as TopicRow[];
});

export const getHome = cache(async (): Promise<HomeData | null> => {
  const { data, error } = await createClient().rpc('home_data');
  if (error) throw new Error(error.message);
  return (data as HomeData | null) ?? null;
});

export const getMocks = cache(async (limit = 12): Promise<Mock[]> => {
  const { data } = await createClient().rpc('my_mocks', { p_limit: limit });
  return (data ?? []) as Mock[];
});

export const getReviewStatus = cache(async (): Promise<ReviewStatus | null> => {
  const { data } = await createClient().rpc('review_status');
  return (data as ReviewStatus | null) ?? null;
});

export type SubjectGroup = { id: string; slug: string; name_en: string; name_hi: string | null; track: 'trade' | 'non_trade'; topics: TopicRow[] };

// Topics grouped under their subject, in syllabus order.
export function bySubject(rows: TopicRow[]): SubjectGroup[] {
  const groups = new Map<string, SubjectGroup>();
  for (const r of rows) {
    const g = groups.get(r.subject_id) ?? { id: r.subject_id, slug: r.subject_slug, name_en: r.subject_en, name_hi: r.subject_hi, track: r.track, topics: [] };
    g.topics.push(r);
    groups.set(r.subject_id, g);
  }
  return [...groups.values()];
}

export const FEW = 10; // under this many answers a percentage says nothing
export const pctOf = (correct: number, attempted: number) => (attempted > 0 ? Math.round((100 * correct) / attempted) : 0);

// How a topic or subject is going, in words: never a percentage from a handful of answers.
export function progressText(r: { attempted: number; correct: number; seen: number; available: number }): string {
  if (r.attempted === 0) return r.available > 0 ? 'Not started' : 'No questions yet';
  if (r.attempted < FEW) return `${r.seen} of ${r.available} tried`;
  return `${pctOf(r.correct, r.attempted)}% right · ${r.seen} of ${r.available} tried`;
}
export const progressTone = (r: { attempted: number; correct: number }) =>
  r.attempted < FEW ? 'thin' : pctOf(r.correct, r.attempted) < 60 ? 'bad' : pctOf(r.correct, r.attempted) < 80 ? 'warn' : 'good';
