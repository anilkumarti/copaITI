import Link from 'next/link';
import Icon from '@/components/Icon';
import Celebrate from '@/components/Celebrate';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import ReportAi from './ReportAi';
import ReportQuestion from './ReportQuestion';
import ExplainMistake from './ExplainMistake';
import ShareCard from './ShareCard';
import StarButton from '@/components/StarButton';
import ReadAloud from '@/components/ReadAloud';
import SubmitButton from '@/components/SubmitButton';
import { startMistakesAttempt } from '@/app/actions';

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
export default async function ResultPage(props: { params: Promise<{ attemptId: string }> }) {
  const params = await props.params;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isGuest = !!user?.is_anonymous;

  const { data: attempt } = await supabase
    .from('attempts')
    .select('id, mode, track, status, score, max_score, correct, incorrect, unattempted, accuracy, time_taken_sec, daily_day, submitted_at')
    .eq('id', params.attemptId)
    .maybeSingle();
  if (!attempt) notFound();
  if (attempt.status !== 'submitted') redirect(`/test/${attempt.id}`);

  const { data: rows, error } = await supabase.rpc('get_result', { p_attempt: attempt.id });
  if (error) throw new Error(error.message);
  const items = (rows ?? []) as Row[];
  const { data: aiPos } = await supabase.rpc('ai_attempt_positions', { p_attempt: attempt.id });
  const aiSet = new Set((aiPos ?? []) as number[]);
  // Topic ids per question, so each wrong answer can link to the notes for that topic.
  const { data: topicRows } = await supabase.from('attempt_questions').select('position, topic_id, question_version_id, subjects(name_en, track)').eq('attempt_id', attempt.id);
  const topicList = (topicRows ?? []) as unknown as { position: number; topic_id: string; question_version_id: string; subjects: { name_en: string; track: string } | null }[];
  const topicOf = new Map(topicList.map((t) => [t.position, t.topic_id]));
  // Question ids and the student's starred questions, for the Save buttons.
  const { data: qidRows } = await supabase.from('attempt_questions').select('position, question_versions(question_id)').eq('attempt_id', attempt.id);
  const qidOf = new Map(((qidRows ?? []) as unknown as { position: number; question_versions: { question_id: string } | null }[]).map((t) => [t.position, t.question_versions?.question_id ?? '']));
  const { data: starRows } = isGuest ? { data: [] } : await supabase.from('question_bookmarks').select('question_id');
  const starred = new Set(((starRows ?? []) as { question_id: string }[]).map((r) => r.question_id));
  // What "Listen" reads for each question: the question, the right answer and the explanation.
  const speech = items.map((r) => {
    const right = r.options.find((o) => o.key === r.correct_key);
    return `Question ${r.question_no}. ${r.stem_en}. The correct answer is option ${r.correct_key}: ${right?.en ?? ''}.${r.explanation_en ? ` ${r.explanation_en}` : ''}`;
  });
  const speechLabels = items.map((r) => `Question ${r.question_no}`);
  const { data: dailyData } = attempt.daily_day ? await supabase.rpc('daily_status') : { data: null };
  const streak = (dailyData as { streak?: number } | null)?.streak ?? 0;

  // A full mock is reported by section and subject, like a marks sheet.
  const isMock = attempt.track === 'full';
  type Line = { name: string; track: string; total: number; correct: number; wrong: number; ms: number; timed: number };
  const lines = new Map<string, Line>();
  if (isMock) {
    const { data: timeRows } = await supabase.from('attempt_answers').select('question_version_id, time_spent_ms').eq('attempt_id', attempt.id);
    const msOf = new Map(((timeRows ?? []) as { question_version_id: string; time_spent_ms: number }[]).map((r) => [r.question_version_id, r.time_spent_ms]));
    const at = new Map(topicList.map((r) => [r.position, r]));
    for (const r of items) {
      const p = at.get(r.question_no);
      if (!p?.subjects) continue;
      const l = lines.get(p.subjects.name_en) ?? { name: p.subjects.name_en, track: p.subjects.track, total: 0, correct: 0, wrong: 0, ms: 0, timed: 0 };
      l.total += 1;
      if (r.is_correct) l.correct += 1;
      else if (r.selected_key) l.wrong += 1;
      const ms = msOf.get(p.question_version_id) ?? 0;
      if (ms > 0) { l.ms += ms; l.timed += 1; }
      lines.set(l.name, l);
    }
  }
  const sections = ([['trade', 'Trade (COPA)'], ['non_trade', 'General']] as const).map(([track, name]) => {
    const subjects = [...lines.values()].filter((l) => l.track === track).sort((a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total);
    const sum = (k: 'total' | 'correct' | 'wrong' | 'ms' | 'timed') => subjects.reduce((n, l) => n + l[k], 0);
    return { name, subjects, sum: { name, track, total: sum('total'), correct: sum('correct'), wrong: sum('wrong'), ms: sum('ms'), timed: sum('timed') } };
  });
  const lineCells = (l: Line) => (
    <>
      <td data-label="Marks">{l.correct} / {l.total}</td>
      <td data-label="Wrong">{l.wrong}</td>
      <td data-label="Blank">{l.total - l.correct - l.wrong}</td>
      <td data-label="Time each">{l.timed ? `${Math.round(l.ms / l.timed / 1000)} s` : '–'}</td>
    </>
  );

  const accuracy = attempt.accuracy !== null ? `${attempt.accuracy}%` : '–';
  const minutes = attempt.time_taken_sec ? `${Math.round(attempt.time_taken_sec / 60)} min` : '–';

  // Topic with the most wrong answers in this test: the best thing to work on next.
  const wrongByTopic = new Map<string, number>();
  for (const r of items) if (!r.is_correct && r.selected_key) wrongByTopic.set(r.topic_name_en, (wrongByTopic.get(r.topic_name_en) ?? 0) + 1);
  const weakestHere = [...wrongByTopic.entries()].sort((a, b) => b[1] - a[1])[0];
  const missed = attempt.incorrect + attempt.unattempted;
  // Topics with a missed question, most missed first, each with its notes link.
  const reviseMap = new Map<string, { id: string; name: string; n: number }>();
  for (const r of items) {
    if (r.is_correct) continue;
    const id = topicOf.get(r.question_no);
    if (!id) continue;
    const cur = reviseMap.get(id) ?? { id, name: r.topic_name_en, n: 0 };
    cur.n += 1;
    reviseMap.set(id, cur);
  }
  const revise = [...reviseMap.values()].sort((a, b) => b.n - a.n).slice(0, 6);

  const reviseEl = revise.length > 0 && (
        <div className="card">
          <div className="card-head"><h2>Revise these topics</h2><span className="hint">Read the notes, then retry</span></div>
          <div className="revise-list">
            {revise.map((t) => (
              <Link key={t.id} href={`/notes/topic/${t.id}`} className="revise-item">
                <b>{t.name}</b><small>{t.n} missed · Read notes →</small>
              </Link>
            ))}
          </div>
        </div>
      );
  const shareEl = attempt.max_score != null && Number(attempt.max_score) > 0 && (
        <ShareCard score={Number(attempt.correct ?? 0)} total={Number((attempt.correct ?? 0) + (attempt.incorrect ?? 0) + (attempt.unattempted ?? 0))} streak={streak} daily={!!attempt.daily_day} />
      );
  const goodScore = Number(attempt.accuracy ?? 0) >= 70 || !!attempt.daily_day;
  const fresh = attempt.submitted_at ? Date.now() - Date.parse(attempt.submitted_at) < 10 * 60 * 1000 : false;

  return (
    <>
      {fresh && (attempt.daily_day ? <Celebrate id={`daily-${attempt.id}`} message="Daily challenge done!" /> : Number(attempt.accuracy ?? 0) >= 80 && (attempt.correct ?? 0) + (attempt.incorrect ?? 0) >= 10 ? <Celebrate id={`result-${attempt.id}`} message="Great score!" /> : null)}
      <div className="page-head">
        <div>
          <div className="muted" style={{ fontSize: '0.85rem', marginBottom: 4 }}>
            <Link href="/archive">Archive</Link> / Result
          </div>
          <h1>Test result</h1>
          <div className="sub">
            <span className={`badge ${attempt.mode === 'exam' ? 'exam' : 'practice'}`}>{isMock ? 'Full mock' : attempt.mode === 'exam' ? 'Exam' : 'Practice'}</span>
          </div>
        </div>
        <Link href="/practice" className="btn secondary">Practise again</Link>
      </div>

      <div className="grid">
        <div className="card stat">
          <div className="label">Score</div>
          <div className="value">{attempt.score} <span className="muted" style={{ fontSize: '1rem' }}>/ {attempt.max_score}</span></div>
        </div>
        <div className="card stat success">
          <div className="label">Correct</div>
          <div className="value">{attempt.correct}</div>
        </div>
        <div className="card stat danger">
          <div className="label">Incorrect</div>
          <div className="value">{attempt.incorrect}</div>
        </div>
        <div className="card stat warn">
          <div className="label">Unattempted</div>
          <div className="value">{attempt.unattempted}</div>
        </div>
        <div className="card stat">
          <div className="label">Accuracy</div>
          <div className="value">{accuracy}</div>
        </div>
        <div className="card stat">
          <div className="label">Time taken</div>
          <div className="value">{minutes}</div>
        </div>
      </div>

      {isMock && (
        <div className="card">
          <div className="card-head"><h2>Marks by section</h2><span className="hint">Weakest subject first. You have about 72 s a question.</span></div>
          <table>
            <thead><tr><th>Subject</th><th>Marks</th><th>Wrong</th><th>Blank</th><th>Time each</th></tr></thead>
            {sections.map((s) => (
              <tbody key={s.name}>
                <tr style={{ fontWeight: 700 }}><td data-label="Section">{s.name}</td>{lineCells(s.sum)}</tr>
                {s.subjects.map((l) => <tr key={l.name}><td data-label="Subject">{l.name}</td>{lineCells(l)}</tr>)}
              </tbody>
            ))}
          </table>
          {attempt.unattempted > 0 && <p className="muted" style={{ marginBottom: 0 }}>You left {attempt.unattempted} blank. The real exam has no negative marking, so answer every question, even if you must guess.</p>}
        </div>
      )}

      <div className="next-step" role="region" aria-label="What to do next">
        <div>
        <div className="next-eyebrow">What to do next</div>
        <div className="next-title">
          {attempt.incorrect > 0
            ? weakestHere
              ? `Fix your ${weakestHere[1]} ${weakestHere[1] === 1 ? 'mistake' : 'mistakes'} in ${weakestHere[0]}`
              : `Retry the ${attempt.incorrect} you got wrong`
            : missed > 0
              ? 'Good accuracy. Attempt the questions you skipped next time.'
              : 'Perfect. Try a tougher paper.'}
        </div>
        </div>
        <div className="next-actions">
          {attempt.incorrect > 0 && (
            <form action={startMistakesAttempt}>
              <SubmitButton className="btn light" pendingText="Starting…">Retry my mistakes</SubmitButton>
            </form>
          )}
          <Link href="/practice" className="btn outline-light">Practise again</Link>
          <Link href="/dashboard" className="btn outline-light">Dashboard</Link>
        </div>
      </div>

      {goodScore ? <>{shareEl}{reviseEl}</> : <>{reviseEl}{shareEl}</>}

      {attempt.incorrect > 0 && (
        <form action={startMistakesAttempt} className="sticky-retry">
          <SubmitButton className="btn" pendingText="Starting…">Retry {attempt.incorrect} mistakes</SubmitButton>
        </form>
      )}

      <details className="review-fold">
      <summary><span>Question review</span><small>{items.length} questions · tap to open</small></summary>
      {isGuest && attempt.incorrect > 0 && (
        <div className="notice info"><Link href="/signup">Sign up</Link> for free to get an AI explanation of every question you got wrong.</div>
      )}
      <ReadAloud segments={speech} labels={speechLabels} containerId="review-reader" title="Listen to the explanations" sticky={false} />
      <div id="review-reader">
      {items.map((r, idx) => {
        const state = r.selected_key === null ? 'none' : r.is_correct ? 'right' : 'wrong';
        const label = state === 'right' ? 'Correct' : state === 'wrong' ? 'Incorrect' : 'Not answered';
        const badge = state === 'right' ? 'ok' : state === 'wrong' ? 'bad' : 'neutral';
        return (
          <div className={`review ${state}`} key={r.question_no} data-ra={idx}>
            <div className="meta">
              <span>Question {r.question_no} · {r.topic_name_en}{aiSet.has(r.question_no) && <> <span className="badge neutral">AI-written</span></>}</span>
              <span className={`badge ${badge}`}>{label}</span>
            </div>
            <p style={{ fontSize: '1rem', color: 'var(--text)' }}>{r.stem_en}</p>
            <ul>
              {r.options.map((o) => {
                const isCorrect = o.key === r.correct_key;
                const isPicked = o.key === r.selected_key;
                const cls = isCorrect ? 'correct' : isPicked ? 'picked wrong-pick' : '';
                return (
                  <li key={o.key} className={cls}>
                    <b>{o.key}.</b> {o.en}
                    {isCorrect && <span style={{ float: 'right' }}>✓ Correct</span>}
                    {isPicked && !isCorrect && <span style={{ float: 'right' }}>Your answer</span>}
                  </li>
                );
              })}
            </ul>
            {r.explanation_en && <div className="explain">{r.explanation_en}</div>}
            <div className="review-tools">
              <button type="button" className="star-btn" data-ra-play={idx} title="Listen to this question and its explanation"><Icon name="speaker" size={16} /> Listen</button>
            {!isGuest && qidOf.get(r.question_no) && (
              <span><StarButton questionId={qidOf.get(r.question_no)!} initial={starred.has(qidOf.get(r.question_no)!)} /></span>
            )}
            {!isGuest && !aiSet.has(r.question_no) && <ReportQuestion attemptId={attempt.id} position={r.question_no} />}
            </div>
            {aiSet.has(r.question_no) && <ReportAi attemptId={attempt.id} position={r.question_no} />}
            {state !== 'right' && topicOf.get(r.question_no) && (
              <div style={{ marginTop: 8 }}><Link href={`/notes/topic/${topicOf.get(r.question_no)}`}><Icon name="book" size={16} /> Read notes: {r.topic_name_en}</Link></div>
            )}
            {state === 'wrong' && !isGuest && <ExplainMistake attemptId={attempt.id} questionNo={r.question_no} />}
          </div>
        );
      })}
      </div>
      </details>
    </>
  );
}
