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

  const { data: counts } = await supabase.rpc('practice_counts');
  const perTopic = new Map<string, number>();
  let total = 0;
  for (const c of (counts ?? []) as { subject_id: string; topic_id: string; n: number }[]) {
    if (c.subject_id !== subject.id) continue;
    perTopic.set(c.topic_id, c.n);
    total += c.n;
  }
  const withQuestions = (topics ?? []).filter((t) => perTopic.get(t.id));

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
          <span className="hint">{total} published {total === 1 ? 'question' : 'questions'} in this subject</span>
        </div>

        {searchParams.error && <div className="notice error">{searchParams.error}</div>}

        {total === 0 && <div className="notice info">No questions have been published for this subject yet, so a test cannot be started.</div>}

        <form action={startAttempt} className="subject-form">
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
              <input type="checkbox" name="negative" /> Apply negative marking
            </label>
            {total === 0 ? <button className="btn" disabled>Start test</button> : <SubmitButton pendingText="Starting…">Start test</SubmitButton>}
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Topics</h2>
          <span className="hint">{withQuestions.length} of {(topics ?? []).length} topics have questions</span>
        </div>
        {(topics ?? []).length === 0 ? (
          <div className="empty">No topics have been added to this subject yet.</div>
        ) : (
          <div className="chips">
            {(topics ?? []).map((t) => (
              <span key={t.id} className="chip" style={perTopic.get(t.id) ? undefined : { opacity: 0.55 }}>
                {t.name_en}{perTopic.get(t.id) ? ` · ${perTopic.get(t.id)}` : ''}
              </span>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
