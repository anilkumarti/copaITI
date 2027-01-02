'use client';

// Device lab ({{tool:devicelab}}): an office network map, hub vs switch delivery, the OSI layer tower,
// collision and broadcast domains, and which device fits the gap. Facts come from lib/deviceTools.ts.
import { useState } from 'react';
import { DOMAIN_NETS, DOMAIN_RULE, GAP_TASKS, MAC_OF, MAP_LINKS, MAP_NODES, MAP_QS, OSI, STAR_PCS, TOWER, deliver, type Kit, type StarPc } from '@/lib/deviceTools';
import { Box } from './PortPics';

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
function Seg({ labels, at, onPick, label }: { labels: string[]; at: number; onPick: (i: number) => void; label: string }) {
  return (
    <div className="nt-seg" role="group" aria-label={label}>
      {labels.map((l, i) => <button key={l} type="button" className={i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => onPick(i)}>{l}</button>)}
    </div>
  );
}
const keyTap = (fn: () => void) => (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } };

/** A device drawn inside a 40 x 30 box centred on (0, 0). */
export function KitArt({ k }: { k: Kit }) {
  const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const box = (w: number, h: number) => <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="3" {...s} />;
  switch (k) {
    case 'internet': return <path d="M-14 8h26a7 7 0 0 0 0-14a9 9 0 0 0-17-3a7 7 0 0 0-9 17z" {...s} />;
    case 'modem': return <g>{box(30, 12)}<path d="M-8 -6l-4-8M8 -6l4-8" {...s} /><circle cx="-8" cy="0" r="1.5" fill="currentColor" /><circle cx="-2" cy="0" r="1.5" fill="currentColor" /></g>;
    case 'firewall': return <g>{box(30, 18)}<path d="M-15 -3h30M-15 3h30M-5 -9v6M7 -9v6M1 -3v6M-9 3v6M11 3v6" {...s} /></g>;
    case 'router': return <g><ellipse cx="0" cy="0" rx="16" ry="8" {...s} /><path d="M-7 -2l5 0l-2-3M7 2l-5 0l2 3M-4 4l-2 3M4 -4l2 -3" {...s} /></g>;
    case 'switch': return <g>{box(34, 12)}{[-12, -6, 0, 6, 12].map((x) => <rect key={x} x={x - 2} y="-2" width="4" height="4" fill="currentColor" />)}</g>;
    case 'hub': return <g>{box(30, 12)}{[-8, -2, 4].map((x) => <rect key={x} x={x - 2} y="-2" width="4" height="4" fill="currentColor" />)}<circle cx="11" cy="0" r="2.5" {...s} /></g>;
    case 'ap': return <g>{box(22, 10)}<path d="M-6 -9a9 9 0 0 1 12 0M-3 -12a4 4 0 0 1 6 0" {...s} transform="translate(0 2)" /></g>;
    case 'pc': return <g><rect x="-11" y="-11" width="22" height="15" rx="2" {...s} /><path d="M-5 10h10M0 4v6" {...s} /></g>;
    case 'laptop': return <g><rect x="-9" y="-10" width="18" height="12" rx="1.5" {...s} /><path d="M-14 6h28l-3-4H-11z" {...s} /></g>;
    case 'server': return <g><rect x="-8" y="-13" width="16" height="26" rx="2" {...s} /><path d="M-4 -7h8M-4 -2h8M-4 3h8" {...s} /></g>;
    case 'printer': return <g><rect x="-12" y="-4" width="24" height="11" rx="2" {...s} /><path d="M-7 -4v-7h14v7M-7 7v5h14v-5" {...s} /></g>;
    case 'repeater': return <g>{box(26, 12)}<path d="M-8 0h16M4 -4l4 4l-4 4" {...s} /></g>;
    case 'bridge': return <g><path d="M-15 6h30M-12 6v-4a12 8 0 0 1 24 0v4M-6 6v-6M0 6v-8M6 6v-6" {...s} /></g>;
    case 'gateway': return <g>{box(30, 16)}<path d="M-9 -2h8l-3-3M9 2h-8l3 3" {...s} /><text x="0" y="-10" fontSize="6" fill="currentColor" textAnchor="middle">A⇄B</text></g>;
    default: return <g><rect x="-6" y="-11" width="12" height="22" rx="2" {...s} /></g>;
  }
}

