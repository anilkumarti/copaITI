'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';

type Fact = { id: string; front: ReactNode; back: ReactNode };

// Five facts at a time from all of a topic's cards. Each opening, and "Next 5", moves on to the next five,
// so every card comes round before any repeats. The place is kept in this browser per topic.
export default function QuickFactsList({ topicId, title, facts, heading = 'Quick revision' }: { topicId: string; title: ReactNode; facts: Fact[]; heading?: string }) {
  const key = `qf-${topicId}`;
  const [start, setStart] = useState(0);
  useEffect(() => { setStart(Number(localStorage.getItem(key)) || 0); }, [key]);
  const n = facts.length;
  const step = (by: number) => setStart((s) => { const v = (s + by) % n; localStorage.setItem(key, String(v)); return v; });
  const five = Array.from({ length: Math.min(5, n) }, (_, i) => facts[(start + i) % n]);
  return (
    <details className="card facts" onToggle={(e) => { if (!(e.currentTarget as HTMLDetailsElement).open) step(five.length); }}>
      <summary><span><b>{heading}</b><small>{title} · {Math.floor(start / 5) % Math.ceil(n / 5) + 1} of {Math.ceil(n / 5)} sets, {n} facts</small></span></summary>
      <dl>{five.map((c) => <div key={c.id}><dt>{c.front}</dt><dd>{c.back}</dd></div>)}</dl>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        {n > 5 && <button type="button" className="btn light" onClick={() => step(5)}>Next 5 facts</button>}
        <Link href={`/flashcards/${topicId}`}>Practise these as cards</Link>
      </div>
    </details>
  );
}
