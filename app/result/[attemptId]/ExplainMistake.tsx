'use client';

import { useState, useTransition } from 'react';
import { explainMistake, type Explanation } from './explainActions';
import Icon from '@/components/Icon';

export default function ExplainMistake({ attemptId, questionNo }: { attemptId: string; questionNo: number }) {
  const [pending, start] = useTransition();
  const [exp, setExp] = useState<Explanation | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (exp) {
    return (
      <div className="ai-explain">
        <div className="ai-explain-label"><Icon name="sparkle" size={16} /> Why you got this wrong</div>
        <p>{exp.why}</p>
        {exp.remember && <p className="ai-remember"><Icon name="bulb" size={16} /> {exp.remember}</p>}
      </div>
    );
  }
  return (
    <div style={{ marginTop: 10 }}>
      <button
        type="button"
        className="btn secondary"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            const res = await explainMistake(attemptId, questionNo);
            if (res.ok) setExp(res.explanation);
            else setError(res.error);
          })
        }
      >
        {pending ? 'Thinking…' : <><Icon name="sparkle" size={16} /> Why did I get this wrong?</>}
      </button>
      {error && <div className="muted" style={{ marginTop: 6, fontSize: '0.86rem' }}>{error}</div>}
    </div>
  );
}
