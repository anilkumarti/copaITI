'use client';

// Wireless lab ({{tool:wirelesslab}}): range rings, the Wi-Fi timeline, 2.4 GHz channels, a router settings
// screen, the 1G to 5G staircase and a Bluetooth piconet. Facts come from lib/wirelessTools.ts.
import { useState } from 'react';
import { CHANNELS, GENERATIONS, GEN_QS, PICONET_ACTIVE, PICONET_DEVICES, RANGES, RANGE_QS, ROUTER_SCREENS, WIFI_QS, WIFI_STDS, channelMHz, clashes, type Gen } from '@/lib/wirelessTools';
import { Box, ScreenQuiz } from './PortPics';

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

/** Explore-or-test state shared by the tap-the-picture tools: in test mode, questions whose answer is a name. */
function useTapQuiz(qs: { q: string; answer: string }[]) {
  const [mode, setMode] = useState(0);
  const [list, setList] = useState(qs);
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const start = () => { setList(shuffle(qs)); setPos(0); setPick(null); setRight(0); };
  const q = mode === 1 && pos < list.length ? list[pos] : null;
  const answer = (name: string) => { if (!q || pick) return; setPick(name); if (name === q.answer) setRight((n) => n + 1); };
  const state = (name: string) => !q || !pick ? '' : name === q.answer ? 'right' : name === pick ? 'wrong' : 'dim';
  return { mode, setMode: (i: number) => { setMode(i); if (i === 1) start(); }, q, pos, total: list.length, pick, right, answer, state, start, next: () => { setPos((p) => p + 1); setPick(null); } };
}
function QuizFoot({ t, why }: { t: ReturnType<typeof useTapQuiz>; why: string }) {
  if (t.mode !== 1) return null;
  return (
    <div aria-live="polite">
      {t.q && t.pick && (
        <p className={`nq-result ${t.pick === t.q.answer ? 'right' : 'wrong'}`}><b>{t.pick === t.q.answer ? 'Correct.' : `It is ${t.q.answer}.`}</b> {why}{' '}
          <button type="button" className="btn nt-small" onClick={t.next}>Next</button></p>
      )}
      {!t.q && <div className="nt-done"><b>You got {t.right} of {t.total}.</b><button type="button" className="btn secondary nt-small" onClick={t.start}>Again, shuffled</button></div>}
    </div>
  );
}

export default function WirelessLab() {
  const parts: [string, React.ReactNode][] = [['Range', <Rings key="r" />], ['Wi-Fi', <Timeline key="w" />], ['Channels', <Channels key="c" />], ['Router', <Router key="o" />], ['1G–5G', <Gens key="g" />], ['Piconet', <Piconet key="p" />]];
  const [at, setAt] = useState(0);
  return (
    <div>
      <div className="nt-seg nt-switch cl-switch wl-switch" role="group" aria-label="Choose a wireless tool">
        {parts.map(([label], i) => <button key={label} type="button" className={i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => setAt(i)}>{label}</button>)}
      </div>
      {parts[at][1]}
    </div>
  );
}

