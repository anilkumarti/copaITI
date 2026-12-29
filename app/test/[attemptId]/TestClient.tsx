'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import LangSwitch from '@/components/LangSwitch';
import SeeIt from '@/components/SeeIt';
import { coachStep, nextOpen } from '@/lib/examCoach';
import { Bi, type HindiQuestion, type Lang } from '@/lib/lang';
import { createClient } from '@/lib/supabase/browser';
import './cbt.css';

export type Opt = { key: string; en: string };
export type TestQuestion = {
  vid: string;
  stem: string;
  options: Opt[];
  marks: number;
  negative: number;
  section: string;
  hi: HindiQuestion | null;
};
export type Confidence = 'sure' | 'unsure' | 'guessed';
export type Ans = { key: string | null; marked: boolean; confidence?: Confidence | null };

const SURE: { id: Confidence; label: string }[] = [
  { id: 'sure', label: 'Sure' },
  { id: 'unsure', label: 'Unsure' },
  { id: 'guessed', label: 'Guessed' },
];

type Props = {
  attemptId: string;
  userId: string;
  mode: 'exam' | 'practice';
  deadline: string | null;
  durationSec: number | null;
  serverNow: string;
  questions: TestQuestion[];
  initial: Record<string, Ans>;
  initialSpent: Record<string, number>;
  initialLocked: string[];
  candidateName: string;
  examLabel: string;
  negativeOn: boolean;
  language: Lang;
};

const MAX_SPENT_MS = 10 * 60 * 1000; // a question left open longer than this says nothing about speed

type Status = 'notVisited' | 'notAnswered' | 'answered' | 'marked' | 'answeredMarked';

