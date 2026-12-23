'use client';

import { useEffect, useState, type ReactNode } from 'react';

// A card the student can hide to a one-line bar. The choice is remembered on this device, per key.
export default function HideableCard({ id, storageKey, title, hint, className = '', children }: {
  id: string; storageKey: string; title: string; hint?: string; className?: string; children: ReactNode;
}) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    try { setHidden(localStorage.getItem(storageKey) === '1'); } catch { /* storage blocked: stay shown */ }
  }, [storageKey]);
  const toggle = () => {
    const next = !hidden;
    setHidden(next);
    try { if (next) localStorage.setItem(storageKey, '1'); else localStorage.removeItem(storageKey); } catch { /* ignore */ }
  };

  return (
    <section className={`card ${className}${hidden ? ' pf-hidden' : ''}`} aria-labelledby={id}>
      <div className="card-head">
        <h2 id={id}>{title}{hidden && <span className="muted pf-hidden-tag"> (hidden)</span>}</h2>
        <div className="pf-head-side">
          {!hidden && hint && <span className="hint">{hint}</span>}
          <button type="button" className="pf-hide-btn" onClick={toggle} aria-expanded={!hidden}>{hidden ? 'Show' : 'Hide'}</button>
        </div>
      </div>
      {!hidden && children}
    </section>
  );
}
