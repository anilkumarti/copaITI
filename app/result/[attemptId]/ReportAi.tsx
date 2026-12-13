'use client';

import { useState, useTransition } from 'react';
import { reportAiQuestion } from '@/app/challenge/actions';

export default function ReportAi({ attemptId, position }: { attemptId: string; position: number }) {
  const [pending, start] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (done) return <div className="muted" style={{ marginTop: 8, fontSize: '0.85rem' }}>Thanks. This question was removed and will not appear again.</div>;
  return (
    <div style={{ marginTop: 8 }}>
      <button
        type="button"
        className="btn secondary"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await reportAiQuestion(attemptId, position, 'Wrong or unclear');
            if (res.ok) setDone(true);
            else setError(res.error ?? 'Could not report.');
          })
        }
      >
        {pending ? 'Reporting…' : 'Report: wrong or unclear'}
      </button>
      {error && <span className="muted" style={{ marginLeft: 8 }}>{error}</span>}
    </div>
  );
}
