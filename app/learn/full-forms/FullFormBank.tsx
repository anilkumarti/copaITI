'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { FULL_FORM_BANK, ffKey, ffSubject, sameAnswer, type FullForm } from '@/lib/fullForms';
import './fullForms.css';

export type TopicInfo = { id: string; topic: string; subject: string; hue: number };
type Mode = 'browse' | 'flip' | 'test';
type Filter = 'all' | 'pyq' | 'tricky' | 'todo' | string; // a subject slug otherwise

const STORE = 'copa-ff-learnt';
const ROUND = 10;

const shuffle = <T,>(list: T[]): T[] => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Subject names without the long tail, e.g. "OS and hardware (Windows, DOS…)" becomes "OS and hardware".
const shortSubject = (name: string) => name.replace(/\s*\(.*\)\s*$/, '').replace(/ and (presentations|IT Act|internet|SDLC)$/, '');

// The capital letters that make the short form, shown a little stronger.
function Spelled({ text }: { text: string }) {
  return <>{text.split(/(\s+|-|\/)/).map((w, i) => (/^[A-Za-z]/.test(w) && w[0] === w[0].toUpperCase() ? <span key={i}><b>{w[0]}</b>{w.slice(1)}</span> : <span key={i}>{w}</span>))}</>;
}

function Badges({ x }: { x: FullForm }) {
  return (
    <>
      {x.pyq && <span className="ffb-tag pyq" title={`Asked as a full form in the ${x.pyq} exam`}>PYQ {x.pyq}</span>}
      {x.seen && <span className="ffb-tag seen" title={`This term appears in a ${x.seen} exam question`}>In {x.seen} paper</span>}
      {x.trick && <span className="ffb-tag trick" title={x.trick}>Tricky</span>}
    </>
  );
}

function TopicLink({ x, topics }: { x: FullForm; topics: Record<string, TopicInfo> }) {
  const t = topics[x.topic];
  if (!t) return null;
  return <Link href={`/learn/${t.id}`} className="ffb-topic" style={{ ['--h' as string]: t.hue }}>{shortSubject(t.subject) === t.topic ? t.topic : `${shortSubject(t.subject)} · ${t.topic}`}</Link>;
}

type Question = { x: FullForm; kind: 'pick' | 'reverse' | 'type'; options: string[] };

function makeQuestion(x: FullForm, kind: Question['kind']): Question {
  if (kind === 'type') return { x, kind, options: [] };
  const val = (y: FullForm) => (kind === 'pick' ? y.f : y.s);
  const others = shuffle(FULL_FORM_BANK.filter((y) => y.s !== x.s && y.f !== x.f));
  const near = [...others.filter((y) => ffSubject(y) === ffSubject(x)), ...others.filter((y) => y.s[0] === x.s[0]), ...others];
  const wrong: string[] = [];
  for (const y of near) { const v = val(y); if (v !== val(x) && !wrong.includes(v)) wrong.push(v); if (wrong.length === 3) break; }
  return { x, kind, options: shuffle([val(x), ...wrong]) };
}