export default function DeviceLab() {
  const parts: [string, React.ReactNode][] = [['Office map', <OfficeMap key="m" />], ['Hub vs switch', <HubSwitch key="h" />], ['Layers', <Tower key="t" />], ['Domains', <Domains key="d" />], ['Fill the gap', <Gap key="g" />]];
  const [at, setAt] = useState(0);
  return (
    <div>
      <div className="nt-seg nt-switch cl-switch wl-switch dl-switch" role="group" aria-label="Choose a device tool">
        {parts.map(([label], i) => <button key={label} type="button" className={i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => setAt(i)}>{label}</button>)}
      </div>
      {parts[at][1]}
    </div>
  );
}

// ---------- 1. Office map ----------
function OfficeMap() {
  const [mode, setMode] = useState(0);
  const [open, setOpen] = useState('router');
  const [qs, setQs] = useState(MAP_QS);
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const start = () => { setQs(shuffle(MAP_QS)); setPos(0); setPick(null); setRight(0); };
  const q = mode === 1 && pos < qs.length ? qs[pos] : null;
  const node = (id: string) => MAP_NODES.find((n) => n.id === id)!;
  const tap = (id: string) => { if (mode === 0) { setOpen(id); return; } if (!q || pick) return; setPick(id); if (id === q.answer) setRight((n) => n + 1); };
  const st = (id: string) => mode === 0 ? (id === open ? 'open' : '') : !q || !pick ? '' : id === q.answer ? 'right' : id === pick ? 'wrong' : '';
  const names = mode === 0 || !!pick;
  const o = node(open);
  return (
    <Box title="Office network map">
      <Seg label="Mode" labels={['Explore', 'Test me']} at={mode} onPick={(i) => { setMode(i); if (i === 1) start(); }} />
      {q && <p className="nt-job"><span className="muted">{pos + 1} / {qs.length}</span> {q.q}</p>}
      {(mode === 0 || q) && (
        <svg className="dl-map" viewBox="0 0 320 306" role="group" aria-label="A small office network">
          {MAP_LINKS.map(([a, b]) => { const A = node(a), B = node(b); return <line key={a + b} x1={A.x} y1={A.y} x2={B.x} y2={B.y} className={`dl-wire${b === 'laptop' ? ' wifi' : ''}`} />; })}
          {MAP_NODES.map((n) => (
            <g key={n.id} role="button" tabIndex={0} aria-label={names ? n.name : 'A device'} className={`dl-node ${st(n.id)}`} transform={`translate(${n.x} ${n.y})`} onClick={() => tap(n.id)} onKeyDown={keyTap(() => tap(n.id))}>
              <rect x="-24" y="-17" width="48" height="30" rx="6" className="dl-card" />
              <g className="dl-art"><KitArt k={n.kit} /></g>
              {names && <text y="23" className="dl-label">{n.name.replace(' (with NIC)', '').replace(' (Wi-Fi)', '').replace(' (ISP)', '')}</text>}
            </g>
          ))}
        </svg>
      )}
      {mode === 0 && (
        <div className="pp-detail" aria-live="polite">
          <p><b>{o.name}</b>: {o.job}</p>
          <p className="muted"><b>Layer:</b> {o.layer}. <b>Reads:</b> {o.reads}.</p>
        </div>
      )}
      {mode === 1 && (
        <div aria-live="polite">
          {q && pick && <p className={`nq-result ${pick === q.answer ? 'right' : 'wrong'}`}><b>{pick === q.answer ? 'Correct.' : `It is the ${node(q.answer).name}.`}</b> {node(q.answer).job}{' '}
            <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button></p>}
          {!q && <div className="nt-done"><b>You found {right} of {qs.length}.</b><button type="button" className="btn secondary nt-small" onClick={start}>Again, shuffled</button></div>}
        </div>
      )}
    </Box>
  );
}

