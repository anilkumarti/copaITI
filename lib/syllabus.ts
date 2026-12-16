import type { SupabaseClient } from '@supabase/supabase-js';
import { subjectMarks, topicMarks } from '@/lib/examWeights';

export type Importance = 'high' | 'medium' | 'low';
export type Status = 'not_started' | 'in_progress' | 'done';

export const VERIFY_MIN_ATTEMPTED = 10;
export const VERIFY_MIN_ACCURACY = 80;
export const IMPORTANCE_LABEL: Record<Importance, string> = { high: 'High', medium: 'Medium', low: 'Low' };

export type SubtopicView = { id: string; name: string; importance: Importance; minutes: number; status: Status };
export type TopicView = {
  id: string;
  name: string;
  importance: Importance;
  subtopics: SubtopicView[];
  status: Status; // worked out from the student's own ticks only
  estMin: number;
  doneMin: number;
  note: string;
  loggedMin: number;
  timerStartedAt: string | null;
  reviseDue: boolean;
  nextReviseAt: string | null;
  reviseCount: number;
  attempted: number;
  accuracy: number | null;
  verified: boolean; // from practice results, separate from status
  noteCount: number;
  questionCount: number;
};
export type SubjectView = { id: string; track: 'trade' | 'non_trade'; name: string; importance: Importance; topics: TopicView[] };
export type Syllabus = {
  subjects: SubjectView[];
  targetDate: string | null;
  signedIn: boolean;
};

type Row = Record<string, unknown>;