export default function FullFormBank({ topics }: { topics: Record<string, TopicInfo> }) {
  const [learnt, setLearnt] = useState<Set<string>>(new Set());
  const [mode, setMode] = useState<Mode>('browse');
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { setLearnt(new Set(JSON.parse(localStorage.getItem(STORE) ?? '[]'))); } catch { /* empty or unreadable: start fresh */ }
    setReady(true);
  }, []);
  const save = useCallback((next: Set<string>) => {
    setLearnt(next);
    try { localStorage.setItem(STORE, JSON.stringify([...next])); } catch { /* storage full or blocked */ }
  }, []);
  const mark = useCallback((x: FullForm, on: boolean) => {
    setLearnt((cur) => {
      const next = new Set(cur);
      if (on) next.add(ffKey(x)); else next.delete(ffKey(x));
      try { localStorage.setItem(STORE, JSON.stringify([...next])); } catch { /* storage full or blocked */ }
      return next;
    });
  }, []);

  // Subjects in the order of the list, with how many each has.
  const subjects = useMemo(() => {
    const m = new Map<string, { slug: string; name: string; hue: number; n: number; done: number }>();
    for (const x of FULL_FORM_BANK) {
      const slug = ffSubject(x); const t = topics[x.topic];
      const s = m.get(slug) ?? { slug, name: shortSubject(t?.subject ?? slug), hue: t?.hue ?? 215, n: 0, done: 0 };
      s.n++; if (learnt.has(ffKey(x))) s.done++;
      m.set(slug, s);
    }
    return [...m.values()];
  }, [topics, learnt]);

  const pool = useMemo(() => FULL_FORM_BANK.filter((x) =>
    filter === 'all' ? true : filter === 'pyq' ? !!(x.pyq || x.seen) : filter === 'tricky' ? !!x.trick : filter === 'todo' ? !learnt.has(ffKey(x)) : ffSubject(x) === filter,
  ), [filter, learnt]);

  const total = FULL_FORM_BANK.length;
  const done = learnt.size;
  const pct = Math.round((100 * done) / total);

  return (
    <div className="ffb">
      <section className="card ffb-hero">
        <div className="ffb-score">
          <div className="ffb-big">{ready ? done : '–'}<span>/ {total}</span></div>
          <div className="muted">full forms learnt</div>
        </div>
        <div className="ffb-hero-right">
          <div className="ffb-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Full forms learnt"><span style={{ width: `${pct}%` }} /></div>
          <div className="ffb-modes" role="tablist" aria-label="Choose how to study">
            {([['browse', 'Browse'], ['flip', 'Flip cards'], ['test', 'Test me']] as [Mode, string][]).map(([m, label]) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{label}</button>
            ))}
          </div>
        </div>
      </section>

      <div className="ffb-filters" role="group" aria-label="Choose which full forms">
        <button type="button" className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>All <small>{total}</small></button>
        <button type="button" className={filter === 'todo' ? 'on' : ''} onClick={() => setFilter('todo')}>Not learnt <small>{total - done}</small></button>
        <button type="button" className={filter === 'pyq' ? 'on' : ''} onClick={() => setFilter('pyq')}>From past papers <small>{FULL_FORM_BANK.filter((x) => x.pyq || x.seen).length}</small></button>
        <button type="button" className={filter === 'tricky' ? 'on' : ''} onClick={() => setFilter('tricky')}>Tricky <small>{FULL_FORM_BANK.filter((x) => x.trick).length}</small></button>
        {subjects.map((s) => (
          <button key={s.slug} type="button" className={filter === s.slug ? 'on' : ''} style={{ ['--h' as string]: s.hue }} onClick={() => setFilter(s.slug)}>
            <i className="ffb-dot" aria-hidden="true" />{s.name} <small>{s.done}/{s.n}</small>
          </button>
        ))}
      </div>

      {mode === 'browse' && <Browse pool={pool} q={q} setQ={setQ} learnt={learnt} mark={mark} topics={topics} />}
      {mode === 'flip' && <Flip key={filter} pool={pool} learnt={learnt} mark={mark} topics={topics} />}
      {mode === 'test' && <Test key={filter} pool={pool} learnt={learnt} save={save} topics={topics} />}
    </div>
  );
}

const FIRST = 60;

