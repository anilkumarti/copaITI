'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { FULL_FORM_BANK } from '@/lib/fullForms';
import { termQuestions, termsOf, type TermKind, type TermQuestion } from '@/lib/termTest';

const shuffle = <T,>(list: T[]): T[] => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const KINDS: { id: TermKind; label: string }[] = [
  { id: 'mix', label: 'Both: full forms and definitions' },
  { id: 'full', label: 'Full forms only (e.g. RAM → Random Access Memory)' },
  { id: 'meaning', label: 'Definitions only (pick the term that fits)' },
];

// Full forms and definitions test for one subject. Runs in the browser: nothing is saved.
export default function TermTest({ subjectSlug }: { subjectSlug: string }) {
  const pool = useMemo(() => termsOf(FULL_FORM_BANK, subjectSlug), [subjectSlug]);
  const sizes = [10, 20, 30].filter((n) => n < pool.length);
  const [kind, setKind] = useState<TermKind>('mix');
  const [count, setCount] = useState(Math.min(10, pool.length));
  const [set, setSet] = useState<TermQuestion[] | null>(null);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [missed, setMissed] = useState<TermQuestion[]>([]);
  const [done, setDone] = useState(false);

  const begin = (list: TermQuestion[]) => { setSet(list); setI(0); setPick(null); setMissed([]); setDone(false); };
  const start = () => begin(termQuestions(pool, FULL_FORM_BANK, kind, count, shuffle));
  const retryMissed = () => begin(shuffle(missed).map((q) => termQuestions([q.term], FULL_FORM_BANK, q.ask, 1, shuffle)[0]));

  if (!set) {
    return (
      <div className="subject-form" style={{ marginTop: 14 }}>
        <label className="field">
          Type
          <select value={kind} onChange={(e) => setKind(e.target.value as TermKind)}>
            {KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
          </select>
        </label>
        <label className="field">
          Number of questions
          <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
            {sizes.map((n) => <option key={n} value={n}>{n} questions</option>)}
            <option value={pool.length}>All {pool.length} terms</option>
          </select>
        </label>
        <div className="actions">
          <span className="muted">Quick check in the browser: your score is shown at the end, not saved. <Link href="/learn/full-forms">Full Form Bank</Link></span>
          <button type="button" className="btn" onClick={start}>Start test</button>
        </div>
      </div>
    );
  }

  const score = set.length - missed.length;
  if (done) {
    return (
      <div className="drill-result" role="status" style={{ marginTop: 14 }}>
        <h3 style={{ margin: '0 0 6px' }}>You scored {score} of {set.length}</h3>
        {missed.length > 0 ? (
          <>
            <p className="muted" style={{ margin: '0 0 8px' }}>Learn these {missed.length === 1 ? 'one' : missed.length}:</p>
            <ul className="term-missed">
              {missed.map((q) => <li key={q.term.s + q.term.topic}><b translate="no">{q.term.s}</b>: {q.term.f}. <span className="muted">{q.term.m}</span></li>)}
            </ul>
          </>
        ) : <p className="muted" style={{ margin: 0 }}>All correct.</p>}
        <div className="term-again">
          {missed.length > 0 && <button type="button" className="btn" onClick={retryMissed}>Retry the {missed.length} missed</button>}
          <button type="button" className={missed.length > 0 ? 'btn secondary' : 'btn'} onClick={start}>New test</button>
          <button type="button" className="btn ghost" onClick={() => setSet(null)}>Change settings</button>
        </div>
      </div>
    );
  }

  const q = set[i];
  const choose = (n: number) => {
    if (pick !== null) return;
    setPick(n);
    if (n !== q.correct) setMissed((m) => [...m, q]);
  };
  const next = () => { if (i + 1 < set.length) { setI(i + 1); setPick(null); } else setDone(true); };

  return (
    <div style={{ marginTop: 14 }}>
      <div className="muted" style={{ marginBottom: 6 }}>Question {i + 1} of {set.length} · {q.ask === 'full' ? 'Full form' : 'Definition'}</div>
      <p className="drill-q">{q.prompt}</p>
      <div className="drill-options" translate="no">
        {q.options.map((o, n) => (
          <button key={o} type="button" className={`drill-opt${pick !== null ? (n === q.correct ? ' right' : n === pick ? ' wrong' : '') : ''}`} onClick={() => choose(n)} disabled={pick !== null}>{o}</button>
        ))}
      </div>
      {pick !== null && (
        <div className={`drill-feedback ${pick === q.correct ? 'ok' : 'bad'}`} role="status">
          {pick === q.correct ? 'Correct. ' : 'Not quite. '}<b translate="no">{q.term.s}</b>: {q.term.f}. {q.term.m}.{q.term.trick ? ` Note: ${q.term.trick}.` : ''}
        </div>
      )}
      {pick !== null && <button className="btn" type="button" onClick={next} style={{ marginTop: 12 }} autoFocus>{i + 1 < set.length ? 'Next' : 'Finish'}</button>}
    </div>
  );
}
