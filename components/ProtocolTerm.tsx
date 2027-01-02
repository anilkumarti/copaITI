'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { Protocol } from '@/lib/protocols';
import type { Command } from '@/lib/commands';
import type { Tech } from '@/lib/techCards';
import './peek.css';

// A protocol or command in a note: tapping it opens its details in a pop-up.
// Only the cards a note actually shows are sent to the page, as props.
const INFO_ICON = <svg className="pk-eye" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 16v-5M12 8h.01" /></svg>;

function InfoTerm({ children, card }: { children: ReactNode; card: () => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="pk-term pr-term" onClick={() => setOpen(true)} aria-haspopup="dialog">
        {children}<span className="sr-only"> (details)</span>{INFO_ICON}
      </button>
      {open && <InfoModal onClose={() => setOpen(false)}>{card()}</InfoModal>}
    </>
  );
}

export default function ProtocolTerm({ p, children }: { p: Protocol; children: ReactNode }) {
  return <InfoTerm card={() => <ProtocolCard p={p} />}>{children}</InfoTerm>;
}

export function CommandTerm({ c, children }: { c: Command; children: ReactNode }) {
  return <InfoTerm card={() => <CommandCard c={c} />}>{children}</InfoTerm>;
}

export function TechTerm({ t, children }: { t: Tech; children: ReactNode }) {
  return <InfoTerm card={() => <TechCard t={t} />}>{children}</InfoTerm>;
}

function InfoModal({ onClose, children }: { onClose: () => void; children: ReactNode }) {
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
        {children}
      </div>
    </div>,
    document.body,
  );
}

const List = ({ title, items }: { title: string; items: string[] }) => (
  <><h3 className="pr-h">{title}</h3><ul className="pk-list">{items.map((t) => <li key={t}>{t}</li>)}</ul></>
);

function ProtocolCard({ p }: { p: Protocol }) {
  return (
    <>
      <h2 className="pk-title" id="pr-title">{p.name}</h2>
      <p className="pr-full">{p.full}</p>
      <p className="pr-what">{p.what}</p>
      <dl className="pr-facts">
        {p.port && <div><dt>Port</dt><dd>{p.port}</dd></div>}
        {p.transport && p.transport !== '—' && <div><dt>Runs on</dt><dd>{p.transport}</dd></div>}
        <div><dt>OSI layer</dt><dd>{p.layer}</dd></div>
      </dl>
      <List title="How it works" items={p.how} />
      <List title="For the exam" items={p.exam} />
      {p.confuse && <p className="pk-remember"><b>Don&rsquo;t mix up:</b> {p.confuse}</p>}
    </>
  );
}

function CommandCard({ c }: { c: Command }) {
  return (
    <>
      <h2 className="pk-title" id="pr-title"><code className="pr-cmd">{c.name}</code></h2>
      <p className="pr-what">{c.what}</p>
      <dl className="pr-facts">
        <div><dt>Type it in</dt><dd>{c.where}</dd></div>
        {c.syntax && <div><dt>Form</dt><dd><code>{c.syntax}</code></dd></div>}
      </dl>
      {c.options && c.options.length > 0 && (
        <>
          <h3 className="pr-h">Main options</h3>
          <dl className="pr-opts">{c.options.map(([o, m]) => <div key={o}><dt><code>{o}</code></dt><dd>{m}</dd></div>)}</dl>
        </>
      )}
      <List title="For the exam" items={c.exam} />
      {c.confuse && <p className="pk-remember"><b>Don&rsquo;t mix up:</b> {c.confuse}</p>}
    </>
  );
}

function TechCard({ t }: { t: Tech }) {
  return (
    <>
      <h2 className="pk-title" id="pr-title">{t.name}</h2>
      {t.full && <p className="pr-full">{t.full}</p>}
      <p className="pr-what">{t.what}</p>
      <dl className="pr-facts">{t.facts.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
      <List title="For the exam" items={t.exam} />
      {t.confuse && <p className="pk-remember"><b>Don&rsquo;t mix up:</b> {t.confuse}</p>}
    </>
  );
}
