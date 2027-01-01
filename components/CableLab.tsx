'use client';

// Cable lab ({{tool:cablelab}}): cut ends to look inside, an RJ-45 cable builder, which cable joins two devices,
// the Cat ladder and the Ethernet name decoder. Facts come from lib/cableTools.ts.
import { useState } from 'react';
import { CABLE_OPTIONS, CATS, CAT_QS, CODE_MEANING, CUTAWAYS, ETH_NAMES, JOIN_TASKS, WIRE_NAMES, cableKind, endWires, joinAnswer, joinWhy, pinMap, splitEth, type Cutaway, type Device, type EndKind, type Wire } from '@/lib/cableTools';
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

export default function CableLab() {
  const parts: [string, React.ReactNode][] = [['Inside', <Inside key="i" />], ['Build', <Builder key="b" />], ['Join', <Join key="j" />], ['Cat ladder', <Ladder key="l" />], ['Names', <Decoder key="d" />]];
  const [at, setAt] = useState(0);
  return (
    <div>
      <div className="nt-seg nt-switch cl-switch" role="group" aria-label="Choose a cable tool">
        {parts.map(([label], i) => <button key={label} type="button" className={i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => setAt(i)}>{label}</button>)}
      </div>
      {parts[at][1]}
    </div>
  );
}

// ---------- 1. Inside the cable ----------
const SHORT: Record<Cutaway['id'], string> = { utp: 'UTP', stp: 'STP', coax: 'Coax', fibre: 'Fibre' };
const PAIR_COLOURS = ['#f97316', '#16a34a', '#2563eb', '#92400e'];
function Pairs({ r }: { r: number }) {
  return <>{PAIR_COLOURS.map((c, i) => {
    const a = (Math.PI / 2) * i + Math.PI / 4, cx = 100 + Math.cos(a) * r, cy = 100 + Math.sin(a) * r;
    return <g key={c}><circle cx={cx - 11} cy={cy} r="11" fill={c} stroke="#1f2937" strokeWidth="0.8" /><circle cx={cx + 11} cy={cy} r="11" fill="#fff" stroke="#1f2937" strokeWidth="0.8" /><path d={`M${cx + 4} ${cy - 8}L${cx + 18} ${cy + 8}`} stroke={c} strokeWidth="4" /></g>;
  })}</>;
}
function CutSvg({ c, open, onTap }: { c: Cutaway; open: number | null; onTap?: (i: number) => void }) {
  // Radii from the outside in, one per layer.
  const R: Record<Cutaway['id'], number[]> = { utp: [88, 0], stp: [90, 78, 0], coax: [88, 74, 60, 16], fibre: [88, 74, 46, 32, 12] };
  const fill = (i: number): string => {
    const name = c.layers[i].name;
    if (/jacket/i.test(name)) return c.id === 'fibre' ? '#f59e0b' : c.id === 'coax' ? '#111827' : '#60a5fa';
    if (/foil/i.test(name)) return 'url(#cl-foil)';
    if (/braid/i.test(name)) return 'url(#cl-braid)';
    if (/dielectric/i.test(name)) return '#f8fafc';
    if (/copper/i.test(name)) return '#c2410c';
    if (/Kevlar/.test(name)) return 'url(#cl-kevlar)';
    if (/Buffer/.test(name)) return '#e5e7eb';
    if (/Cladding/.test(name)) return '#bae6fd';
    if (/Core/.test(name)) return '#38bdf8';
    return '#cbd5e1';
  };
  const tappable = (i: number) => onTap ? { role: 'button', tabIndex: 0, 'aria-label': c.layers[i].name, onClick: () => onTap(i), onKeyDown: keyTap(() => onTap(i)) } : {};
  return (
    <svg className="cl-cut" viewBox="0 0 200 200" role="group" aria-label={onTap ? `Cut end of ${c.name}` : 'The cut end of a cable'}>
      <defs>
        <pattern id="cl-braid" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#9ca3af" /><path d="M0 0V6M3 0V6" stroke="#4b5563" strokeWidth="1.2" /></pattern>
        <pattern id="cl-foil" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#d1d5db" /><path d="M0 8L8 0" stroke="#f9fafb" strokeWidth="2" /></pattern>
        <pattern id="cl-kevlar" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="5" height="5" fill="#fde047" /><path d="M0 0V5" stroke="#ca8a04" strokeWidth="1" /></pattern>
      </defs>
      {c.layers.map((l, i) => {
        const r = R[c.id][i];
        const cls = `cl-layer${open === i ? ' open' : ''}`;
        if (r === 0) return <g key={l.name} className={cls} {...tappable(i)}><circle cx="100" cy="100" r={R[c.id][i - 1] - 4} fill={c.id === 'stp' ? '#475569' : '#1e3a8a'} fillOpacity="0.15" className="cl-hit" /><Pairs r={c.id === 'stp' ? 38 : 42} /></g>;
        return <circle key={l.name} cx="100" cy="100" r={r} fill={fill(i)} stroke="#1f2937" strokeWidth="1" className={cls} {...tappable(i)} />;
      })}
      {c.id === 'fibre' && <path d="M90 100l6 -6l6 12l6 -12" stroke="#fff" strokeWidth="1.5" fill="none" className="cl-light" />}
    </svg>
  );
}