// Everything the Syllabus page needs. Progress is the student's own report; practice verification is read from
// topic_stats and is never used to change a status.
export async function loadSyllabus(supabase: SupabaseClient, userId: string | null, signedIn: boolean): Promise<Syllabus> {
  const [subjects, topics, subs, prog, state, stats, counts, notes, profile] = await Promise.all([
    supabase.from('subjects').select('id, slug, track, name_en, sort_order').order('sort_order'),
    supabase.from('topics').select('id, slug, subject_id, name_en, sort_order').order('sort_order'),
    supabase.from('syllabus_subtopics').select('id, topic_id, name_en, importance, est_minutes, sort_order').order('sort_order'),
    userId ? supabase.from('syllabus_progress').select('subtopic_id, status') : Promise.resolve({ data: [] as Row[] }),
    userId ? supabase.from('syllabus_topic_state').select('topic_id, note, minutes_logged, timer_started_at, revise_count, next_revise_at') : Promise.resolve({ data: [] as Row[] }),
    userId ? supabase.from('topic_stats').select('topic_id, attempted, correct') : Promise.resolve({ data: [] as Row[] }),
    supabase.rpc('practice_counts'),
    supabase.from('notes').select('topic_id').eq('status', 'published'),
    userId ? supabase.from('profiles').select('target_date').eq('id', userId).maybeSingle() : Promise.resolve({ data: null }),
  ]);

  const status = new Map<string, Status>();
  for (const p of (prog.data ?? []) as Row[]) status.set(String(p.subtopic_id), p.status === 'done' ? 'done' : 'in_progress');
  const st = new Map<string, Row>();
  for (const s of (state.data ?? []) as Row[]) st.set(String(s.topic_id), s);
  const stat = new Map<string, Row>();
  for (const s of (stats.data ?? []) as Row[]) stat.set(String(s.topic_id), s);
  const qCount = new Map<string, number>();
  for (const c of (counts.data ?? []) as { topic_id: string; n: number }[]) qCount.set(c.topic_id, (qCount.get(c.topic_id) ?? 0) + c.n);
  const nCount = new Map<string, number>();
  for (const n of (notes.data ?? []) as { topic_id: string }[]) nCount.set(n.topic_id, (nCount.get(n.topic_id) ?? 0) + 1);

  const subsByTopic = new Map<string, SubtopicView[]>();
  for (const s of (subs.data ?? []) as Row[]) {
    const list = subsByTopic.get(String(s.topic_id)) ?? [];
    list.push({ id: String(s.id), name: String(s.name_en), importance: s.importance as Importance, minutes: Number(s.est_minutes), status: status.get(String(s.id)) ?? 'not_started' });
    subsByTopic.set(String(s.topic_id), list);
  }

  // Priority follows the number of questions each topic had in the three COPA papers of 2024.
  const slugOf = new Map(((subjects.data ?? []) as Row[]).map((s) => [String(s.id), String(s.slug)]));
  const level = (marks: number, high: number, medium: number): Importance => (marks >= high ? 'high' : marks >= medium ? 'medium' : 'low');

  const now = Date.now();
  const topicsBySubject = new Map<string, TopicView[]>();
  for (const t of (topics.data ?? []) as Row[]) {
    const list = subsByTopic.get(String(t.id)) ?? [];
    const done = list.filter((x) => x.status === 'done').length;
    const touched = list.filter((x) => x.status !== 'not_started').length;
    const s = st.get(String(t.id));
    const ts = stat.get(String(t.id));
    const attempted = Number(ts?.attempted ?? 0);
    const accuracy = attempted > 0 ? Math.round((Number(ts?.correct ?? 0) / attempted) * 100) : null;
    const next = (s?.next_revise_at as string | null) ?? null;
    const view: TopicView = {
      id: String(t.id),
      name: String(t.name_en),
      importance: level(topicMarks(slugOf.get(String(t.subject_id)) ?? '', String(t.slug)), 2, 1),
      subtopics: list,
      status: list.length > 0 && done === list.length ? 'done' : touched > 0 ? 'in_progress' : 'not_started',
      estMin: list.reduce((a, x) => a + x.minutes, 0),
      doneMin: list.filter((x) => x.status === 'done').reduce((a, x) => a + x.minutes, 0),
      note: String(s?.note ?? ''),
      loggedMin: Number(s?.minutes_logged ?? 0),
      timerStartedAt: (s?.timer_started_at as string | null) ?? null,
      reviseDue: !!next && Date.parse(next) <= now,
      nextReviseAt: next,
      reviseCount: Number(s?.revise_count ?? 0),
      attempted,
      accuracy,
      verified: attempted >= VERIFY_MIN_ATTEMPTED && accuracy !== null && accuracy >= VERIFY_MIN_ACCURACY,
      noteCount: nCount.get(String(t.id)) ?? 0,
      questionCount: qCount.get(String(t.id)) ?? 0,
    };
    const arr = topicsBySubject.get(String(t.subject_id)) ?? [];
    arr.push(view);
    topicsBySubject.set(String(t.subject_id), arr);
  }

  const out: SubjectView[] = ((subjects.data ?? []) as Row[]).map((s) => ({
    id: String(s.id),
    track: s.track as 'trade' | 'non_trade',
    name: String(s.name_en),
    importance: level(subjectMarks(String(s.slug)), 8, 4),
    topics: topicsBySubject.get(String(s.id)) ?? [],
  }));
  return { subjects: out, targetDate: (profile.data as { target_date?: string } | null)?.target_date ?? null, signedIn };
}

export type Totals = { topics: number; done: number; inProgress: number; estMin: number; doneMin: number; loggedMin: number; subs: number; subsDone: number };
export function totals(subjects: SubjectView[]): Totals {
  const t: Totals = { topics: 0, done: 0, inProgress: 0, estMin: 0, doneMin: 0, loggedMin: 0, subs: 0, subsDone: 0 };
  for (const s of subjects)
    for (const p of s.topics) {
      t.topics++;
      if (p.status === 'done') t.done++;
      if (p.status === 'in_progress') t.inProgress++;
      t.estMin += p.estMin;
      t.doneMin += p.doneMin;
      t.loggedMin += p.loggedMin;
      t.subs += p.subtopics.length;
      t.subsDone += p.subtopics.filter((x) => x.status === 'done').length;
    }
  return t;
}
export const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0);
export const fmtMin = (m: number) => (m < 60 ? `${m} min` : `${Math.round((m / 60) * 10) / 10} h`);