// ---------- 1. Range rings ----------
function Rings() {
  const t = useTapQuiz(RANGE_QS);
  const [open, setOpen] = useState(2);
  const n = RANGES.length;
  const tap = (i: number) => (t.mode === 0 ? setOpen(i) : t.answer(RANGES[i].name));
  const r = (i: number) => 22 + i * 21;
  const cls = (i: number) => t.mode === 0 ? (i === open ? 'open' : '') : t.state(RANGES[i].name);
  const showNames = t.mode === 0 || !!t.pick;
  const a = t.q ? RANGES.find((x) => x.name === t.q!.answer)! : null;
  return (
    <Box title="How far does it reach?">
      <Seg label="Mode" labels={['Explore', 'Test me']} at={t.mode} onPick={t.setMode} />
      {t.q && <p className="nt-job"><span className="muted">{t.pos + 1} / {t.total}</span> {t.q.q}</p>}
      {(t.mode === 0 || t.q) && (
        <svg className="wl-rings" viewBox="0 0 300 300" role="group" aria-label="Wireless ranges as rings round a phone">
          {[...RANGES].map((x, i) => n - 1 - i).map((i) => (
            <g key={RANGES[i].name} role="button" tabIndex={0} aria-label={showNames ? RANGES[i].name : `Ring ${i + 1}`} className={`wl-ring r${i} ${cls(i)}`} onClick={() => tap(i)} onKeyDown={keyTap(() => tap(i))}>
              <circle cx="150" cy="150" r={r(i) + 18} />
            </g>
          ))}
          {RANGES.map((x, i) => showNames && <text key={x.name} x="150" y={150 - r(i) - 4} className="wl-ringname">{x.name.replace(' (4G/5G)', '')}</text>)}
          <rect x="141" y="136" width="18" height="28" rx="3" className="wl-phone" /><rect x="144" y="140" width="12" height="18" className="wl-screen" />
        </svg>
      )}
      {t.mode === 0 && (
        <div className="pp-detail" aria-live="polite">
          <p><b>{RANGES[open].name}:</b> {RANGES[open].range}. {RANGES[open].standard}.</p>
          <p className="muted">{RANGES[open].use}</p>
        </div>
      )}
      <QuizFoot t={t} why={a ? `${a.name}: ${a.range}. ${a.use}` : ''} />
      <p className="nt-hint">Not drawn to scale: each ring is many times bigger than the one inside it.</p>
    </Box>
  );
}

// ---------- 2. Wi-Fi timeline ----------
const BAND_CLASS = { '2.4': 'b24', '5': 'b5', '6': 'b6' } as const;
function Timeline() {
  const t = useTapQuiz(WIFI_QS);
  const [open, setOpen] = useState(3);
  const tap = (i: number) => (t.mode === 0 ? setOpen(i) : t.answer(WIFI_STDS[i].std));
  const s = WIFI_STDS[open];
  const a = t.q ? WIFI_STDS.find((x) => x.std === t.q!.answer)! : null;
  return (
    <Box title="Wi-Fi timeline">
      <Seg label="Mode" labels={['Explore', 'Test me']} at={t.mode} onPick={t.setMode} />
      {t.q && <p className="nt-job"><span className="muted">{t.pos + 1} / {t.total}</span> {t.q.q}</p>}
      {(t.mode === 0 || t.q) && (
        <div className="wl-line" role="group" aria-label="Wi-Fi standards in order">
          {WIFI_STDS.map((x, i) => (
            <button key={x.std} type="button" className={`wl-std ${t.mode === 0 ? (i === open ? 'open' : '') : t.state(x.std)}`} onClick={() => tap(i)}>
              <span className="wl-year">{x.year}</span>
              <b>{x.std.replace('802.11', '.11')}</b>
              <span className="wl-wifi">{t.mode === 0 || t.pick ? x.wifi.replace(' / 6E', '') : '?'}</span>
              <span className="wl-bands">{x.bands.map((b) => <i key={b} className={BAND_CLASS[b]} title={`${b} GHz`} />)}</span>
            </button>
          ))}
        </div>
      )}
      <p className="nt-hint wl-legend"><i className="b24" /> 2.4 GHz <i className="b5" /> 5 GHz <i className="b6" /> 6 GHz</p>
      {t.mode === 0 && (
        <div className="pp-detail" aria-live="polite">
          <p><b>{s.std} = {s.wifi}</b> ({s.year}): {s.bands.map((b) => `${b} GHz`).join(', ')}, {s.speed}.</p>
          <p className="muted">{s.note}</p>
        </div>
      )}
      <QuizFoot t={t} why={a ? `${a.std} = ${a.wifi}, ${a.bands.map((b) => `${b} GHz`).join(' and ')}, ${a.speed}.` : ''} />
      <p className="nt-hint">Remember: n, ac, ax, be = Wi-Fi 4, 5, 6, 7. &quot;11 is in the air, 3 is on the wire.&quot;</p>
    </Box>
  );
}

