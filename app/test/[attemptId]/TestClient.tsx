'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/browser';

export type Opt = { key: string; en: string };
export type TestQuestion = { vid: string; stem: string; options: Opt[] };
export type Ans = { key: string | null; marked: boolean };

type Props = {
  attemptId: string;
  userId: string;
  mode: 'exam' | 'practice';
  deadline: string | null;
  serverNow: string;
  questions: TestQuestion[];
  initial: Record<string, Ans>;
};

export default function TestClient({ attemptId, userId, mode, deadline, serverNow, questions, initial }: Props) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [answers, setAnswers] = useState<Record<string, Ans>>(initial);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, { correct: string; explanation: string | null }>>({});
  const [now, setNow] = useState(() => Date.now());

  // Server clock offset, captured once so the countdown follows the server deadline.
  const offsetRef = useRef(Date.parse(serverNow) - Date.now());
  const dirty = useRef<Map<string, Ans>>(new Map());
  const submittingRef = useRef(false);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Autosave: send changed answers every second; failed batches go back into the queue.
  const flush = useCallback(async (): Promise<boolean> => {
    if (dirty.current.size === 0) return true;
    const batch = Array.from(dirty.current.entries());
    dirty.current = new Map();
    const rows = batch.map(([vid, a]) => ({
      attempt_id: attemptId,
      question_version_id: vid,
      user_id: userId,
      selected_key: a.key,
      marked_for_review: a.marked,
      updated_at: new Date().toISOString(),
    }));
    const { error: saveError } = await supabase
      .from('attempt_answers')
      .upsert(rows, { onConflict: 'attempt_id,question_version_id' });
    if (saveError) {
      batch.forEach(([vid, a]) => { if (!dirty.current.has(vid)) dirty.current.set(vid, a); });
      setError('Saving failed. Retrying. Keep this tab open.');
      return false;
    }
    return true;
  }, [attemptId, userId, supabase]);

  useEffect(() => {
    const id = setInterval(() => { if (!submittingRef.current) void flush(); }, 1000);
    const onHide = () => { if (document.visibilityState === 'hidden') void flush(); };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [flush]);

  const update = (vid: string, patch: Partial<Ans>) => {
    setAnswers((prev) => {
      const next = { ...(prev[vid] ?? { key: null, marked: false }), ...patch };
      dirty.current.set(vid, next);
      return { ...prev, [vid]: next };
    });
  };

  const submit = useCallback(async (auto: boolean) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setBusy(true);
    const saved = await flush();
    if (!saved && !auto) {
      submittingRef.current = false;
      setBusy(false);
      setError('Could not save your latest answers. Check your connection and try again.');
      return;
    }
    const { error: subError } = await supabase.rpc('submit_attempt', { p_attempt: attemptId });
    if (subError) {
      submittingRef.current = false;
      setBusy(false);
      setError(subError.message);
      return;
    }
    router.push(`/result/${attemptId}`);
  }, [attemptId, flush, router, supabase]);

  const remaining = deadline
    ? Math.max(0, Math.floor((Date.parse(deadline) - (now + offsetRef.current)) / 1000))
    : null;

  useEffect(() => {
    if (remaining === 0 && !submittingRef.current) void submit(true);
  }, [remaining, submit]);

  const counts = useMemo(() => {
    let answered = 0;
    let marked = 0;
    for (const q of questions) {
      const a = answers[q.vid];
      if (a?.key) answered++;
      if (a?.marked) marked++;
    }
    return { answered, marked, unanswered: questions.length - answered };
  }, [answers, questions]);

  async function check(vid: string) {
    const { data, error: revealError } = await supabase.rpc('reveal_answer', {
      p_attempt: attemptId,
      p_question_version: vid,
    });
    if (revealError) { setError(revealError.message); return; }
    const row = Array.isArray(data) ? data[0] : data;
    if (row) setFeedback((f) => ({ ...f, [vid]: { correct: row.correct_key, explanation: row.explanation_en } }));
  }

  function onSubmitClick() {
    const msg = `Submit the test?\nUnanswered: ${counts.unanswered}\nMarked for review: ${counts.marked}\nYou cannot change answers after submitting.`;
    if (window.confirm(msg)) void submit(false);
  }

  const q = questions[index];
  if (!q) return <p className="error">This attempt has no questions.</p>;
  const current = answers[q.vid] ?? { key: null, marked: false };
  const fb = feedback[q.vid];
  const timerClass = remaining === null ? '' : remaining <= 120 ? 'danger' : remaining <= 600 ? 'warn' : '';

  return (
    <>
      <div className="form-row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Question {index + 1} of {questions.length}</h2>
        {remaining !== null
          ? <span className={`timer ${timerClass}`}>{formatTime(remaining)}</span>
          : <span className="muted">Practice (untimed)</span>}
      </div>

      <div className="test-layout">
        <section>
          <div className="card">
            <p style={{ fontSize: '1.05rem' }}>{q.stem}</p>
            {q.options.map((o) => {
              const selected = current.key === o.key;
              let cls = 'option';
              if (fb) {
                if (o.key === fb.correct) cls += ' correct';
                else if (selected) cls += ' wrong';
              } else if (selected) cls += ' selected';
              return (
                <label key={o.key} className={cls}>
                  <input
                    type="radio"
                    name={`q-${q.vid}`}
                    checked={selected}
                    onChange={() => update(q.vid, { key: o.key })}
                    style={{ marginRight: 8 }}
                  />
                  <strong>{o.key}.</strong> {o.en}
                </label>
              );
            })}
            {fb && (
              <div className="card" style={{ marginTop: 12 }}>
                <strong>Answer: {fb.correct}</strong>
                {fb.explanation && <p>{fb.explanation}</p>}
              </div>
            )}
          </div>

          <div className="form-row">
            <button className="btn secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</button>
            <button className="btn secondary" disabled={index === questions.length - 1} onClick={() => setIndex(index + 1)}>Next</button>
            <button className="btn secondary" onClick={() => update(q.vid, { marked: !current.marked })}>
              {current.marked ? 'Unmark review' : 'Mark for review'}
            </button>
            <button className="btn secondary" disabled={!current.key} onClick={() => update(q.vid, { key: null })}>Clear response</button>
            {mode === 'practice' && <button className="btn secondary" onClick={() => void check(q.vid)}>Check answer</button>}
          </div>

          {error && <p className="error">{error}</p>}
        </section>

        <aside>
          <div className="card">
            <div className="navigator">
              {questions.map((qq, i) => {
                const a = answers[qq.vid];
                const cls = ['nav-q', a?.key ? 'answered' : '', a?.marked ? 'marked' : '', i === index ? 'current' : ''].join(' ');
                return <button key={qq.vid} className={cls} onClick={() => setIndex(i)}>{i + 1}</button>;
              })}
            </div>
            <p className="legend">
              Green: answered. Amber: marked for review. Outlined: current.<br />
              Answered {counts.answered} · Marked {counts.marked} · Left {counts.unanswered}
            </p>
            <button className="btn" style={{ width: '100%' }} disabled={busy} onClick={onSubmitClick}>
              {busy ? 'Submitting…' : 'Submit test'}
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}

function formatTime(total: number) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
