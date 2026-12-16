import { notFound, redirect } from 'next/navigation';
import { attemptTitle } from '@/lib/attempts';
import { approvedHindi, asLang } from '@/lib/lang';
import { getProfile, nameOf, requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import TestClient, { type Ans, type Confidence, type Opt, type TestQuestion } from './TestClient';

export const metadata = { title: 'Test' };

const SECTION_LABEL: Record<string, string> = {
  trade: 'Section A · Trade (COPA)',
  non_trade: 'Section B · General',
};

type Version = { stem_en: string; stem_hi: string | null; options: (Opt & { hi?: string })[]; hi_status: string; marks: number; negative_marks: number };
type Named = { name_en: string } | null;

// Loads an open attempt. Resuming works because answers are saved as the test runs.
export default async function TestPage(props: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await props.params;
  const user = await requireUser();
  const supabase = createClient();
  // The database returns these rows only for the student's own attempt.
  const [{ data: attempt }, { data: aq }, { data: saved }, profile] = await Promise.all([
    supabase
      .from('attempts')
      .select('id, mode, status, deadline, duration_sec, track, negative_marks, purpose, daily_day, batch, papers(title), topics(name_en), subjects(name_en)')
      .eq('id', attemptId)
      .maybeSingle(),
    supabase
      .from('attempt_questions')
      .select('position, question_version_id, revealed_at, subjects(track), question_versions(stem_en, stem_hi, options, hi_status, marks, negative_marks)')
      .eq('attempt_id', attemptId)
      .order('position'),
    supabase
      .from('attempt_answers')
      .select('question_version_id, selected_key, marked_for_review, time_spent_ms, confidence')
      .eq('attempt_id', attemptId),
    getProfile(),
  ]);
  if (!attempt) notFound();
  if (attempt.status === 'submitted') redirect(`/result/${attempt.id}`);

  const questions: TestQuestion[] = (aq ?? []).map((row) => {
    const track = (row.subjects as unknown as { track: string } | null)?.track ?? attempt.track;
    const qv = row.question_versions as unknown as Version;
    return {
      vid: row.question_version_id,
      stem: qv.stem_en,
      options: qv.options.map((o) => ({ key: o.key, en: o.en })),
      marks: Number(qv.marks),
      negative: Number(qv.negative_marks) || 0.25,
      section: SECTION_LABEL[track] ?? track,
      hi: approvedHindi(qv),
    };
  });

  const initial: Record<string, Ans> = Object.fromEntries(
    (saved ?? []).map((a) => [a.question_version_id, { key: a.selected_key, marked: a.marked_for_review, confidence: a.confidence as Confidence | null }]),
  );
  const initialSpent = Object.fromEntries((saved ?? []).map((a) => [a.question_version_id, a.time_spent_ms]));
  const initialLocked = (aq ?? []).filter((r) => r.revealed_at).map((r) => r.question_version_id as string);
  const named = (v: unknown) => (v as Named)?.name_en ?? null;

  return (
    <TestClient
      attemptId={attempt.id}
      userId={user.id}
      mode={attempt.mode as 'exam' | 'practice'}
      deadline={attempt.deadline}
      durationSec={attempt.duration_sec}
      serverNow={new Date().toISOString()}
      questions={questions}
      initial={initial}
      initialSpent={initialSpent}
      initialLocked={initialLocked}
      candidateName={nameOf(user, profile)}
      examLabel={attemptTitle({ ...attempt, paper: (attempt.papers as unknown as { title: string } | null)?.title, topic: named(attempt.topics), subject: named(attempt.subjects) })}
      negativeOn={attempt.negative_marks}
      language={asLang(profile?.language)}
    />
  );
}
