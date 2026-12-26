'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { targetPlan, type TopicRow } from '@/lib/performance';

const KEY = 'copa:target';
const STEPS = [50, 55, 60, 65, 70, 75, 80, 85, 90];

// Target score planner: the student picks a target out of 100 (kept in this browser, the same on every subject page),
// and sees what it means for this subject and which topics would close the gap.
export default function TargetPlanner({ topics, got, max, subject }: { topics: TopicRow[]; got: number; max: number; subject: string }) {
  const [target, setTarget] = useState(70);
  useEffect(() => {
    try { const v = Number(localStorage.getItem(KEY)); if (STEPS.includes(v)) setTarget(v); } catch { /* storage blocked */ }
  }, []);
  const pick = (v: number) => { setTarget(v); try { localStorage.setItem(KEY, String(v)); } catch { /* storage blocked */ } };
  const p = targetPlan(topics, got, max, target);
  const gained = p.steps.reduce((s, x) => s + x.gain, 0);

  return (
    <div className="card pf-target">
      <div className="pf-target-head">
        <div>
          <div className="pf-exp-label">My target in the exam</div>
          <div className="pf-target-pick" role="group" aria-label="Target score out of 100">
            {STEPS.map((v) => <button key={v} type="button" className={v === target ? 'on' : ''} aria-pressed={v === target} onClick={() => pick(v)}>{v}</button>)}
          </div>
        </div>
        <div className="pf-target-sum">
          <span>{subject}: <b>≈{p.target}</b> of ≈{max}</span>
          <span className="muted">now ≈{got}</span>
          <b className={p.gap > 0 ? 'pf-down' : 'pf-up'}>{p.gap > 0 ? `${Math.round(p.gap * 10) / 10} marks to go` : 'On target ✓'}</b>
        </div>
      </div>
      {p.gap <= 0 ? (
        <p className="muted pf-small">At your current level you already score {target}% of the {subject} marks. Keep it there with mixed tests, and spend extra time on other subjects.</p>
      ) : (
        <>
          <ol className="pf-target-steps">
            {p.steps.map((s) => (
              <li key={s.topic.id}>
                <Link href={`/learn/${s.topic.id}`}><b>{s.topic.name_en}</b></Link>
                <span className="muted">{s.tried < 3 ? 'not practised enough yet' : `${s.from}% → ${s.to}%`} · ≈{Math.round(s.weight)} exam {Math.round(s.weight) === 1 ? 'question' : 'questions'}</span>
                <b className="pf-up">+{s.gain}</b>
              </li>
            ))}
          </ol>
          <p className="muted pf-small">
            {p.reachable
              ? `Raising these ${p.steps.length === 1 ? 'topic' : 'topics'} to 90% accuracy adds about ${Math.round(gained * 10) / 10} marks, enough for your target.`
              : `Even 90% in every topic adds only about ${Math.round(gained * 10) / 10} marks here, so make up the rest in other subjects.`}{' '}
            Estimates from your accuracy and each topic’s expected number of exam questions.
          </p>
        </>
      )}
    </div>
  );
}
