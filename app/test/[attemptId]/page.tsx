import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import TestClient, { type Ans, type Opt, type TestQuestion } from './TestClient';

// Loads an open attempt. Resuming works because answers are saved as the test runs.
export default async function TestPage({ params }: { params: { attemptId: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: attempt } = await supabase
    .from('attempts')
    .select('id, mode, status, deadline')
    .eq('id', params.attemptId)
    .maybeSingle();
  if (!attempt) notFound();
  if (attempt.status === 'submitted') redirect(`/result/${attempt.id}`);

  const { data: aq } = await supabase
    .from('attempt_questions')
    .select('position, question_version_id, question_versions(stem_en, options)')
    .eq('attempt_id', attempt.id)
    .order('position');

  const { data: saved } = await supabase
    .from('attempt_answers')
    .select('question_version_id, selected_key, marked_for_review')
    .eq('attempt_id', attempt.id);

  const questions: TestQuestion[] = (aq ?? []).map((row) => {
    const qv = row.question_versions as unknown as { stem_en: string; options: Opt[] };
    return { vid: row.question_version_id, stem: qv.stem_en, options: qv.options };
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
      serverNow={new Date().toISOString()}
      questions={questions}
      initial={initial}
    />
  );
}
