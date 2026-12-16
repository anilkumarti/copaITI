import Link from 'next/link';
import { notFound } from 'next/navigation';
import { startAttempt } from '@/app/actions';
import PaperCard from '@/components/PaperCard';
import SubmitButton from '@/components/SubmitButton';
import ChallengeTest from './ChallengeTest';
import { isArchived, loadPapers } from '@/lib/papers';
import { createClient } from '@/lib/supabase/server';

// The AI test writes and checks questions, which can take longer than the default limit.
export const maxDuration = 60;

export default async function SubjectPage(
  props: {
    params: Promise<{ subjectId: string }>;
    searchParams: Promise<{ error?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: subject } = await supabase
    .from('subjects')
    .select('id, track, name_en')
    .eq('id', params.subjectId)
    .maybeSingle();
  if (!subject) notFound();

  const [papers, { data: topics }, { data: counts }] = await Promise.all([
    loadPapers(supabase, { subjectId: subject.id }),
    supabase.from('topics').select('id, name_en').eq('subject_id', subject.id).order('sort_order'),
    supabase.rpc('practice_counts'),
  ]);

  const perTopic = new Map<string, number>();
  let total = 0;
  for (const c of (counts ?? []) as { subject_id: string; topic_id: string; n: number }[]) {
    if (c.subject_id !== subject.id) continue;
    perTopic.set(c.topic_id, c.n);
    total += c.n;
  }
  const withQuestions = (topics ?? []).filter((t) => perTopic.get(t.id));
  const attempted = papers.filter((p) => p.status === 'attempted').length;
  const now = Date.now();
  const visible = papers.filter((p) => !isArchived(p, now));
  const archivedCount = papers.length - visible.length;

  return (
    <>
      <div className="subject-head">
        <div>
          <div className="muted" style={{ fontSize: '0.85rem', marginBottom: 4 }}>
            <Link href="/practice">Practice</Link> / {subject.track === 'trade' ? 'Trade' : 'Non-trade'}
          </div>
          <h1>{subject.name_en}</h1>
        </div>
        <span className={`badge ${subject.track === 'trade' ? 'trade' : 'nontrade'}`}>
          {subject.track === 'trade' ? 'Trade' : 'Non-trade'}
        </span>
      </div>

      {searchParams.error && <div className="notice error">{searchParams.error}</div>}

      <div className="card-head" style={{ marginBottom: 12 }}>
        <h2>Question papers</h2>
        <span className="hint">{papers.length === 0 ? 'None yet' : `${papers.length} ${papers.length === 1 ? 'paper' : 'papers'} · ${attempted} completed`}</span>
      </div>

      {papers.length === 0 ? (
        <div className="card"><div className="empty">No question papers have been published for this subject yet.</div></div>
      ) : (
        <>
          {visible.length > 0 && (
            <div className="paper-grid">
              {visible.map((p) => <PaperCard key={p.id} paper={p} />)}
            </div>
          )}
          {archivedCount > 0 && (
            <div className="notice info" style={{ marginTop: visible.length ? 16 : 0 }}>
              {visible.length === 0 ? 'You have completed every paper here. ' : ''}
              {archivedCount} completed {archivedCount === 1 ? 'paper has' : 'papers have'} moved to your <Link href="/archive#papers">Archive</Link>, where you can review or practise {archivedCount === 1 ? 'it' : 'them'} again.
            </div>
          )}
        </>
      )}

      {total > 0 && (
        <details className="card custom-test" style={{ marginTop: 24 }}>
          <summary><b>Custom test</b> <span className="muted">· random questions from this subject</span></summary>
          <form action={startAttempt} className="subject-form" style={{ marginTop: 14 }}>
            <input type="hidden" name="track" value={subject.track} />
            <input type="hidden" name="subject_id" value={subject.id} />

            <label className="field">
              Topic
              <select name="topic_id" defaultValue="">
                <option value="">All topics in this subject ({total})</option>
                {withQuestions.map((t) => (
                  <option key={t.id} value={t.id}>{t.name_en} ({perTopic.get(t.id)})</option>
                ))}
              </select>
            </label>

            <label className="field">
              Mode
              <select name="mode" defaultValue="practice">
                <option value="practice">Practice — untimed, feedback on demand</option>
                <option value="exam">Exam — timed, 72 seconds per question</option>
              </select>
            </label>

            <label className="field">
              Number of questions
              <input type="number" name="count" min={1} max={100} defaultValue={Math.min(25, Math.max(total, 1))} />
            </label>

            <div className="actions">
              <label className="check">
                <input type="checkbox" name="negative" /> Negative marking (the real exam has none)
              </label>
              <SubmitButton pendingText="Starting…">Start test</SubmitButton>
            </div>
          </form>
        </details>
      )}
    
      <ChallengeTest subjectId={subject.id} topics={(topics ?? []).map((t) => ({ id: t.id, name: t.name_en }))} signedIn={!!user && !user.is_anonymous} />
    </>
  );
}
