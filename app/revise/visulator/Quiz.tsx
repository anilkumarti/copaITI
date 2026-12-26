'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import Icon from '@/components/Icon';
import { Photo } from './Viewer';

export type QuizCard = { id: string; title: string; section: string; similar: string[]; identify: string; src?: string; drawing?: ReactNode };
type Round = { card: QuizCard; options: QuizCard[] };

const ROUNDS = 10;
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Three wrong names for a photo: its look-alikes first, then others from its section, then any.
function makeRounds(cards: QuizCard[], pool: string[]): Round[] {
  const byId = new Map(cards.map((c) => [c.id, c]));
  return shuffle(pool).slice(0, ROUNDS).map((id) => {
    const card = byId.get(id)!;
    const wrong: QuizCard[] = [];
    const add = (list: QuizCard[]) => { for (const c of shuffle(list)) if (wrong.length < 3 && c.id !== id && !wrong.includes(c)) wrong.push(c); };
    add(card.similar.map((x) => byId.get(x)).filter((x): x is QuizCard => !!x));
    add(cards.filter((c) => c.section === card.section));
    add(cards);
    return { card, options: shuffle([card, ...wrong]) };
  });
}

export default function Quiz({ cards, pool, scope, back, itemHref }: { cards: QuizCard[]; pool: string[]; scope: string; back: string; itemHref: string }) {
  const [rounds, setRounds] = useState<Round[] | null>(null);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [missed, setMissed] = useState<QuizCard[]>([]);
  const [right, setRight] = useState(0);

  // Shuffled after the page loads, so the server and the browser draw the same first screen.
  const restart = useCallback(() => { setRounds(makeRounds(cards, pool)); setAt(0); setPicked(null); setMissed([]); setRight(0); }, [cards, pool]);
  useEffect(() => { restart(); }, [restart]);

  const round = rounds?.[at];
  const done = !!rounds && at >= rounds.length;
  const choose = useCallback((id: string) => {
    if (!round || picked) return;
    setPicked(id);
    if (id === round.card.id) setRight((n) => n + 1); else setMissed((m) => [...m, round.card]);
  }, [round, picked]);
  const next = useCallback(() => { setAt((n) => n + 1); setPicked(null); }, []);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (!round || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());
      if (!picked && k >= 0 && round.options[k]) { e.preventDefault(); choose(round.options[k].id); }
      else if (picked && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight')) { e.preventDefault(); next(); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [round, picked, choose, next]);

  if (!rounds) return <div className="card vz-quiz vz-quiz-wait">Shuffling photos…</div>;

  if (done) {
    const n = rounds.length;
    const pct = Math.round((100 * right) / n);
    return (
      <section className="card vz-quiz vz-quiz-end">
        <span className={`vz-quiz-score ${pct >= 80 ? 'good' : pct >= 50 ? 'ok' : 'low'}`}>{right}<small>/{n}</small></span>
        <h1>{pct === 100 ? 'Every part named. 🎉' : pct >= 80 ? 'You know these well.' : pct >= 50 ? 'Getting there.' : 'Look at these photos once more.'}</h1>
        <p className="muted">{scope}</p>
        {missed.length > 0 && (
          <>
            <h2>Look again at</h2>
            <div className="vz-quiz-missed">
              {missed.map((c) => (
                <Link key={c.id} href={`${itemHref}${c.id}`} className="vz-alike one">
                  <span className="vz-alike-thumbs">{c.src ? <Photo src={c.src} alt="" /> : <span className="vz-mini-draw">{c.drawing}</span>}</span>
                  <b>{c.title}</b>
                </Link>
              ))}
            </div>
          </>
        )}
        <div className="vz-quiz-actions">
          <button type="button" className="btn" onClick={restart}><Icon name="repeat" size={17} /> 10 more</button>
          <Link href={back} className="btn secondary">Back to the photos</Link>
        </div>
      </section>
    );
  }

  const { card, options } = round!;
  const ok = picked === card.id;
  return (
    <section className="card vz-quiz">
      <div className="vz-quiz-head">
        <b>Name this part</b>
        <span className="muted">{scope} · {at + 1} of {rounds.length}</span>
      </div>
      <div className="vz-quiz-dots" aria-hidden="true">{rounds.map((_, k) => <span key={k} className={k < at ? 'done' : k === at ? 'now' : ''} />)}</div>
      <div className="vz-quiz-pic">{card.src ? <Photo key={card.id} src={card.src} alt="The part to name" eager /> : <span className="vz-quiz-draw">{card.drawing}</span>}</div>
      <div className="vz-quiz-opts">
        {options.map((o, k) => {
          const state = !picked ? '' : o.id === card.id ? ' right' : o.id === picked ? ' wrong' : ' dim';
          return (
            <button key={o.id} type="button" className={`vz-quiz-opt${state}`} disabled={!!picked} onClick={() => choose(o.id)}>
              <span className="vz-quiz-key">{'ABCD'[k]}</span>{o.title}
            </button>
          );
        })}
      </div>
      {picked && (
        <div className={`vz-quiz-feedback ${ok ? 'right' : 'wrong'}`} role="status">
          <p><b>{ok ? 'Right.' : `It is ${card.title}.`}</b> {card.identify}</p>
          <button type="button" className="btn" onClick={next} autoFocus>{at + 1 < rounds.length ? 'Next photo' : 'See my score'} →</button>
        </div>
      )}
    </section>
  );
}
