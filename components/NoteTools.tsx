'use client';

import { useEffect, useMemo, useState } from 'react';
import { FIREWALL_ROUNDS, PORT_HOOKS, SCANS, TWINS, cardNamedSafe, firewallVerdict, hookItems, scanLines, sprintQuestion, type SprintQ } from '@/lib/netTools';
import { DEVICES, DEVICE_TASKS, EMAIL_PATH, JOURNEY, OSI_LAYERS, PORT_CARDS, PROTO_TASKS, SECURE_PAIRS, TCP_UDP, parseSubnet, type NoteToolName, type Walkthrough } from '@/lib/netTools';
import { ASSEMBLY_ORDER, BASES, BOOT, CPU_CYCLE, FIX_TASKS, IO_ITEMS, MEMORY_ORDER, PART_TASKS, PORT_TASKS, VOLATILE_ITEMS, binaryGroups, divisionSteps, parseBase, placeValues, type Base, type HwStep, type HwWalk, type OrderTask } from '@/lib/hwTools';
import { CABLE_COMPARE, CABLE_TASKS, FIX_NET_TASKS, MOBILE_ITEMS, SHORT_RANGE_ITEMS, T568B_ORDER, TERMINAL, WIFI_ITEMS, WIFI_SECURITY_ORDER, runCommand, type TermResult, DUPLEX_ITEMS, NET_ACCESS_ITEMS, NET_MODEL_ITEMS, NET_SIZE_ITEMS, TOPO_ITEMS, topoDown, topology, type TopoName } from '@/lib/netLabTools';
import { CAPACITY_ORDER, CRIMP_ORDER, DAYS, FIRE_ITEMS, LAPTOP_ITEMS, MAINT_ITEMS, METER_MODES, METER_TARGETS, NETHW_ITEMS, POWER_FACTOR, POWER_ITEMS, SAFE_ITEMS, SHOCK_ORDER, STORAGE_COMPARE, STORAGE_ITEMS, TOOL_ITEMS, UPS_LOADS, WIRE_ITEMS, backupPlan, meterRead, readMac, upsSize, type BackupType, type FactCard, type MeterMode, type MeterTarget } from '@/lib/hwLabTools';
import { PACKET_APPS, PACKET_QUIZ, buildHint, buildSteps, packetFor, unwrapSteps, type Band, type BuildStep, type PacketApp } from '@/lib/packetTools';
import PortPics from './PortPics';
import { BackPanel, BoardMap, Bench, HwScreens, Pyramid } from './HwPics';
import HwIcon from './HwIcon';
import CableLab from './CableLab';
import WirelessLab from './WirelessLab';
import DeviceLab from './DeviceLab';
import IpLab from './IpLab';
import IpPlay from './IpPlay';
import OsiLab from './OsiLab';
import ProtoIcon from './ProtoIcon';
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
  if (name === 'boot') return <Walk w={BOOT} />;
  if (name === 'cycle') return <Walk w={CPU_CYCLE} />;
  if (name === 'numconv') return <NumConv />;
  if (name === 'memory') return <Switch parts={[['Volatile or not?', <Drill key="v" title="Does it lose its data when the power goes off?" items={VOLATILE_ITEMS} />], ['Fastest to slowest', <Order key="o" task={MEMORY_ORDER} />]]} />;
  if (name === 'assembly') return <Order task={ASSEMBLY_ORDER} />;
  if (name === 'parts') return <Drill title="Which part does this job?" items={PART_TASKS} shuffleOptions />;
  if (name === 'portid') return <Drill title="Which port is this?" items={PORT_TASKS} shuffleOptions />;
  if (name === 'fix') return <Drill title="What is the likely cause?" items={FIX_TASKS} shuffleOptions />;
  if (name === 'io') return <Drill title="Input, output or both?" items={IO_ITEMS} />;
  if (name === 'cable') return <Switch parts={[['Pick cable', <Drill key="c" title="Which cable fits the job?" items={CABLE_TASKS} shuffleOptions />], ['Compare', <CableCompare key="m" />], ['T568B', <Order key="o" task={T568B_ORDER} />]]} />;
  if (name === 'wireless') return <Switch parts={[['Wi-Fi', <Drill key="w" title="Wi-Fi standards and bands" items={WIFI_ITEMS} shuffleOptions />], ['Short range', <Drill key="s" title="Which wireless technology is it?" items={SHORT_RANGE_ITEMS} shuffleOptions />], ['1G–5G', <Drill key="g" title="Which mobile generation?" items={MOBILE_ITEMS} />], ['Security', <Order key="o" task={WIFI_SECURITY_ORDER} />]]} />;
  if (name === 'topology') return <Switch parts={[['Topology lab', <TopologyLab key="l" />], ['Which topology?', <Drill key="d" title="Which topology is it?" items={TOPO_ITEMS} shuffleOptions />]]} />;
  if (name === 'nettypes') return <Switch parts={[['Size', <Drill key="s" title="PAN, LAN, MAN or WAN?" items={NET_SIZE_ITEMS} />], ['Model', <Drill key="m" title="Peer-to-peer or client–server?" items={NET_MODEL_ITEMS} />], ['Intranet', <Drill key="i" title="Intranet, VPN and Ethernet" items={NET_ACCESS_ITEMS} shuffleOptions />], ['Duplex', <Drill key="d" title="Simplex, half-duplex or full-duplex?" items={DUPLEX_ITEMS} />]]} />;
  if (name === 'storage') return <Switch parts={[['Which storage?', <Drill key="d" title="Which storage is it?" items={STORAGE_ITEMS} shuffleOptions />], ['Compare', <FactCompare key="c" title="Compare storage: tap one" cards={STORAGE_COMPARE} remember="HDDs need defragmenting, SSDs need TRIM; NVMe on PCIe is fastest; M.2 is a slot, not a speed." />], ['Capacity', <Order key="o" task={CAPACITY_ORDER} />]]} />;
  if (name === 'power') return <Switch parts={[['Wires', <Drill key="w" title="SMPS wire colours and connectors" items={WIRE_ITEMS} />], ['UPS size', <UpsSizer key="u" />], ['Which device?', <Drill key="p" title="UPS types, power devices and problems" items={POWER_ITEMS} shuffleOptions />]]} />;
  if (name === 'safety') return <Switch parts={[['Fire', <Drill key="f" title="Which extinguisher?" items={FIRE_ITEMS} shuffleOptions />], ['Shock', <Order key="o" task={SHOCK_ORDER} />], ['Safe or not?', <Drill key="s" title="Safety, first aid and e-waste" items={SAFE_ITEMS} shuffleOptions />]]} />;
  if (name === 'tools') return <Switch parts={[['Multimeter', <Multimeter key="m" />], ['Which tool?', <Drill key="t" title="Which tool does this job?" items={TOOL_ITEMS} shuffleOptions />]]} />;
  if (name === 'maint') return <Switch parts={[['Backups', <BackupPlanner key="b" />], ['Care', <Drill key="c" title="How often, and how?" items={MAINT_ITEMS} shuffleOptions />]]} />;
  if (name === 'laptop') return <Drill title="Laptops and mobiles" items={LAPTOP_ITEMS} shuffleOptions />;
  if (name === 'nic') return <Switch parts={[['MAC reader', <MacReader key="m" />], ['Crimp steps', <Order key="o" task={CRIMP_ORDER} />], ['Quiz', <Drill key="q" title="NIC, cables and devices" items={NETHW_ITEMS} shuffleOptions />]]} />;
  if (name === 'terminal') return <Switch parts={[['Prompt', <Terminal key="t" />], ['Which command?', <Drill key="f" title="Which command do you run next?" items={FIX_NET_TASKS} shuffleOptions />]]} />;
  if (name === 'packet') return <PacketLab />;
  if (name === 'portlab') return <PortLab />;
  if (name === 'portpics') return <PortPics />;
  if (name === 'cablelab') return <CableLab />;
  if (name === 'wirelesslab') return <WirelessLab />;
  if (name === 'devicelab') return <DeviceLab />;
  if (name === 'iplab') return <IpLab />;
  if (name === 'ipplay') return <IpPlay />;
  if (name === 'osilab') return <OsiLab />;
  if (name === 'board') return <BoardMap />;
  if (name === 'backpanel') return <BackPanel />;
  if (name === 'hwscreens') return <HwScreens />;
  if (name === 'bench') return <Bench />;
  if (name === 'pyramid') return <Pyramid />;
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
              <>{!byPort && <ProtoIcon name={card.name} size={40} />}<span className="nt-card-big">{byPort ? `Port ${card.port}` : card.name}</span><span className="nt-card-sub">{byPort ? 'Which protocol?' : 'Which port?'} Tap to turn over.</span></>
            ) : (
              <><ProtoIcon name={card.name} size={40} /><span className="nt-card-big">{byPort ? card.name : `Port ${card.port}`}</span><span className="nt-card-sub">{card.full} · {card.transport} · {card.use}</span></>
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
type AnyStep = Walkthrough['modes'][number]['steps'][number] | HwStep;
const tagsOf = (s: AnyStep): string[] => ('tags' in s ? s.tags : [s.proto, ...(s.port && s.port !== 'none' ? [`Port ${s.port}`] : []), s.transport === 'none' ? 'No TCP/UDP' : s.transport, s.layer]);

function Walk({ w }: { w: Walkthrough | HwWalk }) {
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
  // Back and Next sit under the step on wide screens, and above it on phones, where a long step pushes them off screen.
  const nav = (
    <>
      <button type="button" className="btn secondary nt-small" disabled={at === 0} onClick={() => { setPlaying(false); setAt((a) => a - 1); }}>← Back</button>
      <div className="nt-dots" aria-hidden="true">{steps.map((s, i) => <span key={i} className={i === at ? 'on' : i < at ? 'done' : ''} />)}</div>
      <button type="button" className="btn nt-small" disabled={last} onClick={() => { setPlaying(false); setAt((a) => a + 1); }}>Next →</button>
    </>
  );
  return (
    <Box title={w.title}>
      <div className="nt-row">
        {w.modes.length > 1 ? (
          <div className="nt-seg" role="group" aria-label="Version">
            {w.modes.map((m, i) => <button key={m.label} type="button" className={i === mode ? 'on' : ''} aria-pressed={i === mode} onClick={() => pickMode(i)}>{m.label}</button>)}
          </div>
        ) : <span />}
        <button type="button" className="btn secondary nt-small" onClick={() => { if (last) setAt(0); setPlaying((p) => !p); }}>{playing ? 'Pause' : last ? 'Play again' : 'Play'}</button>
      </div>
      <div className="nt-row nt-walk-nav top">{nav}</div>
      <ol className="nt-places" aria-label="Where the data goes">
        {w.places.map((p, i) => <li key={p} className={i === step.from ? 'from' : i === step.to ? 'to' : ''}>{p}</li>)}
      </ol>
      <div className="nt-walk" aria-live="polite">
        <h4 className="nt-walk-h"><span className="muted">Step {at + 1} of {steps.length}</span> {step.title}</h4>
        <div className="nt-tags">{tagsOf(step).map((t, i) => <span key={t} className={`nt-tag${i === 0 ? ' strong' : ''}`}>{t}</span>)}</div>
        <ol className="nt-says">
          {step.says.map((m) => {
            const back = m.startsWith('< ');
            const [a, b] = back ? [step.to, step.from] : [step.from, step.to];
            return <li key={m} className={back ? 'back' : ''}><span className="nt-says-dir">{a === b ? `Inside the ${w.places[a]}` : `${w.places[a]} → ${w.places[b]}`}</span><code>{back ? m.slice(2) : m}</code></li>;
          })}
        </ol>
        <p className="nt-walk-why">{step.why}</p>
        {step.tip && <p className="nt-hint"><b>Remember:</b> {step.tip}</p>}
      </div>
      <div className="nt-row nt-walk-nav bottom">{nav}</div>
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
              return <button key={o} type="button" className={`nq-opt ${state}`} disabled={!!pick} onClick={() => choose(o)}>{state === 'right' ? '✓ ' : state === 'wrong' ? '✗ ' : ''}<HwIcon name={o} size={20} className="nt-inline-icon" />{o}</button>;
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
  return <Switch parts={[['TCP or UDP?', <Drill key="tcp" title="Does this app use TCP or UDP?" items={TCP_UDP_ITEMS} />], ['Secure versions', <Drill key="secure" title="Match each protocol to its secure version" items={SECURE_ITEMS} shuffleOptions />]]} />;
}

// Two tools in one place, with a switch above them.
function Switch({ parts }: { parts: [string, React.ReactNode][] }) {
  const [at, setAt] = useState(0);
  return (
    <div>
      <div className="nt-seg nt-switch" role="group" aria-label="Choose a drill">
        {parts.map(([label], i) => <button key={label} type="button" className={i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => setAt(i)}>{label}</button>)}
      </div>
      {parts[at][1]}
    </div>
  );
}

// ---------- Put things in order ----------
function Order({ task }: { task: OrderTask }) {
  const n = task.steps.length;
  const [pool, setPool] = useState(() => task.steps.map((_, i) => i).reverse()); // a fixed first order, so server and browser match
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  useEffect(() => { setPool(shuffle(task.steps.map((_, i) => i))); }, [task]);
  const tap = (i: number) => {
    if (i === placed.length) { setPlaced((p) => [...p, i]); setPool((p) => p.filter((x) => x !== i)); setWrong(null); }
    else { setWrong(i); setMistakes((m) => m + 1); }
  };
  const restart = () => { setPool(shuffle(task.steps.map((_, i) => i))); setPlaced([]); setWrong(null); setMistakes(0); };
  const done = placed.length === n;
  return (
    <Box title={task.title}>
      <ol className="nt-order">
        {placed.map((i) => <li key={i}><HwIcon name={task.steps[i].label} size={18} className="nt-inline-icon" /><b>{task.steps[i].label}</b> <span className="muted">{task.steps[i].note}</span></li>)}
      </ol>
      {!done && (
        <>
          <p className="nt-hint">Tap step {placed.length + 1} of {n}. {task.hint}</p>
          <div className="nt-pool">
            {pool.map((i) => <button key={i} type="button" className={`nq-opt${wrong === i ? ' wrong' : ''}`} onClick={() => tap(i)}>{wrong === i ? '✗ ' : ''}<HwIcon name={task.steps[i].label} size={20} className="nt-inline-icon" />{task.steps[i].label}</button>)}
          </div>
          <p className="nt-hint" aria-live="polite">{wrong !== null ? `Not yet: “${task.steps[wrong].label}” comes later.` : ''}</p>
        </>
      )}
      {done && (
        <div className="nt-done" aria-live="polite">
          <b>{mistakes === 0 ? 'Perfect order!' : `Done, with ${mistakes} wrong ${mistakes === 1 ? 'tap' : 'taps'}.`}</b>
          <button type="button" className="btn secondary nt-small" onClick={restart}>Try again, shuffled</button>
        </div>
      )}
    </Box>
  );
}

// ---------- Number systems ----------
const SUB: Record<Base, string> = { 2: '₂', 8: '₈', 10: '₁₀', 16: '₁₆' };
function NumConv() {
  const [base, setBase] = useState<Base>(10);
  const [text, setText] = useState('73');
  const r = parseBase(text, base);
  const n = typeof r === 'number' ? r : null;
  const shown = text.trim().toUpperCase();
  return (
    <Box title="Number system converter">
      <div className="nt-seg" role="group" aria-label="The number is in">
        {BASES.map((b) => <button key={b.base} type="button" className={b.base === base ? 'on' : ''} aria-pressed={b.base === base} aria-label={b.name} onClick={() => { if (n !== null) setText(n.toString(b.base).toUpperCase()); setBase(b.base); }}>{b.name.slice(0, 3)}<sub>{b.base}</sub></button>)}
      </div>
      <label className="nt-label" htmlFor="nt-num" style={{ marginTop: 10 }}>Type a {BASES.find((b) => b.base === base)!.name.toLowerCase()} number (up to 65535)</label>
      <input id="nt-num" className="nt-input" value={text} onChange={(e) => setText(e.target.value)} inputMode={base === 16 ? 'text' : 'numeric'} autoComplete="off" spellCheck={false} />
      {typeof r !== 'number' ? <p className="nt-error" role="alert">{r.error}</p> : (
        <>
          <dl className="nt-grid nt-four" style={{ marginTop: 12 }}>
            {BASES.map((b) => <div key={b.base}><dt>{b.name}</dt><dd>{r.toString(b.base).toUpperCase()}<sub>{b.base}</sub></dd></div>)}
          </dl>
          <div className="nt-steps">
            {base !== 10 && (
              <>
                <b>To decimal: multiply each digit by its place value and add</b>
                <p className="nt-bin"><code>{placeValues(shown, base).map((p) => `${p.value}×${p.place}`).join(' + ')} = {r}</code></p>
              </>
            )}
            {base === 10 && (
              <>
                <b>To binary: divide by 2, read the remainders from the bottom up</b>
                <pre className="nt-div">{divisionSteps(r, 2).map(([x, q, d]) => `${String(x).padStart(5)} ÷ 2 = ${String(q).padEnd(5)} r ${d}`).join('\n')}</pre>
                <p className="nt-bin">→ {r}{SUB[10]} = <code>{r.toString(2)}</code>{SUB[2]}</p>
              </>
            )}
            <b>Binary in groups: 3 bits for octal, 4 bits for hex</b>
            <p className="nt-bin"><code>{binaryGroups(r, 3).map((g) => g.bits).join(' ')}</code> → {binaryGroups(r, 3).map((g) => g.digit).join(' ')} = {r.toString(8)}{SUB[8]}</p>
            <p className="nt-bin"><code>{binaryGroups(r, 4).map((g) => g.bits).join(' ')}</code> → {binaryGroups(r, 4).map((g) => g.digit).join(' ')} = {r.toString(16).toUpperCase()}{SUB[16]}</p>
          </div>
        </>
      )}
      <div className="nt-chips" aria-label="Examples">
        {([[10, '73'], [2, '11001'], [16, '2F'], [8, '111'], [2, '10101111']] as [Base, string][]).map(([b, v]) => (
          <button key={`${b}${v}`} type="button" className={`nt-chip${b === base && v === shown ? ' on' : ''}`} onClick={() => { setBase(b); setText(v); }}>{v}{SUB[b]}</button>
        ))}
      </div>
    </Box>
  );
}

// ---------- Cable comparison ----------
function CableCompare() {
  const [at, setAt] = useState(0);
  const c = CABLE_COMPARE[at];
  return (
    <Box title="Compare the cables: tap one">
      <div className="nt-chips" role="group" aria-label="Cable">
        {CABLE_COMPARE.map((x, i) => <button key={x.name} type="button" className={`nt-chip${i === at ? ' on' : ''}`} aria-pressed={i === at} onClick={() => setAt(i)}>{x.name}</button>)}
      </div>
      <dl className="nt-grid" aria-live="polite">
        <div><dt>Speed</dt><dd>{c.speed}</dd></div>
        <div><dt>Distance</dt><dd>{c.distance}</dd></div>
        <div><dt>Connector</dt><dd>{c.connector}</dd></div>
        <div><dt>Interference</dt><dd>{c.noise}</dd></div>
        <div><dt>Cost</dt><dd>{c.cost}</dd></div>
        <div><dt>Used for</dt><dd>{c.use}</dd></div>
      </dl>
      <p className="nt-hint"><b>Remember:</b> twisted pair stops at 100 m; fibre is immune to interference but not to sharp bends; single-mode (laser) goes furthest.</p>
    </Box>
  );
}

// ---------- Practice command prompt ----------
// Windows pads labels with long rows of dots; three are kept so each line fits a phone.
// MAC addresses get non-breaking hyphens so a phone never splits one across two lines.
const short = (t: string) => t.replace(/(?: ?\.){4,} ?:/, ' . . . :').replace(/\b([0-9A-Fa-f]{2})-(?=[0-9A-Fa-f]{2}\b)/g, '$1\u2011');

function Terminal() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<TermResult>(() => runCommand('ipconfig'));
  const [ran, setRan] = useState('ipconfig');
  const [line, setLine] = useState<number | null>(null);
  const run = (cmd: string) => { setResult(runCommand(cmd)); setRan(cmd.trim()); setLine(null); setText(''); };
  const lines = 'command' in result ? result.command.lines : [];
  const picked = line !== null ? lines[line] : null;
  return (
    <Box title="Command prompt practice">
      <form className="nt-term-form" onSubmit={(e) => { e.preventDefault(); run(text); }}>
        <label className="nt-label" htmlFor="nt-cmd">Type a command and press Enter, or tap one below</label>
        <div className="nt-term-in">
          <span aria-hidden="true">C:\&gt;</span>
          <input id="nt-cmd" className="nt-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="ping google.com" autoComplete="off" autoCapitalize="none" spellCheck={false} />
          <button type="submit" className="btn nt-small">Run</button>
        </div>
      </form>
      <div className="nt-chips" aria-label="Commands">
        {TERMINAL.map((c) => <button key={c.cmd} type="button" className={`nt-chip${c.cmd === ran ? ' on' : ''}`} onClick={() => run(c.cmd)}>{c.cmd}</button>)}
      </div>
      <div className="nt-term" aria-live="polite">
        <div className="nt-term-cmd">C:\&gt; {ran}</div>
        {'error' in result ? <div className="nt-term-line">{result.error}</div> : lines.map((l, i) => l.why ? (
          <button key={i} type="button" className={`nt-term-line tap${i === line ? ' on' : ''}`} aria-pressed={i === line} onClick={() => setLine(i === line ? null : i)}>{short(l.text)}</button>
        ) : <div key={i} className="nt-term-line">{short(l.text) || '\u00a0'}</div>)}
      </div>
      <div aria-live="polite">
        {'command' in result && (
          <p className="nt-walk-why">
            {result.note && <><b>{result.note}</b> </>}
            {picked ? <><b>This line:</b> {picked.why}</> : <>{result.command.summary} <span className="muted">Tap an underlined line to see what it means.</span></>}
          </p>
        )}
      </div>
    </Box>
  );
}

// ---------- Topology lab: break a cable or a device and see who loses the network ----------
const TOPOS: TopoName[] = ['Bus', 'Star', 'Ring', 'Mesh', 'Tree'];
function TopologyLab() {
  const [name, setName] = useState<TopoName>('Star');
  const [n, setN] = useState(5);
  const [broken, setBroken] = useState<string[]>([]);
  const [last, setLast] = useState<string | undefined>();
  const t = useMemo(() => topology(name, n), [name, n]);
  const st = topoDown(t, broken, last);
  const down = new Set(st.down);
  const at = new Map(t.nodes.map((x) => [x.id, x]));
  const toggle = (id: string) => {
    const on = broken.includes(id);
    setBroken(on ? broken.filter((x) => x !== id) : [...broken, id]);
    setLast(on ? undefined : id);
  };
  const pick = (x: TopoName) => { setName(x); setBroken([]); setLast(undefined); };
  const pcs = t.nodes.filter((x) => x.kind === 'pc').length;
  return (
    <Box title="Topology lab: break something">
      <div className="nt-seg nt-topo-tabs" role="group" aria-label="Topology">
        {TOPOS.map((x) => <button key={x} type="button" className={x === name ? 'on' : ''} aria-pressed={x === name} onClick={() => pick(x)}>{x}</button>)}
      </div>
      {name === 'Mesh' && (
        <div className="nt-chips" role="group" aria-label="Number of PCs">
          {[3, 4, 5, 6, 7, 8].map((k) => <button key={k} type="button" className={`nt-chip${k === n ? ' on' : ''}`} aria-pressed={k === n} onClick={() => { setN(k); setBroken([]); setLast(undefined); }}>{k} PCs</button>)}
        </div>
      )}
      <svg className="nt-topo" viewBox="0 0 320 200" role="group" aria-label={`${name} topology with ${pcs} PCs`}>
        {t.edges.map((e) => {
          const a = at.get(e.a)!, b = at.get(e.b)!, cut = broken.includes(e.id);
          return (
            <g key={e.id} className={`nt-topo-edge ${e.kind}${cut ? ' cut' : ''}`}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
              <line className="hit" x1={a.x} y1={a.y} x2={b.x} y2={b.y} role="button" tabIndex={0} aria-pressed={cut}
                aria-label={`${cut ? 'Mend' : 'Cut'} the ${e.kind === 'backbone' ? 'backbone' : 'cable'} between ${a.label ?? 'the backbone'} and ${b.label ?? 'the backbone'}`}
                onClick={() => toggle(e.id)} onKeyDown={(k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); toggle(e.id); } }} />
            </g>
          );
        })}
        {t.nodes.map((x) => {
          if (x.kind === 'tap') return null;
          if (x.kind === 'term') return <rect key={x.id} className="nt-topo-term" x={x.x - 4} y={x.y - 9} width={8} height={18} rx={2}><title>Terminator</title></rect>;
          const box = x.kind === 'pc' ? [34, 22] : [52, 24];
          const off = broken.includes(x.id);
          const cls = `nt-topo-node ${x.kind}${down.has(x.id) || off ? ' down' : ''}`;
          const clickable = x.kind === 'hub' || x.kind === 'server';
          return (
            <g key={x.id} className={cls} {...(clickable ? { role: 'button', tabIndex: 0, 'aria-pressed': off, 'aria-label': `${off ? 'Repair' : 'Break'} ${x.label}`, onClick: () => toggle(x.id), onKeyDown: (k: React.KeyboardEvent) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); toggle(x.id); } } } : {})}>
              <rect x={x.x - box[0] / 2} y={x.y - box[1] / 2} width={box[0]} height={box[1]} rx={5} />
              <text x={x.x} y={x.y + 4} textAnchor="middle">{off ? `✗ ${x.label}` : x.label}</text>
            </g>
          );
        })}
      </svg>
      <p className={`nq-result ${st.down.length ? 'wrong' : broken.length ? 'right' : ''}`} aria-live="polite">
        {broken.length > 0 && <b>{st.down.length ? `${st.down.length} of ${pcs} PCs cut off. ` : `All ${pcs} PCs still work. `}</b>}{st.says}
      </p>
      <div className="nt-row">
        <span className="nt-hint" style={{ margin: 0 }}>{t.counts}</span>
        {broken.length > 0 && <button type="button" className="btn secondary nt-small" onClick={() => { setBroken([]); setLast(undefined); }}>Mend all</button>}
      </div>
    </Box>
  );
}

