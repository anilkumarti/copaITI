'use client';

import { useEffect, useMemo, useState } from 'react';
import { DEVICES, DEVICE_TASKS, EMAIL_PATH, JOURNEY, OSI_LAYERS, PORT_CARDS, PROTO_TASKS, SECURE_PAIRS, TCP_UDP, parseSubnet, type NoteToolName, type Walkthrough } from '@/lib/netTools';
import './note-tools.css';

// Small interactive tools that a note places with a {{tool:name}} line. All work on this device; nothing is saved.

export default function NoteTool({ name }: { name: NoteToolName }) {
  if (name === 'subnet') return <SubnetCalc />;
  if (name === 'osi') return <OsiStack />;
  if (name === 'ports') return <PortCards />;
  if (name === 'journey') return <Walk w={JOURNEY} />;
  if (name === 'email') return <Walk w={EMAIL_PATH} />;
  if (name === 'pick') return <Drill title="Which protocol does this job?" items={PICK_ITEMS} shuffleOptions />;
  if (name === 'tcpudp') return <TcpUdp />;
  return <DevicePicker />;
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="nt" aria-label={title}>
      <div className="nt-title">{title}</div>
      {children}
    </section>
  );
}

const EXAMPLES = ['192.168.5.70/26', '172.16.45.200/27', '10.1.1.130/25', '192.168.1.10'];

function SubnetCalc() {
  const [text, setText] = useState(EXAMPLES[0]);
  const r = useMemo(() => parseSubnet(text), [text]);
  return (
    <Box title="Subnet calculator">
      <label className="nt-label" htmlFor="nt-ip">IP address with /prefix or mask</label>
      <input id="nt-ip" className="nt-input" value={text} onChange={(e) => setText(e.target.value)} inputMode="decimal" autoComplete="off" spellCheck={false} />
      <div className="nt-chips">
        {EXAMPLES.map((x) => <button key={x} type="button" className={`nt-chip${x === text ? ' on' : ''}`} onClick={() => setText(x)}>{x}</button>)}
      </div>
      <div aria-live="polite">
        {'error' in r ? <p className="nt-error">{r.error}</p> : (
          <>
            <dl className="nt-grid">
              <div><dt>Class</dt><dd>{r.cls}</dd></div>
              <div><dt>Type</dt><dd>{r.scope}</dd></div>
              <div><dt>Mask</dt><dd>{r.mask} (/{r.prefix})</dd></div>
              <div><dt>Network</dt><dd>{r.network}</dd></div>
              <div><dt>Broadcast</dt><dd>{r.prefix >= 31 ? 'none' : r.broadcast}</dd></div>
              <div><dt>Usable hosts</dt><dd>{r.first} – {r.last}</dd></div>
              <div><dt>Host count</dt><dd>{r.usable.toLocaleString('en-IN')}</dd></div>
              <div><dt>Wildcard</dt><dd>{r.wildcard}</dd></div>
            </dl>
            <div className="nt-steps">
              <b>Working:</b>
              <ol>
                <li>Host bits = 32 − {r.prefix} = {32 - r.prefix}.</li>
                <li>{r.prefix >= 31 ? `A /${r.prefix} is a special case: ${r.usable} address${r.usable > 1 ? 'es' : ''}, no network or broadcast to remove.` : `Usable hosts = 2^${32 - r.prefix} − 2 = ${r.total.toLocaleString('en-IN')} − 2 = ${r.usable.toLocaleString('en-IN')}.`}</li>
                {r.block > 0 && <li>Block size in octet {r.blockOctet} = 256 − {256 - r.block} = {r.block}; networks start at 0, {r.block}, {r.block * 2}…</li>}
                <li>Network = host bits all 0 → {r.network}; broadcast = host bits all 1 → {r.broadcast}.</li>
              </ol>
              <div className="nt-bin">Mask in binary: <code>{r.binaryMask}</code></div>
            </div>
          </>
        )}
      </div>
    </Box>
  );
}

