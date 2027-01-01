'use client';

// Ports in pictures ({{tool:portpics}}): a building with a door per port, everyday screens to tap,
// and diagrams to label. The protocol icons come from ProtoIcon, the facts from lib/netTools.ts.
import { useEffect, useMemo, useRef, useState } from 'react';
import { DOORS, LABEL_DIAGRAMS, PORT_CARDS, SCREENS, labelBank, type Door } from '@/lib/netTools';
import ProtoIcon from './ProtoIcon';

const cardOf = (name: string) => PORT_CARDS.find((c) => c.name === name);
function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

export function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="nt" aria-label={title}><div className="nt-title">{title}</div>{children}</section>;
}

export default function PortPics() {
  const parts: [string, React.ReactNode][] = [['Port building', <PortBuilding key="b" />], ['Spot it on screen', <SpotIt key="s" />], ['Label it', <LabelIt key="l" />]];
  const [at, setAt] = useState(0);
  return (
    <div>
      <div className="nt-seg nt-switch" role="group" aria-label="Choose a picture tool">
        {parts.map(([label], i) => <button key={label} type="button" className={i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => setAt(i)}>{label}</button>)}
      </div>
      {parts[at][1]}
    </div>
  );
}

// ---------- 1. Port building ----------
type DoorQ = { kind: 'find'; door: Door } | { kind: 'number'; door: Door; options: string[] };
const mainPort = (d: Door) => d.port.split(/,\s*/)[0];
function doorQuestions(): DoorQ[] {
  return shuffle(DOORS).slice(0, 10).map((door, i) => i % 2 === 0
    ? { kind: 'find', door }
    : { kind: 'number', door, options: shuffle([mainPort(door), ...shuffle(DOORS.filter((d) => d !== door)).slice(0, 3).map(mainPort)]) });
}

function DoorButton({ d, open, hideNumber, state, onClick }: { d: Door; open: boolean; hideNumber?: boolean; state?: string; onClick: () => void }) {
  return (
    <button type="button" className={`pp-door${open ? ' open' : ''}${state ? ` ${state}` : ''}`} aria-pressed={open} onClick={onClick}
      aria-label={hideNumber ? `Door with ${d.picture.toLowerCase()}` : `Door ${d.port}: ${d.name}`}>
      <span className="pp-door-plate">{hideNumber ? '?' : mainPort(d)}</span>
      <ProtoIcon name={d.name} size={30} />
      <span className="pp-door-name">{hideNumber ? '\u00a0' : d.name}</span>
    </button>
  );
}