// ---------- 2. Hub vs switch ----------
const STAR_POS: Record<StarPc, [number, number]> = { A: [50, 40], B: [250, 40], C: [50, 160], D: [250, 160] };
function HubSwitch() {
  const [kind, setKind] = useState<'hub' | 'switch'>('switch');
  const [from, setFrom] = useState<StarPc>('A');
  const [to, setTo] = useState<StarPc>('C');
  const [table, setTable] = useState<Partial<Record<StarPc, number>>>({});
  const [last, setLast] = useState<{ reached: StarPc[]; flooded: boolean; from: StarPc; to: StarPc } | null>(null);
  const send = () => { if (from === to) return; const r = deliver(kind, from, to, table); setTable(r.table); setLast({ reached: r.reached, flooded: r.flooded, from, to }); };
  const reset = (k: 'hub' | 'switch') => { setKind(k); setTable({}); setLast(null); };
  return (
    <Box title="Hub vs switch: send a frame">
      <Seg label="Device in the middle" labels={['Switch', 'Hub']} at={kind === 'switch' ? 0 : 1} onPick={(i) => reset(i === 0 ? 'switch' : 'hub')} />
      <div className="dl-pick">
        <span>From</span><Seg label="From" labels={[...STAR_PCS]} at={STAR_PCS.indexOf(from)} onPick={(i) => setFrom(STAR_PCS[i])} />
        <span>to</span><Seg label="To" labels={[...STAR_PCS]} at={STAR_PCS.indexOf(to)} onPick={(i) => setTo(STAR_PCS[i])} />
        <button type="button" className="btn nt-small" onClick={send} disabled={from === to}>Send</button>
      </div>
      <svg className="dl-star" viewBox="0 0 300 200" role="img" aria-label={last ? `Frame from ${last.from} reached ${last.reached.join(', ')}` : 'Four PCs round a device'}>
        {STAR_PCS.map((p) => {
          const [x, y] = STAR_POS[p];
          const lit = last && (p === last.from || last.reached.includes(p));
          const cls = !last ? '' : p === last.from ? ' from' : last.reached.includes(p) ? (p === last.to ? ' to' : ' extra') : '';
          return <line key={p} x1="150" y1="100" x2={x} y2={y} className={`dl-wire${lit ? ' lit' : ''}${cls}`} />;
        })}
        <g transform="translate(150 100)" className="dl-mid"><rect x="-26" y="-16" width="52" height="32" rx="6" className="dl-card" /><g className="dl-art"><KitArt k={kind} /></g></g>
        {STAR_PCS.map((p) => {
          const [x, y] = STAR_POS[p];
          const cls = !last ? '' : p === last.from ? 'from' : last.reached.includes(p) ? (p === last.to ? 'to' : 'extra') : '';
          return (
            <g key={p} transform={`translate(${x} ${y})`} className={`dl-node ${cls}`}>
              <rect x="-24" y="-17" width="48" height="30" rx="6" className="dl-card" /><g className="dl-art"><KitArt k="pc" /></g>
              <text y="-21" className="dl-label">PC {p} · port {STAR_PCS.indexOf(p) + 1}</text>
              <text y="24" className="dl-label small">{MAC_OF[p]}</text>
            </g>
          );
        })}
      </svg>
      <p className={`nq-result ${!last ? '' : last.flooded ? 'wrong' : 'right'}`} aria-live="polite">
        {!last ? 'Pick two PCs and press Send.'
          : kind === 'hub' ? <><b>The hub sent it to every PC</b> ({last.reached.join(', ')}). Only {last.to} keeps it; the others throw it away. A hub reads no address: one shared collision domain.</>
          : last.flooded ? <><b>The switch did not know {last.to} yet, so it flooded</b> to {last.reached.join(', ')}. It learned that {last.from} ({MAC_OF[last.from]}) is on port {STAR_PCS.indexOf(last.from) + 1}. Now send a frame back from {last.to}.</>
          : <><b>Straight to {last.to} only.</b> The switch found {MAC_OF[last.to]} in its MAC table, so no other PC sees the frame.</>}
      </p>
      {kind === 'switch' && (
        <><p className="dl-tabletitle">Switch MAC address table</p>
        <div className="dl-table" role="table" aria-label="Switch MAC address table">
          <div className="dl-row head" role="row"><span role="columnheader">MAC address</span><span role="columnheader">Port</span></div>
          {STAR_PCS.filter((p) => table[p] !== undefined).map((p) => <div key={p} className="dl-row" role="row"><span role="cell">{MAC_OF[p]} (PC {p})</span><span role="cell">{table[p]}</span></div>)}
          {Object.keys(table).length === 0 && <div className="dl-row" role="row"><span role="cell" className="muted">Empty: the switch has not seen any frame yet.</span></div>}
        </div></>
      )}
    </Box>
  );
}

