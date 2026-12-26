'use client';

import { useState, useTransition } from 'react';
import Icon from '@/components/Icon';
import type { VisualMark } from '@/lib/visulator/marks';
import { setVisualMark } from './actions';

// "Got it" and "Save", saved at once and undone if the save fails. Save stands for both older marks (Revise later, Bookmark).
export default function MarkButtons({ subject, item, initial }: { subject: string; item: string; initial: VisualMark }) {
  const [m, setM] = useState(initial);
  const [error, setError] = useState('');
  const [, start] = useTransition();
  const saved = m.starred || m.revise;

  const run = (next: VisualMark, calls: [string, boolean][]) => {
    const before = m;
    setM(next); setError('');
    start(async () => {
      for (const [mark, on] of calls) {
        const r = await setVisualMark(subject, item, mark, on);
        if (!r.ok) { setM(before); setError(r.error ?? 'Could not save'); return; }
      }
    });
  };
  const toggleLearned = () => run({ ...m, learned: !m.learned }, [['learned', !m.learned]]);
  const toggleSaved = () => saved
    ? run({ ...m, starred: false, revise: false }, [...(m.starred ? [['starred', false]] : []), ...(m.revise ? [['revise', false]] : [])] as [string, boolean][])
    : run({ ...m, starred: true }, [['starred', true]]);

  return (
    <div className="vz-marks">
      <button type="button" className={`vz-mark learned${m.learned ? ' on' : ''}`} aria-pressed={m.learned} onClick={toggleLearned}>
        <Icon name="check" size={17} />{m.learned ? 'Learned' : 'Got it'}
      </button>
      <button type="button" className={`vz-mark starred${saved ? ' on' : ''}`} aria-pressed={saved} onClick={toggleSaved}>
        <Icon name="bookmark" size={17} filled={saved} />{saved ? 'Saved' : 'Save'}
      </button>
      {error && <p className="vz-mark-error" role="alert">{error}</p>}
    </div>
  );
}
