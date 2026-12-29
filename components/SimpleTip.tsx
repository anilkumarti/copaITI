'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { SimpleTip as Tip } from '@/lib/simpleTips';
import './simple-tip.css';

const LANG_KEY = 'copa:tip-lang';
type TipLang = 'en' | 'hi';

// A note heading with an "In simple words" card. With a mouse, resting on the heading opens it;
// on a phone, the small bulb button beside the heading opens and closes it.
export default function SimpleTip({ tip, hindiFirst = false, children }: { tip: Tip; hindiFirst?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<TipLang>(hindiFirst ? 'hi' : 'en');
  const wrap = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  // On a phone the card is a sheet above the bottom bar, placed on the page itself:
  // inside the note's animated box, "fixed" would stick to the box instead of the screen.
  const [sheet, setSheet] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const pinned = useRef(false);
  const id = useId();

  useEffect(() => {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'hi') setLang(saved);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const onDown = (e: PointerEvent) => { const n = e.target as Node; if (!wrap.current?.contains(n) && !card.current?.contains(n)) close(); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); };
  }, [open]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function close() { pinned.current = false; setOpen(false); }
  const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const enter = () => {
    if (!canHover()) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { setSheet(false); setOpen(true); }, 350);
  };
  const leave = () => {
    window.clearTimeout(timer.current);
    if (!pinned.current) timer.current = window.setTimeout(() => setOpen(false), 200);
  };
  const toggle = () => {
    window.clearTimeout(timer.current);
    if (open && pinned.current) { close(); return; }
    pinned.current = true;
    setSheet(window.matchMedia('(max-width: 600px)').matches);
    setOpen(true);
  };
  const choose = (l: TipLang) => { setLang(l); localStorage.setItem(LANG_KEY, l); };

  const body = (
    <span className={`st-card${sheet ? ' st-sheet' : ''}`} id={id} ref={card} role="region" aria-label="In simple words">
      <span className="st-head">
        <b>In simple words</b>
        <span className="st-tabs" role="group" aria-label="Language">
          <button type="button" className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => choose('en')}>English</button>
          <button type="button" className={lang === 'hi' ? 'on' : ''} aria-pressed={lang === 'hi'} onClick={() => choose('hi')} lang="hi">हिंदी</button>
        </span>
        {sheet && <button type="button" className="st-close" onClick={close} aria-label="Close">✕</button>}
      </span>
      <span className="st-body" lang={lang === 'hi' ? 'hi' : undefined}>{lang === 'hi' ? tip.hi : tip.en}</span>
      <a className="st-off" href="/profile#tips">Turn these tips off</a>
    </span>
  );

  return (
    <span className="st-wrap" ref={wrap} onMouseEnter={enter} onMouseLeave={leave}>
      <span className="st-text">{children}</span>
      <button type="button" className={`st-btn${open ? ' on' : ''}`} onClick={toggle} aria-expanded={open} aria-controls={id} title="In simple words">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z" /></svg>
        <span className="sr-only">In simple words</span>
      </button>
      {open && (sheet ? createPortal(body, document.body) : body)}
    </span>
  );
}
