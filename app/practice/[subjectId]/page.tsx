import Link from 'next/link';
import { notFound } from 'next/navigation';
import { startAttempt } from '@/app/actions';
import SubmitButton from '@/components/SubmitButton';
import { createClient } from '@/lib/supabase/server';

export default async function SubjectPage({
  params,
  searchParams,
}: {
  params: { subjectId: string };
  searchParams: { error?: string };
}) {
  const supabase = createClient();
  const { data: subject } = await supabase
    .from('subjects')
    .select('id, track, name_en')
    .eq('id', params.subjectId)
    .maybeSingle();
  if (!subject) notFound();

  const { data: topics } = await supabase
    .from('topics')
    .select('id, name_en')
    .eq('subject_id', subject.id)
    .order('sort_order');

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

      <div className="card">
        <div className="card-head">
          <h2>Start a test</h2>
          <span className="hint">Questions come only from published items</span>
        </div>

        {searchParams.error && <div className="notice error">{searchParams.error}</div>}

        <form action={startAttempt} className="subject-form">
          <input type="hidden" name="track" value={subject.track} />
          <input type="hidden" name="subject_id" value={subject.id} />

          <label className="field">
            Topic
            <select name="topic_id" defaultValue="">
              <option value="">All topics in this subject</option>
              {(topics ?? []).map((t) => (
                <option key={t.id} value={t.id}>{t.name_en}</option>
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
            <input type="number" name="count" min={1} max={100} defaultValue={25} />
          </label>

          <div className="actions">
            <label className="check">
              <input type="checkbox" name="negative" /> Apply negative marking
            </label>
            <SubmitButton pendingText="Starting…">Start test</SubmitButton>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Topics</h2>
          <span className="hint">{(topics ?? []).length} topics</span>
        </div>
        {(topics ?? []).length === 0 ? (
          <div className="empty">No topics have been added to this subject yet.</div>
        ) : (
          <div className="chips">
            {(topics ?? []).map((t) => <span key={t.id} className="chip">{t.name_en}</span>)}
          </div>
        )}
      </div>
    </>
  );
}
