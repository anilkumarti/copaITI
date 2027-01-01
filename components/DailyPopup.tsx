'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { afterLoad } from '@/lib/afterLoad';
import Modal from '@/components/Modal';
import { istDay } from '@/lib/focus';
import { approvedHindi, Bi, biText, type Lang } from '@/lib/lang';
import { browserClient } from '@/lib/supabase/lazy';

type Question = {
  kind: 'daily' | 'bonus';
  vid: string;
  position: number | null;
  total: number | null;
  stem_en: string;
  stem_hi: string | null;
  hi_status: string;
  options: { key: string; en: string; hi?: string | null }[];
  topic_en: string;
  topic_hi: string | null;
};
type Answer = {
  attempt: string;
  picked: string;
  correct_key: string;
  explanation_en: string | null;
  explanation_hi: string | null;
  left: number;
  result: { correct: number } | null;
};

// Opening the app on one of these pages means the student came to do something else.
const HIDE = ['/test/', '/result/', '/login', '/signup', '/forgot-password', '/reset-password', '/admin', '/auth', '/offline'];

const read = (store: 'localStorage' | 'sessionStorage', key: string) => {
  try { return window[store].getItem(key); } catch { return null; }
};
const write = (store: 'localStorage' | 'sessionStorage', key: string, value: string) => {
  try { window[store].setItem(key, value); } catch { /* storage may be blocked */ }
};

// One question each time the app is opened: today's daily challenge first, then bonus questions.
// Nothing is saved until an option is tapped. It waits for "What are you studying today?" to close.
export default function DailyPopup({ userId, language, wait }: { userId: string; language: Lang; wait: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [q, setQ] = useState<Question | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const decided = useRef(false);
  const answered = useRef(false);
  const body = useRef<HTMLDivElement>(null);
  const hidden = HIDE.some((p) => pathname.startsWith(p));
  const openKey = `copa:popup:${userId}`;
  const offKey = `copa:popup-off:${userId}`;
  const firstKey = `copa:popup-first:${userId}`;

  const load = useCallback(async () => {
    const { data, error: failed } = await (await browserClient()).rpc('popup_question');
    if (failed) return false;
    setAnswer(null);
    setPicked(null);
    setError(null);
    setQ((data as Question | null) ?? null);
    return true;
  }, []);

  // Session storage lasts as long as the open tab or app window, so moving between pages never brings it back.
  useEffect(() => {
    if (decided.current || (wait && !hidden)) return;
    decided.current = true;
    if (read('sessionStorage', openKey) || read('localStorage', offKey) === istDay()) return;
    // A first visit is for looking around: the pop-up starts on the student's second day in this browser.
    const first = read('localStorage', firstKey);
    if (!first) write('localStorage', firstKey, istDay());
    if (!first || first === istDay()) return;
    write('sessionStorage', openKey, '1');
    if (!hidden) afterLoad(() => void load(), 300); // after the page itself has appeared
  }, [wait, hidden, load, openKey, offKey, firstKey]);

  const close = useCallback(() => {
    setQ(null);
    if (answered.current) router.refresh(); // Home shows today's count and the challenge
    answered.current = false;
  }, [router]);

  const offToday = () => {
    write('localStorage', offKey, istDay());
    close();
  };

  const choose = async (key: string) => {
    if (!q || busy || answer) return;
    setBusy(true);
    setPicked(key);
    setError(null);
    const { data, error: failed } = await (await browserClient()).rpc('popup_answer', { p_kind: q.kind, p_vid: q.vid, p_key: key });
    setBusy(false);
    if (failed) {
      setPicked(null);
      setError('Could not save your answer. Check your connection and tap again, or get another question.');
      return;
    }
    answered.current = true;
    setAnswer(data as Answer);
  };

  const next = async () => {
    if (busy) return;
    setBusy(true);
    const ok = await load();
    setBusy(false);
    if (ok) body.current?.focus();
    else setError('Could not load the next question. Check your connection and try again.');
  };

  useEffect(() => {
    if (answer) body.current?.querySelector('.dp-feedback')?.scrollIntoView({ block: 'nearest' });
  }, [answer]);

  if (!q) return null;
  const hi = approvedHindi(q);
  const daily = q.kind === 'daily';
  const chosen = answer?.picked ?? picked;
  const right = !!answer && answer.picked === answer.correct_key;
  const finished = daily && !!answer?.result;

  return (
    <Modal
      open={!hidden}
      onClose={close}
      className="dp-blur"
      title={daily ? 'Daily challenge' : 'Bonus question'}
      headerAction={<button type="button" className="dp-off" onClick={offToday}>Hide for today</button>}
      footer={answer || error ? (
        <>
          <button type="button" className="btn secondary" onClick={close}>Close</button>
          <button type="button" className="btn" onClick={next} disabled={busy}>{busy ? 'Loading…' : finished ? 'Bonus question' : answer ? 'Next question' : 'Another question'}</button>
        </>
      ) : undefined}
    >
      <div ref={body} tabIndex={-1} className="dp" aria-busy={busy}>
        <p className="dp-meta">
          {daily && <b>Question {q.position} of {q.total}</b>}
          <span>{biText(q.topic_en, q.topic_hi, language)}</span>
        </p>
        <div className="dp-stem" id="dp-stem"><Bi en={q.stem_en} hi={hi?.stem} lang={language} /></div>
        <div role="group" aria-labelledby="dp-stem" className="dp-options">
          {q.options.map((o) => {
            const state = answer ? (o.key === answer.correct_key ? 'right' : o.key === chosen ? 'wrong' : '') : o.key === chosen ? 'picked' : '';
            return (
              <button key={o.key} type="button" className={`dp-opt ${state}`} disabled={busy || !!answer} onClick={() => choose(o.key)}>
                <b>{o.key}</b>
                <span><Bi en={o.en} hi={hi?.options[o.key]} lang={language} /></span>
                {state === 'right' && <i>Correct</i>}
                {state === 'wrong' && <i>Your answer</i>}
              </button>
            );
          })}
        </div>
        <div role="status">
          {answer && (
            <div className={`dp-feedback ${right ? 'right' : 'wrong'}`}>
              <b>{right ? 'Correct' : `Not quite. The answer is ${answer.correct_key}`}</b>
              {answer.explanation_en && <p><Bi en={answer.explanation_en} hi={hi ? answer.explanation_hi : null} lang={language} /></p>}
            </div>
          )}
          {finished && <p className="dp-done">Daily challenge done: <b>{answer.result!.correct} of {q.total}</b> right. <Link href={`/result/${answer.attempt}`} onClick={close}>See all answers</Link></p>}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </Modal>
  );
}
