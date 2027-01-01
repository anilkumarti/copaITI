'use client';

// Hardware in pictures: a motherboard map ({{tool:board}}), a back panel to plug into ({{tool:backpanel}}),
// technician screens to tap ({{tool:hwscreens}}), a PC to build on the bench ({{tool:bench}}) and the memory
// pyramid ({{tool:pyramid}}). Facts come from lib/hwPicTools.ts; part icons from HwIcon.
import { useEffect, useRef, useState } from 'react';
import { ASSEMBLY_ORDER } from '@/lib/hwTools';
import { BENCH_LATER, BOARD_PARTS, BOARD_QS, HW_SCREENS, PLUG_TASKS, PYRAMID, SOCKETS, fasterPairs, type BoardPart, type SocketType } from '@/lib/hwPicTools';
import { Box, ScreenQuiz } from './PortPics';
import HwIcon from './HwIcon';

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

// ---------- 1. Motherboard map ----------
const TAG: Record<string, string> = { io: 'I/O', vrm: 'VRM', eps: '8-pin', cpu: 'CPU', ram: 'RAM', atx: '24-pin', pcie16: 'PCIe x16', m2: 'M.2', pcie1: 'x1', chipset: 'Chipset', sata: 'SATA', cmos: 'Battery', bios: 'BIOS', fpanel: 'Front panel' };

function BoardShape({ p }: { p: BoardPart }) {
  const { x, y, w, h } = p;
  switch (p.id) {
    case 'cpu': return <><rect x={x} y={y} width={w} height={h} rx="3" className="hb-metal" /><rect x={x + 16} y={y + 14} width={w - 32} height={h - 28} className="hb-chip" /><path d={`M${x + 4} ${y + h - 4}l8 0l-8 -8z`} className="hb-gold" /></>;
    case 'ram': return <>{[0, 1, 2, 3].map((i) => <rect key={i} x={x + 4 + i * 12} y={y} width="8" height={h} rx="2" className={i % 2 ? 'hb-slot alt' : 'hb-slot'} />)}</>;
    case 'sata': return <>{[0, 1, 2, 3].map((i) => <rect key={i} x={x} y={y + i * 24} width={w} height="18" rx="2" className="hb-sata" />)}</>;
    case 'cmos': return <><circle cx={x + w / 2} cy={y + h / 2} r={w / 2} className="hb-metal" /><text x={x + w / 2} y={y + h / 2 + 4} className="hb-small">+</text></>;
    case 'io': return <><rect x={x} y={y} width={w} height={h} rx="2" className="hb-metal" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={x + 10} y={y + 8 + i * 21} width={w - 20} height="13" rx="2" className="hb-port" />)}</>;
    case 'vrm': return <>{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={x + i * 16} y={y} width="12" height={h} rx="1" className="hb-chip" />)}</>;
    case 'atx': case 'eps': return <><rect x={x} y={y} width={w} height={h} rx="2" className="hb-power" />{Array.from({ length: p.id === 'atx' ? 12 : 4 }, (_, i) => p.id === 'atx'
      ? <rect key={i} x={x + 5} y={y + 4 + i * 8.6} width={w - 10} height="5" className="hb-pin" />
      : <rect key={i} x={x + 4 + i * 10} y={y + 6} width="6" height="8" className="hb-pin" />)}</>;
    case 'pcie16': case 'pcie1': case 'm2': return <rect x={x} y={y} width={w} height={h} rx="2" className={p.id === 'm2' ? 'hb-m2' : 'hb-slot'} />;
    case 'fpanel': return <><rect x={x} y={y} width={w} height={h} rx="2" className="hb-power" />{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={x + 8 + i * 9} cy={y + h / 2} r="2.2" className="hb-pinr" />)}</>;
    default: return <><rect x={x} y={y} width={w} height={h} rx="3" className="hb-chip" /><rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} rx="2" className="hb-chip inner" /></>;
  }
}