// ---------- 3. Layer tower ----------
function Tower() {
  const [sel, setSel] = useState<number | null>(null);
  const [placed, setPlaced] = useState<Record<number, number>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [misses, setMisses] = useState(0);
  const place = (layer: number) => {
    if (sel === null) { setMsg({ ok: false, text: 'First tap a device below, then its layer.' }); return; }
    const d = TOWER[sel];
    if (d.layers.includes(layer)) { setPlaced((p) => ({ ...p, [sel]: layer })); setMsg({ ok: true, text: d.why }); setSel(null); }
    else { setMisses((m) => m + 1); setMsg({ ok: false, text: `Not layer ${layer}. Ask what the ${d.name.toLowerCase()} reads: no address → 1, MAC → 2, IP → 3, whole protocols → 7.` }); }
  };
  const done = Object.keys(placed).length === TOWER.length;
  return (
    <Box title="Put each device on its OSI layer">
      <p className="nt-hint">Tap a device, then the layer it works at.</p>
      <div className="dl-tower" role="group" aria-label="OSI layers">
        {[...OSI].reverse().map((name, ri) => {
          const layer = OSI.length - ri;
          const here = TOWER.map((d, i) => (placed[i] === layer ? d : null)).filter(Boolean) as typeof TOWER;
          return (
            <button key={name} type="button" className={`dl-layer l${layer}`} onClick={() => place(layer)}>
              <span className="dl-lnum">{layer}</span><span className="dl-lname">{name}</span>
              <span className="dl-here">{here.map((d) => <span key={d.name} className="dl-chip"><svg viewBox="-20 -15 40 30" width="22" height="16" aria-hidden="true"><KitArt k={d.kit} /></svg>{d.name}</span>)}</span>
            </button>
          );
        })}
      </div>
      <p className={`nt-hint${msg ? (msg.ok ? ' bn-good' : ' bn-bad') : ''}`} aria-live="polite">{msg?.text ?? '\u00a0'}</p>
      {!done ? (
        <div className="dl-tray" role="group" aria-label="Devices to place">
          {TOWER.map((d, i) => placed[i] === undefined && (
            <button key={d.name} type="button" aria-pressed={sel === i} className={`nq-opt${sel === i ? ' picked' : ''}`} onClick={() => setSel(i)}>
              <svg viewBox="-20 -15 40 30" width="30" height="22" aria-hidden="true"><KitArt k={d.kit} /></svg>{d.name}
            </button>
          ))}
        </div>
      ) : (
        <div className="nt-done" aria-live="polite"><b>{misses === 0 ? 'All placed, no mistakes!' : `All placed, with ${misses} wrong ${misses === 1 ? 'tap' : 'taps'}.`}</b>
          <button type="button" className="btn secondary nt-small" onClick={() => { setPlaced({}); setMsg(null); setMisses(0); }}>Again</button></div>
      )}
      <p className="nt-hint">Which address does it read? None = layer 1 (hub, repeater, modem). MAC = layer 2 (switch, bridge, access point). IP = layer 3 (router). A gateway translates whole protocols, up to layer 7.</p>
    </Box>
  );
}

