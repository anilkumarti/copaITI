import { notFound } from 'next/navigation';
import { startAttempt } from '@/app/actions';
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
    .single();
  if (!subject) notFound();

  const { data: topics } = await supabase
    .from('topics')
    .select('id, name_en')
    .eq('subject_id', subject.id)
    .order('sort_order');

  return (
    <>
      <h1>{subject.name_en}</h1>
      <div className="card">
        <h2>Start a test</h2>
        <form action={startAttempt} className="form-row">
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
              <option value="practice">Practice (untimed, feedback on demand)</option>
              <option value="exam">Exam (timed, 72 s per question)</option>
            </select>
          </label>
          <label className="field">
            Questions
            <input type="number" name="count" min={1} max={100} defaultValue={25} style={{ width: 90 }} />
          </label>
          <label className="field">
            <span><input type="checkbox" name="negative" /> Negative marking (unconfirmed rule)</span>
          </label>
          <button className="btn" type="submit">Start</button>
        </form>
        {searchParams.error && <p className="error">{searchParams.error}</p>}
        <p className="muted">Questions are picked from published questions only. Each attempt keeps its own copy.</p>
      </div>

      <div className="card">
        <h2>Topics</h2>
        <ul>
          {(topics ?? []).map((t) => <li key={t.id}>{t.name_en}</li>)}
        </ul>
      </div>
    </>
  );
}
