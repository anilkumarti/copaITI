'use client';

import { useState } from 'react';
import type { VIQuestion } from '@/lib/vinotes';
import { VI_BEST_KEY, readBest } from './VIBest';

// href / chapter are set by the VI Challenge, whose questions come from several chapters.
export type VIPracticeQuestion = VIQuestion & { href?: string; chapter?: string };
type Item = { q: VIPracticeQuestion; order: number[] };
type Answer = { item: Item; picked: number };

const LETTERS = ['A', 'B', 'C', 'D'];

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Options are shuffled each round, so the right answer is not always in the same place.
const deal = (qs: VIPracticeQuestion[]): Item[] => shuffle(qs).map((q) => ({ q, order: shuffle([0, 1, 2, 3]) }));

// Practice for one chapter: one question at a time, the answer and its reason straight away,
// then a score with the questions to revise. Only the best score is saved, in this browser.
export default function VIPractice({ slug, questions, sections, heading = 'Practice questions', intro, quick: allowQuick = true, startLabel }: {
  slug: string; questions: VIPracticeQuestion[]; sections: Record<string, string>; heading?: string; intro?: string; quick?: boolean; startLabel?: string;
}) {
  const reviseHref = (q: VIPracticeQuestion) => q.href ?? (sections[q.section] ? `#${sections[q.section]}` : undefined);
  const [deck, setDeck] = useState<Item[] | null>(null);
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [best, setBest] = useState<number | null>(null);
  const [newBest, setNewBest] = useState(false);

  const start = (qs: VIPracticeQuestion[]) => {
    setDeck(deal(qs));
    setAt(0);
    setAnswers([]);
    setNewBest(false);
  };

  const finish = (all: Answer[]) => {
    if (!deck || all.length !== questions.length) return;
    // Only a full run counts towards the best score.
    const pct = Math.round((100 * all.filter((x) => x.item.order[x.picked] === x.item.q.a).length) / all.length);
    const saved = readBest();
    const old = saved[slug];
    setBest(Math.max(pct, old ?? 0));
    if (old === undefined || pct > old) {
      saved[slug] = pct;
      try { localStorage.setItem(VI_BEST_KEY, JSON.stringify(saved)); } catch { /* storage full or blocked */ }
      setNewBest(true);
    }
  };

  if (!deck) {
    const quick = Math.min(10, questions.length);
    return (
      <div className="card vin-practice vin-start">
        <div>
          <h2>{heading}</h2>
          <p className="muted">{intro ?? `${questions.length} questions on this chapter. Each answer shows why, and links to the part of the notes to revise.`}</p>
        </div>
        <div className="vin-start-btns">
          <button type="button" className="btn" onClick={() => start(questions)}>{startLabel ?? `All ${questions.length} questions`}</button>
          {allowQuick && quick < questions.length && <button type="button" className="btn secondary" onClick={() => start(shuffle(questions).slice(0, quick))}>Quick {quick}</button>}
        </div>
      </div>
    );
  }

  const done = answers.length === deck.length && at >= deck.length;
  if (done) {
    const right = answers.filter((x) => x.item.order[x.picked] === x.item.q.a).length;
    const pct = Math.round((100 * right) / answers.length);
    const wrong = answers.filter((x) => x.item.order[x.picked] !== x.item.q.a);
    return (
      <div className="card vin-practice">
        <div className="vin-score">
          <div className={`vin-ring ${pct >= 80 ? 'good' : pct >= 50 ? 'mid' : 'low'}`} style={{ ['--p' as string]: pct }}><span>{pct}%</span></div>
          <div>
            <h2>{right} of {answers.length} right</h2>
            <p className="muted">
              {pct >= 80 ? 'Strong. Revise the few you missed and move on.' : pct >= 50 ? 'Getting there. Read the sections below, then try again.' : 'Read the notes first, then come back to the questions.'}
              {newBest && answers.length === questions.length && ' New best score.'}
              {!newBest && best !== null && answers.length === questions.length && ` Your best is ${best}%.`}
            </p>
          </div>
        </div>
        {wrong.length > 0 && (
          <>
            <h3>To revise</h3>
            <ul className="vin-wrong">
              {wrong.map(({ item }) => (
                <li key={item.q.q}>
                  <b>{item.q.q}</b>
                  <span>Answer: {item.q.o[item.q.a]}. {item.q.why}</span>
                  {reviseHref(item.q) && <a href={reviseHref(item.q)}>Revise: {item.q.chapter ? `${item.q.chapter} › ` : ''}{item.q.section}</a>}
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="vin-start-btns">
          {wrong.length > 0 && <button type="button" className="btn" onClick={() => start(wrong.map((x) => x.item.q))}>Retry the {wrong.length} I missed</button>}
          <button type="button" className={wrong.length > 0 ? 'btn secondary' : 'btn'} onClick={() => start(questions)}>Start again</button>
          <button type="button" className="btn secondary" onClick={() => setDeck(null)}>Close</button>
        </div>
      </div>
    );
  }

  const item = deck[at];
  const given = answers[at];
  const choose = (i: number) => {
    if (given) return;
    const next = [...answers, { item, picked: i }];
    setAnswers(next);
    if (next.length === deck.length) finish(next);
  };
  const right = answers.filter((x) => x.item.order[x.picked] === x.item.q.a).length;

  return (
    <div className="card vin-practice">
      <div className="vin-q-head">
        <span className="muted">Question {at + 1} of {deck.length}{item.q.chapter ? ` · ${item.q.chapter}` : ''}</span>
        <span className="muted">{right} right so far</span>
      </div>
      <div className="vin-progress" aria-hidden="true"><span style={{ width: `${(100 * answers.length) / deck.length}%` }} /></div>
      <p className="vin-q">{item.q.q}</p>
      <div className="vin-options" role="group" aria-label="Choose an answer">
        {item.order.map((o, i) => {
          const state = !given ? '' : o === item.q.a ? 'right' : i === given.picked ? 'wrong' : 'dim';
          return (
            <button key={o} type="button" className={`vin-option ${state}`} onClick={() => choose(i)} disabled={!!given} aria-pressed={given?.picked === i}>
              <span className="vin-letter">{LETTERS[i]}</span>
              <span>{item.q.o[o]}</span>
            </button>
          );
        })}
      </div>
      {given && (
        <div className={`vin-feedback ${item.order[given.picked] === item.q.a ? 'right' : 'wrong'}`} role="status">
          <p className="vin-verdict">{item.order[given.picked] === item.q.a ? 'Right.' : `Not quite. The answer is ${LETTERS[item.order.indexOf(item.q.a)]}: ${item.q.o[item.q.a]}.`}</p>
          <p>{item.q.why}</p>
          {reviseHref(item.q) && <a href={reviseHref(item.q)}>Revise: {item.q.chapter ? `${item.q.chapter} › ` : ''}{item.q.section}</a>}
        </div>
      )}
      <div className="vin-start-btns">
        {given && <button type="button" className="btn" onClick={() => setAt(at + 1)}>{at + 1 < deck.length ? 'Next question' : 'See my score'}</button>}
        <button type="button" className="btn secondary" onClick={() => setDeck(null)}>Stop</button>
      </div>
    </div>
  );
}