function Browse({ pool, q, setQ, learnt, mark, topics }: { pool: FullForm[]; q: string; setQ: (v: string) => void; learnt: Set<string>; mark: (x: FullForm, on: boolean) => void; topics: Record<string, TopicInfo> }) {
  const term = q.trim().toLowerCase();
  const list = useMemo(() => {
    const hit = term ? pool.filter((x) => x.s.toLowerCase().includes(term) || x.f.toLowerCase().includes(term) || x.m.toLowerCase().includes(term)) : pool;
    return [...hit].sort((a, b) => a.s.replace(/[^A-Za-z0-9]/g, '').localeCompare(b.s.replace(/[^A-Za-z0-9]/g, ''), 'en', { sensitivity: 'base' }));
  }, [pool, term]);
  const letterOf = (x: FullForm) => { const c = x.s.replace(/[^A-Za-z0-9]/g, '')[0]?.toUpperCase() ?? '#'; return /[A-Z]/.test(c) ? c : '#'; };
  const letters = useMemo(() => [...new Set(list.map(letterOf))], [list]);
  // 522 cards made the page about 125 phone screens long. Show the first ones and let the student ask for
  // the rest; a search or a letter shows everything it needs. A new filter or search starts short again.
  const [all, setAll] = useState(false);
  useEffect(() => setAll(false), [pool, term]);
  const shown = all || term ? list : list.slice(0, FIRST);
  const [goTo, setGoTo] = useState<string | null>(null);
  const jump = (l: string) => (e: MouseEvent) => {
    if (all || document.getElementById(`ffb-${l}`)) return; // already on the page: let the link scroll
    e.preventDefault();
    setAll(true);
    setGoTo(l); // scrolled to once the rest of the cards are on the page
  };
  useEffect(() => {
    if (!goTo) return;
    document.getElementById(`ffb-${goTo}`)?.scrollIntoView({ behavior: 'instant' }); // smooth over ~400 cards is too slow
    setGoTo(null);
  }, [goTo, all]);

  return (
    <>
      <div className="ffb-search">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, e.g. DHCP or protocol" aria-label="Search full forms" maxLength={40} />
        <span className="muted">{list.length} shown</span>
      </div>
      {letters.length > 1 && (
        <nav className="ffb-az" aria-label="Jump to a letter">
          {letters.map((l) => <a key={l} href={`#ffb-${l}`} onClick={jump(l)}>{l}</a>)}
        </nav>
      )}
      {list.length === 0 && <div className="card"><p className="muted" style={{ margin: 0 }}>No full form matches “{q}”.</p></div>}
      <div className="ffb-grid">
        {shown.map((x, i) => {
          const k = ffKey(x); const on = learnt.has(k); const hue = topics[x.topic]?.hue ?? 215;
          const first = i === 0 || letterOf(shown[i - 1]) !== letterOf(x);
          return (
            <article key={k} id={first ? `ffb-${letterOf(x)}` : undefined} className={`ffb-item${on ? ' done' : ''}`} style={{ ['--h' as string]: hue }}>
              <div className="ffb-item-top">
                <span className="ffb-short">{x.s}</span>
                <button type="button" className="ffb-check" aria-pressed={on} aria-label={on ? `Mark ${x.s} as not learnt` : `Mark ${x.s} as learnt`} onClick={() => mark(x, !on)}>{on ? '✓' : ''}</button>
              </div>
              <div className="ffb-full"><Spelled text={x.f} /></div>
              <p className="ffb-mean">{x.m}</p>
              {x.trick && <p className="ffb-trick">{x.trick}</p>}
              <div className="ffb-foot"><TopicLink x={x} topics={topics} /><Badges x={x} /></div>
            </article>
          );
        })}
      </div>
      {shown.length < list.length && (
        <button type="button" className="btn secondary ffb-more" onClick={() => setAll(true)}>Show all {list.length} full forms</button>
      )}
    </>
  );
}