function OsiStack() {
  const [open, setOpen] = useState<number | null>(4);
  const [shown, setShown] = useState(false);
  const layer = OSI_LAYERS.find((l) => l.n === open);
  return (
    <Box title="OSI layers: tap a layer">
      <div className="nt-osi">
        <div className="nt-stack" role="group" aria-label="OSI layers, 7 at the top">
          {OSI_LAYERS.map((l) => (
            <button key={l.n} type="button" className={`nt-layer l${l.n}${open === l.n ? ' on' : ''}`} aria-pressed={open === l.n}
              onClick={() => { setOpen(l.n); setShown(false); }}>
              <span className="nt-layer-n">{l.n}</span><span>{l.name}</span><span className="nt-layer-pdu">{l.pdu.split(' ')[0]}</span>
            </button>
          ))}
        </div>
        {layer && (
          <div className="nt-detail" aria-live="polite">
            <h4>{layer.n}. {layer.name} layer</h4>
            <p>{layer.job}.</p>
            <dl className="nt-grid one">
              <div><dt>Data unit (PDU)</dt><dd>{layer.pdu}</dd></div>
              <div><dt>Devices</dt><dd>{layer.devices}</dd></div>
              <div><dt>Protocols</dt><dd>{layer.protocols}</dd></div>
              <div><dt>TCP/IP layer</dt><dd>{layer.tcpip}</dd></div>
            </dl>
            <div className="nt-ask">
              <span>Exam asks: {layer.ask}</span>
              {shown ? <b> {layer.answer}</b> : <button type="button" className="btn secondary nt-small" onClick={() => setShown(true)}>Show answer</button>}
            </div>
          </div>
        )}
      </div>
      <p className="nt-hint">Bottom to top: <b>P</b>lease <b>D</b>o <b>N</b>ot <b>T</b>hrow <b>S</b>ausage <b>P</b>izza <b>A</b>way.</p>
    </Box>
  );
}

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