// ---------- Tap-to-compare cards (storage) ----------
function FactCompare({ title, cards, remember }: { title: string; cards: FactCard[]; remember: string }) {
  const [at, setAt] = useState(0);
  const c = cards[at];
  return (
    <Box title={title}>
      <div className="nt-chips" role="group" aria-label="Choose one">
        {cards.map((x, i) => <button key={x.name} type="button" className={`nt-chip${i === at ? ' on' : ''}`} aria-pressed={i === at} onClick={() => setAt(i)}>{x.name}</button>)}
      </div>
      <dl className="nt-grid" aria-live="polite">
        {c.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <p className="nt-hint"><b>Remember:</b> {remember}</p>
    </Box>
  );
}

// ---------- UPS sizer ----------
function UpsSizer() {
  const [on, setOn] = useState<string[]>(['Desktop PC', 'LED monitor']);
  const ticked = UPS_LOADS.filter((l) => on.includes(l.name));
  const loads = ticked.filter((l) => !l.warn);
  const watts = loads.reduce((a, l) => a + l.watts, 0);
  const r = upsSize(watts);
  const warn = ticked.find((l) => l.warn);
  return (
    <Box title="What size UPS? Tick what you will plug in">
      <div className="nt-checks">
        {UPS_LOADS.map((l) => (
          <label key={l.name} className={`nt-check${on.includes(l.name) ? ' on' : ''}`}>
            <input type="checkbox" checked={on.includes(l.name)} onChange={(e) => setOn(e.target.checked ? [...on, l.name] : on.filter((x) => x !== l.name))} />
            <span>{l.name}</span><span className="muted">{l.watts} W</span>
          </label>
        ))}
      </div>
      <div className="nt-steps" aria-live="polite">
        {watts === 0 ? <p>Tick at least one device to run on the UPS.</p> : (
          <ol>
            <li>Total load = {loads.map((l) => l.watts).join(' + ')} = <b>{watts} W</b>.</li>
            <li>A UPS is sold in VA. Watts = VA × power factor ({POWER_FACTOR}), so VA = {watts} ÷ {POWER_FACTOR} = <b>{r.va} VA</b>.</li>
            <li>{r.pick ? <>Pick the next size up: a <b>{r.pick} VA</b> UPS (gives about {r.pickWatts} W).</> : <>That is more than a 3000 VA lab UPS: split the load or use a bigger online UPS.</>}</li>
          </ol>
        )}
        {warn && <p className="nq-result wrong"><b>{warn.name}:</b> {warn.warn}</p>}
      </div>
      <p className="nt-hint"><b>Remember:</b> backup time depends on battery size and load; a lighter load runs longer.</p>
    </Box>
  );
}

// ---------- Multimeter ----------
function Multimeter() {
  const [mode, setMode] = useState<MeterMode>(METER_MODES[0]);
  const [target, setTarget] = useState<MeterTarget>(METER_TARGETS[0]);
  const r = meterRead(mode, target);
  return (
    <Box title="Multimeter: set the dial, then touch the probes">
      <p className="nt-label">Dial</p>
      <div className="nt-chips" role="group" aria-label="Dial setting">
        {METER_MODES.map((m) => <button key={m} type="button" className={`nt-chip${m === mode ? ' on' : ''}`} aria-pressed={m === mode} onClick={() => setMode(m)}>{m}</button>)}
      </div>
      <p className="nt-label" style={{ marginTop: 10 }}>Probes on</p>
      <div className="nt-chips" role="group" aria-label="What the probes touch">
        {METER_TARGETS.map((x) => <button key={x} type="button" className={`nt-chip${x === target ? ' on' : ''}`} aria-pressed={x === target} onClick={() => setTarget(x)}>{x}</button>)}
      </div>
      <div className={`nt-meter ${r.ok === 'danger' ? 'danger' : r.ok ? 'good' : 'off'}`} aria-live="polite">
        <span className="nt-meter-lcd">{r.ok === 'danger' ? '⚠' : r.display}</span>
        <span className="nt-meter-says"><b>{r.ok === 'danger' ? 'Stop! ' : r.ok ? 'Good. ' : 'Wrong setting. '}</b>{r.says}</span>
      </div>
      <p className="nt-hint"><b>Remember:</b> black lead in COM, red in VΩ. Voltage across, current in series, resistance with the power off.</p>
    </Box>
  );
}

// ---------- Backup planner ----------
const BACKUP_TYPES: BackupType[] = ['Full', 'Incremental', 'Differential'];
const BACKUP_NOTE: Record<BackupType, string> = {
  Full: 'Each backup is slow and large, but a restore needs only the last one.',
  Incremental: 'Each night is fastest and smallest, but a restore needs the full plus every incremental since.',
  Differential: 'Nights grow larger through the week, but a restore needs only the full plus the last differential.',
};
function BackupPlanner() {
  const [type, setType] = useState<BackupType>('Incremental');
  const [fail, setFail] = useState(4);
  const plan = backupPlan(type, fail);
  const need = plan.filter((n) => n.needed);
  return (
    <Box title="Backup planner: the disk fails, what do you restore?">
      <div className="nt-seg nt-topo-tabs" role="group" aria-label="Backup type">
        {BACKUP_TYPES.map((b) => <button key={b} type="button" className={b === type ? 'on' : ''} aria-pressed={b === type} onClick={() => setType(b)}>{b}</button>)}
      </div>
      <p className="nt-label">The disk fails on</p>
      <div className="nt-chips" role="group" aria-label="Day the disk fails">
        {DAYS.slice(1).map((d, i) => <button key={d} type="button" className={`nt-chip${i + 1 === fail ? ' on' : ''}`} aria-pressed={i + 1 === fail} onClick={() => setFail(i + 1)}>{d}</button>)}
      </div>
      <ol className="nt-nights" aria-live="polite">
        {plan.map((n) => (
          <li key={n.day} className={n.needed ? 'need' : ''}>
            <b>{n.day} night</b> <span className="nt-tag">{n.kind}</span> <span className="muted">copies {n.copies}</span>
            {n.needed && <span className="nt-need">restore</span>}
          </li>
        ))}
      </ol>
      <p className="nq-result right">Restore <b>{need.length}</b> {need.length === 1 ? 'backup' : 'backups'}: {need.map((n) => `${n.day} (${n.kind.toLowerCase()})`).join(' → ')}. {BACKUP_NOTE[type]}</p>
    </Box>
  );
}

// ---------- MAC address reader ----------
const MAC_EXAMPLES = ['3C-52-82-1A-7F-09', 'FF-FF-FF-FF-FF-FF', '01-00-5E-00-00-16', '02-42-AC-11-00-02'];
function MacReader() {
  const [text, setText] = useState(MAC_EXAMPLES[0]);
  const r = readMac(text);
  return (
    <Box title="MAC address reader">
      <label className="nt-label" htmlFor="nt-mac">Type a MAC address (from ipconfig /all or getmac)</label>
      <input id="nt-mac" className="nt-input" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
      <div className="nt-chips">
        {MAC_EXAMPLES.map((x) => <button key={x} type="button" className={`nt-chip${x === text ? ' on' : ''}`} onClick={() => setText(x)}>{x}</button>)}
      </div>
      <div aria-live="polite">
        {'error' in r ? <p className="nt-error">{r.error}</p> : (
          <>
            <p className="nt-mac"><span className="oui">{r.oui}</span>-<span className="nic">{r.nic}</span></p>
            <dl className="nt-grid">
              <div><dt>Maker part (OUI)</dt><dd>{r.oui}</dd></div>
              <div><dt>Card’s own part</dt><dd>{r.nic}</dd></div>
              <div><dt>Sent to</dt><dd>{r.kind === 'Broadcast' ? 'Every device on the LAN' : r.kind === 'Multicast' ? 'A group of devices' : 'One device'} ({r.kind.toLowerCase()})</dd></div>
              <div><dt>Address set</dt><dd>{r.admin}</dd></div>
            </dl>
            <p className="nt-hint">48 bits = 12 hex digits. First byte {r.oui.slice(0, 2)} = <code>{r.bits}</code>: its last bit {r.bits[7]} means {r.bits[7] === '1' ? 'a group of devices' : 'one device'}{r.kind === 'Unicast' ? <>; the bit before it {r.bits[6]} means {r.bits[6] === '1' ? 'set by software' : 'burned in by the maker'}.</> : '.'}</p>
          </>
        )}
      </div>
    </Box>
  );
}

// ---------- Packet builder: encapsulation, decoding and decapsulation ----------
const WIRE_ORDER: Band['id'][] = ['eth', 'ip', 'l4', 'data', 'fcs'];
const BITS = '10101010 10101011 00000000 00011010 00101011 00111100 01001101 …';

function PacketRow({ bands, show, pick, onPick, label }: { bands: Band[]; show: Band['id'][]; pick?: Band['id'] | null; onPick?: (id: Band['id']) => void; label: string }) {
  const list = WIRE_ORDER.filter((id) => show.includes(id)).map((id) => bands.find((b) => b.id === id)!);
  return (
    <div className="nt-pk" role="group" aria-label={label}>
      {list.map((b) => {
        const body = <><span className="nt-pk-name">{b.name}</span><span className="nt-pk-sub">{b.id === 'data' ? b.fields[0][1] : b.fields.slice(0, 2).map((f) => f[1].split(' (')[0]).join(' → ')}</span></>;
        return onPick
          ? <button key={b.id} type="button" className={`nt-pk-band l${b.layer} ${b.id}${pick === b.id ? ' on' : ''}`} aria-pressed={pick === b.id} onClick={() => onPick(b.id)}>{body}</button>
          : <div key={b.id} className={`nt-pk-band l${b.layer} ${b.id}`}>{body}</div>;
      })}
    </div>
  );
}

function PacketLab() {
  const [appId, setAppId] = useState(PACKET_APPS[0].id);
  const { app, bands } = useMemo(() => packetFor(appId), [appId]);
  return (
    <div>
      <div className="nt-pk-apps">
        <span className="nt-label">Pick what the PC is doing; the packet changes to match.</span>
        <div className="nt-chips">
          {PACKET_APPS.map((a) => <button key={a.id} type="button" className={`nt-chip${a.id === appId ? ' on' : ''}`} aria-pressed={a.id === appId} onClick={() => setAppId(a.id)}>{a.label}</button>)}
        </div>
      </div>
      <Switch parts={[
        ['Build', <PacketBuild key={`b-${app.id}`} app={app} bands={bands} />],
        ['Decode', <PacketDecode key={`d-${app.id}`} app={app} bands={bands} />],
        ['Unwrap', <PacketUnwrap key={`u-${app.id}`} app={app} bands={bands} />],
        ['Quiz', <Drill key="q" title="Encapsulation, PDUs and headers" items={PACKET_QUIZ} shuffleOptions />],
      ]} />
    </div>
  );
}

function PacketBuild({ app, bands }: { app: PacketApp; bands: Band[] }) {
  const steps = useMemo(() => buildSteps(app), [app]);
  const [pool, setPool] = useState<BuildStep['id'][]>(() => steps.map((s) => s.id).reverse()); // fixed first order, so server and browser match
  const [done, setDone] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  useEffect(() => { setPool(shuffle(steps.map((s) => s.id))); }, [steps]);
  const show: Band['id'][] = ['data', ...(done >= 1 ? ['l4' as const] : []), ...(done >= 2 ? ['ip' as const] : []), ...(done >= 3 ? ['eth' as const, 'fcs' as const] : [])];
  const pdu = done === 0 ? 'Data' : steps[done - 1].pdu;
  const tap = (id: BuildStep['id']) => {
    if (id === steps[done].id) { setDone((d) => d + 1); setPool((p) => p.filter((x) => x !== id)); setWrong(null); }
    else { setWrong(buildHint(steps[done].id, id)); setMistakes((m) => m + 1); }
  };
  const restart = () => { setPool(shuffle(steps.map((s) => s.id))); setDone(0); setWrong(null); setMistakes(0); };
  return (
    <Box title={`Build the packet: ${app.proto} from the PC to the ${app.server}`}>
      <p className="nt-hint">The application made the message. Wrap it, layer by layer, going down the stack.</p>
      <PacketRow bands={bands} show={show} label="The data so far" />
      {done === 4 && <div className="nt-pk-bits" aria-label="Bits on the cable"><code>{BITS}</code></div>}
      <p className="nt-pk-pdu">Now it is called: <b>{pdu}</b></p>
      <ol className="nt-order">
        {steps.slice(0, done).map((s) => <li key={s.id}><b>{s.layer}</b> <span className="muted">{s.done}</span></li>)}
      </ol>
      {done < 4 ? (
        <>
          <div className="nt-pool">
            {pool.map((id) => <button key={id} type="button" className="nq-opt" onClick={() => tap(id)}>{steps.find((s) => s.id === id)!.label}</button>)}
          </div>
          <p className="nt-hint" aria-live="polite">{wrong ? <><b>Not yet.</b> {wrong}</> : `Step ${done + 1} of 4: what does the next layer down add?`}</p>
        </>
      ) : (
        <div className="nt-done" aria-live="polite">
          <b>{mistakes === 0 ? 'Perfect! Data → segment → packet → frame → bits.' : `Built, with ${mistakes} wrong ${mistakes === 1 ? 'tap' : 'taps'}. Data → segment → packet → frame → bits.`}</b>
          <button type="button" className="btn secondary nt-small" onClick={restart}>Build it again</button>
        </div>
      )}
    </Box>
  );
}

const LAYER_CHOICES: [number, string][] = [[7, 'Application (7)'], [4, 'Transport (4)'], [3, 'Network (3)'], [2, 'Data Link (2)']];

function PacketDecode({ app, bands }: { app: PacketApp; bands: Band[] }) {
  const [pick, setPick] = useState<Band['id'] | null>(null);
  const [answers, setAnswers] = useState<Partial<Record<Band['id'], number>>>({});
  const band = bands.find((b) => b.id === pick);
  const answered = band ? answers[band.id] : undefined;
  const named = Object.entries(answers).filter(([id, n]) => bands.find((b) => b.id === id)!.layer === n).length;
  const count = Object.keys(answers).length;
  return (
    <Box title={`Decode the frame the PC sends (${app.proto})`}>
      <p className="nt-hint">Tap each part of the frame, then name the layer that added it.</p>
      <PacketRow bands={bands} show={WIRE_ORDER} pick={pick} onPick={setPick} label="The frame, first byte on the left" />
      <div aria-live="polite">
        {!band && <p className="nt-hint">Start with the left-most part: it goes onto the cable first.</p>}
        {band && answered === undefined && (
          <div className="nt-detail">
            <h4>{band.name}</h4>
            <p className="nt-job">Which layer added this part?</p>
            <div className="nt-devices two">
              {LAYER_CHOICES.map(([n, l]) => <button key={n} type="button" className="nq-opt" onClick={() => setAnswers((a) => ({ ...a, [band.id]: n }))}>{l}</button>)}
            </div>
          </div>
        )}
        {band && answered !== undefined && (
          <div className="nt-detail">
            <h4>{band.name}</h4>
            <p className={`nq-result ${answered === band.layer ? 'right' : 'wrong'}`}><b>{answered === band.layer ? 'Correct:' : 'It is'} {band.layerName} ({band.layer}).</b> The data unit here is a {band.pdu.toLowerCase()}.</p>
            <dl className="nt-grid one">
              {band.fields.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              <div><dt>Who reads it</dt><dd>{band.readBy}</dd></div>
            </dl>
            <p className="nt-hint">{band.why}</p>
          </div>
        )}
      </div>
      {count > 0 && <p className="nt-hint"><b>{named} of {count}</b> named right{count === bands.length ? ' — all five parts done.' : `; ${bands.length - count} to go.`}</p>}
    </Box>
  );
}

function PacketUnwrap({ app, bands }: { app: PacketApp; bands: Band[] }) {
  const steps = useMemo(() => unwrapSteps(app), [app]);
  const [at, setAt] = useState(0);
  const show: Band['id'][] = at < 2 ? WIRE_ORDER : at === 2 ? ['ip', 'l4', 'data'] : at === 3 ? ['l4', 'data'] : ['data'];
  return (
    <Box title={`Unwrap it at the ${app.server}`}>
      <p className="nt-hint">Going up the stack, each layer checks its own header, removes it and passes the rest up.</p>
      {at === 0 ? <div className="nt-pk-bits" aria-label="Bits arriving"><code>{BITS}</code></div> : <PacketRow bands={bands} show={show} label="What is left" />}
      <ol className="nt-order">
        {steps.slice(0, at).map((s) => <li key={s.layer}><b>{s.layer}:</b> {s.removes}. <span className="muted">{s.check}</span></li>)}
      </ol>
      <div aria-live="polite">
        {at < steps.length ? (
          <button type="button" className="btn nt-small" onClick={() => setAt((n) => n + 1)}>{at === 0 ? 'Bits arrive: start' : 'Next layer up'}</button>
        ) : (
          <div className="nt-done">
            <b>Unwrapped: bits → frame → packet → {app.transport === 'TCP' ? 'segment' : 'datagram'} → data.</b>
            <button type="button" className="btn secondary nt-small" onClick={() => setAt(0)}>Start again</button>
          </div>
        )}
      </div>
      {at === steps.length && <p className="nt-hint">On the way, every router removes the frame, reads the IP header and builds a new frame with new MAC addresses. The IP addresses and ports do not change.</p>}
    </Box>
  );
}

// ---------- Port lab: five ways to practise port numbers ----------
function PortLab() {
  return <Switch parts={[
    ['Firewall', <FirewallGame key="f" />],
    ['Twins', <PortTwins key="t" />],
    ['Hooks', <PortHooks key="h" />],
    ['Scan', <ServerScan key="s" />],
    ['Sprint', <PortSprint key="p" />],
  ]} />;
}

const srcIp = (i: number, p: number) => `${[45, 103, 185, 91][i % 4]}.${(p * 7 + i) % 250}.${(i * 37) % 250}.${(p + i * 11) % 250}`;

function FirewallGame() {
  const [r, setR] = useState(0);
  const [pos, setPos] = useState(0);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [missed, setMissed] = useState<number[]>([]);
  const round = FIREWALL_ROUNDS[r];
  const done = pos >= round.packets.length;
  const port = done ? 0 : round.packets[pos];
  const v = done ? null : firewallVerdict(round, port);
  const pickRound = (i: number) => { setR(i); setPos(0); setChoice(null); setMissed([]); };
  const decide = (allow: boolean) => { if (choice !== null || !v) return; setChoice(allow); if (allow !== v.allow) setMissed((m) => [...m, pos]); };
  return (
    <Box title={`Firewall: you guard the ${round.server}`}>
      <div className="nt-chips" aria-label="Server">
        {FIREWALL_ROUNDS.map((x, i) => <button key={x.id} type="button" className={`nt-chip${i === r ? ' on' : ''}`} aria-pressed={i === r} onClick={() => pickRound(i)}>{x.server.replace(/ \(.*\)/, '')}</button>)}
      </div>
      <p className="nt-fw-rule"><b>Rule:</b> {round.rule}</p>
      {!done && v ? (
        <>
          <div className="nt-fw-packet" aria-live="polite">
            <span className="muted">Packet {pos + 1} of {round.packets.length}</span>
            <span>from <code>{srcIp(pos, port)}</code> to port <b className="nt-fw-port">{port}</b></span>
          </div>
          <div className="nt-devices two">
            {[true, false].map((allow) => {
              const state = choice === null ? '' : allow === v.allow ? 'right' : allow === choice ? 'wrong' : 'dim';
              return <button key={String(allow)} type="button" className={`nq-opt ${state}`} disabled={choice !== null} onClick={() => decide(allow)}>{state === 'right' ? '✓ ' : state === 'wrong' ? '✗ ' : ''}{allow ? 'Allow' : 'Block'}</button>;
            })}
          </div>
          <div aria-live="polite">
            {choice !== null && (
              <p className={`nq-result ${choice === v.allow ? 'right' : 'wrong'}`}>
                <ProtoIcon name={v.card.name} size={20} className="nt-inline-icon" /><b>{choice === v.allow ? 'Correct.' : v.allow ? 'That one was needed.' : 'That one should be blocked.'}</b> {v.why}{' '}
                <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setChoice(null); }}>Next packet</button>
              </p>
            )}
          </div>
        </>
      ) : (
        <div aria-live="polite">
          <div className="nt-done">
            <b>{missed.length === 0 ? `Perfect: the ${round.server} is safe.` : `${round.packets.length - missed.length} of ${round.packets.length} right.`}</b>
            <span className="nt-row gap">
              <button type="button" className="btn secondary nt-small" onClick={() => pickRound(r)}>Play again</button>
              {r < FIREWALL_ROUNDS.length - 1 && <button type="button" className="btn nt-small" onClick={() => pickRound(r + 1)}>Next server</button>}
            </span>
          </div>
          {missed.length > 0 && <ul className="nt-missed">{missed.map((i) => { const x = firewallVerdict(round, round.packets[i]); return <li key={i}>Port {round.packets[i]} ({x.card.name}): <b>{x.allow ? 'allow' : 'block'}</b></li>; })}</ul>}
          <p className="nt-hint">Allowed here: {round.allow.map((p) => `${p} (${firewallVerdict(round, p).card.name})`).join(', ')}. Everything else stays shut.</p>
        </div>
      )}
    </Box>
  );
}