function Inside() {
  const [mode, setMode] = useState(0);
  const [cable, setCable] = useState(0);
  const [layer, setLayer] = useState<number | null>(0);
  const [qs, setQs] = useState<number[]>([0, 1, 2, 3]);
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const start = () => { setQs(shuffle([0, 1, 2, 3, 0, 1, 2, 3]).slice(0, 8)); setPos(0); setPick(null); setRight(0); };
  const c = CUTAWAYS[cable];
  const q = mode === 1 && pos < qs.length ? CUTAWAYS[qs[pos]] : null;
  return (
    <Box title="Inside the cable">
      <Seg label="Mode" labels={['Look inside', 'Which cable is this?']} at={mode} onPick={(i) => { setMode(i); if (i === 1) start(); }} />
      {mode === 0 && (
        <>
          <div className="nt-seg cl-cables" role="group" aria-label="Cable">
            {CUTAWAYS.map((x, i) => <button key={x.id} type="button" className={i === cable ? 'on' : ''} aria-pressed={i === cable} onClick={() => { setCable(i); setLayer(0); }}>{SHORT[x.id]}</button>)}
          </div>
          <div className="cl-cutwrap">
            <CutSvg c={c} open={layer} onTap={setLayer} />
            <div className="pp-detail" aria-live="polite">
              <p className="nt-hint">Tap a layer of the cut end.</p>
              {layer !== null && <p><b>{c.layers[layer].name}:</b> {c.layers[layer].job}</p>}
              <p><b>Carries:</b> {c.carries}. <b>Connectors:</b> {c.connectors}.</p>
              <p className="muted">{c.hook}</p>
            </div>
          </div>
        </>
      )}
      {mode === 1 && (q ? (
        <>
          <p className="nt-job"><span className="muted">{pos + 1} / {qs.length}</span> Look at the cut end. Which cable is it?</p>
          <CutSvg c={q} open={null} />
          <div className="nt-devices">
            {CUTAWAYS.map((x) => {
              const state = !pick ? '' : x.name === q.name ? 'right' : x.name === pick ? 'wrong' : 'dim';
              return <button key={x.id} type="button" className={`nq-opt ${state}`} disabled={!!pick} onClick={() => { setPick(x.name); if (x.name === q.name) setRight((n) => n + 1); }}>{x.name}</button>;
            })}
          </div>
          <div aria-live="polite">
            {pick && <p className={`nq-result ${pick === q.name ? 'right' : 'wrong'}`}><b>{pick === q.name ? 'Correct.' : `It is ${q.name}.`}</b> {q.hook}{' '}
              <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button></p>}
          </div>
        </>
      ) : <div className="nt-done"><b>You named {right} of {qs.length}.</b><button type="button" className="btn secondary nt-small" onClick={start}>Again</button></div>)}
    </Box>
  );
}

