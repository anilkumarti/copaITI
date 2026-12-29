'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { PeekRef } from '@/lib/visulator/peek';
import './peek.css';

// The card's data and pictures load only when a term is first tapped, so note pages stay light.
const PeekCard = dynamic(() => import('./PeekCard'), { ssr: false, loading: () => <p className="pk-loading">Loading the picture…</p> });

// A term in a note that opens its Visulator card in a pop-up.
export default function PeekTerm({ subject, id, children }: PeekRef & { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="pk-term" onClick={() => setOpen(true)} aria-haspopup="dialog">
        {children}<span className="sr-only"> (see picture)</span><svg className="pk-eye" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
      </button>
      {open && <PeekModal subject={subject} id={id} onClose={() => setOpen(false)} />}
    </>
  );
}

function PeekModal({ subject, id, onClose }: PeekRef & { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [ref, setRef] = useState<PeekRef>({ subject, id });
  const boxRef = useRef<HTMLDivElement>(null);
  // A look-alike opens in the same pop-up, from its top.
  useEffect(() => { boxRef.current?.scrollTo({ top: 0 }); }, [ref]);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('.vz-lightbox')) onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; back?.focus(); };
  }, [onClose]);
  return createPortal(
    <div className="pk-backdrop" onClick={onClose}>
      <div ref={boxRef} className="pk-modal" role="dialog" aria-modal="true" aria-label="Picture" onClick={(e) => e.stopPropagation()}>
        <button type="button" ref={closeRef} className="pk-close" onClick={onClose} aria-label="Close">✕</button>
        <PeekCard subject={ref.subject} id={ref.id} onOpen={setRef} />
      </div>
    </div>,
    document.body,
  );
}