function Flip({ pool, learnt, mark, topics }: { pool: FullForm[]; learnt: Set<string>; mark: (x: FullForm, on: boolean) => void; topics: Record<string, TopicInfo> }) {
  // Not-learnt cards first, each group shuffled. The deck is fixed when the filter changes.
  const [deck, setDeck] = useState<FullForm[]>(() => [...shuffle(pool.filter((x) => !learnt.has(ffKey(x)))), ...shuffle(pool.filter((x) => learnt.has(ffKey(x))))]);
  const [shown, setShown] = useState(false);
  const [knew, setKnew] = useState(0);
  const x = deck[0];

  const next = useCallback((know: boolean) => {
    if (!x) return;
    setShown(false);
    if (know) { mark(x, true); setKnew((n) => n + 1); setDeck((d) => d.slice(1)); }
    else setDeck((d) => [...d.slice(1), d[0]]);
  }, [x, mark]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea, select')) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setShown((s) => !s); }
      else if (e.key === 'ArrowRight' && shown) next(true);
      else if (e.key === 'ArrowLeft' && shown) next(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, shown]);

  if (!pool.length) return <div className="card"><p className="muted" style={{ margin: 0 }}>Nothing here yet. Choose another group above.</p></div>;
  if (!x) {
    return (
      <div className="card ffb-donecard">
        <div className="ffb-big">{knew}</div>
        <p>You marked {knew === 1 ? 'one full form' : `${knew} full forms`} as learnt in this deck.</p>
        <button type="button" className="btn" onClick={() => { setDeck(shuffle(pool)); setKnew(0); }}>Go through again</button>
      </div>
    );
  }
  const hue = topics[x.topic]?.hue ?? 215;
  return (
    <div className="ffb-flipwrap">
      <div className="muted ffb-count">{deck.length} {deck.length === 1 ? 'card' : 'cards'} left · {knew} learnt now</div>
      <button type="button" className={`ffb-flip${shown ? ' shown' : ''}`} style={{ ['--h' as string]: hue }} onClick={() => setShown((s) => !s)} aria-label={shown ? `${x.s}: ${x.f}. Tap to hide` : `${x.s}. Tap to see the full form`}>
        <span className="ffb-face front">
          <span className="ffb-sub">{topics[x.topic]?.subject ?? ''}</span>
          <span className="ffb-flip-short">{x.s}</span>
          <span className="muted">Say the full form, then tap</span>
          {(x.pyq || x.seen) && <span className="ffb-face-tags"><Badges x={{ ...x, trick: undefined }} /></span>}
        </span>
        <span className="ffb-face back">
          <span className="ffb-flip-small">{x.s}</span>
          <span className="ffb-flip-full"><Spelled text={x.f} /></span>
          <span className="ffb-mean">{x.m}</span>
          {x.trick && <span className="ffb-trick">{x.trick}</span>}
        </span>
      </button>
      {shown ? (
        <div className="ffb-flip-actions">
          <button type="button" className="btn secondary" onClick={() => next(false)}>Learn again</button>
          <button type="button" className="btn" onClick={() => next(true)}>I know it</button>
        </div>
      ) : (
        <div className="ffb-flip-actions"><button type="button" className="btn" onClick={() => setShown(true)}>Show full form</button></div>
      )}
      <div className="ffb-flip-foot"><TopicLink x={x} topics={topics} /><span className="muted ffb-keys">Space to flip · ← again · → know it</span></div>
    </div>
  );
}

