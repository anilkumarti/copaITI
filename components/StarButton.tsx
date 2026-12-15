'use client';

import { useState, useTransition } from 'react';
import { toggleBookmark } from '@/app/saved/actions';

// Star a question to revise it later (Saved questions page).
export default function StarButton({ questionId, initial }: { questionId: string; initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  return (
    <>
      <button
        type="button"
        className={`star-btn${on ? ' on' : ''}`}
        aria-pressed={on}
        disabled={pending}
        title={on ? 'Remove from saved questions' : 'Save this question'}
        onClick={() => start(async () => {
          setErr(null);
          const r = await toggleBookmark(questionId);
          if (r.ok) setOn(r.starred); else setErr(r.error);
        })}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>
        {on ? 'Saved' : 'Save'}
      </button>
      {err && <span className="muted" style={{ fontSize: '0.8rem', marginLeft: 6 }}>{err}</span>}
    </>
  );
}
