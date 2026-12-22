'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { closeGap, MIN_ANSWERS, type Forecast } from '@/lib/forecast';

const KEY = 'copa-target-score';

// The expected score against the student's own target. The target stays in this browser.
// MPESB has not published the 2026 COPA cut-off, so the app does not pretend to know it.
export default function ForecastCard({ f, answered }: { f: Forecast; answered: number }) {
  const [target, setTarget] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    const v = Number(localStorage.getItem(KEY));
    if (v >= 1 && v <= 100) setTarget(v);
  }, []);

  const save = () => {
    const v = Math.round(Number(draft));
    if (v >= 1 && v <= 100) {
      localStorage.setItem(KEY, String(v));
      setTarget(v);
      setEditing(false);
    }
  };

  if (!f.ready) {
    return (
      <div className="card forecast">
        <div className="card-head"><h2>Score forecast</h2></div>
        <p className="muted">Answer {MIN_ANSWERS - answered} more questions, or take a full mock, to see the score you can expect in the exam.</p>
      </div>
    );
  }

  const needed = target === null ? 0 : target - f.score;
  const plan = closeGap(f.gains, needed);
  const show = target === null || needed <= 0 ? f.gains.slice(0, 3) : plan.topics;

  return (
    <div className="card forecast">
      <div className="card-head">
        <h2>Score forecast</h2>
        <button type="button" className="hint fcst-link" onClick={() => { setDraft(String(target ?? '')); setEditing((e) => !e); }}>
          {target === null ? 'Set your target' : `Target ${target}`}
        </button>
      </div>

      <div className="fcst-row">
        <div className="fcst-score"><b>{f.score}</b><span>/100 expected</span></div>
        <div className="fcst-bar" aria-hidden="true">
          <div className="fcst-range" style={{ left: `${f.low}%`, width: `${f.high - f.low}%` }} />
          <div className="fcst-mark" style={{ left: `${f.score}%` }} />
          {target !== null && <div className="fcst-target" style={{ left: `${target}%` }} title={`Target ${target}`} />}
        </div>
        <div className="muted fcst-sub">
          Likely between {f.low} and {f.high}.
          {f.mock !== null ? ` Based on your full mocks and your practice.` : ' Based on your practice. A full mock makes it more accurate.'}
        </div>
      </div>

      {editing && (
        <form className="fcst-edit" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <label className="field">
            Your target score (out of 100)
            <input type="number" min={1} max={100} inputMode="numeric" value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
          </label>
          <button className="btn" type="submit">Save</button>
          <p className="muted small">
            MPESB has not published the 2026 COPA cut-off. Coaching websites estimate roughly 70 to 90, depending on category; these are guesses, not official figures. Pick the score you are aiming for.
          </p>
        </form>
      )}

      {target !== null && (
        <p className="fcst-gap">
          {needed <= 0
            ? <>You are at or above your target of {target}. Keep it there with mocks and revision.</>
            : <>You are <b>{needed} {needed === 1 ? 'mark' : 'marks'}</b> short of {target}. {plan.covers ? 'These topics can close the gap:' : 'These topics win the most marks:'}</>}
        </p>
      )}
      {target === null && show.length > 0 && <p className="fcst-gap">Where you can win the most marks:</p>}

      {show.length > 0 && (
        <ul className="fcst-gains">
          {show.map((g) => (
            <li key={g.topicId}>
              <Link href={`/learn/${g.topicId}`}>
                <b>{g.name}</b>
                <small>{g.subject} · about {g.marks} {g.marks === 1 ? 'question' : 'questions'} in the exam · {g.pct === null ? 'not practised yet' : `${g.pct}% right now`}</small>
              </Link>
              <span className="fcst-plus">+{g.gain}</span>
            </li>
          ))}
        </ul>
      )}
      {f.unpractised >= 5 && <p className="muted small">About {Math.round(f.unpractised)} marks of the paper are in topics you haven&apos;t practised; they are counted as guesses.</p>}
    </div>
  );
}
