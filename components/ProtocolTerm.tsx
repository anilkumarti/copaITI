'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { Protocol } from '@/lib/protocols';
import './peek.css';

// A protocol's name in a note table: tapping it opens its details in a pop-up.
// Only the protocols a note actually shows are sent to the page, as props.
export default function ProtocolTerm({ p, children }: { p: Protocol; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="pk-term pr-term" onClick={() => setOpen(true)} aria-haspopup="dialog">
        {children}<span className="sr-only"> (details)</span><svg className="pk-eye" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 16v-5M12 8h.01" /></svg>
      </button>
      {open && <ProtocolModal p={p} onClose={() => setOpen(false)} />}
    </>
  );
}

function ProtocolModal({ p, onClose }: { p: Protocol; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; back?.focus(); };
  }, [onClose]);
  return createPortal(
    <div className="pk-backdrop" onClick={onClose}>
      <div className="pk-modal pr-modal" role="dialog" aria-modal="true" aria-labelledby="pr-title" onClick={(e) => e.stopPropagation()}>
        <button type="button" ref={closeRef} className="pk-close" onClick={onClose} aria-label="Close">✕</button>
        <h2 className="pk-title" id="pr-title">{p.name}</h2>
        <p className="pr-full">{p.full}</p>
        <p className="pr-what">{p.what}</p>
        <dl className="pr-facts">
          {p.port && <div><dt>Port</dt><dd>{p.port}</dd></div>}
          {p.transport && p.transport !== '—' && <div><dt>Runs on</dt><dd>{p.transport}</dd></div>}
          <div><dt>OSI layer</dt><dd>{p.layer}</dd></div>
        </dl>
        <h3 className="pr-h">How it works</h3>
        <ul className="pk-list">{p.how.map((t) => <li key={t}>{t}</li>)}</ul>
        <h3 className="pr-h">For the exam</h3>
        <ul className="pk-list">{p.exam.map((t) => <li key={t}>{t}</li>)}</ul>
        {p.confuse && <p className="pk-remember"><b>Don&rsquo;t mix up:</b> {p.confuse}</p>}
      </div>
    </div>,
    document.body,
  );
}