function PortBuilding() {
  const [quiz, setQuiz] = useState(false);
  const [open, setOpen] = useState<string>('SMTP');
  const detail = useRef<HTMLDivElement>(null);
  // On a phone the story sits below the doors: bring it into view when a door is tapped.
  const openDoor = (name: string) => { setOpen(name); requestAnimationFrame(() => detail.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); };
  const [qs, setQs] = useState<DoorQ[]>([]);
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const startQuiz = () => { setQs(doorQuestions()); setPos(0); setPick(null); setRight(0); setQuiz(true); };
  const d = DOORS.find((x) => x.name === open)!;
  const card = cardOf(d.name);
  const q = quiz ? qs[pos] : null;
  const answerOf = (x: DoorQ) => (x.kind === 'find' ? x.door.name : mainPort(x.door));
  const choose = (v: string) => { if (pick || !q) return; setPick(v); if (v === answerOf(q)) setRight((n) => n + 1); };
  return (
    <Box title="The port building: one door per protocol">
      <div className="nt-row">
        <div className="nt-seg" role="group" aria-label="Mode">
          <button type="button" className={!quiz ? 'on' : ''} aria-pressed={!quiz} onClick={() => setQuiz(false)}>Walk around</button>
          <button type="button" className={quiz ? 'on' : ''} aria-pressed={quiz} onClick={startQuiz}>Test me</button>
        </div>
      </div>
      {!quiz ? (
        <>
          <div className="pp-building">
            <div className="pp-roof">SERVER · doors 0 to 65535</div>
            <div className="pp-doors">
              {DOORS.map((x) => <DoorButton key={x.name} d={x} open={x.name === open} onClick={() => openDoor(x.name)} />)}
            </div>
          </div>
          <div className="pp-detail" aria-live="polite" ref={detail}>
            <div className="pp-detail-head"><ProtoIcon name={d.name} size={40} /><div><b>{d.name} · door {d.port}</b><span className="muted">{card?.full} · {card?.transport}</span></div></div>
            <p><b>Picture:</b> {d.picture}. {d.story}</p>
          </div>
          <p className="nt-hint">A green padlock marks the encrypted protocols; a red open padlock marks the plain-text ones.</p>
        </>
      ) : q ? (
        <>
          <p className="nt-job"><span className="muted">{pos + 1} / {qs.length}</span> {q.kind === 'find' ? <>Tap the door for: <b>{cardOf(q.door.name)?.use}</b></> : <>What number is on this door?</>}</p>
          {q.kind === 'find' ? (
            <div className="pp-building"><div className="pp-doors">
              {DOORS.map((x) => {
                const state = !pick ? '' : x.name === q.door.name ? 'right' : x.name === pick ? 'wrong' : 'dim';
                return <DoorButton key={x.name} d={x} open={false} hideNumber={!pick} state={state} onClick={() => choose(x.name)} />;
              })}
            </div></div>
          ) : (
            <>
              <div className="pp-one-door"><DoorButton d={q.door} open={false} hideNumber onClick={() => undefined} /><span>{q.door.picture}</span></div>
              <div className="nt-devices">
                {q.options.map((o) => {
                  const state = !pick ? '' : o === mainPort(q.door) ? 'right' : o === pick ? 'wrong' : 'dim';
                  return <button key={o} type="button" className={`nq-opt ${state}`} disabled={!!pick} onClick={() => choose(o)}>{state === 'right' ? '✓ ' : state === 'wrong' ? '✗ ' : ''}{o}</button>;
                })}
              </div>
            </>
          )}
          <div aria-live="polite">
            {pick && (
              <p className={`nq-result ${pick === answerOf(q) ? 'right' : 'wrong'}`}>
                <b>{pick === answerOf(q) ? 'Correct.' : `It is door ${q.door.port}, ${q.door.name}.`}</b> {q.door.story}{' '}
                <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button>
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="nt-done" aria-live="polite">
          <b>{right} of {qs.length} doors right.</b>
          <span className="nt-row gap">
            <button type="button" className="btn nt-small" onClick={startQuiz}>Test again</button>
            <button type="button" className="btn secondary nt-small" onClick={() => setQuiz(false)}>Walk around</button>
          </span>
        </div>
      )}
    </Box>
  );
}

// ---------- 2. Spot it on screen ----------
// Shared with the hardware tools: drawn screens where one part answers each question.
export type QuizPart = { id: string; label?: string; value: string; kind?: string; on?: boolean };
export type QuizScreen = { id: string; title: string; rows: QuizPart[][]; asks: { q: string; answer: string; why: string }[] };

function Part({ p, state, onTap }: { p: QuizPart; state: string; onTap: () => void }) {
  const kind = p.kind ?? 'text';
  const pct = kind === 'meter' ? Math.min(100, Math.max(0, parseInt(p.value, 10) || 0)) : 0;
  return (
    <button type="button" className={`pp-part ${kind} ${state}`} onClick={onTap}>
      {p.label && <span className="pp-part-label">{p.label}</span>}
      <span className="pp-part-value">
        {kind === 'radio' && <span className={`pp-radio${p.on || p.id === 'ssh' ? ' on' : ''}`} aria-hidden="true" />}
        {kind === 'on' && <span className={`pp-toggle${p.on === false ? ' off' : ''}`} aria-hidden="true" />}
        {kind === 'warn' && <svg width="16" height="15" viewBox="0 0 16 15" aria-label="Warning"><path d="M8 1l7 13H1z" fill="#facc15" stroke="#a16207" /><path d="M8 5.5v4M8 11.5v.5" stroke="#000" strokeWidth="1.6" strokeLinecap="round" /></svg>}
        {kind === 'meter' && <span className="pp-meter" aria-hidden="true"><i style={{ width: `${pct}%` }} className={pct >= 90 ? 'high' : ''} /></span>}
        {kind === 'lock' ? <svg width="16" height="18" viewBox="0 0 16 18" aria-label="Padlock"><rect x="2" y="8" width="12" height="9" rx="2" fill="#15803d" /><path d="M4.5 8V5.5a3.5 3.5 0 0 1 7 0V8" fill="none" stroke="#15803d" strokeWidth="2" /></svg> : p.value}
      </span>
    </button>
  );
}

export function ScreenQuiz({ title, screens, note }: { title: string; screens: QuizScreen[]; note: string }) {
  const asks = useMemo(() => screens.flatMap((s) => s.asks.map((a) => ({ screen: s, ...a }))), [screens]);
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const done = pos >= asks.length;
  const a = done ? null : asks[pos];
  const tap = (id: string) => { if (pick || !a) return; setPick(id); if (id === a.answer) setRight((n) => n + 1); };
  return (
    <Box title={title}>
      {a ? (
        <>
          <p className="nt-job"><span className="muted">{pos + 1} / {asks.length}</span> {a.q}</p>
          <div className="pp-window">
            <div className="pp-titlebar"><span className="pp-dots" aria-hidden="true"><i /><i /><i /></span>{a.screen.title}</div>
            <div className={`pp-screen ${a.screen.id} ${a.screen.id.split('-')[0]}`}>
              {a.screen.rows.map((row, r) => (
                <div key={r} className="pp-row">
                  {row.map((p) => {
                    const state = !pick ? '' : p.id === a.answer ? 'right' : p.id === pick ? 'wrong' : '';
                    return <Part key={p.id} p={p} state={state} onTap={() => tap(p.id)} />;
                  })}
                </div>
              ))}
            </div>
          </div>
          <div aria-live="polite">
            {pick && (
              <p className={`nq-result ${pick === a.answer ? 'right' : 'wrong'}`}>
                <b>{pick === a.answer ? 'Correct.' : 'Not that one: the green part is the answer.'}</b> {a.why}{' '}
                <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button>
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="nt-done" aria-live="polite">
          <b>You spotted {right} of {asks.length}.</b>
          <button type="button" className="btn secondary nt-small" onClick={() => { setPos(0); setPick(null); setRight(0); }}>Start again</button>
        </div>
      )}
      <p className="nt-hint">{note}</p>
    </Box>
  );
}

function SpotIt() {
  return <ScreenQuiz title="Spot it on screen" screens={SCREENS} note="These are drawings of the kind of screens you will meet, not any one product." />;
}

// ---------- 3. Label the diagram ----------
function LabelIt() {
  const [di, setDi] = useState(0);
  const d = LABEL_DIAGRAMS[di];
  const bank = useMemo(() => labelBank(d), [d]);
  const [order, setOrder] = useState<number[]>(() => bank.map((_, i) => i));
  useEffect(() => { setOrder(shuffle(bank.map((_, i) => i))); }, [bank]);
  const chips = order.length === bank.length ? order : bank.map((_, i) => i); // the first render after a switch, before the shuffle
  const [placed, setPlaced] = useState<Record<number, number>>({}); // step → chip
  const [chip, setChip] = useState<number | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const used = new Set(Object.values(placed));
  const done = Object.keys(placed).length === d.steps.length;
  const pickDiagram = (i: number) => { setDi(i); setPlaced({}); setChip(null); setSlot(null); setMsg(null); setMisses(0); };
  const tryPlace = (s: number, c: number) => {
    const name = bank[c];
    if (name === d.steps[s].answer) {
      setPlaced((p) => ({ ...p, [s]: c })); setChip(null); setSlot(null);
      setMsg(`${name} fits: ${cardOf(name)?.use ?? ''}.`);
    } else {
      setMisses((m) => m + 1); setChip(null); setSlot(null);
      setMsg(`${name} does not fit there. ${name}: ${cardOf(name)?.use ?? ''}.`);
    }
  };
  const tapChip = (c: number) => { if (used.has(c)) return; if (slot !== null) tryPlace(slot, c); else setChip(c === chip ? null : c); };
  const tapSlot = (s: number) => { if (placed[s] !== undefined) return; if (chip !== null) tryPlace(s, chip); else setSlot(s === slot ? null : s); };
  return (
    <Box title="Label the diagram">
      <div className="nt-chips" aria-label="Diagram">
        {LABEL_DIAGRAMS.map((x, i) => <button key={x.id} type="button" className={`nt-chip${i === di ? ' on' : ''}`} aria-pressed={i === di} onClick={() => pickDiagram(i)}>{x.title}</button>)}
      </div>
      <p className="nt-hint">Tap a protocol, then the arrow it belongs on. {d.extra.length} of the protocols do not fit anywhere.</p>
      <div className="pp-bank" aria-label="Protocols to place">
        {chips.map((c) => (
          <button key={c} type="button" className={`pp-chip${chip === c ? ' on' : ''}${used.has(c) ? ' used' : ''}`} disabled={used.has(c)} onClick={() => tapChip(c)}>
            <ProtoIcon name={bank[c]} size={18} />{bank[c]}
          </button>
        ))}
      </div>
      <ol className="pp-flow">
        {d.steps.map((s, i) => {
          const got = placed[i] !== undefined;
          return (
            <li key={i} className="pp-step">
              <span className="pp-node">{s.from}</span>
              <button type="button" className={`pp-slot${got ? ' got' : ''}${slot === i ? ' on' : ''}`} onClick={() => tapSlot(i)} aria-label={got ? `${s.answer}, placed` : `Empty arrow: ${s.note}`}>
                <span className="pp-slot-label">{got ? <><ProtoIcon name={s.answer} size={16} />{s.answer}</> : '?'}</span>
                <span className="pp-arrow" aria-hidden="true">→</span>
              </button>
              <span className="pp-node">{s.to}</span>
              <span className="pp-note">{s.note}</span>
            </li>
          );
        })}
      </ol>
      <div aria-live="polite">
        {done ? (
          <div className="nt-done">
            <b>{misses === 0 ? 'Every arrow right first time!' : `Done, with ${misses} wrong ${misses === 1 ? 'try' : 'tries'}.`}</b>
            <span className="nt-row gap">
              <button type="button" className="btn secondary nt-small" onClick={() => pickDiagram(di)}>Again</button>
              {di < LABEL_DIAGRAMS.length - 1 && <button type="button" className="btn nt-small" onClick={() => pickDiagram(di + 1)}>Next diagram</button>}
            </span>
          </div>
        ) : msg && <p className="nt-hint">{msg}</p>}
      </div>
    </Box>
  );
}
