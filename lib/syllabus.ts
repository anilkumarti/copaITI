import type { SupabaseClient } from '@supabase/supabase-js';
import { isOptional, shareKey, subjectImportance, syllabusProgress, weightOf, type Importance, type Weight } from '@/lib/examWeights';
import { subjectInfo, topicInfo } from '@/lib/syllabusInfo';

export type { Importance };
export type Status = 'not_started' | 'in_progress' | 'done';

export const VERIFY_MIN_ATTEMPTED = 10;
export const VERIFY_MIN_ACCURACY = 80;
export const WEAK_BELOW = 60; // ticked as studied but under this accuracy over 10+ answers: worth another look
export const IMPORTANCE_LABEL: Record<Importance, string> = { high: 'High', medium: 'Medium', low: 'Low' };

export type SubtopicView = { id: string; name: string; status: Status };
export type TopicView = {
  id: string;
  name: string;
  desc: string;
  tips: string[];
  importance: Importance;
  importanceWhy: string;
  weight: Weight;
  share: number; // share of the whole syllabus, out of 100, used for progress
  shareBasis: 'figure' | 'equal-share' | 'optional';
  subtopics: SubtopicView[];
  status: Status; // worked out from the student's own ticks only
  note: string;
  reviseDue: boolean;
  nextReviseAt: string | null;
  attempted: number;
  correct: number;
  accuracy: number | null;
  verified: boolean; // from practice results, separate from status
  questionCount: number;
  seen: number; // different questions of this topic answered at least once
  tickedButWeak: boolean; // ticked as studied, but practice says otherwise
};
export type SubjectView = {
  id: string; slug: string; track: 'trade' | 'non_trade'; name: string; desc: string; item: string | null; tips: string[]; optional: boolean;
  importance: Importance; importanceWhy: string; weight: Weight; share: number; pct: number; topics: TopicView[];
};
export type Syllabus = { subjects: SubjectView[]; pct: number; completed: number; total: number; signedIn: boolean };

type Row = Record<string, unknown>;

// Everything the Syllabus page needs. Progress is the student's own ticks; practice verification is read from
// topic_stats and is never used to change a status. Study time is no longer asked for or shown.
export async function loadSyllabus(supabase: SupabaseClient, userId: string | null, signedIn: boolean): Promise<Syllabus> {
  const [subjects, topics, subs, prog, state, stats, counts, overview] = await Promise.all([
    supabase.from('subjects').select('id, slug, track, name_en, sort_order').order('sort_order'),
    supabase.from('topics').select('id, slug, subject_id, name_en, sort_order').order('sort_order'),
    supabase.from('syllabus_subtopics').select('id, topic_id, name_en, sort_order').order('sort_order'),
    userId ? supabase.from('syllabus_progress').select('subtopic_id, status') : Promise.resolve({ data: [] as Row[] }),
    userId ? supabase.from('syllabus_topic_state').select('topic_id, note, next_revise_at') : Promise.resolve({ data: [] as Row[] }),
    userId ? supabase.from('topic_stats').select('topic_id, attempted, correct') : Promise.resolve({ data: [] as Row[] }),
    supabase.rpc('practice_counts'),
    userId ? supabase.rpc('topic_overview') : Promise.resolve({ data: [] as Row[] }),
  ]);

  const status = new Map<string, Status>();
  for (const p of (prog.data ?? []) as Row[]) status.set(String(p.subtopic_id), p.status === 'done' ? 'done' : 'in_progress');
  const st = new Map<string, Row>();
  for (const s of (state.data ?? []) as Row[]) st.set(String(s.topic_id), s);
  const stat = new Map<string, Row>();
  for (const s of (stats.data ?? []) as Row[]) stat.set(String(s.topic_id), s);
  const qCount = new Map<string, number>();
  for (const c of (counts.data ?? []) as { topic_id: string; n: number }[]) qCount.set(c.topic_id, (qCount.get(c.topic_id) ?? 0) + c.n);

  const seenOf = new Map(((overview.data ?? []) as Row[]).map((r) => [String(r.topic_id), Number(r.seen ?? 0)]));
  const subsByTopic = new Map<string, SubtopicView[]>();
  for (const s of (subs.data ?? []) as Row[]) {
    const list = subsByTopic.get(String(s.topic_id)) ?? [];
    list.push({ id: String(s.id), name: String(s.name_en), status: status.get(String(s.id)) ?? 'not_started' });
    subsByTopic.set(String(s.topic_id), list);
  }

  const slugOf = new Map(((subjects.data ?? []) as Row[]).map((s) => [String(s.id), String(s.slug)]));
  const topicRows = ((topics.data ?? []) as Row[]).filter((t) => slugOf.has(String(t.subject_id)));
  const statusOf = (id: string): Status => {
    const list = subsByTopic.get(id) ?? [];
    const done = list.filter((x) => x.status === 'done').length;
    return list.length > 0 && done === list.length ? 'done' : list.some((x) => x.status !== 'not_started') ? 'in_progress' : 'not_started';
  };
  const progress = syllabusProgress(topicRows.map((t) => ({ subject: slugOf.get(String(t.subject_id))!, topic: String(t.slug), done: statusOf(String(t.id)) === 'done' })));

  const now = Date.now();
  const topicsBySubject = new Map<string, TopicView[]>();
  for (const t of topicRows) {
    const subject = slugOf.get(String(t.subject_id))!;
    const sh = progress.shares.get(shareKey(subject, String(t.slug)))!;
    const info = topicInfo(subject, String(t.slug));
    const s = st.get(String(t.id));
    const ts = stat.get(String(t.id));
    const attempted = Number(ts?.attempted ?? 0);
    const accuracy = attempted > 0 ? Math.round((Number(ts?.correct ?? 0) / attempted) * 100) : null;
    const next = (s?.next_revise_at as string | null) ?? null;
    const view: TopicView = {
      id: String(t.id),
      name: String(t.name_en),
      desc: info.desc,
      tips: info.tips,
      importance: sh.importance,
      importanceWhy: sh.reason,
      weight: weightOf(subject, String(t.slug)),
      share: sh.share,
      shareBasis: sh.basis,
      subtopics: subsByTopic.get(String(t.id)) ?? [],
      status: statusOf(String(t.id)),
      note: String(s?.note ?? ''),
      reviseDue: !!next && Date.parse(next) <= now,
      nextReviseAt: next,
      attempted,
      correct: Number(ts?.correct ?? 0),
      accuracy,
      verified: attempted >= VERIFY_MIN_ATTEMPTED && accuracy !== null && accuracy >= VERIFY_MIN_ACCURACY,
      questionCount: qCount.get(String(t.id)) ?? 0,
      seen: Math.min(seenOf.get(String(t.id)) ?? 0, qCount.get(String(t.id)) ?? 0),
      tickedButWeak: statusOf(String(t.id)) === 'done' && attempted >= VERIFY_MIN_ATTEMPTED && accuracy !== null && accuracy < WEAK_BELOW,
    };
    const arr = topicsBySubject.get(String(t.subject_id)) ?? [];
    arr.push(view);
    topicsBySubject.set(String(t.subject_id), arr);
  }

  const out: SubjectView[] = ((subjects.data ?? []) as Row[]).map((s) => {
    const slug = String(s.slug);
    const info = subjectInfo(slug);
    const imp = subjectImportance(slug);
    const b = progress.bySubject.get(slug);
    return {
      id: String(s.id), slug, track: s.track as 'trade' | 'non_trade', name: String(s.name_en), desc: info.desc, item: info.item ?? null, tips: info.tips,
      optional: isOptional(slug), importance: imp.importance, importanceWhy: imp.reason, weight: weightOf(slug),
      share: b?.share ?? 0, pct: b?.pct ?? 0, topics: topicsBySubject.get(String(s.id)) ?? [],
    };
  }).filter((s) => s.topics.length > 0)
    .sort((a, b) => Number(a.optional) - Number(b.optional) || Number(b.track === 'trade') - Number(a.track === 'trade')); // trade first, AI tools last
  return { subjects: out, pct: progress.pct, completed: progress.completed, total: progress.topics, signedIn };
}

