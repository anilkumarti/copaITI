'use client';

import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';

// Answers for each note's practice questions, kept in memory and shared by the questions and the score box.
type Picks = Map<number, { pick: string; right: boolean }>;
const quizzes = new Map<string, Picks>();
const versions = new Map<string, number>();
const listeners = new Set<() => void>();
const picksOf = (key: string) => quizzes.get(key) ?? quizzes.set(key, new Map()).get(key)!;
const changed = (key: string) => { versions.set(key, (versions.get(key) ?? 0) + 1); listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const useVersion = (key: string) => useSyncExternalStore(subscribe, () => versions.get(key) ?? 0, () => 0);

// The last full score is remembered on this device only; storage can be missing, so every use is guarded.
const lastKey = (key: string) => `note-quiz:${key}`;
function readLast(key: string): string | null { try { return localStorage.getItem(lastKey(key)); } catch { return null; } }
function saveLast(key: string, v: string) { try { localStorage.setItem(lastKey(key), v); } catch { /* not saved */ } }

export function NoteQuestion({ quizKey, n, level, answer, letters, stem, options, reason }: {
  quizKey: string; n: number; level: string; answer: string; letters: string[];
  stem: ReactNode; options: ReactNode[]; reason: ReactNode;
}) {
  useVersion(quizKey);
  const done = picksOf(quizKey).get(n);
  const choose = (letter: string) => {
    if (done) return;
    picksOf(quizKey).set(n, { pick: letter, right: letter === answer });
    changed(quizKey);
  };
  return (
    <div className="nq" role="group" aria-label={`Question ${n}`}>
      <p className="nq-stem"><b>Q{n}</b>{level && <span className="nq-level">{level}</span>} {stem}</p>
      <div className="nq-options">
        {letters.map((letter, i) => {
          const state = !done ? '' : letter === answer ? 'right' : letter === done.pick ? 'wrong' : 'dim';
          return (
            <button key={letter} type="button" className={`nq-opt ${state}`} onClick={() => choose(letter)} disabled={!!done} aria-pressed={done?.pick === letter}>
              <span className="nq-letter" aria-hidden="true">{state === 'right' ? '✓' : state === 'wrong' ? '✗' : letter}</span>
              <span className="sr-only">{letter}. </span>
              <span>{options[i]}</span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {done && (
          <p className={`nq-result ${done.right ? 'right' : 'wrong'}`}>
            <b>{done.right ? 'Correct.' : `Not quite. The answer is ${answer}.`}</b>{reason ? <> {reason}</> : null}
          </p>
        )}
      </div>
    </div>
  );
}

export function NoteQuizScore({ quizKey, total }: { quizKey: string; total: number }) {
  useVersion(quizKey);
  const [last, setLast] = useState<string | null>(null);
  useEffect(() => { setLast(readLast(quizKey)); }, [quizKey]);
  const picks = picksOf(quizKey);
  const answered = picks.size;
  const right = [...picks.values()].filter((p) => p.right).length;
  const finished = answered >= total;
  useEffect(() => { if (finished) saveLast(quizKey, `${right}/${total}`); }, [finished, quizKey, right, total]);
  const again = () => {
    picks.clear();
    changed(quizKey);
    setLast(readLast(quizKey));
    document.querySelector('.nq')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  };
  return (
    <div className={`nq-score${finished ? ' done' : ''}`} aria-live="polite">
      <div>
        <b>{finished ? `You scored ${right} out of ${total}` : `${right} right out of ${answered} answered`}</b>
        <span className="muted"> · {finished ? (right >= Math.ceil(total * 0.8) ? 'Well done.' : 'Read the note again, then try once more.') : `${total - answered} left`}</span>
        {last && !finished && <div className="muted">Last time: {last}</div>}
      </div>
      {answered > 0 && <button type="button" className="btn secondary" onClick={again}>Try again</button>}
    </div>
  );
}