const TWIN_ITEMS: DrillItem[] = TWINS.flatMap((t) => t.items);
function PortTwins() {
  const [at, setAt] = useState(0);
  const t = TWINS[at];
  const sides = [cardNamedSafe(t.a), cardNamedSafe(t.b)];
  return (
    <>
      <Box title="Port twins: the pairs that get mixed up">
        <div className="nt-chips" aria-label="Pair">
          {TWINS.map((x, i) => <button key={`${x.a}-${x.b}`} type="button" className={`nt-chip${i === at ? ' on' : ''}`} aria-pressed={i === at} onClick={() => setAt(i)}>{x.a} / {x.b}</button>)}
        </div>
        <div className="nt-twins">
          {sides.map((c) => c && (
            <div key={c.name} className="nt-twin">
              <b className="nt-icon-row"><ProtoIcon name={c.name} size={26} />{c.name}</b><span className="nt-twin-port">{c.port}</span><span className="muted">{c.transport} · {c.full}</span><span>{c.use}</span>
            </div>
          ))}
        </div>
        <p className="nt-hint"><b>Tell them apart:</b> {t.tell}</p>
      </Box>
      <Drill title="Which twin is it?" items={TWIN_ITEMS} />
    </>
  );
}

const HOOK_ITEMS: DrillItem[] = hookItems();
function PortHooks() {
  const [at, setAt] = useState(0);
  const h = PORT_HOOKS[at];
  return (
    <>
      <Box title="Port story hooks">
        <div className="nt-hook" aria-live="polite">
          <span className="muted">{at + 1} of {PORT_HOOKS.length}</span>
          <div className="nt-hook-head"><ProtoIcon name={h.name} size={30} /><b>{h.name}</b><span className="nt-twin-port">{h.port}</span></div>
          <p>{h.hook}</p>
        </div>
        <div className="nt-row">
          <button type="button" className="btn secondary nt-small" disabled={at === 0} onClick={() => setAt((a) => a - 1)}>← Back</button>
          <button type="button" className="btn nt-small" disabled={at === PORT_HOOKS.length - 1} onClick={() => setAt((a) => a + 1)}>Next →</button>
        </div>
      </Box>
      <Drill title="Test me: the number is hidden" items={HOOK_ITEMS} shuffleOptions />
    </>
  );
}

