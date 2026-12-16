'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SAMPLE_QUESTIONS } from '@/lib/samplePaper';

export default function SampleQuiz() {
  const [picked, setPicked] = useState<Record<number, string>>({});
  const done = Object.keys(picked).length;
  const right = SAMPLE_QUESTIONS.filter((q, i) => picked[i] === q.correct).length;
  return (
    <>
      <ol className="sample-list">
        {SAMPLE_QUESTIONS.map((q, i) => {
          const mine = picked[i];
          return (
            <li key={q.stem} className="card">
              <p id={`sq${i}`}><b>{i + 1}. {q.stem}</b></p>
              <div className="sample-options" role="group" aria-labelledby={`sq${i}`}>
                {q.options.map((o) => {
                  const state = !mine ? '' : o.key === q.correct ? ' right' : o.key === mine ? ' wrong' : '';
                  return (
                    <button key={o.key} type="button" className={`sample-option${state}`} disabled={!!mine} onClick={() => setPicked((p) => ({ ...p, [i]: o.key }))}>
                      <span>{o.key}</span> {o.text}{state === ' right' && <b> ✓ Right answer</b>}{state === ' wrong' && <b> ✗ Your answer</b>}
                    </button>
                  );
                })}
              </div>
              {mine && <p role="status" className="sample-why">{q.why}</p>}
            </li>
          );
        })}
      </ol>
      <div className="card" role="status">
        {done < SAMPLE_QUESTIONS.length
          ? <p style={{ margin: 0 }}>{done} of {SAMPLE_QUESTIONS.length} answered.</p>
          : <p style={{ margin: 0 }}><b>You got {right} of {SAMPLE_QUESTIONS.length} right.</b> With a free account, the ones you miss come back for revision.</p>}
        <div className="form-row" style={{ marginTop: 12 }}><Link href="/signup" className="btn">Create a free account</Link><Link href="/" className="btn secondary">About the exam</Link></div>
      </div>
    </>
  );
}
