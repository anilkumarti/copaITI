'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import Modal from '@/components/Modal';
import Icon from '@/components/Icon';
import { approvedHindi, Bi, biText, type Lang } from '@/lib/lang';
import { browserClient } from '@/lib/supabase/lazy';
import { nextOpen } from '@/lib/quickSet';

type Question = {
  pos: number;
  vid: string;
  stem_en: string;
  stem_hi: string | null;
  hi_status: string;
  options: { key: string; en: string; hi?: string | null }[];
  topic_en: string;
  topic_hi: string | null;
  picked: string | null;
  correct_key: string | null;
  explanation_en: string | null;
  explanation_hi: string | null;
  mistake: boolean;
};
type QuickSetData = { attempt: string; size: number; questions: Question[] };
type Result = { correct: number; incorrect: number; unattempted: number };

// The header button and the profile switch open the set through this event.
export const OPEN_QUICK_SET = 'copa:quick-set';
export const openQuickSet = () => window.dispatchEvent(new Event(OPEN_QUICK_SET));

// Pages where opening the app means the student came to do something else.
const HIDE = ['/test/', '/result/', '/login', '/signup', '/forgot-password', '/reset-password', '/admin', '/auth', '/offline'];

// A short set of questions from the topics being studied now, mistakes first. Each answer is saved and shown at once;
// the last one marks the set and offers the next. Closing keeps the set, so it continues where it was left.
export default function QuickSet({ userId, language, auto }: { userId: string; language: Lang; auto: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [set, setSet] = useState<QuickSetData | null>(null);
  const [at, setAt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [looking, setLooking] = useState(false); // looking back at a question after the set is marked
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const answered = useRef(false);
  const body = useRef<HTMLDivElement>(null);
  const hidden = HIDE.some((p) => pathname.startsWith(p));

  const load = useCallback(async (fresh: boolean) => {
    setBusy(true);
    setError(null);
    const { data, error: failed } = await (await browserClient()).rpc('quick_set', { p_new: fresh });
    setBusy(false);
    if (failed || !data) {
      setError(failed?.message?.startsWith('Not enough') ? failed.message : 'Could not load questions. Check your connection and try again.');
      return;
    }
    const d = data as QuickSetData;
    setSet(d);
    setResult(null);
    setLooking(false);
    const first = d.questions.findIndex((q) => !q.correct_key);
    setAt(first < 0 ? 0 : first);
    body.current?.focus();
  }, []);

  const show = useCallback(() => {
    setOpen(true);
    if (!set) void load(false);
  }, [set, load]);

  useEffect(() => {
    window.addEventListener(OPEN_QUICK_SET, show);
    return () => window.removeEventListener(OPEN_QUICK_SET, show);
  }, [show]);

  // Opens by itself once each time the app is opened (once per tab), not on test or sign-in pages.
  const decided = useRef(false);
  useEffect(() => {
    if (decided.current || !auto || hidden) return;
    decided.current = true;
    const key = `copa:quickset:${userId}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, '1');
    } catch { /* storage may be blocked: open anyway */ }
    show();
  }, [auto, hidden, userId, show]);

  const close = () => {
    setOpen(false);
    if (answered.current) router.refresh(); // Home and Revise show the new answers
    answered.current = false;
  };

  const q = set?.questions[at];

  const choose = async (key: string) => {
    if (!set || !q || busy || q.correct_key) return;
    setBusy(true);
    setError(null);
    const { data, error: failed } = await (await browserClient()).rpc('quick_answer', { p_attempt: set.attempt, p_vid: q.vid, p_key: key });
    setBusy(false);
    if (failed || !data) {
      setError(failed?.message === 'This set is already finished' ? 'This set was finished on another screen. Start the next set.' : 'Could not save your answer. Check your connection and tap again.');
      return;
    }
    answered.current = true;
    const a = data as { picked: string; correct_key: string; explanation_en: string | null; explanation_hi: string | null; result: Result | null };
    setSet({ ...set, questions: set.questions.map((x, i) => (i === at ? { ...x, picked: a.picked, correct_key: a.correct_key, explanation_en: a.explanation_en, explanation_hi: a.explanation_hi } : x)) });
    if (a.result) setResult(a.result);
  };

  const goNext = () => {
    if (!set) return;
    const j = nextOpen(set.questions, at);
    if (j >= 0) setAt(j);
    body.current?.focus();
  };

  useEffect(() => {
    if (q?.correct_key) body.current?.querySelector('.dp-feedback')?.scrollIntoView({ block: 'nearest' });
  }, [q?.correct_key]);

  if (!open || hidden) return null;

  const total = set?.questions.length ?? 0;
  const done = set?.questions.filter((x) => x.correct_key).length ?? 0;
  const right = set?.questions.filter((x) => x.correct_key && x.picked === x.correct_key).length ?? 0;
  const hi = q ? approvedHindi(q) : null;

  let footer;
  if (result && looking) {
    footer = <button type="button" className="btn secondary" onClick={() => setLooking(false)}>Back to your score</button>;
  } else if (result) {
    footer = (
      <>
        <button type="button" className="btn secondary" onClick={close}>Close</button>
        <button type="button" className="btn" onClick={() => load(true)} disabled={busy}>{busy ? 'Loading…' : `Next ${set?.size ?? 15} questions`}</button>
      </>
    );
  } else if (q?.correct_key) {
    footer = <button type="button" className="btn" onClick={goNext}>Next question</button>;
  } else if (q) {
    footer = <button type="button" className="btn secondary" onClick={goNext} disabled={busy || total - done < 2}>Skip for now</button>;
  } else if (error) {
    footer = <button type="button" className="btn" onClick={() => load(false)} disabled={busy}>Try again</button>;
  }

  return (
    <Modal open onClose={close} className="dp-blur qs-modal" title={<><Icon name="bolt" size={18} /> Quick set</>} footer={footer}>
      <div ref={body} tabIndex={-1} className="dp qs" aria-busy={busy}>
        {!set && busy && <p className="muted">Picking questions from your topics…</p>}
        {set && (
          <div className="qs-dots" aria-label={`${done} of ${total} answered, ${right} right`}>
            {set.questions.map((x, i) => (
              <button
                key={x.vid}
                type="button"
                className={`qs-dot${x.correct_key ? (x.picked === x.correct_key ? ' right' : ' wrong') : ''}${i === at && (!result || looking) ? ' now' : ''}`}
                onClick={() => { setAt(i); setLooking(!!result); }}
                aria-label={`Question ${i + 1}${x.correct_key ? (x.picked === x.correct_key ? ', right' : ', wrong') : ''}`}
              />
            ))}
          </div>
        )}
        {result && set && !looking ? (
          <div className="qs-result" role="status">
            <p className="qs-score"><b>{result.correct}</b> of {total} right</p>
            <p className="muted">
              {result.correct === total ? 'Every one right. The next set brings new questions from your topics.' : 'Wrong answers come back in revision and in your next sets until you get them right.'}
            </p>
            <Link href={`/result/${set.attempt}`} onClick={close}>See all answers</Link>
          </div>
        ) : q ? (
          <>
            <p className="dp-meta">
              <b>Question {at + 1} of {total}</b>
              <span>{biText(q.topic_en, q.topic_hi, language)}</span>
              {q.mistake && <span className="qs-tag">You got this wrong before</span>}
            </p>
            <div className="dp-stem" id="qs-stem"><Bi en={q.stem_en} hi={hi?.stem} lang={language} /></div>
            <div role="group" aria-labelledby="qs-stem" className="dp-options">
              {q.options.map((o) => {
                const state = q.correct_key ? (o.key === q.correct_key ? 'right' : o.key === q.picked ? 'wrong' : '') : '';
                return (
                  <button key={o.key} type="button" className={`dp-opt ${state}`} disabled={busy || !!q.correct_key} onClick={() => choose(o.key)}>
                    <b>{o.key}</b>
                    <span><Bi en={o.en} hi={hi?.options[o.key]} lang={language} /></span>
                    {state === 'right' && <i>Correct</i>}
                    {state === 'wrong' && <i>Your answer</i>}
                  </button>
                );
              })}
            </div>
            <div role="status">
              {q.correct_key && (
                <div className={`dp-feedback ${q.picked === q.correct_key ? 'right' : 'wrong'}`}>
                  <b>{q.picked === q.correct_key ? 'Correct' : `Not quite. The answer is ${q.correct_key}`}</b>
                  {q.explanation_en && <p><Bi en={q.explanation_en} hi={hi ? q.explanation_hi : null} lang={language} /></p>}
                </div>
              )}
            </div>
          </>
        ) : null}
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </Modal>
  );
}

// The header button, for every signed-in student. The profile switch only decides whether a set also opens by itself.
export function QuickSetButton() {
  return (
    <button type="button" className="streak-badge qs-btn" onClick={openQuickSet} aria-label="Quick set of questions" title="Quick set">
      <Icon name="bolt" size={16} />
    </button>
  );
}
