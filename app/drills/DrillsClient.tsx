'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DOS, EXCEL, PASSAGES, SHORTCUTS, normDos, normFormula, type TypedItem } from '@/lib/drills';
import { FULL_FORM_BANK } from '@/lib/fullForms';
import { comboOf, fullFormQuiz, KEYS, menuQuiz, PAIRS, pairQuiz, type Choice } from '@/lib/trainers';
import { CHEATSHEET } from '@/lib/cheatsheet';
import { SPEED_SETS, speedQuiz } from '@/lib/speedDrill';
import { saveDrill } from './actions';

export type Kind = 'speed' | 'pairs' | 'menus' | 'keys' | 'fullforms' | 'shortcuts' | 'excel' | 'dos' | 'typing';
export type MixUp = { key: string; a: string; b: string; times: number };
export type Best = Partial<Record<Kind, { wpm: number | null; pct: number; top?: number; runs: number }>>;

const TABS: { kind: Kind; label: string; blurb: string }[] = [
  { kind: 'speed', label: 'Speed drill', blurb: 'As many as you can in 60 seconds: commands, shortcuts, ports and more. Pick a topic, then tap fast, or press 1 to 4.' },
  { kind: 'pairs', label: 'Confused pairs', blurb: 'Two things that are easy to swap. Read the clue and pick the right one.' },
  { kind: 'menus', label: 'Menus', blurb: 'Which tab of Word, Excel or PowerPoint holds the command? Based on Office 2016 and later.' },
  { kind: 'keys', label: 'Press the keys', blurb: 'Press the real shortcut on your keyboard. On a Mac, use Control or Command for Ctrl.' },
  { kind: 'fullforms', label: 'Full-form sprint', blurb: 'As many full forms as you can in 60 seconds.' },
  { kind: 'shortcuts', label: 'Pick the shortcut', blurb: 'Pick the correct keyboard shortcut.' },
  { kind: 'excel', label: 'Excel formulas', blurb: 'Write the formula for each task. Case and spaces do not matter, and the leading = is optional.' },
  { kind: 'dos', label: 'DOS commands', blurb: 'Type the command for each task. Case does not matter.' },
  { kind: 'typing', label: 'Typing speed', blurb: 'Type the passage as fast and as accurately as you can. Your speed is shown in words per minute.' },
];

const shuffle = <T,>(a: T[]): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

const shortcutQuiz = (): Choice[] => shuffle(SHORTCUTS).map((q) => {
  const options = shuffle([...q.options]);
  return { prompt: q.prompt, options, correct: options.indexOf(q.options[q.correct]) };
});
const menus = () => menuQuiz(shuffle);
const pairs = () => pairQuiz(shuffle);
const fullForms = () => fullFormQuiz(shuffle, FULL_FORM_BANK.map((x) => [x.s, x.f]));

