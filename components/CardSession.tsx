'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { rateCard } from '@/app/revise/actions';
import type { StudyCard } from '@/lib/cards';
import { Bi, type Lang } from '@/lib/lang';

// Flip cards with two ratings. The first rating of each card is saved, so "Again" is remembered after a reload;
// a card marked Again also comes round again in this sitting.
export default function CardSession({ cards, language, showTopic = false, done }: { cards: StudyCard[]; language: Lang; showTopic?: boolean; done: ReactNode }) {
  const [queue, setQueue] = useState(cards);
  const [flipped, setFlipped] = useState(false);
  const [again, setAgain] = useState(0);
  const [failed, setFailed] = useState(false);
  const rated = useRef(new Set<string>());
  const card = queue[0];

  const answer = useCallback((gotIt: boolean) => {
    const c = queue[0];
    if (!c) return;
    setFlipped(false);
    setQueue((q) => (gotIt ? q.slice(1) : [...q.slice(1), q[0]]));
    if (rated.current.has(c.id)) return;
    rated.current.add(c.id);
    if (!gotIt) setAgain((n) => n + 1);
    rateCard(c.id, gotIt).then((r) => setFailed(!r.ok), () => setFailed(true));
  }, [queue]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!queue.length || (e.target as HTMLElement).closest('a, select, input')) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlipped((f) => !f); }
      else if (flipped && e.key === 'ArrowRight') answer(true);
      else if (flipped && e.key === 'ArrowLeft') answer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [queue.length, flipped, answer]);

  const learned = cards.length - queue.length;
  if (!card) {
    return (
      <div className="card fc-done">
        <h2 style={{ marginTop: 0 }}>{cards.length} {cards.length === 1 ? 'card' : 'cards'} done</h2>
        <p className="muted">{again > 0 ? `${again} you did not know ${again === 1 ? 'comes' : 'come'} back tomorrow.` : 'You knew them all.'}</p>
        {failed && <p className="error">Some ratings were not saved. Check your connection.</p>}
        {done}
      </div>
    );
  }
  return (
    <div className="fc">
      <div className="fc-top"><span>{learned} of {cards.length} done</span>{showTopic && <span className="muted">{card.topic_name}</span>}</div>
      <div className="fc-bar" aria-hidden="true"><span style={{ width: `${Math.round((100 * learned) / cards.length)}%` }} /></div>
      <button type="button" className={`fc-card${flipped ? ' flipped' : ''}`} onClick={() => setFlipped((f) => !f)} aria-label={flipped ? 'Show the question' : 'Show the answer'} aria-live="polite">
        <span className="fc-side">{flipped ? 'Answer' : card.is_new ? 'New card' : 'Do you know this?'}</span>
        <span className="fc-text">{flipped ? <Bi en={card.back_en} hi={card.back_hi} lang={language} /> : <Bi en={card.front_en} hi={card.front_hi} lang={language} />}</span>
        {!flipped && <span className="fc-hint">Say the answer, then tap to check</span>}
      </button>
      <div className="fc-actions">
        <button type="button" className="btn secondary" onClick={() => answer(false)} disabled={!flipped}>Again</button>
        <button type="button" className="btn" onClick={() => answer(true)} disabled={!flipped}>Got it</button>
      </div>
      {failed && <p className="error">Your last rating was not saved. Check your connection.</p>}
      <p className="muted fc-note">Again brings the card back tomorrow. Got it waits longer each time: 1, 3, 7, 16, then 35 days.</p>
    </div>
  );
}
