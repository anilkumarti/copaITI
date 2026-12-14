import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import TestClient, { type Ans, type Opt, type TestQuestion } from './TestClient';

const SECTION_LABEL: Record<string, string> = {
  trade: 'Section A · Trade (COPA)',
  non_trade: 'Section B · Non-trade',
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
    .select('position, question_version_id, question_versions(stem_en, options, marks, negative_marks)')
    .eq('attempt_id', attempt.id)
    .order('position');

  const { data: saved } = await supabase
    .from('attempt_answers')
    .select('question_version_id, selected_key, marked_for_review')
    .eq('attempt_id', attempt.id);

  const section = SECTION_LABEL[attempt.track] ?? attempt.track;
  const questions: TestQuestion[] = (aq ?? []).map((row) => {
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
      section,
    };
  });

  const initial: Record<string, Ans> = Object.fromEntries(
    (saved ?? []).map((a) => [a.question_version_id, { key: a.selected_key, marked: a.marked_for_review }]),
  );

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
      candidateName={user?.is_anonymous ? 'Guest' : profile?.display_name ?? user?.email ?? 'Candidate'}
      examLabel="MP ITI Training Officer · COPA"
      negativeOn={attempt.negative_marks}
    />
  );
}