function Test({ pool, learnt, save, topics }: { pool: FullForm[]; learnt: Set<string>; save: (s: Set<string>) => void; topics: Record<string, TopicInfo> }) {
  const build = useCallback((): Question[] => {
    const fresh = shuffle(pool.filter((x) => !learnt.has(ffKey(x))));
    const pick = [...fresh, ...shuffle(pool.filter((x) => learnt.has(ffKey(x))))].slice(0, ROUND);
    const kinds: Question['kind'][] = ['pick', 'reverse', 'type'];
    return pick.map((x, i) => makeQuestion(x, kinds[i % 3]));
  }, [pool]);
  const [qs, setQs] = useState<Question[]>(build);
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [right, setRight] = useState<FullForm[]>([]);
  const [wrong, setWrong] = useState<FullForm[]>([]);
  const nextRef = useRef<HTMLButtonElement>(null);
  const cur = qs[i];

  useEffect(() => { if (answer !== null) nextRef.current?.focus(); }, [answer]);

  if (!pool.length) return <div className="card"><p className="muted" style={{ margin: 0 }}>Nothing here yet. Choose another group above.</p></div>;

  if (!cur) {
    return (
      <div className="card ffb-donecard">
        <div className="ffb-big">{right.length}<span>/ {qs.length}</span></div>
        <p>{right.length === qs.length ? 'All correct.' : right.length >= qs.length * 0.7 ? 'Good round.' : 'Keep going: each round brings back what you have not learnt.'} Right answers are now marked as learnt.</p>
        {wrong.length > 0 && (
          <div className="ffb-missed">
            <h3>To learn</h3>
            <ul>{wrong.map((x) => <li key={ffKey(x)}><b>{x.s}</b> {x.f} <TopicLink x={x} topics={topics} /></li>)}</ul>
          </div>
        )}
        <button type="button" className="btn" onClick={() => { setQs(build()); setI(0); setAnswer(null); setTyped(''); setRight([]); setWrong([]); }}>New round</button>
      </div>
    );
  }

  const correctValue = cur.kind === 'reverse' ? cur.x.s : cur.x.f;
  const isRight = answer !== null && (cur.kind === 'type' ? sameAnswer(answer, cur.x.f) : answer === correctValue);
  const choose = (v: string) => {
    if (answer !== null) return;
    setAnswer(v);
    const ok = cur.kind === 'type' ? sameAnswer(v, cur.x.f) : v === correctValue;
    if (ok) {
      setRight((r) => [...r, cur.x]);
      const next = new Set(learnt); next.add(ffKey(cur.x)); save(next);
    } else setWrong((w) => [...w, cur.x]);
  };
  const go = () => { setI((n) => n + 1); setAnswer(null); setTyped(''); };

  return (
    <div className="card ffb-test" style={{ ['--h' as string]: topics[cur.x.topic]?.hue ?? 215 }}>
      <div className="ffb-test-head">
        <span className="muted">Question {i + 1} of {qs.length}</span>
        <div className="ffb-dots" aria-hidden="true">{qs.map((_, n) => <i key={n} className={n < i ? (wrong.includes(qs[n].x) ? 'bad' : 'good') : n === i ? 'cur' : ''} />)}</div>
      </div>
      {cur.kind === 'reverse' ? (
        <><p className="ffb-ask">Which short form means</p><p className="ffb-prompt long"><Spelled text={cur.x.f} /></p></>
      ) : (
        <><p className="ffb-ask">{cur.kind === 'type' ? 'Type the full form of' : 'What is the full form of'}</p><p className="ffb-prompt">{cur.x.s}</p></>
      )}
      {cur.kind === 'type' ? (
        <form className="ffb-type" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) choose(typed); }}>
          <input value={typed} onChange={(e) => setTyped(e.target.value)} disabled={answer !== null} placeholder="Type it here" aria-label={`Full form of ${cur.x.s}`} autoFocus autoComplete="off" autoCapitalize="words" maxLength={90} />
          {answer === null && <button type="submit" className="btn" disabled={!typed.trim()}>Check</button>}
        </form>
      ) : (
        <div className="ffb-options">
          {cur.options.map((o) => {
            const state = answer === null ? '' : o === correctValue ? ' right' : o === answer ? ' wrong' : ' dim';
            return <button key={o} type="button" className={`ffb-opt${state}`} disabled={answer !== null} onClick={() => choose(o)}>{o}</button>;
          })}
        </div>
      )}
      {answer !== null && (
        <div className={`ffb-feedback ${isRight ? 'good' : 'bad'}`} role="status">
          <p className="ffb-answer"><b>{isRight ? 'Right.' : 'Not quite.'}</b> {cur.x.s} = {cur.x.f}. <span className="muted">{cur.x.m}.</span></p>
          {cur.x.trick && <div className="ffb-trick">{cur.x.trick}</div>}
          <div className="ffb-foot"><TopicLink x={cur.x} topics={topics} /><Badges x={{ ...cur.x, trick: undefined }} /></div>
          <button ref={nextRef} type="button" className="btn" onClick={go}>{i + 1 === qs.length ? 'See score' : 'Next'}</button>
        </div>
      )}
    </div>
  );
}