// ---------- 3. 2.4 GHz channels ----------
function Channels() {
  const [picked, setPicked] = useState<number[]>([]);
  const toggle = (c: number) => setPicked((p) => p.includes(c) ? p.filter((x) => x !== c) : p.length >= 3 ? [...p.slice(1), c] : [...p, c]);
  const bad = clashes(picked);
  const badSet = new Set(bad.flat());
  const ok = picked.length === 3 && bad.length === 0;
  const x = (c: number) => 12 + (c - 1) * 22;
  return (
    <Box title="2.4 GHz channels: three routers side by side">
      <p className="nt-hint">Three neighbours each need a channel. Tap three channels whose humps do not overlap.</p>
      <svg className="wl-chan" viewBox="0 0 300 140" role="img" aria-label={`Picked channels ${picked.join(', ') || 'none'}`}>
        <line x1="4" y1="110" x2="296" y2="110" className="wl-axis" />
        {CHANNELS.map((c) => {
          const on = picked.includes(c);
          return <path key={c} d={`M${x(c) - 44} 110 Q${x(c)} ${on ? 10 : 40} ${x(c) + 44} 110`} className={`wl-hump${on ? (badSet.has(c) ? ' bad' : ' good') : ''}`} />;
        })}
        {CHANNELS.map((c) => <text key={c} x={x(c)} y="126" className="wl-chnum">{c}</text>)}
        <text x="150" y="138" className="wl-axislabel">Channel (each about 22 MHz wide, only 5 MHz apart)</text>
      </svg>
      <div className="wl-chbtns" role="group" aria-label="Channels">
        {CHANNELS.map((c) => <button key={c} type="button" aria-pressed={picked.includes(c)} className={`nq-opt${picked.includes(c) ? (badSet.has(c) ? ' wrong' : ' right') : ''}`} onClick={() => toggle(c)}>{c}</button>)}
      </div>
      <p className={`nq-result ${ok ? 'right' : bad.length ? 'wrong' : ''}`} aria-live="polite">
        {ok ? <><b>No overlap.</b> Channels {[...picked].sort((a, b) => a - b).join(', ')} do not interfere. The usual answer is <b>1, 6 and 11</b>.</>
          : bad.length ? <><b>These overlap:</b> {bad.map(([a, b]) => `${a} and ${b}`).join('; ')}. Channels must be at least 5 apart.</>
          : <>Picked {picked.length} of 3{picked.length ? `: channel ${picked.join(', ')} (${picked.map(channelMHz).join(', ')} MHz)` : ''}.</>}
      </p>
      <p className="nt-hint">5 GHz has many more channels that do not overlap, which is one reason it is faster, but it reaches less far.</p>
    </Box>
  );
}

// ---------- 4. Router settings ----------
function Router() {
  return <ScreenQuiz title="Router settings: spot it" screens={ROUTER_SCREENS} note="A drawing of a typical home router's wireless page; the words differ a little between makers." />;
}

