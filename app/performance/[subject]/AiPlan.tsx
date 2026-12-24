'use client';

import { useEffect, useState, useTransition } from 'react';
import type { PerfPlan } from '@/lib/perfPlan';
import { makePlan } from './planActions';
import CopyPrompts from './CopyPrompts';

type Saved = { plan: PerfPlan; at: string };

// Colour a focus topic by the accuracy the AI quoted ("40% accuracy"): red below 50, amber below 70, else green.
function level(why: string | undefined) {
  const n = Number(/(\d{1,3})%\s*accura/i.exec(why ?? '')?.[1]);
  if (!Number.isFinite(n)) return 'lv-none';
  return n < 50 ? 'lv-low' : n < 70 ? 'lv-mid' : 'lv-high';
}

// "Make my study plan": the AI reads the student's own results in this subject and answers here, no copying needed.
// The last plan is kept in this browser so it is still there after a reload.
export default function AiPlan({ slug, subject, expected, guest, prompts }: { slug: string; subject: string; expected: { got: number; max: number } | null; guest: boolean; prompts: { full: string; weak: string } }) {
  const key = `perf-plan:${slug}`;
  const [saved, setSaved] = useState<Saved | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(key) ?? 'null') as Saved | null; if (v?.plan) setSaved(v); } catch { /* ignore */ }
  }, [key]);

  const run = () => start(async () => {
    setError(null);
    const res = await makePlan(slug, expected);
    if (!res.ok) { setError(res.error); return; }
    const v = { plan: res.plan, at: new Date().toISOString() };
    setSaved(v);
    setOpen(false);
    try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ }
  });

  const p = saved?.plan;
  const copy = <CopyPrompts full={prompts.full} weak={prompts.weak} subject={subject} />;
  if (guest) return <>{copy}<p className="muted pf-small">Create a free account to get an AI study plan made here in the app.</p></>;
  const makeBtn = <button type="button" className={p ? 'btn secondary pf-make' : 'btn'} onClick={run} disabled={pending}>{pending ? 'Making your plan…' : p ? 'Make a new plan' : 'Make my study plan here'}</button>;
  const steps = p ? p.focus.reduce((n, f) => n + f.steps.length, 0) : 0;
  return (
    <div className="pf-plan">
      <CopyPrompts full={prompts.full} weak={prompts.weak} subject={subject} lead={makeBtn} />
      {saved && <p className="muted pf-small pf-plan-made">Your plan, made {new Date(saved.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })} by the AI from your own {subject} results. Up to 3 new plans a day.</p>}
      {!p && !pending && <p className="muted pf-small">&ldquo;Make my study plan here&rdquo; has the AI read your own {subject} results and write a short plan: what to fix first, your misconceptions and what to do today. Up to 3 a day.</p>}
      <div aria-live="polite">{error && <p className="pf-toast bad">{error}</p>}</div>
      {p && (
        <div className={`pf-plan-body${open ? '' : ' short'}`} id={`pf-plan-${slug}`}>
          {p.summary && <p className="pf-plan-sum">{p.summary}</p>}
          {p.today && <p className="pf-plan-today"><b>Next 30 minutes</b> {p.today}</p>}
          {p.focus.length > 0 && (
            <ol className="pf-plan-focus">
              {p.focus.map((f) => (
                <li key={f.topic} className={level(f.why)}>
                  <b>{f.topic}</b>{f.why && <small>{f.why}</small>}
                  {open && <ul>{f.steps.map((s) => <li key={s}>{s}</li>)}</ul>}
                </li>
              ))}
            </ol>
          )}
          {open && p.misconceptions.length > 0 && (
            <div className="pf-plan-mis">
              <b>Misconceptions to fix</b>
              <ul>{p.misconceptions.map((m) => <li key={m.wrong}><span className="pf-x"><i aria-hidden>✗</i> {m.wrong}</span><span className="pf-ok"><i aria-hidden>✓</i> {m.right}</span></li>)}</ul>
            </div>
          )}
          {open && <p className="muted pf-small">Made by AI from your answers and the app&apos;s explanations. Check anything that looks wrong against your notes.</p>}
          {(steps > 0 || p.misconceptions.length > 0) && (
            <button type="button" className="pf-plan-more" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={`pf-plan-${slug}`}>
              {open ? 'Show less' : `Show full plan (${[steps && `${steps} steps`, p.misconceptions.length && `${p.misconceptions.length} misconception${p.misconceptions.length > 1 ? 's' : ''}`].filter(Boolean).join(' · ')})`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