// ---------- 4. Collision and broadcast domains ----------
function DomainArt({ id }: { id: string }) {
  const pc = (x: number, y: number) => <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}><rect x="-17" y="-14" width="34" height="26" rx="5" className="dl-card" /><g className="dl-art" transform="scale(0.85)"><KitArt k="pc" /></g></g>;
  const dev = (x: number, y: number, k: Kit, label: string) => <g transform={`translate(${x} ${y})`}><rect x="-22" y="-13" width="44" height="26" rx="5" className="dl-card" /><g className="dl-art"><KitArt k={k} /></g><text y="22" className="dl-label small">{label}</text></g>;
  const wire = (x1: number, y1: number, x2: number, y2: number) => <line key={`${x1}${y1}${x2}${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} className="dl-wire" />;
  if (id === 'hub4' || id === 'switch4') {
    const k: Kit = id === 'hub4' ? 'hub' : 'switch';
    const pts: [number, number][] = [[40, 30], [260, 30], [40, 130], [260, 130]];
    return <>{pts.map(([x, y]) => wire(150, 80, x, y))}{dev(150, 80, k, k === 'hub' ? 'Hub' : 'Switch')}{pts.map(([x, y]) => pc(x, y))}</>;
  }
  if (id === 'hubswitch') {
    return <>{wire(96, 80, 204, 80)}{[[24, 30], [24, 80], [24, 130]].map(([x, y]) => wire(96, 80, x, y))}{[[270, 40], [270, 120]].map(([x, y]) => wire(204, 80, x, y))}
      {dev(96, 80, 'hub', 'Hub')}{dev(204, 80, 'switch', 'Switch')}{[[24, 30], [24, 80], [24, 130]].map(([x, y]) => pc(x, y))}{[[270, 40], [270, 120]].map(([x, y]) => pc(x, y))}</>;
  }
  return <>{wire(84, 80, 150, 80)}{wire(150, 80, 216, 80)}{[[22, 25], [22, 80], [22, 135]].map(([x, y]) => wire(84, 80, x, y))}{[[278, 25], [278, 80], [278, 135]].map(([x, y]) => wire(216, 80, x, y))}
    {dev(84, 80, 'switch', 'Switch')}{dev(150, 80, 'router', 'Router')}{dev(216, 80, 'switch', 'Switch')}{[[22, 25], [22, 80], [22, 135]].map(([x, y]) => pc(x, y))}{[[278, 25], [278, 80], [278, 135]].map(([x, y]) => pc(x, y))}</>;
}
function Domains() {
  const [i, setI] = useState(0);
  const [c, setC] = useState<number | null>(null);
  const [b, setB] = useState<number | null>(null);
  const n = DOMAIN_NETS[i];
  const both = c !== null && b !== null;
  const nums = [1, 2, 3, 4, 5, 6, 7, 8];
  const row = (label: string, val: number | null, set: (v: number) => void, answer: number) => (
    <div className="dl-count"><span>{label}</span>
      <div className="dl-nums">{nums.map((x) => <button key={x} type="button" disabled={val !== null} className={`nq-opt${val === null ? '' : x === answer ? ' right' : x === val ? ' wrong' : ' dim'}`} onClick={() => set(x)}>{x}</button>)}</div>
    </div>
  );
  return (
    <Box title="Count the domains">
      <p className="nt-job"><span className="muted">{i + 1} / {DOMAIN_NETS.length}</span> {n.title}</p>
      <svg className="dl-dom" viewBox="0 0 300 160" role="img" aria-label={n.title}><DomainArt id={n.id} /></svg>
      {row('Collision domains', c, setC, n.collision)}
      {row('Broadcast domains', b, setB, n.broadcast)}
      <div aria-live="polite">
        {both && (
          <p className={`nq-result ${c === n.collision && b === n.broadcast ? 'right' : 'wrong'}`}>
            <b>{c === n.collision && b === n.broadcast ? 'Both right.' : `It is ${n.collision} collision and ${n.broadcast} broadcast.`}</b> {n.why}{' '}
            <button type="button" className="btn nt-small" onClick={() => { setI((x) => (x + 1) % DOMAIN_NETS.length); setC(null); setB(null); }}>{i + 1 < DOMAIN_NETS.length ? 'Next' : 'Start again'}</button>
          </p>
        )}
      </div>
      <p className="nt-hint">{DOMAIN_RULE}</p>
    </Box>
  );
}

// ---------- 5. Which device fits the gap? ----------
const KIT_OF: Record<string, Kit> = { Router: 'router', Hub: 'hub', Repeater: 'repeater', Bridge: 'bridge', Gateway: 'gateway', Modem: 'modem', Switch: 'switch', 'Access point': 'ap' };
function Gap() {
  const [order, setOrder] = useState(() => GAP_TASKS.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const restart = () => { setOrder(shuffle(GAP_TASKS.map((_, i) => i))); setPos(0); setPick(null); setRight(0); };
  const t = pos < order.length ? GAP_TASKS[order[pos]] : null;
  return (
    <Box title="Which device fits the gap?">
      {t ? (
        <>
          <p className="nt-job"><span className="muted">{pos + 1} / {order.length}</span> {t.note}. What goes in the middle?</p>
          <svg className="dl-gap" viewBox="0 0 300 90" role="img" aria-label={`${t.left}, a missing device, ${t.right}`}>
            <line x1="60" y1="40" x2="240" y2="40" className="dl-wire" />
            <g transform="translate(50 40)"><rect x="-34" y="-18" width="68" height="36" rx="6" className="dl-card" /><g className="dl-art"><KitArt k={t.leftKit} /></g><text y="32" className="dl-label">{t.left}</text></g>
            <g transform="translate(150 40)" className={`dl-slot${pick ? (pick === t.answer ? ' right' : ' wrong') : ''}`}><rect x="-26" y="-18" width="52" height="36" rx="6" />{pick ? <g className="dl-art"><KitArt k={KIT_OF[t.answer]} /></g> : <text y="7" className="dl-q">?</text>}</g>
            <g transform="translate(250 40)"><rect x="-34" y="-18" width="68" height="36" rx="6" className="dl-card" /><g className="dl-art"><KitArt k={t.rightKit} /></g><text y="32" className="dl-label">{t.right}</text></g>
          </svg>
          <div className="nt-devices">
            {t.options.map((o) => {
              const st = !pick ? '' : o === t.answer ? 'right' : o === pick ? 'wrong' : 'dim';
              return <button key={o} type="button" disabled={!!pick} className={`nq-opt ${st}`} onClick={() => { setPick(o); if (o === t.answer) setRight((n) => n + 1); }}><svg viewBox="-20 -15 40 30" width="28" height="21" aria-hidden="true"><KitArt k={KIT_OF[o]} /></svg>{o}</button>;
            })}
          </div>
          <div aria-live="polite">
            {pick && <p className={`nq-result ${pick === t.answer ? 'right' : 'wrong'}`}><b>{pick === t.answer ? 'Correct.' : `It is a ${t.answer.toLowerCase()}.`}</b> {t.why}{' '}
              <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button></p>}
          </div>
        </>
      ) : <div className="nt-done"><b>You got {right} of {order.length}.</b><button type="button" className="btn secondary nt-small" onClick={restart}>Again, shuffled</button></div>}
    </Box>
  );
}
