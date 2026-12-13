import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

type Opt = { key: string; en: string };
type Row = {
  question_no: number;
  stem_en: string;
  options: Opt[];
  selected_key: string | null;
  correct_key: string;
  explanation_en: string | null;
  is_correct: boolean;
  topic_name_en: string;
};

// Results are read-only. Keys and explanations come from get_result, which only works after submission.
export default async function ResultPage({ params }: { params: { attemptId: string } }) {
  const supabase = createClient();

  const { data: attempt } = await supabase
    .from('attempts')
    .select('id, mode, status, score, max_score, correct, incorrect, unattempted, accuracy, time_taken_sec')
    .eq('id', params.attemptId)
    .maybeSingle();
  if (!attempt) notFound();
  if (attempt.status !== 'submitted') redirect(`/test/${attempt.id}`);

  const { data: rows, error } = await supabase.rpc('get_result', { p_attempt: attempt.id });
  if (error) throw new Error(error.message);
  const items = (rows ?? []) as Row[];

  return (
    <>
      <h1>Result</h1>
      <div className="grid">
        <div className="card stat"><div className="value">{attempt.score} / {attempt.max_score}</div><div className="label">Score</div></div>
        <div className="card stat"><div className="value">{attempt.correct}</div><div className="label">Correct</div></div>
        <div className="card stat"><div className="value">{attempt.incorrect}</div><div className="label">Incorrect</div></div>
        <div className="card stat"><div className="value">{attempt.unattempted}</div><div className="label">Unattempted</div></div>
        <div className="card stat"><div className="value">{attempt.accuracy ?? '–'}{attempt.accuracy !== null ? '%' : ''}</div><div className="label">Accuracy</div></div>
        <div className="card stat"><div className="value">{attempt.time_taken_sec ? `${Math.round(attempt.time_taken_sec / 60)} min` : '–'}</div><div className="label">Time taken</div></div>
      </div>

      {items.map((r) => (
        <div className="card" key={r.question_no}>
          <p className="muted" style={{ margin: 0 }}>
            Q{r.question_no} ·{r.topic_name_en} ·{' '}
            <span style={{ color: r.is_correct ? 'var(--good)' : r.selected_key ? 'var(--bad)' : 'var(--muted)' }}>
              {r.is_correct ? 'Correct' : r.selected_key ? 'Incorrect' : 'Not answered'}
            </span>
          </p>
          <p>{r.stem_en}</p>
          <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
            {r.options.map((o) => (
              <li key={o.key} style={{ fontWeight: o.key === r.correct_key ? 700 : 400 }}>
                {o.key}. {o.en}
                {o.key === r.correct_key && ' ✓'}
                {o.key === r.selected_key && o.key !== r.correct_key && ' (your answer)'}
              </li>
            ))}
          </ul>
          {r.explanation_en && <p className="muted">{r.explanation_en}</p>}
        </div>
      ))}
    </>
  );
}
