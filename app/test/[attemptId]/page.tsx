import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import TestClient, { type Ans, type Opt, type TestQuestion } from './TestClient';

const SECTION_LABEL: Record<string, string> = {
  trade: 'Section A · Trade (COPA)',
  non_trade: 'Section B · General',
};

// Loads an open attempt. Resuming works because answers are saved as the test runs.
export default async function TestPage(props: { params: Promise<{ attemptId: string }> }) {
  const params = await props.params;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: attempt } = await supabase
    .from('attempts')
    .select('id, mode, status, deadline, duration_sec, track, negative_marks')
    .eq('id', params.attemptId)
    .maybeSingle();
  if (!attempt) notFound();
  if (attempt.status === 'submitted') redirect(`/result/${attempt.id}`);

  const { data: profile } = await supabase.from('profiles').select('display_name').eq('id', user!.id).maybeSingle();

  const { data: aq } = await supabase
    .from('attempt_questions')
    .select('position, question_version_id, revealed_at, subjects(track), question_versions(stem_en, options, marks, negative_marks)')
    .eq('attempt_id', attempt.id)
    .order('position');

  const { data: saved } = await supabase
    .from('attempt_answers')
    .select('question_version_id, selected_key, marked_for_review, time_spent_ms')
    .eq('attempt_id', attempt.id);

  const questions: TestQuestion[] = (aq ?? []).map((row) => {
    const track = (row.subjects as unknown as { track: string } | null)?.track ?? attempt.track;
    const qv = row.question_versions as unknown as {
      stem_en: string;
      options: Opt[];
      marks: number;
      negative_marks: number;
    };
    return {
      vid: row.question_version_id,
      stem: qv.stem_en,
      options: qv.options,
      marks: Number(qv.marks),
      negative: Number(qv.negative_marks),
      section: SECTION_LABEL[track] ?? track,
    };
  });

  const initial: Record<string, Ans> = Object.fromEntries(
    (saved ?? []).map((a) => [a.question_version_id, { key: a.selected_key, marked: a.marked_for_review }]),
  );

  const initialSpent = Object.fromEntries((saved ?? []).map((a) => [a.question_version_id, a.time_spent_ms]));
  const initialLocked = (aq ?? []).filter((r) => r.revealed_at).map((r) => r.question_version_id as string);

  return (
    <TestClient
      attemptId={attempt.id}
      userId={user!.id}
      mode={attempt.mode as 'exam' | 'practice'}
      deadline={attempt.deadline}
      durationSec={attempt.duration_sec}
      serverNow={new Date().toISOString()}
      questions={questions}
      initial={initial}
      initialSpent={initialSpent}
      initialLocked={initialLocked}
      candidateName={user?.is_anonymous ? 'Guest' : profile?.display_name ?? user?.email ?? 'Candidate'}
      examLabel={attempt.track === 'full' ? 'Full mock · COPA' : 'MP ITI Training Officer · COPA'}
      negativeOn={attempt.negative_marks}
    />
  );
}
