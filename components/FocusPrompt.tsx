'use client';

import { useEffect, useState, useTransition } from 'react';
import { usePathname } from 'next/navigation';
import { saveFocus, skipFocus } from '@/app/actions';
import Icon from '@/components/Icon';

export type PromptSubject = { id: string; name: string; track: string; icon: string };

const HIDE = ['/test/', '/login', '/signup', '/forgot-password', '/reset-password', '/admin', '/auth', '/offline'];

// Asks once a day what the student is studying. The server decides when to render it at all.
export default function FocusPrompt({ subjects, current }: { subjects: PromptSubject[]; current: string[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(true);
  const [sel, setSel] = useState<string[]>(current);
  const [keep, setKeep] = useState(false);
  const [pending, start] = useTransition();
  const visible = open && !HIDE.some((p) => pathname.startsWith(p));
  // Escape skips for today, so keyboard users are never trapped.
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') start(async () => { await skipFocus(); setOpen(false); }); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible]);
  if (!open || HIDE.some((p) => pathname.startsWith(p))) return null;

  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 3 ? s : [...s, id]));
  const done = (fn: () => Promise<unknown>) => start(async () => { await fn(); setOpen(false); });
  const groups = [
    { title: 'Trade subjects', items: subjects.filter((s) => s.track === 'trade') },
    { title: 'Non-trade subjects', items: subjects.filter((s) => s.track !== 'trade') },
  ];

  return (
    <div className="fp-bg" role="dialog" aria-modal="true" aria-labelledby="fp-title">
      <div className="fp-sheet">
        <div className="fp-head">
          <h2 id="fp-title">What are you studying today?</h2>
          <p className="muted">Pick up to 3. Their papers and questions will show first.</p>
        </div>
        <div className="fp-body">
          {groups.map((g) => g.items.length > 0 && (
            <div key={g.title}>
              <div className="fp-group">{g.title}</div>
              <div className="fp-chips">
                {g.items.map((s) => {
                  const on = sel.includes(s.id);
                  return (
                    <button key={s.id} type="button" className={`fp-chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => toggle(s.id)} disabled={!on && sel.length >= 3}>
                      <Icon name={s.icon} size={18} />
                      <span>{s.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="fp-foot">
          <label className="fp-keep"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} /> Keep this choice, don’t ask every day</label>
          <button type="button" className="btn" disabled={pending || sel.length === 0} onClick={() => done(() => saveFocus(sel, keep))}>
            {pending ? 'Saving…' : sel.length ? `Start with ${sel.length} ${sel.length === 1 ? 'subject' : 'subjects'}` : 'Pick a subject'}
          </button>
          <div className="fp-alt">
            {current.length > 0 && <button type="button" className="fp-link" disabled={pending} onClick={() => done(() => saveFocus(current, keep))}>Same as last time</button>}
            <button type="button" className="fp-link" disabled={pending} onClick={() => done(() => skipFocus())}>Skip for today</button>
          </div>
        </div>
      </div>
    </div>
  );
}
