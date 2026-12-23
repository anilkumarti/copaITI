'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { closeGap, HALF_LIFE_DAYS, MIN_ANSWERS, type Confidence, type Forecast } from '@/lib/forecast';
import './ForecastCard.css';

const KEY = 'copa-target-score';
const QUICK = [60, 70, 80, 90];
const CONF: Record<Confidence, { label: string; text: string }> = {
  high: { label: 'High confidence', text: 'Plenty of recent answers and full mocks back this up.' },
  medium: { label: 'Medium confidence', text: 'A fair guide, but it can still move a few marks either way.' },
  low: { label: 'Low confidence', text: 'An early guide. It will settle as you practise more and take full mocks.' },
};

// The expected score against the student's own target. The target stays in this browser.
// MPESB has not published the 2026 COPA cut-off, so the app does not pretend to know it.
export default function ForecastCard({ f, answered }: { f: Forecast; answered: number }) {
  const [target, setTarget] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const v = Number(localStorage.getItem(KEY));
    if (v >= 1 && v <= 100) setTarget(v);
  }, []);

  const keep = (v: number) => {
    localStorage.setItem(KEY, String(v));
    setTarget(v);
    setEditing(false);
    setError('');
  };
  const save = () => {
    const v = Math.round(Number(draft));
    if (!draft.trim() || !(v >= 1 && v <= 100)) { setError('Enter a score from 1 to 100.'); return; }
    keep(v);
  };
  const clear = () => { localStorage.removeItem(KEY); setTarget(null); setEditing(false); setError(''); };
  const open = () => { setDraft(String(target ?? '')); setError(''); setEditing(true); };

  if (!f.ready) {
    const left = Math.max(0, MIN_ANSWERS - answered);
    return (
      <section className="card fcast" aria-labelledby="fcast-title">
        <div className="card-head"><h2 id="fcast-title">Score forecast</h2></div>
        <p className="muted" style={{ margin: 0 }}>
          Answer {left} more new {left === 1 ? 'question' : 'questions'}, or take a full mock, to see the score you can expect in the exam.
        </p>
        <div className="fcast-progress" aria-hidden="true"><i style={{ width: `${Math.min(100, (100 * answered) / MIN_ANSWERS)}%` }} /></div>
      </section>
    );
  }

  const needed = target === null ? 0 : target - f.score;
  const plan = closeGap(f.gains, needed);
  const show = target === null || needed <= 0 ? f.gains.slice(0, 3) : plan.topics;

  return (
    <section className="card fcast" aria-labelledby="fcast-title">
      <div className="card-head">
        <h2 id="fcast-title">Score forecast</h2>
        <span className={`fcast-conf ${f.confidence}`} title={CONF[f.confidence].text}>{CONF[f.confidence].label}</span>
      </div>

      <div className="fcast-top">
        <div className="fcast-now">
          <span className="fcast-label">Expected score</span>
          <span className="fcast-big">{f.score}<small>/100</small></span>
          <span className="muted fcast-range">Likely {f.low} to {f.high} <span className="fcast-odds">(8 in 10 chance)</span></span>
          {f.change !== null && (
            <span className={`fcast-change${f.change > 0 ? ' up' : f.change < 0 ? ' down' : ''}`}>
              {f.change > 0 ? `▲ ${f.change}` : f.change < 0 ? `▼ ${-f.change}` : 'No change'} since last week
            </span>
          )}
        </div>
        <div className={`fcast-goal${target === null ? ' unset' : needed <= 0 ? ' met' : ''}`}>
          <span className="fcast-label">Your target</span>
          {target === null ? (
            <>
              <span className="muted fcast-range">Not set yet</span>
              {!editing && <button type="button" className="btn secondary fcast-set" onClick={open}>Set a target</button>}
            </>
          ) : (
            <>
              <span className="fcast-big">{target}<small>/100</small></span>
              <span className="fcast-status">{needed <= 0 ? 'On track' : `${needed} ${needed === 1 ? 'mark' : 'marks'} to go`}</span>
              {!editing && <button type="button" className="fcast-link" onClick={open}>Change</button>}
            </>
          )}
        </div>
      </div>

      <div className="fcast-scale" aria-hidden="true">
        <div className="fcast-track">
          <div className="fcast-band" style={{ left: `${f.low}%`, width: `${Math.max(1, f.high - f.low)}%` }} />
          <div className="fcast-mark" style={{ left: `${f.score}%` }} />
          {target !== null && <div className="fcast-target" style={{ left: `${target}%` }} />}
        </div>
        <div className="fcast-ticks">{[0, 25, 50, 75, 100].map((n) => <span key={n} style={{ left: `${n}%` }}>{n}</span>)}</div>
        <div className="fcast-key">
          <span><i className="fcast-k-mark" /> Expected</span>
          <span><i className="fcast-k-band" /> Likely range</span>
          {target !== null && <span><i className="fcast-k-target" /> Target</span>}
        </div>
      </div>

      <div className="fcast-split">
        <Part label="Trade" sub="COPA subjects" got={f.trade.expected} max={f.trade.max} />
        <Part label="General" sub="GK, reasoning, maths, science" got={f.general.expected} max={f.general.max} />
      </div>

      {editing && (
        <form className="fcast-edit" noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
          <div className="fcast-edit-head"><b>What score are you aiming for?</b></div>
          <div className="chips" role="group" aria-label="Quick targets">
            {QUICK.map((v) => (
              <button key={v} type="button" className={`chip${target === v ? ' on' : ''}`} onClick={() => keep(v)}>{v}</button>
            ))}
          </div>
          <div className="fcast-edit-row">
            <label className="fcast-input">
              <span className="sr-only">Your own target, out of 100</span>
              <input type="number" min={1} max={100} inputMode="numeric" placeholder="Or type, e.g. 75" value={draft}
                onChange={(e) => { setDraft(e.target.value); setError(''); }} autoFocus />
            </label>
            <button className="btn" type="submit">Save</button>
            <button className="btn light" type="button" onClick={() => setEditing(false)}>Cancel</button>
            {target !== null && <button className="fcast-link" type="button" onClick={clear}>Remove target</button>}
          </div>
          {error && <p className="fcast-error" role="alert">{error}</p>}
          <p className="muted fcast-note">
            MPESB has not published the 2026 COPA cut-off. Coaching websites guess about 70 to 90 depending on category; those are not official figures.
          </p>
        </form>
      )}

      {show.length > 0 && (
        <>
          <p className="fcast-gap">
            {target !== null && needed > 0
              ? (plan.covers ? `These ${plan.topics.length === 1 ? 'topic closes' : 'topics close'} the gap of ${needed} ${needed === 1 ? 'mark' : 'marks'}:` : 'These topics win you the most marks:')
              : 'Where you can win the most marks:'}
          </p>
          <ul className="fcast-gains">
            {show.map((g) => (
              <li key={g.topicId}>
                <Link href={`/learn/${g.topicId}`}>
                  <span className="fcast-gname"><b>{g.name}</b><small>{g.subject} · about {Math.max(1, Math.round(g.marks))} {Math.round(g.marks) <= 1 ? 'question' : 'questions'} in the exam</small></span>
                  <span className="fcast-pct">{g.pct === null ? 'Not practised' : `${g.pct}% right`}</span>
                  <span className="fcast-plus">+{g.gain >= 1 ? Math.round(g.gain) : g.gain}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="muted fcast-note">+ marks you could add by getting each topic to about 85% right.</p>
        </>
      )}
      {target !== null && needed <= 0 && <p className="fcast-gap">You are at or above your target. Keep it there with full mocks and revision.</p>}

      <div className="fcast-basis">
        <p>
          <b>{CONF[f.confidence].label}.</b> {CONF[f.confidence].text} Based on {f.answered.toLocaleString('en-IN')} {f.answered === 1 ? 'question' : 'questions'} you answered for the first time
          {f.mocks > 0 ? <> and your last {f.mocks === 1 ? 'full mock' : `${f.mocks} full mocks`}</> : null}.
        </p>
        {f.tip && <p className="fcast-tip"><b>To make it sharper:</b> {f.tip}</p>}
      </div>

      <details className="fcast-more">
        <summary>Marks by subject</summary>
        <p className="muted fcast-note">Expected marks out of each subject&apos;s share of the 100 questions. The trade split is estimated from past papers.</p>
        <ul className="fcast-subjects">
          {f.subjects.map((s) => (
            <li key={s.slug}>
              <span className="fcast-sname"><b>{s.name}</b><small>{s.pct === null ? 'Not practised yet' : `${s.pct}% right in ${s.n} ${s.n === 1 ? 'question' : 'questions'}`}</small></span>
              <span className="fcast-sbar" aria-hidden="true"><i style={{ width: `${s.max > 0 ? Math.min(100, (100 * s.expected) / s.max) : 0}%` }} /></span>
              <span className="fcast-snum">{fmt(s.expected)}<small> / {fmt(s.max)}</small></span>
            </li>
          ))}
        </ul>
      </details>

      <details className="fcast-more">
        <summary>How this is worked out</summary>
        <ul className="fcast-method">
          <li>Each topic&apos;s share of the paper is multiplied by your accuracy in it. Shares come from the official 75 trade + 25 general split and past MPESB papers.</li>
          <li>Only your first answer to each question counts, so repeating a question after seeing its answer does not raise the forecast.</li>
          <li>Recent answers count more: an answer from {HALF_LIFE_DAYS} days ago counts half as much as one from today.</li>
          <li>A topic with only a few answers is pulled toward your overall accuracy, so 2 lucky answers are not treated as mastery.</li>
          <li>Topics you haven&apos;t practised are counted at {f.unseen}%, between a blind guess (25%) and your usual accuracy.{f.unpractised >= 1 ? ` That is about ${Math.round(f.unpractised)} marks of the paper for you.` : ''}</li>
          <li>Full mocks are the closest thing to the real paper. Blank answers are counted as guesses and any negative marking is ignored, because the real exam has none. Your recent mocks and your practice are combined by how much each can be trusted.{f.mock !== null ? ` Practice alone says ${f.practice}; your mocks say ${f.mock}.` : ''}</li>
          <li>The range allows for the normal swing between one paper and another. The real score falls inside it about 8 times in 10.</li>
        </ul>
      </details>
    </section>
  );
}

const fmt = (n: number) => (n >= 10 ? String(Math.round(n)) : String(Math.round(n * 10) / 10));

function Part({ label, sub, got, max }: { label: string; sub: string; got: number; max: number }) {
  return (
    <div className="fcast-part">
      <span className="fcast-label">{label}</span>
      <span className="fcast-pnum">{got}<small> / {max}</small></span>
      <span className="fcast-pbar" aria-hidden="true"><i style={{ width: `${max > 0 ? Math.min(100, (100 * got) / max) : 0}%` }} /></span>
      <small className="muted">{sub}</small>
    </div>
  );
}
