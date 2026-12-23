'use client';

import { useState, useTransition } from 'react';
import Icon from '@/components/Icon';
import type { VisualMark } from '@/lib/visulator/marks';
import { setVisualMark } from './actions';

const BUTTONS: { mark: keyof VisualMark; on: string; off: string; icon: string }[] = [
  { mark: 'learned', on: 'Learned', off: 'Mark as learned', icon: 'check' },
  { mark: 'revise', on: 'In revision list', off: 'Revise later', icon: 'repeat' },
  { mark: 'starred', on: 'Bookmarked', off: 'Bookmark', icon: 'bookmark' },
];

// Learned, Revise later and Bookmark, saved at once and undone if the save fails.
export default function MarkButtons({ subject, item, initial }: { subject: string; item: string; initial: VisualMark }) {
  const [m, setM] = useState(initial);
  const [error, setError] = useState('');
  const [, start] = useTransition();

  const toggle = (mark: keyof VisualMark) => {
    const on = !m[mark];
    const before = m;
    const next = { ...m, [mark]: on };
    if (mark === 'learned' && on) next.revise = false; // learned clears "revise later"
    setM(next); setError('');
    start(async () => {
      const r = await setVisualMark(subject, item, mark, on);
      if (r.ok && mark === 'learned' && on && before.revise) await setVisualMark(subject, item, 'revise', false);
      if (!r.ok) { setM(before); setError(r.error ?? 'Could not save'); }
    });
  };

  return (
    <div className="vz-marks">
      {BUTTONS.map((b) => (
        <button key={b.mark} type="button" className={`vz-mark ${b.mark}${m[b.mark] ? ' on' : ''}`} aria-pressed={m[b.mark]} onClick={() => toggle(b.mark)}>
          <Icon name={b.icon} size={17} filled={b.mark === 'starred' && m[b.mark]} />{m[b.mark] ? b.on : b.off}
        </button>
      ))}
      {error && <p className="vz-mark-error" role="alert">{error}</p>}
    </div>
  );
}