// ---------- 2. Build a cable ----------
const WIRE_HEX: Record<string, string> = { o: '#f97316', g: '#16a34a', b: '#2563eb', br: '#92400e' };
const base = (w: Wire) => w.replace(/^w/, '');
const END_LABEL: Record<EndKind, string> = { A: 'T568A', B: 'T568B', R: 'Reversed (8 to 1)' };
function WireLine({ d, w }: { d: string; w: Wire }) {
  const c = WIRE_HEX[base(w)];
  return w.startsWith('w')
    ? <><path d={d} stroke="#fff" strokeWidth="6" fill="none" /><path d={d} stroke={c} strokeWidth="6" strokeDasharray="5 5" fill="none" /></>
    : <path d={d} stroke={c} strokeWidth="6" fill="none" />;
}
function Plug({ x, wires, label, flip }: { x: number; wires: Wire[]; label: string; flip?: boolean }) {
  return (
    <g>
      <rect x={x - 18} y="14" width="36" height="160" rx="4" className="cl-plug" />
      {wires.map((w, i) => (
        <g key={i}>
          <rect x={x - 10} y={22 + i * 19} width="20" height="12" rx="2" fill={w.startsWith('w') ? '#fff' : WIRE_HEX[base(w)]} stroke="#475569" />
          {w.startsWith('w') && <rect x={x - 10} y={26 + i * 19} width="20" height="4" fill={WIRE_HEX[base(w)]} />}
          <text x={flip ? x + 24 : x - 24} y={31 + i * 19} className={`cl-pin${flip ? '' : ' end'}`}>{i + 1}</text>
        </g>
      ))}
      <text x={x} y="190" className="cl-plugname">{label}</text>
    </g>
  );
}
function Builder() {
  const [left, setLeft] = useState<EndKind>('B');
  const [right, setRight] = useState<EndKind>('B');
  const [made, setMade] = useState<string[]>([]);
  const kinds: EndKind[] = ['A', 'B', 'R'];
  const lw = endWires(left), rw = endWires(right), map = pinMap(left, right), kind = cableKind(left, right);
  const set = (side: 'l' | 'r', k: EndKind) => {
    const l = side === 'l' ? k : left, r = side === 'r' ? k : right;
    if (side === 'l') setLeft(k); else setRight(k);
    const n = cableKind(l, r).name;
    if (!n.startsWith('Not') && !made.includes(n)) setMade((m) => [...m, n]);
  };
  const y = (pin: number) => 28 + (pin - 1) * 19;
  return (
    <Box title="Build a cable">
      <p className="nt-hint">Choose how each end is wired and watch which cable you have made. Can you make all three?</p>
      <div className="cl-ends">
        <div><span className="nt-label">Left end</span><Seg label="Left end" labels={kinds.map((k) => END_LABEL[k])} at={kinds.indexOf(left)} onPick={(i) => set('l', kinds[i])} /></div>
        <div><span className="nt-label">Right end</span><Seg label="Right end" labels={kinds.map((k) => END_LABEL[k])} at={kinds.indexOf(right)} onPick={(i) => set('r', kinds[i])} /></div>
      </div>
      <svg className="cl-build" viewBox="0 0 320 200" role="img" aria-label={`${END_LABEL[left]} to ${END_LABEL[right]}: ${kind.name}`}>
        {lw.map((w, i) => <WireLine key={i} w={w} d={`M58 ${y(i + 1)} C150 ${y(i + 1)} 170 ${y(map[i])} 262 ${y(map[i])}`} />)}
        <Plug x={40} wires={lw} label={END_LABEL[left]} />
        <Plug x={280} wires={rw} label={END_LABEL[right]} flip />
      </svg>
      <div className={`nq-result ${kind.name.startsWith('Not') ? 'wrong' : 'right'}`} aria-live="polite">
        <b>{kind.name}.</b> {kind.use}
      </div>
      <p className="nt-hint">Made so far: {['Straight-through', 'Crossover', 'Rollover (console)'].map((n) => <span key={n} className={`cl-made${made.includes(n) ? ' on' : ''}`}>{made.includes(n) ? '✓ ' : ''}{n}</span>)}</p>
      <p className="nt-hint">T568B pin 1 to 8: {endWires('B').map((w) => WIRE_NAMES[w]).join(', ')}. T568A swaps the orange and green pairs. Both keep blue on pins 4 and 5.</p>
    </Box>
  );
}