function ServerScan() {
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const done = pos >= SCANS.length;
  const scan = done ? null : SCANS[pos];
  return (
    <Box title="Server scan: what is this server?">
      {scan ? (
        <>
          <p className="nt-job"><span className="muted">{pos + 1} / {SCANS.length}</span> A scan found these open ports. What kind of server is it?</p>
          <div className="nt-term" aria-live="polite">
            <div className="nt-term-cmd">$ scan 10.0.0.{20 + pos}</div>
            {scanLines(scan, pick !== null).map((l, i) => <div key={i} className="nt-term-line">{l}</div>)}
          </div>
          <div className="nt-devices">
            {scan.options.map((o) => {
              const state = !pick ? '' : o === scan.answer ? 'right' : o === pick ? 'wrong' : 'dim';
              return <button key={o} type="button" className={`nq-opt ${state}`} disabled={!!pick} onClick={() => { setPick(o); if (o === scan.answer) setRight((n) => n + 1); }}>{state === 'right' ? '✓ ' : state === 'wrong' ? '✗ ' : ''}{o}</button>;
            })}
          </div>
          <div aria-live="polite">
            {pick && (
              <p className={`nq-result ${pick === scan.answer ? 'right' : 'wrong'}`}>
                <b>{pick === scan.answer ? 'Correct.' : `It is: ${scan.answer}.`}</b> {scan.why}{' '}
                <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next scan</button>
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="nt-done" aria-live="polite">
          <b>You named {right} of {SCANS.length} servers from their ports.</b>
          <button type="button" className="btn secondary nt-small" onClick={() => { setPos(0); setRight(0); setPick(null); }}>Scan again</button>
        </div>
      )}
    </Box>
  );
}

const SPRINT_KEY = 'copa-port-sprint';
type SprintSave = { best: number; missed: Record<string, number> };
function PortSprint() {
  const [save, setSave] = useState<SprintSave>({ best: 0, missed: {} });
  const [left, setLeft] = useState(0);
  const [q, setQ] = useState<SprintQ | null>(null);
  const [score, setScore] = useState(0);
  const [wrongs, setWrongs] = useState<string[]>([]);
  const [flash, setFlash] = useState<'right' | 'wrong' | null>(null);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    try { const s = JSON.parse(window.localStorage.getItem(SPRINT_KEY) ?? 'null'); if (s && typeof s.best === 'number') setSave({ best: s.best, missed: s.missed ?? {} }); } catch { /* a bad save is ignored */ }
  }, []);
  const running = left > 0;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left]);
  useEffect(() => {
    if (left !== 0 || !q) return;
    // Time is up: keep the best score and how often each protocol was missed (right answers wear a miss down).
    setFinished(true);
    setQ(null);
    setSave((s) => {
      const next = { best: Math.max(s.best, score), missed: { ...s.missed } };
      for (const n of wrongs) next.missed[n] = (next.missed[n] ?? 0) + 1;
      try { window.localStorage.setItem(SPRINT_KEY, JSON.stringify(next)); } catch { /* storage may be off */ }
      return next;
    });
  }, [left, q, score, wrongs]);
  const start = () => { setScore(0); setWrongs([]); setFinished(false); setFlash(null); setQ(sprintQuestion(save.missed)); setLeft(60); };
  const answer = (o: string) => {
    if (!q || !running) return;
    const ok = o === q.answer;
    setFlash(ok ? 'right' : 'wrong');
    if (ok) {
      setScore((n) => n + 1);
      if (save.missed[q.name]) setSave((s) => ({ ...s, missed: { ...s.missed, [q.name]: Math.max(0, (s.missed[q.name] ?? 0) - 1) } }));
    } else setWrongs((w) => [...w, q.name]);
    setQ(sprintQuestion(save.missed, Math.random, q.name));
  };
  const weak = Object.entries(save.missed).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n]) => n);
  return (
    <Box title="60-second port sprint">
      {q && running ? (
        <>
          <div className="nt-row"><b className={`nt-sprint-score ${flash ?? ''}`}>Score {score}</b><span className={`nt-sprint-time${left <= 10 ? ' low' : ''}`}>{left}s</span></div>
          <p className="nt-job nt-sprint-q">{q.prompt}</p>
          <div className="nt-devices">
            {q.options.map((o) => <button key={`${q.prompt}-${o}`} type="button" className="nq-opt" onClick={() => answer(o)}><ProtoIcon name={o} size={20} className="nt-inline-icon" />{o}</button>)}
          </div>
        </>
      ) : (
        <div aria-live="polite">
          {finished && (
            <p className="nt-job">{score} right in 60 seconds{score > 0 && score >= save.best ? ': a new best!' : '.'} {wrongs.length > 0 && <span className="muted">Missed: {[...new Set(wrongs)].join(', ')}.</span>}</p>
          )}
          {!finished && <p className="nt-hint">Answer as many port questions as you can in 60 seconds. The ones you miss come back more often next time.</p>}
          <div className="nt-done">
            <span>Best: <b>{save.best}</b>{weak.length > 0 && <span className="muted"> · Practise most: {weak.join(', ')}</span>}</span>
            <button type="button" className="btn nt-small" onClick={start}>{finished ? 'Go again' : 'Start'}</button>
          </div>
        </div>
      )}
    </Box>
  );
}