export default function DrillsClient({ best, first, mixups = [] }: { best: Best; first: Kind; mixups?: MixUp[] }) {
  const [kind, setKind] = useState<Kind>(first);
  const [bests, setBests] = useState<Best>(best);
  const tab = TABS.find((t) => t.kind === kind)!;
  const record = useCallback((k: Kind, wpm: number | null, pct: number, top = 0) => {
    setBests((b) => {
      const cur = b[k];
      return { ...b, [k]: { wpm: Math.max(cur?.wpm ?? 0, wpm ?? 0) || null, pct: Math.max(cur?.pct ?? 0, pct), top: Math.max(cur?.top ?? 0, top), runs: (cur?.runs ?? 0) + 1 } };
    });
  }, []);
  const [speedSet, setSpeedSet] = useState('mixed');
  const makeSpeed = useCallback(() => speedQuiz(CHEATSHEET, speedSet, shuffle), [speedSet]);
  return (
    <>
      <div className="chips" role="tablist" aria-label="Drill type" style={{ marginBottom: 14 }}>
        {TABS.map((t) => (
          <button key={t.kind} type="button" role="tab" aria-selected={kind === t.kind} className={`chip${kind === t.kind ? ' on' : ''}`} onClick={() => setKind(t.kind)}>{t.label}</button>
        ))}
      </div>
      <div className="card">
        <div className="card-head">
          <h2>{tab.label}</h2>
          <span className="hint">
            {bests[kind] ? (kind === 'typing' ? `Best ${bests[kind]!.wpm ?? 0} WPM` : kind === 'speed' ? `Best ${bests[kind]!.top ?? 0} right in 60s` : `Best ${bests[kind]!.pct}%`) + ` · ${bests[kind]!.runs} ${bests[kind]!.runs === 1 ? 'run' : 'runs'}` : 'No runs yet'}
          </span>
        </div>
        <p className="muted" style={{ marginTop: 0 }}>{tab.blurb}</p>
        {kind === 'typing' ? <Typing onDone={(w, p) => record('typing', w, p)} /> : null}
        {kind === 'excel' ? <TypedQuiz key="excel" kind="excel" items={EXCEL} norm={normFormula} placeholder="=SUM(A1:A5)" onDone={(p) => record('excel', null, p)} /> : null}
        {kind === 'dos' ? <TypedQuiz key="dos" kind="dos" items={DOS} norm={normDos} placeholder="dir" onDone={(p) => record('dos', null, p)} /> : null}
        {kind === 'shortcuts' ? <ChoiceQuiz key="shortcuts" kind="shortcuts" make={shortcutQuiz} onDone={(p) => record('shortcuts', null, p)} /> : null}
        {kind === 'menus' ? <ChoiceQuiz key="menus" kind="menus" make={menus} onDone={(p) => record('menus', null, p)} /> : null}
        {kind === 'pairs' ? <PairsTab mixups={mixups} onDone={(p) => record('pairs', null, p)} /> : null}
        {kind === 'speed' ? (
          <>
            <div className="chips" role="group" aria-label="Topic" style={{ marginBottom: 12 }}>
              {SPEED_SETS.map((x) => <button key={x.id} type="button" className={`chip${speedSet === x.id ? ' on' : ''}`} aria-pressed={speedSet === x.id} onClick={() => setSpeedSet(x.id)}>{x.label}</button>)}
            </div>
            <Sprint key={speedSet} kind="speed" make={makeSpeed} onDone={(p, top) => record('speed', null, p, top)} />
          </>
        ) : null}
        {kind === 'fullforms' ? <Sprint kind="fullforms" make={fullForms} onDone={(p, top) => record('fullforms', null, p, top)} /> : null}
        {kind === 'keys' ? <PressKeys onDone={(p) => record('keys', null, p)} /> : null}
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- typing test */
function Typing({ onDone }: { onDone: (wpm: number, pct: number) => void }) {
  const [limit, setLimit] = useState(60);
  const [text, setText] = useState(() => PASSAGES[0]);
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [left, setLeft] = useState(60);
  const [result, setResult] = useState<{ wpm: number; acc: number; correct: number; typed: number; secs: number } | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const ref = useRef<HTMLTextAreaElement>(null);

  const fresh = useCallback((secs = limit) => {
    // Two passages back to back, so there is always enough text for a fast typist.
    const [a, b] = shuffle(PASSAGES);
    setText(`${a} ${b}`);
    setTyped('');
    setStartedAt(null);
    setLeft(secs);
    setResult(null);
    setSaved(null);
    setTimeout(() => ref.current?.focus(), 0);
  }, [limit]);
  useEffect(() => { fresh(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const finish = useCallback(async (finalTyped: string, began: number) => {
    const secs = Math.max(1, Math.min(limit, Math.round((Date.now() - began) / 1000)));
    let correct = 0;
    for (let i = 0; i < finalTyped.length; i++) if (finalTyped[i] === text[i]) correct++;
    const acc = finalTyped.length ? (100 * correct) / finalTyped.length : 0;
    const wpm = Math.round(((correct / 5) / (secs / 60)) * 10) / 10;
    setResult({ wpm, acc: Math.round(acc * 10) / 10, correct, typed: finalTyped.length, secs });
    onDone(wpm, Math.round(acc));
    const r = await saveDrill({ kind: 'typing', score: correct, total: Math.max(1, finalTyped.length), wpm, accuracy: acc, secs });
    setSaved(r.ok ? 'Saved' : r.error);
  }, [limit, text, onDone]);

  useEffect(() => {
    if (startedAt === null || result) return;
    const id = setInterval(() => {
      const remaining = Math.max(0, limit - Math.floor((Date.now() - startedAt) / 1000));
      setLeft(remaining);
      if (remaining === 0) void finish(typed, startedAt);
    }, 250);
    return () => clearInterval(id);
  }, [startedAt, result, limit, typed, finish]);

  const onChange = (v: string) => {
    if (result) return;
    let began = startedAt;
    if (began === null) { began = Date.now(); setStartedAt(began); }
    const next = v.slice(0, text.length);
    setTyped(next);
    if (next.length >= text.length) void finish(next, began);
  };

  const chars = useMemo(
    () => text.split('').map((c, i) => {
      const t = typed[i];
      const cls = i === typed.length ? 'cur' : t === undefined ? '' : t === c ? 'ok' : 'bad';
      return <span key={i} className={cls}>{c}</span>;
    }),
    [text, typed],
  );

  return (
    <div>
      <div className="drill-bar">
        <label>Time{' '}
          <select value={limit} disabled={startedAt !== null && !result} onChange={(e) => { const n = Number(e.target.value); setLimit(n); fresh(n); }}>
            <option value={30}>30 seconds</option><option value={60}>1 minute</option><option value={120}>2 minutes</option>
          </select>
        </label>
        <b className="drill-timer" aria-live="off">{left}s</b>
        <button className="btn secondary" type="button" onClick={() => fresh()}>New passage</button>
      </div>
      <div className="typing-text" translate="no" aria-label="Passage to type" onClick={() => ref.current?.focus()}>{chars}</div>
      <textarea ref={ref} className="typing-input" value={typed} onChange={(e) => onChange(e.target.value)} disabled={!!result} placeholder="Start typing here to begin the timer" aria-label="Type the passage here" spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" rows={3} />
      {result && (
        <div className="drill-result" role="status">
          <div className="grid">
            <div className="card stat success"><div className="label">Speed</div><div className="value">{result.wpm}<span className="muted" style={{ fontSize: '1rem' }}> WPM</span></div></div>
            <div className="card stat"><div className="label">Accuracy</div><div className="value">{result.acc}%</div></div>
            <div className="card stat"><div className="label">Correct characters</div><div className="value">{result.correct}<span className="muted" style={{ fontSize: '1rem' }}> / {result.typed}</span></div></div>
          </div>
          <div className="muted" style={{ margin: '8px 0' }}>{saved ?? 'Saving…'} · Speed counts only correct characters (5 characters = 1 word). Many typing tests ask for about 25 to 30 WPM.</div>
          <button className="btn" type="button" onClick={() => fresh()}>Try again</button>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- typed-answer quiz (Excel, DOS) */
function TypedQuiz({ kind, items, norm, placeholder, onDone }: { kind: Kind; items: TypedItem[]; norm: (s: string) => string; placeholder: string; onDone: (pct: number) => void }) {
  const [round, setRound] = useState(0);
  const set = useMemo(() => shuffle(items).slice(0, 10), [items, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [val, setVal] = useState('');
  const [shown, setShown] = useState<null | boolean>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const t0 = useRef(Date.now());
  const item = set[i];

  const check = () => {
    if (shown !== null || !val.trim()) return;
    const ok = item.answers.map(norm).includes(norm(val));
    setShown(ok);
    if (ok) setScore((s) => s + 1);
  };
  const next = async () => {
    if (i + 1 < set.length) { setI(i + 1); setVal(''); setShown(null); return; }
    setDone(true);
    const final = score;
    onDone(Math.round((100 * final) / set.length));
    const r = await saveDrill({ kind, score: final, total: set.length, wpm: null, accuracy: (100 * final) / set.length, secs: Math.max(1, Math.round((Date.now() - t0.current) / 1000)) });
    setSaved(r.ok ? 'Saved' : r.error);
  };
  const restart = () => { setRound((r) => r + 1); setI(0); setVal(''); setShown(null); setScore(0); setDone(false); setSaved(null); t0.current = Date.now(); };

  if (done) {
    return (
      <div className="drill-result" role="status">
        <h3 style={{ margin: '0 0 6px' }}>You scored {score} of {set.length}</h3>
        <div className="muted">{saved ?? 'Saving…'}</div>
        <button className="btn" type="button" onClick={restart} style={{ marginTop: 10 }}>Another 10</button>
      </div>
    );
  }
  return (
    <div>
      <div className="muted" style={{ marginBottom: 6 }}>Question {i + 1} of {set.length}</div>
      <p style={{ fontSize: '1.05rem', margin: '0 0 10px' }}>{item.prompt}</p>
      <div className="drill-answer">
        <input value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { if (shown === null) check(); else void next(); } }} placeholder={placeholder} disabled={shown !== null} aria-label="Your answer" autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} style={{ fontFamily: 'ui-monospace, Menlo, monospace' }} />
        {shown === null ? <button className="btn" type="button" onClick={check} disabled={!val.trim()}>Check</button> : <button className="btn" type="button" onClick={() => void next()}>{i + 1 < set.length ? 'Next' : 'Finish'}</button>}
      </div>
      {shown !== null && (
        <div className={`drill-feedback ${shown ? 'ok' : 'bad'}`} role="status">
          {shown ? 'Correct.' : <>Not quite. Accepted: <code translate="no">{item.answers.join('  or  ')}</code></>}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- confused pairs: own mix-ups, all pairs, and the differences */
function PairsTab({ mixups, onDone }: { mixups: MixUp[]; onDone: (pct: number) => void }) {
  const [only, setOnly] = useState(false);
  const mine = useMemo(() => PAIRS.filter((p) => mixups.some((m) => m.a === p.a && m.b === p.b)), [mixups]);
  const makeMine = useCallback(() => pairQuiz(shuffle, mine), [mine]);
  return (
    <>
      {mixups.length > 0 && (
        <div className="mixups">
          <b>Your mix-ups</b>
          <span className="muted"> · from questions you got wrong, where you picked one of these instead of the other</span>
          <ul>
            {mixups.map((m) => <li key={m.key}><span translate="no">{m.a}</span> <span className="muted">vs</span> <span translate="no">{m.b}</span> <small className="muted">{m.times}×</small></li>)}
          </ul>
          <div className="chips" role="group" aria-label="Which pairs">
            <button type="button" className={`chip${only ? ' on' : ''}`} aria-pressed={only} onClick={() => setOnly(true)}>Practise my mix-ups</button>
            <button type="button" className={`chip${!only ? ' on' : ''}`} aria-pressed={!only} onClick={() => setOnly(false)}>All pairs</button>
          </div>
        </div>
      )}
      {only ? <ChoiceQuiz key="pairs-mine" kind="pairs" make={makeMine} onDone={onDone} /> : <ChoiceQuiz key="pairs" kind="pairs" make={pairs} onDone={onDone} />}
      <details className="pair-diffs">
        <summary>All differences ({PAIRS.length} pairs)</summary>
        <div className="pair-list">
          {PAIRS.map((p) => (
            <div key={`${p.a}|${p.b}`} className="pair-row">
              <div><b translate="no">{p.a}</b><span>{p.clueA}</span></div>
              <div><b translate="no">{p.b}</b><span>{p.clueB}</span></div>
            </div>
          ))}
        </div>
      </details>
    </>
  );
}

/* ---------------------------------------------------------------- multiple-choice quiz (pairs, menus, shortcuts) */
// Questions are made in the browser after the page loads, because their order is random.
function ChoiceQuiz({ kind, make, onDone }: { kind: Kind; make: () => Choice[]; onDone: (pct: number) => void }) {
  const [set, setSet] = useState<Choice[]>([]);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const t0 = useRef(0);
  const restart = useCallback(() => { setSet(make().slice(0, 10)); setI(0); setPick(null); setScore(0); setDone(false); setSaved(null); t0.current = Date.now(); }, [make]);
  useEffect(() => { restart(); }, [restart]);
  const q = set[i];

  const choose = (n: number) => {
    if (pick !== null) return;
    setPick(n);
    if (n === q.correct) setScore((s) => s + 1);
  };
  const next = async () => {
    if (i + 1 < set.length) { setI(i + 1); setPick(null); return; }
    setDone(true);
    onDone(Math.round((100 * score) / set.length));
    const r = await saveDrill({ kind, score, total: set.length, wpm: null, accuracy: (100 * score) / set.length, secs: Math.max(1, Math.round((Date.now() - t0.current) / 1000)) });
    setSaved(r.ok ? 'Saved' : r.error);
  };

  if (!q) return <div style={{ minHeight: 220 }} />;
  if (done) return <Done title={`You scored ${score} of ${set.length}`} saved={saved} again="Another 10" onAgain={restart} />;
  return (
    <div>
      <div className="muted" style={{ marginBottom: 6 }}>Question {i + 1} of {set.length}</div>
      <p className="drill-q">{q.prompt}</p>
      <div className="drill-options" translate="no">
        {q.options.map((o, n) => (
          <button key={o} type="button" className={`drill-opt${pick !== null ? (n === q.correct ? ' right' : n === pick ? ' wrong' : '') : ''}`} onClick={() => choose(n)} disabled={pick !== null}>{o}</button>
        ))}
      </div>
      {pick !== null && (
        <div className={`drill-feedback ${pick === q.correct ? 'ok' : 'bad'}`} role="status">
          {pick === q.correct ? 'Correct.' : `Not quite. It is ${q.options[q.correct]}.`}{q.why ? ` ${q.why}.` : ''}
        </div>
      )}
      {pick !== null && <button className="btn" type="button" onClick={() => void next()} style={{ marginTop: 12 }} autoFocus>{i + 1 < set.length ? 'Next' : 'Finish'}</button>}
    </div>
  );
}

function Done({ title, saved, again, onAgain, children }: { title: string; saved: string | null; again: string; onAgain: () => void; children?: ReactNode }) {
  return (
    <div className="drill-result" role="status">
      <h3 style={{ margin: '0 0 6px' }}>{title}</h3>
      {children}
      <div className="muted">{saved ?? 'Saving…'}</div>
      <button className="btn" type="button" onClick={onAgain} style={{ marginTop: 10 }}>{again}</button>
    </div>
  );
}

/* ---------------------------------------------------------------- 60 seconds against the clock (full forms, speed drill) */
const SPRINT_SECS = 60;
function Sprint({ kind, make, onDone }: { kind: Kind; make: () => Choice[]; onDone: (pct: number, top: number) => void }) {
  const [set, setSet] = useState<Choice[]>([]);
  const [n, setN] = useState(0);
  const [right, setRight] = useState(0);
  const [missed, setMissed] = useState<{ short: string; full: string }[]>([]);
  const [left, setLeft] = useState(SPRINT_SECS);
  const [stage, setStage] = useState<'ready' | 'on' | 'done'>('ready');
  const [saved, setSaved] = useState<string | null>(null);
  const [last, setLast] = useState<{ ok: boolean; answer: string } | null>(null);
  const ends = useRef(0);

  const begin = () => { setSet(make()); setN(0); setRight(0); setMissed([]); setLeft(SPRINT_SECS); setSaved(null); setLast(null); ends.current = Date.now() + SPRINT_SECS * 1000; setStage('on'); };
  useEffect(() => {
    if (stage !== 'on') return;
    const id = setInterval(() => {
      const s = Math.max(0, Math.ceil((ends.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) setStage('done');
    }, 200);
    return () => clearInterval(id);
  }, [stage]);
  useEffect(() => {
    if (stage !== 'done' || n === 0) return;
    onDone(Math.round((100 * right) / n), right);
    saveDrill({ kind, score: right, total: n, wpm: null, accuracy: (100 * right) / n, secs: SPRINT_SECS }).then((r) => setSaved(r.ok ? 'Saved' : r.error), () => setSaved('Not saved'));
    // Runs once, when the clock stops.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  if (stage === 'ready') return <button className="btn" type="button" onClick={begin}>Start 60 seconds</button>;
  if (stage === 'done') {
    return (
      <Done title={`${right} right out of ${n}`} saved={n === 0 ? 'No answers' : saved} again="Go again" onAgain={begin}>
        {missed.length > 0 && <ul className="drill-missed">{missed.map((m) => <li key={m.short}><b>{m.short}</b> {m.full}</li>)}</ul>}
      </Done>
    );
  }
  return <SprintRound q={set[n]} left={left} right={right} last={last} onChoose={(k) => {
    const q = set[n];
    const ok = k === q.correct;
    if (ok) setRight((r) => r + 1); else setMissed((l) => [...l, { short: q.prompt, full: q.options[q.correct] }]);
    setLast({ ok, answer: q.options[q.correct] });
    if (n + 1 >= set.length) { setN(n + 1); setStage('done'); } else setN(n + 1);
  }} />;
}

function SprintRound({ q, left, right, last, onChoose }: { q: Choice; left: number; right: number; last: { ok: boolean; answer: string } | null; onChoose: (k: number) => void }) {
  // Keys 1 to 4 answer, for speed on a computer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = Number(e.key) - 1;
      if (k >= 0 && k < q.options.length) { e.preventDefault(); onChoose(k); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [q, onChoose]);
  return (
    <div>
      <div className="drill-bar"><b className="drill-timer" aria-live="off">{left}s</b><span className="muted">{right} right</span>
        {last && <span className={`drill-last ${last.ok ? 'ok' : 'bad'}`} role="status">{last.ok ? '✓ Correct' : <>✗ It was <b translate="no">{last.answer}</b></>}</span>}
      </div>
      <p className="drill-q" translate="no"><b>{q.prompt}</b></p>
      <div className="drill-options" translate="no">{q.options.map((o, k) => <button key={o} type="button" className="drill-opt" onClick={() => onChoose(k)}><span className="drill-key" aria-hidden="true">{k + 1}</span>{o}</button>)}</div>
    </div>
  );
}

/* ---------------------------------------------------------------- press the real shortcut */
function PressKeys({ onDone }: { onDone: (pct: number) => void }) {
  const [set, setSet] = useState<typeof KEYS>([]);
  const [i, setI] = useState(0);
  const [got, setGot] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const t0 = useRef(0);
  const restart = useCallback(() => { setSet(shuffle(KEYS).slice(0, 10)); setI(0); setGot(null); setScore(0); setDone(false); setSaved(null); t0.current = Date.now(); }, []);
  useEffect(() => { restart(); }, [restart]);
  const q = set[i];
  const right = !!q && got === q.keys;

  const next = useCallback(() => {
    if (i + 1 < set.length) { setI(i + 1); setGot(null); return; }
    setDone(true);
    const pct = (100 * score) / set.length;
    onDone(Math.round(pct));
    saveDrill({ kind: 'keys', score, total: set.length, wpm: null, accuracy: pct, secs: Math.max(1, Math.round((Date.now() - t0.current) / 1000)) }).then((r) => setSaved(r.ok ? 'Saved' : r.error), () => setSaved('Not saved'));
  }, [i, set.length, score, onDone]);

  useEffect(() => {
    if (!q || done) return;
    const onKey = (e: KeyboardEvent) => {
      const combo = comboOf(e);
      if (!combo || combo === 'Tab' || combo === 'Shift+Tab') return;
      if (got !== null) { if (combo === 'Enter') { e.preventDefault(); next(); } return; }
      if (combo === 'Enter' || combo === 'Escape') return;
      e.preventDefault(); // stops the browser from printing, saving or reloading
      setGot(combo);
      if (combo === q.keys) setScore((s) => s + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [q, got, done, next]);

  if (!q) return <div style={{ minHeight: 160 }} />;
  if (done) return <Done title={`You pressed ${score} of ${set.length} correctly`} saved={saved} again="Another 10" onAgain={restart} />;
  return (
    <div>
      <div className="muted" style={{ marginBottom: 6 }}>Shortcut {i + 1} of {set.length}</div>
      <p className="drill-q"><b>{q.what}</b></p>
      <div className={`key-box${got ? (right ? ' ok' : ' bad') : ''}`} role="status" translate="no">{got ? got.replaceAll('+', ' + ') : 'Press the keys now'}</div>
      {got !== null && <p>{right ? 'Correct.' : <>The shortcut is <b translate="no">{q.keys.replaceAll('+', ' + ')}</b>.</>}</p>}
      <div className="drill-bar" style={{ marginTop: 12 }}>
        {got === null
          ? <button className="btn secondary" type="button" onClick={() => setGot('No answer')}>Show me</button>
          : <button className="btn" type="button" onClick={next}>{i + 1 < set.length ? 'Next (Enter)' : 'Finish'}</button>}
      </div>
      <p className="muted key-note">This trainer needs a real keyboard. On a phone, use “Pick the shortcut” instead.</p>
    </div>
  );
}