function MotherboardSvg({ hideTags, stateOf, onTap }: { hideTags: boolean; stateOf: (id: string) => string; onTap: (id: string) => void }) {
  return (
    <svg className="hb-board" viewBox="0 0 300 360" role="group" aria-label="A drawn motherboard">
      <rect x="1" y="1" width="298" height="358" rx="6" className="hb-pcb" />
      <path d="M60 60H82M174 84H186M130 128V142M178 150H196M220 164V196M246 221H258M130 262V268M184 279H196" className="hb-trace" />
      {[[14, 14], [286, 14], [14, 346], [286, 346], [150, 330]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" className="hb-hole" />)}
      {BOARD_PARTS.map((p) => (
        <g key={p.id} role="button" tabIndex={0} aria-label={hideTags ? 'A part of the board' : p.name} className={`hb-part ${stateOf(p.id)}`}
          onClick={() => onTap(p.id)} onKeyDown={keyTap(() => onTap(p.id))}>
          <rect x={p.x - 3} y={p.y - 3} width={p.w + 6} height={p.h + 6} rx="4" className="hb-hit" />
          <BoardShape p={p} />
          {!hideTags && <text x={p.x + p.w / 2} y={p.id === 'atx' || p.id === 'sata' ? p.y + p.h + 11 : p.id === 'cmos' ? p.y + p.h + 11 : p.y + p.h / 2 + 3.5}
            className={`hb-tag${p.id === 'cpu' || p.id === 'chipset' || p.id === 'vrm' || p.id === 'bios' ? ' light' : ''}`}>{TAG[p.id]}</text>}
        </g>
      ))}
    </svg>
  );
}

export function BoardMap() {
  const [mode, setMode] = useState(0);
  const [open, setOpen] = useState('cpu');
  const detail = useRef<HTMLDivElement>(null);
  const [qs, setQs] = useState(BOARD_QS);
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const startQuiz = () => { setQs(shuffle(BOARD_QS)); setPos(0); setPick(null); setRight(0); };
  const q = mode === 1 && pos < qs.length ? qs[pos] : null;
  const part = (id: string) => BOARD_PARTS.find((p) => p.id === id)!;
  const shown = part(open);
  const tap = (id: string) => {
    if (mode === 0) { setOpen(id); requestAnimationFrame(() => detail.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); return; }
    if (!q || pick) return;
    setPick(id); if (id === q.answer) setRight((n) => n + 1);
  };
  const stateOf = (id: string) => mode === 0 ? (id === open ? 'open' : '') : !q || !pick ? '' : id === q.answer ? 'right' : id === pick ? 'wrong' : 'dim';
  return (
    <Box title="Motherboard map">
      <Seg label="Mode" labels={['Walk around', 'Test me']} at={mode} onPick={(i) => { setMode(i); if (i === 1) startQuiz(); }} />
      {mode === 1 && q && <p className="nt-job"><span className="muted">{pos + 1} / {qs.length}</span> {q.q}</p>}
      {mode === 0 && <p className="nt-hint">Tap any part of the board.</p>}
      <div className="hb-wrap">
        {(mode === 0 || q) && <MotherboardSvg hideTags={mode === 1 && !pick} stateOf={stateOf} onTap={tap} />}
        {mode === 0 && (
          <div className="pp-detail" ref={detail} aria-live="polite">
            <div className="pp-detail-head"><HwIcon name={shown.icon} size={30} /><b>{shown.name}</b></div>
            <p>{shown.job}</p>
            <p className="muted">{shown.fact}</p>
          </div>
        )}
      </div>
      {mode === 1 && (
        <div aria-live="polite">
          {q && pick && (
            <p className={`nq-result ${pick === q.answer ? 'right' : 'wrong'}`}>
              <b>{pick === q.answer ? 'Correct.' : `Not that one: it is the ${part(q.answer).name} (green).`}</b> {part(q.answer).job}{' '}
              <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button>
            </p>
          )}
          {!q && (
            <div className="nt-done">
              <b>You found {right} of {qs.length}.</b>
              <button type="button" className="btn secondary nt-small" onClick={startQuiz}>Try again, shuffled</button>
            </div>
          )}
        </div>
      )}
      <p className="nt-hint">A drawing of a typical modern ATX board; real boards move things about a little.</p>
    </Box>
  );
}

// ---------- 2. Back panel ----------
function SocketArt({ type }: { type: SocketType }) {
  switch (type) {
    case 'ps2k': case 'ps2m': return <svg viewBox="0 0 40 40" className="bp-art"><circle cx="20" cy="20" r="15" fill={type === 'ps2k' ? '#7c3aed' : '#16a34a'} /><circle cx="20" cy="20" r="9" fill="#111" />{[[15, 16], [25, 16], [13, 22], [27, 22], [17, 26], [23, 26]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" fill="#ddd" />)}<rect x="18" y="12" width="4" height="4" fill="#111" /></svg>;
    case 'usb2': case 'usb3': return <svg viewBox="0 0 44 24" className="bp-art"><rect x="1" y="3" width="42" height="18" rx="2" fill="#cbd5e1" stroke="#64748b" /><rect x="5" y="7" width="34" height="6" fill={type === 'usb3' ? '#2563eb' : '#111'} /></svg>;
    case 'usbc': return <svg viewBox="0 0 36 18" className="bp-art"><rect x="1" y="2" width="34" height="14" rx="7" fill="#cbd5e1" stroke="#64748b" /><rect x="8" y="7" width="20" height="4" rx="2" fill="#111" /></svg>;
    case 'vga': return <svg viewBox="0 0 64 30" className="bp-art"><path d="M4 3h56l-5 24H9z" fill="#1d4ed8" stroke="#1e3a8a" />{[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => <circle key={`${r}${c}`} cx={15 + c * 8.5 + (r === 1 ? -2 : 0) + (r === 2 ? 1 : 0)} cy={9 + r * 7} r="1.6" fill="#e2e8f0" />))}</svg>;
    case 'dvi': return <svg viewBox="0 0 78 30" className="bp-art"><path d="M3 3h72v18l-6 6H9l-6-6z" fill="#f8fafc" stroke="#64748b" />{[0, 1, 2].map((r) => Array.from({ length: 8 }, (_, c) => <rect key={`${r}${c}`} x={8 + c * 6} y={8 + r * 5.5} width="3" height="3" fill="#334155" />))}<rect x="60" y="12" width="10" height="3" fill="#334155" /></svg>;
    case 'hdmi': return <svg viewBox="0 0 56 24" className="bp-art"><path d="M2 3h52v11l-6 7H8l-6-7z" fill="#cbd5e1" stroke="#475569" /><path d="M8 8h40v5l-4 4H12l-4-4z" fill="#111" /></svg>;
    case 'dp': return <svg viewBox="0 0 52 24" className="bp-art"><path d="M2 3h48v18H10l-8-8z" fill="#cbd5e1" stroke="#475569" /><path d="M8 8h36v8H13l-5-5z" fill="#111" /></svg>;
    case 'rj45': return <svg viewBox="0 0 40 40" className="bp-art"><rect x="2" y="2" width="36" height="36" rx="2" fill="#cbd5e1" stroke="#64748b" /><path d="M7 9h26v20h-8v5h-10v-5h-8z" fill="#111" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={9 + i * 3} y="10" width="1.5" height="5" fill="#eab308" />)}<circle cx="6" cy="6" r="2" fill="#22c55e" /><circle cx="34" cy="6" r="2" fill="#f59e0b" /></svg>;
    default: { const c = type === 'linein' ? '#7dd3fc' : type === 'lineout' ? '#84cc16' : '#f472b6'; return <svg viewBox="0 0 34 34" className="bp-art"><circle cx="17" cy="17" r="15" fill={c} /><circle cx="17" cy="17" r="5" fill="#111" /></svg>; }
  }
}

export function BackPanel() {
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const [names, setNames] = useState(false);
  const task = pos < PLUG_TASKS.length ? PLUG_TASKS[pos] : null;
  const typeOf = (id: string) => SOCKETS.find((s) => s.id === id)!.type;
  const tap = (id: string) => { if (!task || pick) return; setPick(id); if (task.answer.includes(typeOf(id))) setRight((n) => n + 1); };
  const ok = !!(task && pick && task.answer.includes(typeOf(pick)));
  const rows = [['ps2k', 'ps2m', 'usbc', 'rj45'], ['usb2a', 'usb2b', 'usb3a', 'usb3b'], ['vga', 'dvi', 'hdmi', 'dp'], ['linein', 'lineout', 'mic']];
  return (
    <Box title="Back panel: plug it in">
      {task ? <p className="nt-job"><span className="muted">{pos + 1} / {PLUG_TASKS.length}</span> Where does this plug in? <b>{task.device}</b></p>
        : <div className="nt-done"><b>You plugged in {right} of {PLUG_TASKS.length} correctly.</b><button type="button" className="btn secondary nt-small" onClick={() => { setPos(0); setPick(null); setRight(0); }}>Start again</button></div>}
      <div className="bp-panel" role="group" aria-label="The back of a PC">
        {rows.map((row, r) => (
          <div key={r} className="bp-row">
            {row.map((id) => {
              const s = SOCKETS.find((x) => x.id === id)!;
              const state = !task || !pick ? '' : task.answer.includes(s.type) ? 'right' : id === pick ? 'wrong' : '';
              return (
                <button key={id} type="button" className={`bp-socket ${s.type} ${state}`} onClick={() => tap(id)} aria-label={names || pick ? s.name : 'A socket'}>
                  <SocketArt type={s.type} />
                  {(names || state !== '') && <span className="bp-name">{s.name}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div aria-live="polite">
        {task && pick && (
          <p className={`nq-result ${ok ? 'right' : 'wrong'}`}>
            <b>{ok ? 'Correct.' : 'Not that one: the green socket is right.'}</b> {task.why}{' '}
            <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button>
          </p>
        )}
      </div>
      <label className="nt-check"><input type="checkbox" checked={names} onChange={(e) => setNames(e.target.checked)} /> Show the socket names</label>
    </Box>
  );
}

// ---------- 3. Technician screens ----------
export function HwScreens() {
  return <ScreenQuiz title="Spot it on screen" screens={HW_SCREENS} note="Drawings of the screens a technician meets; the words differ a little between makers." />;
}

// ---------- 4. Build it on the bench ----------
// ASSEMBLY_ORDER steps: 0 SMPS, 1 CPU, 2 paste and cooler, 3 RAM, 4 I/O shield and standoffs, 5 mount board,
// 6 drives, 7 graphics card, 8 power cables, 9 front panel, 10 close and check, 11 OS and drivers.
function BenchSvg({ done }: { done: number }) {
  const has = (i: number) => done > i;
  const inCase = has(5);
  const bx = inCase ? 62 : 222, by = inCase ? 26 : 70;
  return (
    <svg className="bn-svg" viewBox="0 0 330 230" role="img" aria-label={`The PC so far: ${done} of ${ASSEMBLY_ORDER.steps.length} steps done`}>
      <rect x="6" y="6" width="190" height="218" rx="6" className="bn-case" />
      <text x="101" y="220" className="bn-cap">Case</text>
      <rect x="208" y="56" width="116" height="140" rx="6" className="bn-mat" />
      <text x="266" y="208" className="bn-cap">Anti-static mat</text>
      {has(0) && <g><rect x="14" y="168" width="70" height="44" rx="3" className="bn-psu" /><circle cx="49" cy="190" r="14" className="bn-fan" /><text x="49" y="165" className="bn-cap">SMPS</text></g>}
      {has(4) && <g>{[[70, 34], [146, 34], [70, 146], [146, 146]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3" className="bn-gold" />)}<rect x="52" y="30" width="8" height="40" className="bn-shield" /></g>}
      <g transform={`translate(${bx} ${by})`}>
        <rect width="94" height="124" rx="3" className="bn-board" />
        <rect x="2" y="4" width="8" height="36" className="bn-io" />
        <rect x="26" y="14" width="30" height="30" className={has(1) ? 'bn-cpu' : 'bn-socket'} />
        {has(2) && <><rect x="22" y="10" width="38" height="38" rx="4" className="bn-cooler" /><circle cx="41" cy="29" r="14" className="bn-fan" /></>}
        <rect x="68" y="8" width="6" height="52" className={has(3) ? 'bn-ram' : 'bn-slotempty'} /><rect x="78" y="8" width="6" height="52" className={has(3) ? 'bn-ram' : 'bn-slotempty'} />
        <rect x="12" y="70" width="60" height="5" className="bn-slotempty" />
        {has(7) && <rect x="8" y="66" width="76" height="14" rx="2" className="bn-gpu" />}
      </g>
      {has(6) && <g><rect x="160" y="150" width="30" height="20" rx="2" className="bn-drive" /><rect x="160" y="176" width="30" height="20" rx="2" className="bn-drive" /><text x="175" y="145" className="bn-cap">Drives</text></g>}
      {has(8) && <path d="M78 178C110 178 120 150 148 110M84 186C120 190 150 190 160 184M60 168C60 110 70 60 96 40" className="bn-cable" />}
      {has(9) && <path d="M188 30C180 90 170 140 150 150" className="bn-cable thin" />}
      {has(10) && <><rect x="6" y="6" width="190" height="218" rx="6" className="bn-closed" /><rect x="24" y="94" width="154" height="66" rx="8" className="bn-screen" /><text x="101" y="112" className="bn-ok">BIOS: CPU, RAM</text><text x="101" y="128" className="bn-ok">and drives found ✓</text></>}
      {has(11) && <text x="101" y="150" className="bn-ok">OS and drivers in ✓</text>}
    </svg>
  );
}

export function Bench() {
  const steps = ASSEMBLY_ORDER.steps;
  const [pool, setPool] = useState(() => steps.map((_, i) => i));
  useEffect(() => { setPool(shuffle(steps.map((_, i) => i))); }, [steps]);
  const [done, setDone] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [misses, setMisses] = useState(0);
  const tap = (i: number) => {
    if (i === done) { setDone((d) => d + 1); setMsg({ ok: true, text: `${steps[i].label}: ${steps[i].note}` }); }
    else { setMisses((m) => m + 1); setMsg({ ok: false, text: `Not yet. ${BENCH_LATER[i]}` }); }
  };
  const restart = () => { setPool(shuffle(steps.map((_, i) => i))); setDone(0); setMsg(null); setMisses(0); };
  const finished = done === steps.length;
  return (
    <Box title="Build it on the bench">
      <p className="nt-hint">{finished ? 'Built!' : `Step ${done + 1} of ${steps.length}: tap what you do next. The picture fills in as you go.`}</p>
      <BenchSvg done={done} />
      <p className={`nt-hint${msg ? (msg.ok ? ' bn-good' : ' bn-bad') : ''}`} aria-live="polite">{msg?.text ?? '\u00a0'}</p>
      {!finished ? (
        <div className="nt-pool">
          {pool.filter((i) => i >= done).map((i) => <button key={i} type="button" className="nq-opt" onClick={() => tap(i)}>{steps[i].label}</button>)}
        </div>
      ) : (
        <div className="nt-done" aria-live="polite">
          <b>{misses === 0 ? 'Perfect build, no wrong steps!' : `Built, with ${misses} wrong ${misses === 1 ? 'step' : 'steps'}.`}</b>
          <button type="button" className="btn secondary nt-small" onClick={restart}>Build again</button>
        </div>
      )}
    </Box>
  );
}

// ---------- 5. Memory pyramid ----------
function PyramidSvg({ hide, stateOf, onTap }: { hide: (i: number) => boolean; stateOf: (i: number) => string; onTap: (i: number) => void }) {
  const n = PYRAMID.length, H = 40, top = 30, W = 260, cx = 150;
  return (
    <svg className="py-svg" viewBox="0 0 300 280" role="group" aria-label="The memory pyramid">
      <defs><marker id="py-arrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" className="py-arrowhead" /></marker></defs>
      {PYRAMID.map((l, i) => {
        const w0 = 40 + (W - 40) * (i / n), w1 = 40 + (W - 40) * ((i + 1) / n), y = 8 + i * H;
        const pts = `${cx - w0 / 2},${y} ${cx + w0 / 2},${y} ${cx + w1 / 2},${y + H - 3} ${cx - w1 / 2},${y + H - 3}`;
        return (
          <g key={l.label} role="button" tabIndex={0} aria-label={hide(i) ? `Layer ${i + 1}` : l.label} className={`py-layer l${i} ${stateOf(i)}`} onClick={() => onTap(i)} onKeyDown={keyTap(() => onTap(i))}>
            <polygon points={pts} />
            <text x={cx} y={y + H / 2 + 3} className="py-label">{hide(i) ? '?' : l.label}</text>
          </g>
        );
      })}
      <line x1="8" y1={8 + n * H - 10} x2="8" y2={top - 8} className="py-arrow" markerEnd="url(#py-arrow)" />
      <text x="16" y={top} className="py-side">Faster</text><text x="16" y={top + 13} className="py-side">costlier per GB</text>
      <line x1="292" y1="14" x2="292" y2={8 + n * H - 10} className="py-arrow" markerEnd="url(#py-arrow)" />
      <text x="286" y={8 + n * H - 24} className="py-side end">Bigger</text><text x="286" y={8 + n * H - 11} className="py-side end">cheaper</text>
    </svg>
  );
}

export function Pyramid() {
  const [mode, setMode] = useState(0);
  const [open, setOpen] = useState(2);
  // Fill it: the layers asked in a random order; a layer stays shown once placed.
  const [ask, setAsk] = useState<number[]>([]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrongAt, setWrongAt] = useState<number | null>(null);
  const [misses, setMisses] = useState(0);
  // Which is faster
  const [pairs, setPairs] = useState(() => fasterPairs().slice(0, 8));
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const startFill = () => { setAsk(shuffle(PYRAMID.map((_, i) => i))); setPlaced([]); setWrongAt(null); setMisses(0); };
  const startFaster = () => { setPairs(shuffle(fasterPairs()).slice(0, 8).map((p) => Math.random() < 0.5 ? p : { ...p, a: p.b, b: p.a })); setPos(0); setPick(null); setRight(0); };
  const target = mode === 1 && placed.length < ask.length ? ask[placed.length] : null;
  const tap = (i: number) => {
    if (mode === 0) { setOpen(i); return; }
    if (mode !== 1 || target === null || placed.includes(i)) return;
    if (i === target) { setPlaced((p) => [...p, i]); setWrongAt(null); } else { setWrongAt(i); setMisses((m) => m + 1); }
  };
  const l = PYRAMID[open];
  const pair = mode === 2 && pos < pairs.length ? pairs[pos] : null;
  return (
    <Box title="Memory pyramid">
      <Seg label="Mode" labels={['Explore', 'Fill it', 'Which is faster?']} at={mode} onPick={(i) => { setMode(i); if (i === 1) startFill(); if (i === 2) startFaster(); }} />
      {mode !== 2 && (
        <>
          {mode === 1 && (target !== null
            ? <p className="nt-job">Tap where <b>{PYRAMID[target].label}</b> goes. <span className="muted">({placed.length + 1} / {PYRAMID.length})</span></p>
            : <div className="nt-done"><b>{misses === 0 ? 'All in the right place!' : `Done, with ${misses} wrong ${misses === 1 ? 'tap' : 'taps'}.`}</b><button type="button" className="btn secondary nt-small" onClick={startFill}>Again</button></div>)}
          <PyramidSvg hide={(i) => mode === 1 && !placed.includes(i)} onTap={tap}
            stateOf={(i) => mode === 0 ? (i === open ? 'open' : '') : placed.includes(i) ? 'right' : wrongAt === i ? 'wrong' : ''} />
          {mode === 1 && wrongAt !== null && target !== null && <p className="nt-hint bn-bad" aria-live="polite">Not there: that layer is {PYRAMID[wrongAt].label}. Fastest at the top, biggest at the bottom.</p>}
          {mode === 0 && (
            <div className="pp-detail" aria-live="polite">
              <div className="pp-detail-head"><HwIcon name={l.label} size={30} /><b>{l.label}</b><span className={`py-badge${l.volatile ? ' vol' : ''}`}>{l.volatile ? 'Volatile: lost at power off' : 'Non-volatile: kept'}</span></div>
              <p><b>Speed:</b> {l.speed}</p>
              <p><b>Size:</b> {l.size}</p>
              <p className="muted">{l.where}</p>
            </div>
          )}
        </>
      )}
      {mode === 2 && (pair ? (
        <>
          <p className="nt-job"><span className="muted">{pos + 1} / {pairs.length}</span> Which is faster?</p>
          <div className="nt-devices two">
            {[pair.a, pair.b].map((o) => {
              const state = !pick ? '' : o === pair.answer ? 'right' : o === pick ? 'wrong' : 'dim';
              return <button key={o} type="button" className={`nq-opt ${state}`} disabled={!!pick} onClick={() => { setPick(o); if (o === pair.answer) setRight((n) => n + 1); }}><HwIcon name={o} size={20} /> {o}</button>;
            })}
          </div>
          <div aria-live="polite">
            {pick && (
              <p className={`nq-result ${pick === pair.answer ? 'right' : 'wrong'}`}>
                <b>{pick === pair.answer ? 'Correct.' : `It is ${pair.answer}.`}</b> {pair.answer} sits higher in the pyramid. {pair.answer}: {PYRAMID.find((x) => x.label === pair.answer)!.speed}.{' '}
                <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button>
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="nt-done"><b>You got {right} of {pairs.length}.</b><button type="button" className="btn secondary nt-small" onClick={startFaster}>Again, shuffled</button></div>
      ))}
      <p className="nt-hint">The lightning mark on an icon means volatile: the data is lost when the power goes off.</p>
    </Box>
  );
}
