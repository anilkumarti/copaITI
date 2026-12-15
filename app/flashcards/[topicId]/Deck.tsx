'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadDeck, type Card, type Deck as DeckData } from '../actions';
import { LoaderBlock } from '@/components/Loader';

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

export default function Deck({ topicId, topic }: { topicId: string; topic: string }) {
  const [deck, setDeck] = useState<DeckData | null | undefined>(undefined);
  const [queue, setQueue] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [total, setTotal] = useState(0);

  const start = useCallback((cards: Card[]) => {
    setQueue(shuffle(cards));
    setTotal(cards.length);
    setKnown(0);
    setFlipped(false);
  }, []);

  useEffect(() => {
    let live = true;
    loadDeck(topicId).then((d) => {
      if (!live) return;
      setDeck(d);
      if (d) start(d.cards);
    }).catch(() => live && setDeck(null));
    return () => {
      live = false;
    };
  }, [topicId, start]);

  const card = queue[0];
  const answer = useCallback((gotIt: boolean) => {
    setFlipped(false);
    setQueue((q) => (gotIt ? q.slice(1) : [...q.slice(1), q[0]]));
    if (gotIt) setKnown((k) => k + 1);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!card) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlipped((f) => !f); }
      else if (flipped && e.key === 'ArrowRight') answer(true);
      else if (flipped && e.key === 'ArrowLeft') answer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [card, flipped, answer]);

  const pct = useMemo(() => (total ? Math.round((100 * known) / total) : 0), [known, total]);

  if (deck === undefined) return <LoaderBlock text="Making your flashcards…" minHeight={220} />;
  if (!deck) {
    return (
      <div className="card empty">
        <p style={{ marginTop: 0 }}><b>No flashcards for this topic yet.</b></p>
        <p className="muted">Cards are made from the topic&apos;s notes and questions. Read the notes or practise this topic first.</p>
        <Link href={`/notes/topic/${topicId}`} className="btn">Open notes</Link>
      </div>
    );
  }
  if (!card) {
    return (
      <div className="card fc-done">
        <h2 style={{ marginTop: 0 }}>Deck finished</h2>
        <p className="muted">You went through all {total} cards of {topic}.</p>
        <div className="rev-actions">
          <button type="button" className="btn" onClick={() => start(deck.cards)}>Go again</button>
          <Link href="/practice" className="btn secondary">Practise this</Link>
          <Link href="/flashcards" className="btn secondary">Other topics</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="fc">
      <div className="fc-top">
        <span>{known} of {total} learned</span>
        <span className="muted">{queue.length} left</span>
      </div>
      <div className="fc-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
      <button type="button" className={`fc-card${flipped ? ' flipped' : ''}`} onClick={() => setFlipped((f) => !f)} aria-label={flipped ? 'Show the question' : 'Show the answer'}>
        <span className="fc-side">{flipped ? 'Answer' : 'Question'}</span>
        <span className="fc-text">{flipped ? card.a : card.q}</span>
        {!flipped && <span className="fc-hint">Tap to flip</span>}
      </button>
      <div className="fc-actions">
        <button type="button" className="btn secondary" onClick={() => answer(false)} disabled={!flipped}>Again</button>
        <button type="button" className="btn" onClick={() => answer(true)} disabled={!flipped}>Got it</button>
      </div>
      <p className="muted fc-note">{deck.source === 'ai' ? 'Cards written by AI from this topic. Check against your notes if unsure.' : 'Cards taken from the topic notes.'} Keys: space flips, left arrow again, right arrow got it.</p>
    </div>
  );
}