export default function TestClient(props: Props) {
  const { attemptId, userId, mode, durationSec, serverNow, questions, initial, candidateName, examLabel, negativeOn } = props;
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  // An exam is under way once its deadline exists. The clock starts when the candidate presses "I am ready".
  const [deadline, setDeadline] = useState<string | null>(props.deadline);
  const [started, setStarted] = useState(mode === 'practice' || props.deadline !== null);
  const [starting, setStarting] = useState(false);
  const [answers, setAnswers] = useState<Record<string, Ans>>(initial);
  const [index, setIndex] = useState(0);
  const [visited, setVisited] = useState<Set<string>>(() => new Set([...Object.keys(initial), questions[0]?.vid].filter(Boolean) as string[]));
  const [feedback, setFeedback] = useState<Record<string, { correct: string; explanation: string | null; explanationHi: string | null }>>({});
  const [lang, setLang] = useState<Lang>(props.language);
  const hasHindi = useMemo(() => questions.some((x) => x.hi), [questions]);
  // Questions whose answer has been shown. Their selected option can no longer change.
  const [locked, setLocked] = useState<Set<string>>(() => new Set(props.initialLocked));
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSubmit, setShowSubmit] = useState(false);
  const [showLeave, setShowLeave] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const offsetRef = useRef(Date.parse(serverNow) - Date.now());
  const dirty = useRef<Map<string, Ans>>(new Map());
  const spent = useRef<Map<string, number>>(new Map(Object.entries(props.initialSpent)));
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const submittingRef = useRef(false);
  const dirtyKey = `copa:dirty:${attemptId}`;
  const [online, setOnline] = useState(true);

  // Answers not yet on the server are also kept in this browser, so closing the tab while offline loses nothing.
  const persistDirty = useCallback(() => {
    try {
      if (dirty.current.size === 0) window.localStorage.removeItem(dirtyKey);
      else window.localStorage.setItem(dirtyKey, JSON.stringify(Array.from(dirty.current, ([vid, a]) => [vid, a, spent.current.get(vid) ?? 0])));
    } catch {
      // Storage may be blocked; the in-memory retry still works.
    }
  }, [dirtyKey]);

  useEffect(() => {
    setOnline(navigator.onLine);
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    try {
      const raw = window.localStorage.getItem(dirtyKey);
      if (raw) {
        const lockedIds = new Set(props.initialLocked);
        const saved = (JSON.parse(raw) as [string, Ans, number?][]).filter(([vid]) => !lockedIds.has(vid));
        saved.forEach(([vid, a, ms]) => {
          if (!dirty.current.has(vid)) dirty.current.set(vid, a);
          spent.current.set(vid, Math.max(spent.current.get(vid) ?? 0, ms ?? 0));
        });
        setAnswers((prev) => {
          const next = { ...prev };
          saved.forEach(([vid, a]) => { next[vid] = a; });
          return next;
        });
      }
    } catch {
      // ignore a corrupt saved copy
    }
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Autosave: changed answers go to the server every second. Failed batches are kept and retried.
  // Only one save runs at a time: two saves at once could land out of order (an older choice winning),
  // and Submit must wait for a save still on its way, or the server grades the test without that answer.
  const inflight = useRef<Promise<boolean> | null>(null);
  const flush = useCallback(async (): Promise<boolean> => {
    while (inflight.current) await inflight.current.catch(() => false);
    if (dirty.current.size === 0) return true;
    const run = saveBatch();
    inflight.current = run;
    try { return await run; } finally { if (inflight.current === run) inflight.current = null; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId, userId, supabase, persistDirty]);
  const saveBatch = async (): Promise<boolean> => {
    const batch = Array.from(dirty.current.entries());
    dirty.current = new Map();
    const rows = batch.map(([vid, a]) => ({
      attempt_id: attemptId,
      question_version_id: vid,
      user_id: userId,
      selected_key: a.key,
      marked_for_review: a.marked,
      confidence: a.key ? a.confidence ?? null : null,
      time_spent_ms: Math.min(spent.current.get(vid) ?? 0, MAX_SPENT_MS),
      updated_at: new Date().toISOString(),
    }));
    let saveError: unknown = null;
    try {
      ({ error: saveError } = await supabase
        .from('attempt_answers')
        .upsert(rows, { onConflict: 'attempt_id,question_version_id' }));
    } catch (e) {
      saveError = e; // a dropped connection can throw instead of returning an error
    }
    if (saveError) {
      batch.forEach(([vid, a]) => { if (!dirty.current.has(vid)) dirty.current.set(vid, a); });
      persistDirty();
      setError(navigator.onLine ? 'Saving failed. Retrying. Keep this tab open.' : null);
      return false;
    }
    persistDirty();
    setError(null);
    return true;
  };

  // Time on the question that is open now, counted each second while the page is visible. It stops once
  // the answer is shown, because reading an explanation is not answering time.
  const vidNow = questions[index]?.vid;
  const timing = !!vidNow && started && !locked.has(vidNow);
  const timingRef = useRef<{ vid: string | undefined; unsaved: boolean }>({ vid: undefined, unsaved: false });
  const saveTime = useCallback(() => {
    const { vid, unsaved } = timingRef.current;
    if (!vid || !unsaved) return;
    timingRef.current.unsaved = false;
    if (!dirty.current.has(vid)) dirty.current.set(vid, answersRef.current[vid] ?? { key: null, marked: false });
  }, []);
  useEffect(() => {
    if (!timing || !vidNow) return;
    timingRef.current = { vid: vidNow, unsaved: false };
    let last = Date.now();
    const id = setInterval(() => {
      const t = Date.now();
      const step = Math.min(t - last, 2000); // a sleeping laptop does not add hours
      last = t;
      if (document.visibilityState !== 'visible' || submittingRef.current) return;
      spent.current.set(vidNow, (spent.current.get(vidNow) ?? 0) + step);
      timingRef.current.unsaved = true;
    }, 1000);
    return () => { clearInterval(id); saveTime(); };
  }, [timing, vidNow, saveTime]);

  useEffect(() => {
    const id = setInterval(() => { if (!submittingRef.current) void flush(); }, 1000);
    const onHide = () => { if (document.visibilityState === 'hidden') { saveTime(); void flush(); } };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [flush, saveTime]);

  const update = (vid: string, patch: Partial<Ans>) => {
    if (locked.has(vid) && 'key' in patch) return;
    setAnswers((prev) => {
      const before = prev[vid] ?? { key: null, marked: false };
      const next = { ...before, ...patch };
      if ('key' in patch && patch.key !== before.key) next.confidence = null; // a new answer needs a new "how sure"
      dirty.current.set(vid, next);
      persistDirty();
      return { ...prev, [vid]: next };
    });
  };

  const goTo = useCallback((i: number) => {
    const clamped = Math.max(0, Math.min(questions.length - 1, i));
    setIndex(clamped);
    const vid = questions[clamped]?.vid;
    if (vid) setVisited((prev) => (prev.has(vid) ? prev : new Set(prev).add(vid)));
  }, [questions]);

  // Resume on the question the candidate was last on. The position is kept in this browser only.
  const indexKey = `copa:idx:${attemptId}`;
  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(indexKey));
      if (Number.isInteger(saved) && saved > 0 && saved < questions.length) goTo(saved);
    } catch {
      // Storage may be blocked; resuming at question 1 is fine.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try {
      window.localStorage.setItem(indexKey, String(index));
    } catch {
      // ignore
    }
  }, [index, indexKey]);

  const submit = useCallback(async (auto: boolean) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setBusy(true);
    saveTime();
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
  }, [attemptId, flush, router, saveTime, supabase]);

  const remaining = deadline
    ? Math.max(0, Math.floor((Date.parse(deadline) - (now + offsetRef.current)) / 1000))
    : null;

  useEffect(() => {
    if (remaining === 0 && !submittingRef.current) void submit(true);
  }, [remaining, submit]);

  const statusOf = useCallback((vid: string): Status => {
    const a = answers[vid];
    const answered = !!a?.key;
    const marked = !!a?.marked;
    if (answered && marked) return 'answeredMarked';
    if (answered) return 'answered';
    if (marked) return 'marked';
    if (visited.has(vid)) return 'notAnswered';
    return 'notVisited';
  }, [answers, visited]);

  const counts = useMemo(() => {
    const c = { answered: 0, notAnswered: 0, marked: 0, answeredMarked: 0, notVisited: 0 };
    for (const q of questions) c[statusOf(q.vid)]++;
    return c;
  }, [questions, statusOf]);

  // Keyboard: A-D (or 1-4) pick an option, arrows move between questions.
  useEffect(() => {
    if (!started || showSubmit || submittingRef.current) return;
    const onKey = (e: KeyboardEvent) => {
      // Leave browser shortcuts alone (Cmd+C, Ctrl+A, Alt+Left and so on).
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const q = questions[index];
      if (!q) return;
      const k = e.key.toUpperCase();
      if (k === 'ARROWRIGHT') goTo(index + 1);
      else if (k === 'ARROWLEFT') goTo(index - 1);
      else if (/^[1-9]$/.test(e.key)) {
        const opt = q.options[Number(e.key) - 1];
        if (opt) update(q.vid, { key: opt.key });
      } else if (k.length === 1 && k >= 'A' && k <= 'Z') {
        const opt = q.options.find((o) => o.key === k);
        if (opt) update(q.vid, { key: opt.key });
        else if (answersRef.current[q.vid]?.key && !locked.has(q.vid)) {
          const sure = SURE.find((c) => c.label[0] === k);
          if (sure) update(q.vid, { confidence: sure.id });
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, showSubmit, index, questions, goTo, locked]);

  async function beginExam() {
    setStarting(true);
    setError(null);
    const { data, error: beginError } = await supabase.rpc('begin_exam', { p_attempt: attemptId });
    const row = Array.isArray(data) ? data[0] : data;
    if (beginError || !row) {
      setStarting(false);
      setError(beginError?.message ?? 'Could not start the exam. Try again.');
      return;
    }
    offsetRef.current = Date.parse(row.out_now) - Date.now();
    setDeadline(row.out_deadline);
    setNow(Date.now());
    setStarted(true);
    setStarting(false);
  }

  // Shows the answer and locks this question: the option selected now is the one that counts.
  async function check(vid: string) {
    if (checking) return;
    setChecking(true);
    saveTime();
    await flush(); // the saved answer and the one on screen must agree before it is locked
    const { data, error: revealError } = await supabase.rpc('reveal_answer', {
      p_attempt: attemptId,
      p_question_version: vid,
      p_key: answersRef.current[vid]?.key ?? null,
    });
    setChecking(false);
    const row = Array.isArray(data) ? data[0] : data;
    if (revealError || !row) { setError(navigator.onLine ? revealError?.message ?? 'Could not show the answer. Try again.' : 'Connect to the internet to check an answer.'); return; }
    setError(null);
    dirty.current.delete(vid);
    persistDirty();
    setAnswers((prev) => ({ ...prev, [vid]: { key: row.locked_key ?? null, marked: prev[vid]?.marked ?? false, confidence: prev[vid]?.confidence ?? null } }));
    setLocked((prev) => new Set(prev).add(vid));
    setFeedback((f) => ({ ...f, [vid]: { correct: row.correct_key, explanation: row.explanation_en, explanationHi: row.explanation_hi } }));
  }

  const q = questions[index];
  const current: Ans = (q && answers[q.vid]) || { key: null, marked: false };
  const blanks = counts.notAnswered + counts.notVisited + counts.marked;
  const toReview = blanks + counts.answeredMarked;
  // Long timed tests get the two-pass plan: easy ones first, then the marked ones, then no blanks.
  const coached = mode === 'exam' && questions.length >= 50 && !negativeOn;
  const coach = coached && started && remaining !== null && durationSec
    ? coachStep({ total: questions.length, seen: visited.size, blanks, marked: counts.marked + counts.answeredMarked, remaining, duration: durationSec })
    : null;
  const jump = (what: 'blank' | 'open') => {
    const i = nextOpen(questions.map((x) => answers[x.vid]), index, what);
    if (i !== null) goTo(i);
  };
  const fb = q ? feedback[q.vid] : undefined;
  const isLocked = !!q && locked.has(q.vid);
  // A question checked before a refresh shows its answer again when it is opened.
  // Waits for a check already running, and asks once per question so a failure cannot loop (the button still retries).
  const reopened = useRef(new Set<string>());
  useEffect(() => {
    if (!q || !isLocked || fb || checking || reopened.current.has(q.vid)) return;
    reopened.current.add(q.vid);
    void check(q.vid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q?.vid, isLocked, checking]);

  // Section groups for the palette, in question order.
  const sections = useMemo(() => {
    const groups = new Map<string, { q: TestQuestion; i: number }[]>();
    questions.forEach((qq, i) => {
      const g = groups.get(qq.section);
      if (g) g.push({ q: qq, i });
      else groups.set(qq.section, [{ q: qq, i }]);
    });
    return Array.from(groups, ([name, items]) => ({ name, items }));
  }, [questions]);

  // ---- Instructions screen (exam mode, before starting)
  if (!started) {
    const minutes = durationSec ? Math.round(durationSec / 60) : null;
    return (
      <div className="cbt">
        <div className="cbt-head">
          <div>
            <div className="title">{examLabel}</div>
            <div className="sub">Instructions</div>
          </div>
          <div className="cbt-practice-tag">EXAM MODE</div>
        </div>
        <div className="cbt-instr">
          <h2>Read the instructions carefully</h2>
          <ol>
            <li>The test has {questions.length} {questions.length === 1 ? 'question' : 'questions'}. Duration: {minutes ?? '–'} minutes.</li>
            <li>The timer starts when you press <b>I am ready to begin</b>. It shows the time left at the top right, and the test submits automatically when it reaches zero.</li>
            {sections.length > 1 && <li>Sections: {sections.map((g) => `${g.name} (${g.items.length})`).join(', ')}. You can move between them at any time.</li>}
            <li>Each question has four options. Select one and press <b>Save &amp; Next</b>.</li>
            <li>Use <b>Mark for Review &amp; Next</b> to come back to a question later.</li>
            <li>Marks: each correct answer gives the question&apos;s marks.{negativeOn ? ' Wrong answers lose the negative marks shown on each question.' : ' There is no negative marking in this test, so answer every question.'}</li>
            <li>Your answers are saved as you go. A refresh or a dropped connection will not lose them.</li>
          </ol>
          {coached && (
            <div className="cbt-plan">
              <h3>How to use your {minutes} minutes</h3>
              <ol>
                <li><b>First pass, about {Math.round((minutes ?? 120) * 0.62)} minutes.</b> Go through every question once. Answer the ones you know. If one needs more than a minute, mark it and move on.</li>
                <li><b>Second pass, about {Math.round((minutes ?? 120) * 0.3)} minutes.</b> Go back to the marked and blank questions only. The bar above the question takes you to each one.</li>
                <li><b>Last 10 minutes.</b> Fill every blank. A wrong answer costs nothing, so a guess can only gain marks.</li>
              </ol>
            </div>
          )}
          <h3>Question palette colours</h3>
          <div className="legend-row">
            <span>Not visited (grey)</span>
            <span style={{ color: 'var(--st-na)' }}>Not answered (red)</span>
            <span style={{ color: 'var(--st-ans)' }}>Answered (green)</span>
            <span style={{ color: 'var(--st-mark)' }}>Marked for review (purple)</span>
          </div>
          <p>Candidate: <b>{candidateName}</b></p>
          <div className="form-row">
            <button className="cbt-btn primary" disabled={starting} onClick={() => void beginExam()}>
              {starting ? 'Starting…' : 'I am ready to begin'}
            </button>
          </div>
          {error && <p className="error" style={{ marginTop: 10 }}>{error}</p>}
        </div>
      </div>
    );
  }

  const timerClass = remaining === null ? '' : remaining <= 120 ? 'danger' : remaining <= 600 ? 'warn' : '';
  const initials = candidateName.split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase() || 'C';

  return (
    <div className="cbt">
      <div className="cbt-head">
        <button type="button" className="cbt-back" onClick={() => setShowLeave(true)} aria-label="Leave test" title="Back">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5" /><path d="M11 6l-6 6 6 6" /></svg>
        </button>
        <div style={{ flex: 1 }}>
          <div className="title">{examLabel}</div>
          <div className="sub">{mode === 'exam' ? 'Exam mode' : 'Practice mode (untimed)'}</div>
        </div>
        <button type="button" className="cbt-qbtn" onClick={() => setShowPalette(true)} aria-label="Open question list">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
          <span>{counts.answered + counts.answeredMarked}/{questions.length}</span>
        </button>
        {/* Phones only: the question list's Submit Test is hidden behind the button above. */}
        <button type="button" className="cbt-submit-top" disabled={busy} onClick={() => setShowSubmit(true)}>Submit</button>
        {remaining !== null ? (
          <div className={`cbt-timer ${timerClass}`} translate="no" role="timer" aria-label="Time left">
            <div className="lbl">Time left</div>
            <div className="val">{formatTime(remaining)}</div>
          </div>
        ) : (
          <div className="cbt-practice-tag">PRACTICE · UNTIMED</div>
        )}
      </div>

      {!online && (
        <div className="cbt-offline" role="status">
          You are offline. Your answers are kept on this device and sync when you reconnect. You can submit once you are back online.
        </div>
      )}

      <div className="cbt-body">
        <section
          className="cbt-main"
          onTouchStart={(e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; }}
          onTouchEnd={(e) => {
            const st = touch.current; touch.current = null;
            if (!st) return;
            const t = e.changedTouches[0];
            const dx = t.clientX - st.x; const dy = t.clientY - st.y;
            if (Math.abs(dx) > 70 && Math.abs(dy) < 45) goTo(index + (dx < 0 ? 1 : -1));
          }}
        >
          <div className="cbt-section-bar">
            <span><b>{q?.section}</b></span>
            {hasHindi && <LangSwitch value={lang} userId={userId} onChange={setLang} />}
            <span>Question {index + 1} of {questions.length}</span>
          </div>
          {coach && (
            <div className={`cbt-coach ${coach.tone}`} role="status">
              <span><b>{coach.title}</b> {coach.text}</span>
              {coach.go && <button type="button" className="cbt-btn" onClick={() => jump(coach.go!)}>{coach.go === 'blank' ? 'Next blank' : 'Next one to review'}</button>}
            </div>
          )}

          {q ? (
            <>
              <div className="cbt-qhead">
                <span className="qno">Question {index + 1}</span>
                <span className="marks">
                  {q.marks > 0 ? <>Marks for correct: <b>+{q.marks}</b></> : <b>Not scored</b>}
                  {negativeOn && <> · Negative: <b>−{q.negative}</b></>}
                </span>
              </div>
              <div className="cbt-stem"><Bi en={q.stem} hi={q.hi?.stem} lang={lang} /></div>
              {lang !== 'en' && !q.hi && hasHindi && <p className="cbt-nohi">This question is not in Hindi yet.</p>}

              {q.options.map((o) => {
                const selected = current.key === o.key;
                let cls = 'cbt-opt';
                if (fb) {
                  if (o.key === fb.correct) cls += ' right';
                  else if (selected) cls += ' wrong';
                } else if (selected) cls += ' selected';
                return (
                  <label key={o.key} className={cls}>
                    <input
                      type="radio"
                      name={`q-${q.vid}`}
                      checked={selected}
                      disabled={isLocked}
                      onChange={() => update(q.vid, { key: o.key })}
                    />
                    <span className="k">{o.key}.</span>
                    <span><Bi en={o.en} hi={q.hi?.options[o.key]} lang={lang} /></span>
                  </label>
                );
              })}

              {/* Kept in place (hidden) until an option is chosen, so choosing one never pushes the buttons below down
                  just as the student taps them. */}
              {!isLocked && (
                <div className={`cbt-sure${current.key ? '' : ' idle'}`} role="group" aria-label="How sure are you? Optional" aria-hidden={!current.key || undefined}>
                  <span>How sure are you?</span>
                  {SURE.map((c) => (
                    <button key={c.id} type="button" className={current.confidence === c.id ? `on ${c.id}` : ''} aria-pressed={current.confidence === c.id}
                      onClick={() => update(q.vid, { confidence: current.confidence === c.id ? null : c.id })}>{c.label}</button>
                  ))}
                  <small>Optional. Guesses come back in your revision.</small>
                </div>
              )}

              {fb && (
                <div className="cbt-feedback">
                  <b>Correct answer: {fb.correct}</b>
                  {!current.key && <p>You looked before answering, so this counts as not attempted.</p>}
                  {fb.explanation && <p><Bi en={fb.explanation} hi={q.hi ? fb.explanationHi : null} lang={lang} /></p>}
                  <SeeIt text={`${q.stem} ${q.options.find((o) => o.key === fb.correct)?.en ?? ''} ${fb.explanation ?? ''}`} newTab />
                  {current.key === fb.correct && current.confidence === 'guessed' && <p>A lucky guess. It comes back tomorrow in your revision.</p>}
                </div>
              )}

              {error && <p className="error" style={{ marginTop: 10 }}>{error}</p>}

              <div className="cbt-actions">
                <div className="group">
                  <button className="cbt-btn" disabled={index === 0} onClick={() => goTo(index - 1)}>
                    ← Previous
                  </button>
                  {mode === 'practice' && (
                    <button className="cbt-btn" disabled={checking || !!fb} title="Your answer is locked once you check it" onClick={() => void check(q.vid)}>
                      {checking ? 'Checking…' : fb ? 'Answer checked' : current.key ? 'Check answer' : 'Show answer'}
                    </button>
                  )}
                </div>
                <div className="group">
                  <button
                    className="cbt-btn purple"
                    onClick={() => { update(q.vid, { marked: true }); if (index >= questions.length - 1) setShowSubmit(true); else goTo(index + 1); }}
                  >
                    Mark for Review &amp; Next
                  </button>
                  <button
                    className="cbt-btn ghost"
                    disabled={!current.key || isLocked}
                    onClick={() => update(q.vid, { key: null })}
                  >
                    Clear Response
                  </button>
                  <button
                    className="cbt-btn primary"
                    onClick={() => (index >= questions.length - 1 ? setShowSubmit(true) : goTo(index + 1))}
                  >
                    {index >= questions.length - 1 ? 'Save & Submit →' : 'Save & Next →'}
                  </button>
                </div>
              </div>
              <p className="cbt-kbd">Keys: A–D or 1–4 to choose an option · S, U or G for sure, unsure, guessed · ← → to move between questions</p>
            </>
          ) : (
            <p className="error">This attempt has no questions.</p>
          )}
        </section>

        {showPalette && <div className="cbt-sheet-bg" onClick={() => setShowPalette(false)} />}
        <aside className={`cbt-side${showPalette ? ' open' : ''}`}>
          <div className="cbt-sheet-head">
            <b>Questions</b>
            <button type="button" className="cbt-btn" onClick={() => setShowPalette(false)}>Close</button>
          </div>
          <div className="cbt-candidate">
            <div className="cbt-avatar">{initials}</div>
            <div>
              <div className="name">{candidateName}</div>
              <div className="meta">{examLabel}</div>
            </div>
          </div>

          <div className="cbt-legend">
            <div className="item"><span className="cbt-q" style={{ width: 18, height: 18, display: 'inline-block' }} /> Not visited <span className="count">{counts.notVisited}</span></div>
            <div className="item"><span style={{ width: 18, height: 18, background: 'var(--st-na)', borderRadius: 3, display: 'inline-block' }} /> Not answered <span className="count">{counts.notAnswered}</span></div>
            <div className="item"><span style={{ width: 18, height: 18, background: 'var(--st-ans)', borderRadius: 3, display: 'inline-block' }} /> Answered <span className="count">{counts.answered}</span></div>
            <div className="item"><span style={{ width: 18, height: 18, background: 'var(--st-mark)', borderRadius: 3, display: 'inline-block' }} /> Marked <span className="count">{counts.marked}</span></div>
            <div className="item" style={{ gridColumn: '1 / -1' }}><span style={{ width: 18, height: 18, background: 'var(--st-mark)', borderRadius: 3, display: 'inline-block', position: 'relative' }} /> Answered &amp; marked for review <span className="count">{counts.answeredMarked}</span></div>
          </div>

          <div>
            {sections.map((g) => (
              <div key={g.name} style={{ marginBottom: 10 }}>
                <div className="cbt-section-title">{g.name}</div>
                <div className="cbt-grid" translate="no">
                  {g.items.map(({ q: qq, i }) => {
                    const s = statusOf(qq.vid);
                    const cls = [
                      'cbt-q',
                      s === 'notAnswered' ? 'na' : '',
                      s === 'answered' ? 'ans' : '',
                      s === 'marked' ? 'mark' : '',
                      s === 'answeredMarked' ? 'mark ansmark' : '',
                      i === index ? 'current' : '',
                    ].join(' ');
                    return (
                      <button key={qq.vid} className={cls} onClick={() => { goTo(i); setShowPalette(false); }} aria-current={i === index ? 'true' : undefined} aria-label={`Question ${i + 1}, ${s === 'answered' ? 'answered' : s === 'marked' ? 'marked for review' : s === 'answeredMarked' ? 'answered and marked for review' : 'not answered'}`}>
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="cbt-submit">
            <button className="cbt-btn primary" disabled={busy} onClick={() => setShowSubmit(true)}>
              {busy ? 'Submitting…' : 'Submit Test'}
            </button>
          </div>
        </aside>
      </div>

      {showLeave && (
        <div className="cbt-modal-bg" role="dialog" aria-modal="true" aria-label="Leave test">
          <div className="cbt-modal">
            <h3>Leave this test?</h3>
            <p>{mode === 'exam' ? 'Your answers are saved, but the timer keeps running. You can resume from Home until time runs out.' : 'Your answers are saved. You can resume this test from Home.'}</p>
            <div className="row">
              <button className="cbt-btn" onClick={() => setShowLeave(false)}>Stay</button>
              <button className="cbt-btn primary" onClick={() => { saveTime(); void flush(); router.push('/dashboard'); }}>Leave</button>
            </div>
          </div>
        </div>
      )}

      {showSubmit && (
        <div className="cbt-modal-bg" role="dialog" aria-modal="true">
          <div className="cbt-modal">
            <h3>Submit test?</h3>
            <table>
              <tbody>
                <tr><td>Total questions</td><td style={{ textAlign: 'right' }}><b>{questions.length}</b></td></tr>
                <tr><td>Answered</td><td style={{ textAlign: 'right' }}><b>{counts.answered + counts.answeredMarked}</b></td></tr>
                <tr><td>Not answered</td><td style={{ textAlign: 'right' }}><b>{blanks}</b></td></tr>
                <tr><td>Marked for review</td><td style={{ textAlign: 'right' }}><b>{counts.marked + counts.answeredMarked}</b></td></tr>
              </tbody>
            </table>
            {mode === 'exam' && !negativeOn && blanks > 0 ? (
              <>
                <p className="cbt-blank-text">
                  <b>{blanks} {blanks === 1 ? 'question is' : 'questions are'} blank{remaining !== null && remaining >= 60 ? ` and you have ${Math.floor(remaining / 60)} minutes left` : ''}.</b>{' '}
                  Nothing is taken off for a wrong answer, so a blank can only lose you marks.
                </p>
                <div className="row">
                  <button className="cbt-btn" onClick={() => { setShowSubmit(false); void submit(false); }}>Submit anyway</button>
                  <button className="cbt-btn primary" onClick={() => { setShowSubmit(false); jump('blank'); }}>Answer the blanks</button>
                </div>
              </>
            ) : (
              <>
                <p className="cbt-warn-text">After you submit, you cannot change your answers.</p>
                <div className="row">
                  {mode === 'exam' && toReview > 0
                    ? <button className="cbt-btn" onClick={() => { setShowSubmit(false); jump('open'); }}>Check marked ones</button>
                    : <button className="cbt-btn" onClick={() => setShowSubmit(false)}>Go back</button>}
                  <button className="cbt-btn primary" onClick={() => { setShowSubmit(false); void submit(false); }}>
                    Yes, submit
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function formatTime(total: number) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