// ---------- 5. 1G to 5G ----------
function GenPic({ p }: { p: Gen['picture'] }) {
  const s = { fill: 'none', stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round' as const };
  switch (p) {
    case 'voice': return <g><path d="M-6 -4a8 8 0 0 1 0 8M-2 -8a13 13 0 0 1 0 16" {...s} /><circle cx="-12" cy="0" r="3" fill="#fff" /></g>;
    case 'sms': return <g><rect x="-11" y="-8" width="22" height="14" rx="3" {...s} /><path d="M-4 6l-3 5l7 -5" {...s} /></g>;
    case 'web': return <g><circle r="10" {...s} /><path d="M-10 0h20M0 -10c-6 6 -6 14 0 20M0 -10c6 6 6 14 0 20" {...s} /></g>;
    case 'video': return <g><rect x="-11" y="-8" width="22" height="16" rx="2" {...s} /><path d="M-3 -4l7 4l-7 4z" fill="#fff" /></g>;
    default: return <g><circle r="3" fill="#fff" />{[0, 60, 120, 180, 240, 300].map((d) => <g key={d} transform={`rotate(${d})`}><path d="M0 -4V-9" {...s} /><circle cy="-11" r="2" fill="#fff" /></g>)}</g>;
  }
}
function Gens() {
  const t = useTapQuiz(GEN_QS);
  const [open, setOpen] = useState(1);
  const tap = (i: number) => (t.mode === 0 ? setOpen(i) : t.answer(GENERATIONS[i].gen));
  const g = GENERATIONS[open];
  const a = t.q ? GENERATIONS.find((x) => x.gen === t.q!.answer)! : null;
  return (
    <Box title="1G to 5G">
      <Seg label="Mode" labels={['Climb it', 'Test me']} at={t.mode} onPick={t.setMode} />
      {t.q && <p className="nt-job"><span className="muted">{t.pos + 1} / {t.total}</span> {t.q.q}</p>}
      {(t.mode === 0 || t.q) && (
        <svg className="cl-ladder" viewBox="0 0 300 170" role="group" aria-label="Mobile generations as steps">
          {GENERATIONS.map((x, i) => {
            const h = 50 + i * 26, xx = 6 + i * 58;
            const st = t.mode === 0 ? (i === open ? 'open' : '') : t.state(x.gen);
            return (
              <g key={x.gen} role="button" tabIndex={0} aria-label={x.gen} className={`cl-step g${i} ${st}`} onClick={() => tap(i)} onKeyDown={keyTap(() => tap(i))}>
                <rect x={xx} y={166 - h} width="54" height={h} rx="4" />
                <text x={xx + 27} y={166 - h + 17} className="cl-stepname">{x.gen}</text>
                <g transform={`translate(${xx + 27} ${166 - h + 38})`}><GenPic p={x.picture} /></g>
              </g>
            );
          })}
        </svg>
      )}
      {t.mode === 0 && (
        <div className="pp-detail" aria-live="polite">
          <p><b>{g.gen}</b> ({g.year}): {g.feature}</p>
          <p className="muted">{g.tech}</p>
        </div>
      )}
      <QuizFoot t={t} why={a ? `${a.gen} (${a.year}): ${a.feature} ${a.tech}.` : ''} />
      <p className="nt-hint">One word each: 1G voice, 2G SMS, 3G internet, 4G video (LTE), 5G IoT.</p>
    </Box>
  );
}

// ---------- 6. Bluetooth piconet ----------
function Piconet() {
  const [joined, setJoined] = useState<string[]>(['Earphones', 'Mouse']);
  const active = joined.slice(0, PICONET_ACTIVE), parked = joined.slice(PICONET_ACTIVE);
  const toggle = (d: string) => setJoined((j) => j.includes(d) ? j.filter((x) => x !== d) : [...j, d]);
  const pos = (i: number, n: number) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [150 + Math.cos(a) * 95, 120 + Math.sin(a) * 88]; };
  return (
    <Box title="Bluetooth piconet">
      <p className="nt-hint">Pair devices with the phone (the master). Watch what happens after the seventh.</p>
      <svg className="wl-pico" viewBox="0 0 300 240" role="img" aria-label={`${active.length} active devices${parked.length ? `, ${parked.length} parked` : ''}`}>
        <circle cx="150" cy="120" r="108" className="wl-picoedge" />
        {active.map((d, i) => { const [x, y] = pos(i, PICONET_ACTIVE); return <g key={d}><line x1="150" y1="120" x2={x} y2={y} className="wl-link" /><circle cx={x} cy={y} r="21" className="wl-slave" /><text x={x} y={y + 2.5} className="wl-devname">{d.split(' ')[0]}</text></g>; })}
        <circle cx="150" cy="120" r="24" className="wl-master" /><text x="150" y="117" className="wl-devname light">Phone</text><text x="150" y="129" className="wl-devname light small">master</text>
      </svg>
      <div className="cl-names wl-devs" role="group" aria-label="Devices">
        {PICONET_DEVICES.map((d) => <button key={d} type="button" aria-pressed={joined.includes(d)} className={`nq-opt${joined.includes(d) ? (parked.includes(d) ? ' wrong' : ' right') : ''}`} onClick={() => toggle(d)}>{joined.includes(d) ? (parked.includes(d) ? '⏸ ' : '✓ ') : '+ '}{d}</button>)}
      </div>
      <p className={`nq-result ${parked.length ? 'wrong' : 'right'}`} aria-live="polite">
        <b>{1 + active.length} devices in the piconet</b> (1 master + {active.length} active slave{active.length === 1 ? '' : 's'}).
        {parked.length ? ` ${parked.join(', ')} must wait, parked: a piconet has at most 7 active slaves, 8 devices in all.` : ` Up to ${PICONET_ACTIVE - active.length} more can be active.`}
      </p>
      <p className="nt-hint">Several piconets joined together make a scatternet. Bluetooth is IEEE 802.15.1 on 2.4 GHz, about 10 m: a PAN. Remember 1 + 7 = 8.</p>
    </Box>
  );
}