// Weighted completion of a group of subjects (for example the trade part), out of 100.
export function groupProgress(subjects: SubjectView[]) {
  const counted = subjects.filter((s) => !s.optional);
  const share = counted.reduce((a, s) => a + s.share, 0);
  const done = counted.reduce((a, s) => a + s.topics.filter((t) => t.status === 'done').reduce((x, t) => x + t.share, 0), 0);
  const topics = counted.reduce((a, s) => a + s.topics.length, 0);
  const completed = counted.reduce((a, s) => a + s.topics.filter((t) => t.status === 'done').length, 0);
  return { share, done, topics, completed, pct: topics > 0 && completed === topics ? 100 : share > 0 ? Math.min(99, Math.floor((done / share) * 100)) : 0 };
}
export const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0);

// Practice figures for a group of topics, from the student's answers (separate from the ticks).
export function practiceOf(topics: TopicView[]) {
  const attempted = topics.reduce((a, t) => a + t.attempted, 0);
  const correct = topics.reduce((a, t) => a + t.correct, 0);
  const available = topics.reduce((a, t) => a + t.questionCount, 0);
  const seen = topics.reduce((a, t) => a + t.seen, 0);
  return { attempted, accuracy: attempted > 0 ? Math.round((100 * correct) / attempted) : null, available, seen, coverage: available > 0 ? Math.round((100 * seen) / available) : 0 };
}

// The few topics worth studying next: not ticked, not already proven in practice, most exam weight first.
export function studyNext(subjects: SubjectView[], n = 3): { s: SubjectView; t: TopicView }[] {
  const imp = { high: 3, medium: 2, low: 1 } as const;
  return subjects.filter((s) => !s.optional)
    .flatMap((s) => s.topics.map((t) => ({ s, t })))
    .filter(({ t }) => t.status !== 'done' && !t.verified)
    .sort((a, b) => imp[b.t.importance] - imp[a.t.importance] || b.t.share - a.t.share || Number(b.t.status === 'in_progress') - Number(a.t.status === 'in_progress'))
    .slice(0, n);
}