function PortCards() {
  const [byPort, setByPort] = useState(true);
  const [deck, setDeck] = useState(() => PORT_CARDS.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [again, setAgain] = useState<number[]>([]);
  const done = pos >= deck.length;
  const card = done ? null : PORT_CARDS[deck[pos]];
  const next = (gotIt: boolean) => {
    if (gotIt) setKnown((k) => k + 1); else setAgain((a) => [...a, deck[pos]]);
    setPos((p) => p + 1); setFlipped(false);
  };
  const restart = (cards: number[]) => { setDeck(shuffle(cards)); setPos(0); setKnown(0); setAgain([]); setFlipped(false); };
  return (
    <Box title="Port flashcards">
      <div className="nt-row">
        <div className="nt-seg" role="group" aria-label="Card direction">
          <button type="button" className={byPort ? 'on' : ''} aria-pressed={byPort} onClick={() => { setByPort(true); setFlipped(false); }}>Port → name</button>
          <button type="button" className={!byPort ? 'on' : ''} aria-pressed={!byPort} onClick={() => { setByPort(false); setFlipped(false); }}>Name → port</button>
        </div>
        <button type="button" className="btn secondary nt-small" onClick={() => restart(PORT_CARDS.map((_, i) => i))}>Shuffle</button>
      </div>
      {card ? (
        <>
          <button type="button" className={`nt-card${flipped ? ' flipped' : ''}`} onClick={() => setFlipped((f) => !f)} aria-live="polite">
            {!flipped ? (
              <><span className="nt-card-big">{byPort ? `Port ${card.port}` : card.name}</span><span className="nt-card-sub">{byPort ? 'Which protocol?' : 'Which port?'} Tap to turn over.</span></>
            ) : (
              <><span className="nt-card-big">{byPort ? card.name : `Port ${card.port}`}</span><span className="nt-card-sub">{card.full} · {card.transport} · {card.use}</span></>
            )}
          </button>
          <div className="nt-row">
            <span className="muted">Card {pos + 1} of {deck.length} · known {known}</span>
            {flipped && (
              <span className="nt-row gap">
                <button type="button" className="btn secondary nt-small" onClick={() => next(false)}>Again</button>
                <button type="button" className="btn nt-small" onClick={() => next(true)}>Got it</button>
              </span>
            )}
          </div>
        </>
      ) : (
        <div className="nt-done" aria-live="polite">
          <b>You knew {known} of {deck.length}.</b>
          <span className="nt-row gap">
            {again.length > 0 && <button type="button" className="btn nt-small" onClick={() => restart(again)}>Practise the {again.length} missed</button>}
            <button type="button" className="btn secondary nt-small" onClick={() => restart(PORT_CARDS.map((_, i) => i))}>Start again</button>
          </span>
        </div>
      )}
    </Box>
  );
}

function DevicePicker() {
  const [order, setOrder] = useState(() => DEVICE_TASKS.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const done = pos >= order.length;
  const task = done ? null : DEVICE_TASKS[order[pos]];
  const choose = (d: string) => { if (pick || !task) return; setPick(d); if (d === task.answer) setScore((s) => s + 1); };
  const restart = () => { setOrder(shuffle(DEVICE_TASKS.map((_, i) => i))); setPos(0); setPick(null); setScore(0); };
  return (
    <Box title="Which device does this job?">
      {task ? (
        <>
          <p className="nt-job"><span className="muted">{pos + 1} / {order.length}</span> {task.job}</p>
          <div className="nt-devices">
            {DEVICES.map((d) => {
              const state = !pick ? '' : d === task.answer ? 'right' : d === pick ? 'wrong' : 'dim';
              return <button key={d} type="button" className={`nq-opt ${state}`} disabled={!!pick} onClick={() => choose(d)}>{state === 'right' ? '✓ ' : state === 'wrong' ? '✗ ' : ''}{d}</button>;
            })}
          </div>
          <div aria-live="polite">
            {pick && (
              <p className={`nq-result ${pick === task.answer ? 'right' : 'wrong'}`}>
                <b>{pick === task.answer ? 'Correct.' : `It is the ${task.answer.toLowerCase()}.`}</b> {task.why}{' '}
                <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button>
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="nt-done" aria-live="polite">
          <b>You got {score} of {order.length}.</b>
          <button type="button" className="btn secondary nt-small" onClick={restart}>Try again, shuffled</button>
        </div>
      )}
    </Box>
  );
}

// ---------- Step-by-step walkthrough ----------
function Walk({ w }: { w: Walkthrough }) {
  const [mode, setMode] = useState(0);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const steps = w.modes[mode].steps;
  const step = steps[Math.min(at, steps.length - 1)];
  const last = at >= steps.length - 1;
  useEffect(() => {
    if (!playing) return;
    if (last) { setPlaying(false); return; }
    const t = setTimeout(() => setAt((a) => a + 1), 4000);
    return () => clearTimeout(t);
  }, [playing, at, last]);
  const pickMode = (m: number) => { setMode(m); setAt(0); setPlaying(false); };
  return (
    <Box title={w.title}>
      <div className="nt-row">
        <div className="nt-seg" role="group" aria-label="Version">
          {w.modes.map((m, i) => <button key={m.label} type="button" className={i === mode ? 'on' : ''} aria-pressed={i === mode} onClick={() => pickMode(i)}>{m.label}</button>)}
        </div>
        <button type="button" className="btn secondary nt-small" onClick={() => { if (last) setAt(0); setPlaying((p) => !p); }}>{playing ? 'Pause' : last ? 'Play again' : 'Play'}</button>
      </div>
      <ol className="nt-places" aria-label="Where the data goes">
        {w.places.map((p, i) => <li key={p} className={i === step.from ? 'from' : i === step.to ? 'to' : ''}>{p}</li>)}
      </ol>
      <div className="nt-walk" aria-live="polite">
        <h4 className="nt-walk-h"><span className="muted">Step {at + 1} of {steps.length}</span> {step.title}</h4>
        <div className="nt-tags">
          <span className="nt-tag strong">{step.proto}</span>
          {step.port && step.port !== 'none' && <span className="nt-tag">Port {step.port}</span>}
          <span className="nt-tag">{step.transport === 'none' ? 'No TCP/UDP' : step.transport}</span>
          <span className="nt-tag">{step.layer}</span>
        </div>
        <ol className="nt-says">
          {step.says.map((m) => {
            const back = m.startsWith('< ');
            const [a, b] = back ? [step.to, step.from] : [step.from, step.to];
            return <li key={m} className={back ? 'back' : ''}><span className="nt-says-dir">{w.places[a]} → {w.places[b]}</span><code>{back ? m.slice(2) : m}</code></li>;
          })}
        </ol>
        <p className="nt-walk-why">{step.why}</p>
        {step.tip && <p className="nt-hint"><b>Remember:</b> {step.tip}</p>}
      </div>
      <div className="nt-row">
        <button type="button" className="btn secondary nt-small" disabled={at === 0} onClick={() => { setPlaying(false); setAt((a) => a - 1); }}>← Back</button>
        <div className="nt-dots" aria-hidden="true">{steps.map((s, i) => <span key={i} className={i === at ? 'on' : i < at ? 'done' : ''} />)}</div>
        <button type="button" className="btn nt-small" disabled={last} onClick={() => { setPlaying(false); setAt((a) => a + 1); }}>Next →</button>
      </div>
    </Box>
  );
}

// ---------- A short multiple-choice drill ----------
type DrillItem = { prompt: string; options: string[]; answer: string; why: string };
const PICK_ITEMS: DrillItem[] = PROTO_TASKS.map((t) => ({ prompt: t.job, options: t.options, answer: t.answer, why: t.why }));

function Drill({ title, items, shuffleOptions = false }: { title: string; items: DrillItem[]; shuffleOptions?: boolean }) {
  const fresh = () => shuffle(items.map((_, i) => i));
  const [order, setOrder] = useState(() => items.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [missed, setMissed] = useState<number[]>([]);
  const done = pos >= order.length;
  const item = done ? null : items[order[pos]];
  // Options are shuffled after the first render, so the server and browser HTML match.
  const [shuffled, setShuffled] = useState<string[] | null>(null);
  useEffect(() => { setShuffled(item && shuffleOptions ? shuffle(item.options) : null); }, [item, shuffleOptions]);
  const options = (shuffled && item && shuffled.length === item.options.length && shuffled.every((o) => item.options.includes(o))) ? shuffled : item?.options ?? [];
  const choose = (o: string) => { if (pick || !item) return; setPick(o); if (o !== item.answer) setMissed((m) => [...m, order[pos]]); };
  const start = (list: number[]) => { setOrder(list); setPos(0); setPick(null); setMissed([]); };
  return (
    <Box title={title}>
      {item ? (
        <>
          <p className="nt-job"><span className="muted">{pos + 1} / {order.length}</span> {item.prompt}</p>
          <div className={`nt-devices${options.length === 2 ? ' two' : ''}`}>
            {options.map((o) => {
              const state = !pick ? '' : o === item.answer ? 'right' : o === pick ? 'wrong' : 'dim';
              return <button key={o} type="button" className={`nq-opt ${state}`} disabled={!!pick} onClick={() => choose(o)}>{state === 'right' ? '✓ ' : state === 'wrong' ? '✗ ' : ''}{o}</button>;
            })}
          </div>
          <div aria-live="polite">
            {pick && (
              <p className={`nq-result ${pick === item.answer ? 'right' : 'wrong'}`}>
                <b>{pick === item.answer ? 'Correct.' : `It is ${item.answer}.`}</b> {item.why}{' '}
                <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button>
              </p>
            )}
          </div>
        </>
      ) : (
        <div aria-live="polite">
          <div className="nt-done">
            <b>You got {order.length - missed.length} of {order.length}.</b>
            <span className="nt-row gap">
              {missed.length > 0 && <button type="button" className="btn nt-small" onClick={() => start(shuffle(missed))}>Retry the {missed.length} missed</button>}
              <button type="button" className="btn secondary nt-small" onClick={() => start(fresh())}>Try all again, shuffled</button>
            </span>
          </div>
          {missed.length > 0 && (
            <ul className="nt-missed">{missed.map((i) => <li key={i}>{items[i].prompt} <b>{items[i].answer}</b></li>)}</ul>
          )}
        </div>
      )}
    </Box>
  );
}

const TCP_UDP_ITEMS: DrillItem[] = TCP_UDP.map((t) => ({ prompt: t.app, options: ['TCP', 'UDP'], answer: t.answer, why: t.why }));
const SECURE_ITEMS: DrillItem[] = SECURE_PAIRS.map((p, i) => ({
  prompt: `${p.plain} (port ${p.plainPort}) is not encrypted. What is its secure version?`,
  options: [p.secure, ...SECURE_PAIRS.filter((_, j) => j !== i).map((q) => q.secure).slice(i % 3, (i % 3) + 3)],
  answer: p.secure,
  why: `${p.secure} uses port ${p.securePort}. ${p.note}`,
}));

function TcpUdp() {
  const [part, setPart] = useState<'tcp' | 'secure'>('tcp');
  return (
    <div>
      <div className="nt-seg nt-switch" role="group" aria-label="Drill">
        <button type="button" className={part === 'tcp' ? 'on' : ''} aria-pressed={part === 'tcp'} onClick={() => setPart('tcp')}>TCP or UDP?</button>
        <button type="button" className={part === 'secure' ? 'on' : ''} aria-pressed={part === 'secure'} onClick={() => setPart('secure')}>Secure versions</button>
      </div>
      {part === 'tcp'
        ? <Drill key="tcp" title="Does this app use TCP or UDP?" items={TCP_UDP_ITEMS} />
        : <Drill key="secure" title="Match each protocol to its secure version" items={SECURE_ITEMS} shuffleOptions />}
    </div>
  );
}