// ---------- 3. Which cable joins them? ----------
function DeviceArt({ d }: { d: Device }) {
  const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinejoin: 'round' as const };
  switch (d) {
    case 'PC': return <svg viewBox="0 0 48 48" className="cl-dev"><rect x="6" y="6" width="36" height="24" rx="2" {...s} /><path d="M18 38h12M24 30v8" {...s} /></svg>;
    case 'Laptop': return <svg viewBox="0 0 48 48" className="cl-dev"><rect x="10" y="10" width="28" height="20" rx="2" {...s} /><path d="M4 36h40l-4-6H8z" {...s} /></svg>;
    case 'Server': return <svg viewBox="0 0 48 48" className="cl-dev"><rect x="12" y="4" width="24" height="40" rx="2" {...s} /><path d="M17 12h14M17 20h14M17 28h14" {...s} /><circle cx="30" cy="37" r="1.5" fill="currentColor" /></svg>;
    case 'Router': return <svg viewBox="0 0 48 48" className="cl-dev"><rect x="4" y="22" width="40" height="14" rx="3" {...s} /><path d="M14 22L10 8M34 22L38 8" {...s} /><circle cx="12" cy="29" r="1.5" fill="currentColor" /><circle cx="18" cy="29" r="1.5" fill="currentColor" /></svg>;
    case 'Switch': return <svg viewBox="0 0 48 48" className="cl-dev"><rect x="2" y="16" width="44" height="16" rx="2" {...s} />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={6 + i * 6.5} y="21" width="4.5" height="5" fill="currentColor" />)}</svg>;
    default: return <svg viewBox="0 0 48 48" className="cl-dev"><rect x="6" y="16" width="36" height="16" rx="2" {...s} />{[0, 1, 2, 3].map((i) => <rect key={i} x={11 + i * 7} y="21" width="4.5" height="5" fill="currentColor" />)}<text x="24" y="42" textAnchor="middle" fontSize="7" fill="currentColor">HUB</text></svg>;
  }
}
function Join() {
  const [order, setOrder] = useState(() => JOIN_TASKS.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const restart = () => { setOrder(shuffle(JOIN_TASKS.map((_, i) => i))); setPos(0); setPick(null); setRight(0); };
  const t = pos < order.length ? JOIN_TASKS[order[pos]] : null;
  const ans = t ? joinAnswer(t) : null;
  return (
    <Box title="Which cable joins them?">
      {t && ans ? (
        <>
          <p className="nt-job"><span className="muted">{pos + 1} / {order.length}</span> Which cable joins these two?</p>
          <div className="cl-join">
            <div className="cl-devbox"><DeviceArt d={t.a} /><span>{t.a}{t.console ? ' (serial/USB)' : ''}</span></div>
            <svg viewBox="0 0 100 20" className={`cl-link${pick ? (pick === ans ? ' right' : ' wrong') : ''}`} aria-hidden="true"><path d="M2 10C30 2 70 18 98 10" /></svg>
            <div className="cl-devbox"><DeviceArt d={t.b} /><span>{t.b}{t.console ? ' console port' : ''}</span></div>
          </div>
          <div className="nt-devices">
            {CABLE_OPTIONS.map((o) => {
              const state = !pick ? '' : o === ans ? 'right' : o === pick ? 'wrong' : 'dim';
              return <button key={o} type="button" className={`nq-opt ${state}`} disabled={!!pick} onClick={() => { setPick(o); if (o === ans) setRight((n) => n + 1); }}>{o}</button>;
            })}
          </div>
          <div aria-live="polite">
            {pick && <p className={`nq-result ${pick === ans ? 'right' : 'wrong'}`}><b>{pick === ans ? 'Correct.' : `It is ${ans}.`}</b> {joinWhy(t)}{' '}
              <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button></p>}
          </div>
        </>
      ) : <div className="nt-done"><b>You got {right} of {order.length}.</b><button type="button" className="btn secondary nt-small" onClick={restart}>Again, shuffled</button></div>}
      <p className="nt-hint">Remember: unlike devices → straight. Like devices → cross. Console → rollover. PC, laptop, server and router count as one kind; switch and hub as the other. Ports with Auto-MDIX accept either, but the exam asks for the correct one.</p>
    </Box>
  );
}

// ---------- 4. Cat ladder ----------
function Ladder() {
  const [mode, setMode] = useState(0);
  const [open, setOpen] = useState(2);
  const [qs, setQs] = useState(CAT_QS);
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const start = () => { setQs(shuffle(CAT_QS)); setPos(0); setPick(null); setRight(0); };
  const q = mode === 1 && pos < qs.length ? qs[pos] : null;
  const tap = (i: number) => {
    if (mode === 0) { setOpen(i); return; }
    if (!q || pick) return;
    setPick(CATS[i].name); if (CATS[i].name === q.answer) setRight((n) => n + 1);
  };
  const c = CATS[open];
  const state = (i: number) => mode === 0 ? (i === open ? 'open' : '') : !q || !pick ? '' : CATS[i].name === q.answer ? 'right' : CATS[i].name === pick ? 'wrong' : '';
  return (
    <Box title="Cat ladder">
      <Seg label="Mode" labels={['Climb it', 'Test me']} at={mode} onPick={(i) => { setMode(i); if (i === 1) start(); }} />
      {q && <p className="nt-job"><span className="muted">{pos + 1} / {qs.length}</span> {q.q}</p>}
      {(mode === 0 || q) && (
        <svg className="cl-ladder" viewBox="0 0 300 190" role="group" aria-label="Cable categories as steps">
          {CATS.map((x, i) => {
            const h = 30 + i * 22, xx = 6 + i * 41.5;
            return (
              <g key={x.name} role="button" tabIndex={0} aria-label={x.name} className={`cl-step s${i} ${state(i)}`} onClick={() => tap(i)} onKeyDown={keyTap(() => tap(i))}>
                <rect x={xx} y={184 - h} width="39" height={h} rx="3" />
                <text x={xx + 19.5} y={184 - h + 15} className="cl-stepname">{x.name.replace('Cat ', '')}</text>
                {mode === 0 && <text x={xx + 19.5} y={180} className="cl-stepspeed">{x.speed.split(' (')[0].replace(' Mbps', 'M').replace(' Gbps', 'G').replace('25 to 40', '25–40')}</text>}
              </g>
            );
          })}
          <text x="8" y="14" className="cl-axis">Higher Cat → faster, more MHz</text>
        </svg>
      )}
      {mode === 0 && (
        <div className="pp-detail" aria-live="polite">
          <p><b>{c.name}:</b> {c.speed}, {c.mhz} MHz, up to {c.distance} per run.</p>
          <p className="muted">{c.note}</p>
        </div>
      )}
      {mode === 1 && (
        <div aria-live="polite">
          {q && pick && (() => { const a = CATS.find((x) => x.name === q.answer)!; return (
            <p className={`nq-result ${pick === q.answer ? 'right' : 'wrong'}`}><b>{pick === q.answer ? 'Correct.' : `It is ${q.answer}.`}</b> {a.name}: {a.speed}, {a.mhz} MHz, {a.distance}.{' '}
              <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button></p>); })()}
          {!q && <div className="nt-done"><b>You got {right} of {qs.length}.</b><button type="button" className="btn secondary nt-small" onClick={start}>Again, shuffled</button></div>}
        </div>
      )}
      <p className="nt-hint">Say it as a ladder: 3 is 10 (Mbps), 5 is 100, 5e is 1 G, 6a is 10 G for 100 m. Every twisted-pair run stops at 100 m (Cat 8: 30 m).</p>
    </Box>
  );
}

// ---------- 5. Ethernet name decoder ----------
function Decoder() {
  const [mode, setMode] = useState(0);
  const [sel, setSel] = useState(2);
  const [qs, setQs] = useState<{ i: number; options: number[] }[]>([]);
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const start = () => {
    setQs(shuffle(ETH_NAMES.map((_, i) => i)).slice(0, 8).map((i) => ({ i, options: shuffle([i, ...shuffle(ETH_NAMES.map((_, j) => j).filter((j) => j !== i)).slice(0, 3)]) })));
    setPos(0); setPick(null); setRight(0);
  };
  const e = ETH_NAMES[sel];
  const [sp, b, code] = splitEth(e.name);
  const q = mode === 1 && pos < qs.length ? qs[pos] : null;
  return (
    <Box title="Ethernet name decoder">
      <Seg label="Mode" labels={['Decode', 'Test me']} at={mode} onPick={(i) => { setMode(i); if (i === 1) start(); }} />
      {mode === 0 && (
        <>
          <div className="cl-names">
            {ETH_NAMES.map((x, i) => <button key={x.name} type="button" className={`nq-opt${i === sel ? ' picked' : ''}`} aria-pressed={i === sel} onClick={() => setSel(i)}>{x.name}</button>)}
          </div>
          <div className="cl-decode" aria-live="polite">
            <div className="cl-part speed"><b>{sp}</b><span>{e.speed}</span></div>
            <div className="cl-part base"><b>{b}</b><span>Baseband: one signal uses the whole cable</span></div>
            <div className="cl-part code"><b>{code}</b><span>{CODE_MEANING[code] ?? e.medium}</span></div>
          </div>
          <p className="nt-hint"><b>{e.name}</b>: {e.speed} over {e.medium.toLowerCase()}, up to {e.distance}.</p>
        </>
      )}
      {mode === 1 && (q ? (() => { const a = ETH_NAMES[q.i]; return (
        <>
          <p className="nt-job"><span className="muted">{pos + 1} / {qs.length}</span> Which name means {a.speed} over {a.medium.replace(/ \(.*\)$/, '').toLowerCase()}, up to {a.distance}?</p>
          <div className="nt-devices">
            {q.options.map((o) => {
              const state = pick === null ? '' : o === q.i ? 'right' : o === pick ? 'wrong' : 'dim';
              return <button key={o} type="button" className={`nq-opt ${state}`} disabled={pick !== null} onClick={() => { setPick(o); if (o === q.i) setRight((n) => n + 1); }}>{ETH_NAMES[o].name}</button>;
            })}
          </div>
          <div aria-live="polite">
            {pick !== null && <p className={`nq-result ${pick === q.i ? 'right' : 'wrong'}`}><b>{pick === q.i ? 'Correct.' : `It is ${a.name}.`}</b> {splitEth(a.name)[0]} = {a.speed}; {CODE_MEANING[splitEth(a.name)[2]]}{' '}
              <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button></p>}
          </div>
        </>); })() : <div className="nt-done"><b>You got {right} of {qs.length}.</b><button type="button" className="btn secondary nt-small" onClick={start}>Again, shuffled</button></div>)}
    </Box>
  );
}
