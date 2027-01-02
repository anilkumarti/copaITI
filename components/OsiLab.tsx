'use client';

// OSI picture lab ({{tool:osilab}}): OSI onto TCP/IP, the TCP handshake against UDP, a frame's addresses
// hop by hop, which layer a fault is in, and a 60-second layer sprint. Data and rules: lib/osiTools.ts.
import { useEffect, useRef, useState } from 'react';
import { FAULTS, FRAME_FIELDS, HANDSHAKE, HANDSHAKE_DECOYS, HOP_NODES, LAYERS, PDU, TCPIP, TCPIP_OF, TCPIP_PROTOS, TCP_DATA, UDP_DATA, changed, hopFrames, sprintQ, type FrameField, type Icon, type Msg, type SprintQ } from '@/lib/osiTools';
import { KitArt } from './DeviceLab';
import { Box } from './PortPics';

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
const Done = ({ right, of, again }: { right: number; of: number; again: () => void }) => (
  <div className="nt-done"><b>You got {right} of {of}.</b><button type="button" className="btn secondary nt-small" onClick={again}>Again, shuffled</button></div>
);
function useRound(n: number) {
  const [order, setOrder] = useState(() => Array.from({ length: n }, (_, i) => i));
  const [pos, setPos] = useState(0);
  const [right, setRight] = useState(0);
  return {
    at: pos < n ? order[pos] : null, pos, right, n,
    score: () => setRight((r) => r + 1),
    next: () => setPos((p) => p + 1),
    restart: () => { setOrder(shuffle(Array.from({ length: n }, (_, i) => i))); setPos(0); setRight(0); },
  };
}
function Seg({ labels, at, onPick, label }: { labels: string[]; at: number; onPick: (i: number) => void; label: string }) {
  return (
    <div className="nt-seg" role="group" aria-label={label}>
      {labels.map((l, i) => <button key={l} type="button" className={i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => onPick(i)}>{l}</button>)}
    </div>
  );
}

export default function OsiLab() {
  const parts: [string, React.ReactNode][] = [['OSI → TCP/IP', <MapIt key="m" />], ['Handshake', <Shake key="h" />], ['Hop by hop', <Hops key="o" />], ['Fault finder', <Faults key="f" />], ['Sprint', <Sprint key="s" />]];
  const [at, setAt] = useState(0);
  return (
    <div>
      <div className="nt-seg nt-switch cl-switch wl-switch" role="group" aria-label="Choose an OSI tool">
        {parts.map(([label], i) => <button key={label} type="button" className={i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => setAt(i)}>{label}</button>)}
      </div>
      {parts[at][1]}
    </div>
  );
}

// ---------- 1. OSI → TCP/IP ----------
const ROW = 30, TOP = 6;
const rowY = (n: number) => TOP + (7 - n) * ROW; // layer 7 at the top
const BAND_SPAN: [number, number][] = [[1, 2], [3, 3], [4, 4], [5, 7]]; // OSI layers inside each TCP/IP layer
function MapIt() {
  const [order, setOrder] = useState([7, 6, 5, 4, 3, 2, 1]);
  const [pos, setPos] = useState(0);
  const [done, setDone] = useState<number[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  useEffect(() => { setOrder(shuffle([1, 2, 3, 4, 5, 6, 7])); }, []);
  const n = pos < 7 ? order[pos] : null;
  const ans = n === null ? -1 : TCPIP_OF[n - 1];
  const restart = () => { setOrder(shuffle([1, 2, 3, 4, 5, 6, 7])); setPos(0); setDone([]); setPick(null); setRight(0); };
  const choose = (t: number) => { if (pick !== null || n === null) return; setPick(t); setDone((d) => [...d, n]); if (t === ans) setRight((r) => r + 1); };
  return (
    <Box title="Fit the 7 OSI layers into the 4 TCP/IP layers">
      <svg className="ol-map" viewBox="0 0 300 228" role="img" aria-label="OSI stack on the left, TCP/IP stack on the right">
        <text x="65" y="225" className="dl-label small">OSI (7)</text><text x="235" y="225" className="dl-label small">TCP/IP (4)</text>
        {[1, 2, 3, 4, 5, 6, 7].map((l) => {
          const y = rowY(l), on = done.includes(l), cur = l === n;
          return (
            <g key={l}>
              {on && <path d={`M122 ${y + 12} H178`} className={`ol-link t${TCPIP_OF[l - 1]}`} />}
              <rect x="8" y={y} width="114" height={ROW - 5} rx="5" className={`ol-osi${on ? ` t${TCPIP_OF[l - 1]}` : ''}${cur ? ' cur' : ''}`} />
              <text x="16" y={y + 16} className="ol-txt"><tspan className="ol-n">{l}</tspan> {LAYERS[l - 1]}</text>
            </g>
          );
        })}
        {BAND_SPAN.map(([lo, hi], t) => {
          const y = rowY(hi), h = (hi - lo + 1) * ROW - 5;
          const full = done.filter((l) => TCPIP_OF[l - 1] === t).length === hi - lo + 1;
          return (
            <g key={t}>
              <rect x="178" y={y} width="114" height={h} rx="5" className={`ol-tcp t${t}${full ? ' full' : ''}`} />
              <text x="235" y={y + h / 2 + 4} className="dl-label">{TCPIP[t]}</text>
            </g>
          );
        })}
      </svg>
      {n !== null ? (
        <>
          <p className="nt-job"><span className="muted">{pos + 1} / 7</span> OSI layer <b>{n}, {LAYERS[n - 1]}</b> goes into which TCP/IP layer?</p>
          <div className="nt-devices">
            {[3, 2, 1, 0].map((t) => {
              const st = pick === null ? '' : t === ans ? 'right' : t === pick ? 'wrong' : 'dim';
              return <button key={t} type="button" disabled={pick !== null} className={`nq-opt ${st}`} onClick={() => choose(t)}>{TCPIP[t]}</button>;
            })}
          </div>
          <div aria-live="polite">
            {pick !== null && <p className={`nq-result ${pick === ans ? 'right' : 'wrong'}`}><b>{pick === ans ? 'Correct.' : `It is ${TCPIP[ans]}.`}</b>{' '}
              {ans === 3 ? 'TCP/IP folds the top three OSI layers (Application, Presentation, Session) into one Application layer.' : ans === 0 ? 'TCP/IP joins Data Link and Physical into Network Access (also called Link).' : ans === 1 ? 'The OSI Network layer is called Internet in TCP/IP: IP lives here.' : 'Transport keeps its name in both models: TCP and UDP.'}{' '}
              <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button></p>}
          </div>
        </>
      ) : (
        <>
          <Done right={right} of={7} again={restart} />
          <div className="dl-table ol-table" role="table" aria-label="TCP/IP layers and their protocols">
            {[3, 2, 1, 0].map((t) => <div key={t} className="dl-row" role="row"><span role="cell"><b>{TCPIP[t]}</b></span><span role="cell">{TCPIP_PROTOS[t]}</span></div>)}
          </div>
        </>
      )}
      <p className="muted ip-hint">OSI is the 7-layer reference model (ISO). TCP/IP is the 4-layer model the Internet actually runs on.</p>
    </Box>
  );
}

// ---------- 2. Handshake ----------
function Ladder({ msgs, title }: { msgs: Msg[]; title: string }) {
  const h = 46 + Math.max(msgs.length, 1) * 30;
  return (
    <svg className="ol-ladder" viewBox={`0 0 300 ${h}`} role="img" aria-label={title}>
      <g transform="translate(50 14)"><g className="dl-art"><KitArt k="laptop" /></g></g>
      <g transform="translate(250 14)"><g className="dl-art"><KitArt k="server" /></g></g>
      <text x="50" y="40" className="dl-label small">Client</text><text x="250" y="40" className="dl-label small">Server</text>
      <path d={`M50 44 V${h}`} className="ol-life" /><path d={`M250 44 V${h}`} className="ol-life" />
      {msgs.map((m, i) => {
        const y = 60 + i * 30, c = m.from === 'c';
        const x1 = c ? 52 : 248, x2 = m.lost ? 150 : c ? 246 : 54;
        return (
          <g key={i} className={`ol-msg${m.lost ? ' lost' : ''}${c ? '' : ' back'}`}>
            <path d={`M${x1} ${y} L${x2} ${y}`} />
            {!m.lost && <path d={c ? `M${x2} ${y}l-7 -4v8z` : `M${x2} ${y}l7 -4v8z`} className="ol-head" />}
            {m.lost && <text x="156" y={y + 4} className="ol-x">✕</text>}
            <text x="150" y={y - 5} className="dl-label">{m.label}</text>
          </g>
        );
      })}
    </svg>
  );
}
function Shake() {
  const [mode, setMode] = useState(0);
  const [pool, setPool] = useState(() => [...HANDSHAKE.map((m) => m.label), ...HANDSHAKE_DECOYS]);
  const [got, setGot] = useState(0);
  const [miss, setMiss] = useState<string | null>(null);
  const [shown, setShown] = useState(0);
  useEffect(() => { setPool(shuffle([...HANDSHAKE.map((m) => m.label), ...HANDSHAKE_DECOYS])); }, []);
  const reset = (m: number) => { setMode(m); setGot(0); setMiss(null); setShown(0); setPool(shuffle([...HANDSHAKE.map((x) => x.label), ...HANDSHAKE_DECOYS])); };
  const tap = (l: string) => { if (l === HANDSHAKE[got].label) { setGot((g) => g + 1); setMiss(null); } else setMiss(l); };
  const tcp = mode === 0;
  const data = tcp ? TCP_DATA : UDP_DATA;
  const msgs = tcp ? [...HANDSHAKE.slice(0, got), ...(got === 3 ? TCP_DATA.slice(0, shown) : [])] : UDP_DATA.slice(0, shown);
  const lastNote = msgs.length ? msgs[msgs.length - 1].note : null;
  return (
    <Box title={tcp ? 'TCP: shake hands first' : 'UDP: just send it'}>
      <Seg label="Protocol" labels={['TCP', 'UDP']} at={mode} onPick={reset} />
      <Ladder msgs={msgs} title={tcp ? 'TCP messages between client and server' : 'UDP messages from client to server'} />
      <div aria-live="polite">{lastNote && <p className="ip-card ol-note"><b>{msgs[msgs.length - 1].label}:</b> {lastNote}</p>}</div>
      {tcp && got < 3 && (
        <>
          <p className="nt-job">Tap the handshake messages in order. Message {got + 1} of 3.</p>
          <div className="nt-devices">
            {pool.filter((l) => !HANDSHAKE.slice(0, got).some((m) => m.label === l)).map((l) => <button key={l} type="button" className={`nq-opt${miss === l ? ' wrong' : ''}`} onClick={() => tap(l)}>{l}</button>)}
          </div>
          {miss && <p className="nq-result wrong">{miss === 'FIN' ? 'FIN closes a connection; there is nothing to close yet.' : miss === 'RST' ? 'RST aborts a connection. Try again.' : 'Not yet: think about who speaks first.'}</p>}
        </>
      )}
      {(!tcp || got === 3) && (
        <div className="nt-row">
          {shown < data.length
            ? <button type="button" className="btn nt-small" onClick={() => setShown((s) => s + 1)}>{shown === 0 ? 'Send the data' : 'Next message'}</button>
            : <p className="nq-result right">{tcp ? <><b>Reliable.</b> Connection first, every piece confirmed, lost data sent again, in order. Used for web, email and file transfer.</> : <><b>Fast, but no promises.</b> No handshake, no ACKs, no resending. Used for video calls, live streams, online games, DNS and VoIP.</>}</p>}
          {(shown > 0 || got > 0) && <button type="button" className="btn secondary nt-small" onClick={() => reset(mode)}>Start again</button>}
        </div>
      )}
      <p className="muted ip-hint">Remember: TCP = a phone call (connect first, every word confirmed). UDP = a postcard (just send it).</p>
    </Box>
  );
}

// ---------- 3. Hop by hop ----------
const FRAMES = hopFrames();
function Hops() {
  const [hop, setHop] = useState(0); // the link being asked about
  const [first, setFirst] = useState<string | null>(null);
  const [marks, setMarks] = useState<FrameField[]>([]);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const x = (i: number) => 36 + i * 76;
  const shownUpTo = hop === 0 ? (first ? 0 : -1) : checked ? hop : hop - 1;
  const want = hop > 0 ? changed(FRAMES[hop - 1], FRAMES[hop]) : [];
  const ok = checked && want.length === marks.length && want.every((f) => marks.includes(f));
  const restart = () => { setHop(0); setFirst(null); setMarks([]); setChecked(false); setScore(0); };
  const finished = hop === FRAMES.length - 1 && checked;
  const frame = shownUpTo >= 0 ? FRAMES[shownUpTo] : null;
  const FIRST_OPTS = [['B1', 'Router 1 (the default gateway)'], ['DD', 'The web server'], ['FF-FF-FF-FF-FF-FF', 'Broadcast to everyone'], ['AA', 'Its own MAC']];
  return (
    <Box title="Follow one packet across two routers">
      <svg className="ol-hops" viewBox="0 0 300 96" role="img" aria-label="Your PC, router 1, router 2, web server in a line">
        {[0, 1, 2].map((i) => <path key={i} d={`M${x(i) + 18} 34 H${x(i + 1) - 18}`} className={`ipp-wire${i === shownUpTo ? ' on' : ''}`} />)}
        {HOP_NODES.map((n, i) => (
          <g key={n.id} transform={`translate(${x(i)} 34)`}>
            <rect x="-18" y="-15" width="36" height="30" rx="6" className="dl-card" /><g className="dl-art"><KitArt k={n.kit} /></g>
            <text y="27" className="dl-label">{n.name}</text><text y="37" className="dl-label small ip-mono">{n.ip}</text>
            <text y="48" className="dl-label small ip-mono">MAC {n.macIn === n.macOut ? n.macIn : `${n.macIn} | ${n.macOut}`}</text>
          </g>
        ))}
        {frame && <g transform={`translate(${(x(shownUpTo) + x(shownUpTo + 1)) / 2} 14)`}><rect x="-14" y="-7" width="28" height="12" rx="3" className="ol-env" /><text y="2" className="ol-envt">frame</text></g>}
      </svg>
      <p className="muted ip-hint">Each router has two network cards, so two MACs: one for each side (in | out). MACs are shortened to two letters.</p>
      {hop === 0 && (
        <>
          <p className="nt-job">The web server is on another network. What destination MAC does your PC put on the first frame?</p>
          <div className="nt-devices">
            {FIRST_OPTS.map(([mac, label]) => {
              const st = !first ? '' : mac === 'B1' ? 'right' : mac === first ? 'wrong' : 'dim';
              return <button key={mac} type="button" disabled={!!first} className={`nq-opt ${st}`} onClick={() => { setFirst(mac); if (mac === 'B1') setScore((s) => s + 1); }}>{label}</button>;
            })}
          </div>
          {first && <p className={`nq-result ${first === 'B1' ? 'right' : 'wrong'}`}><b>{first === 'B1' ? 'Correct.' : 'It is Router 1.'}</b> A frame only travels one link. The PC finds the gateway&apos;s MAC with ARP, but the destination IP is still the web server.{' '}
            <button type="button" className="btn nt-small" onClick={() => setHop(1)}>Next hop</button></p>}
        </>
      )}
      {hop > 0 && !checked && <p className="nt-job">Router {hop} builds a new frame for the next link. Tap every field that <b>changes</b>, then check.</p>}
      {(frame || hop > 0) && (
        <div className="dl-table ol-frame" role="table" aria-label="The frame's addresses">
          <div className="dl-row head" role="row"><span role="columnheader">Field</span><span role="columnheader">{hop > 0 && !checked ? `Link ${hop} (now)` : `Link ${shownUpTo + 1}`}</span></div>
          {FRAME_FIELDS.map(([f, label]) => {
            const base = hop > 0 && !checked ? FRAMES[hop - 1] : frame!;
            const marked = marks.includes(f);
            const st = !checked || hop === 0 ? (marked ? ' ol-mark' : '') : want.includes(f) ? (marked ? ' ol-good' : ' ol-missed') : marked ? ' ol-bad' : '';
            const inner = <><span role="cell">{label}</span><span role="cell" className="ip-mono">{checked && hop > 0 && want.includes(f) ? <><s>{String(FRAMES[hop - 1][f])}</s> → <b>{String(FRAMES[hop][f])}</b></> : String(base[f])}</span></>;
            return hop > 0 && !checked
              ? <button key={f} type="button" role="row" className={`dl-row ol-tap${st}`} aria-pressed={marked} onClick={() => setMarks((m) => (marked ? m.filter((x2) => x2 !== f) : [...m, f]))}>{inner}</button>
              : <div key={f} role="row" className={`dl-row${st}`}>{inner}</div>;
          })}
        </div>
      )}
      {hop > 0 && !checked && <button type="button" className="btn nt-small ipp-gap" onClick={() => { setChecked(true); const good = want.length === marks.length && want.every((f) => marks.includes(f)); if (good) setScore((s) => s + 1); }}>Check</button>}
      <div aria-live="polite">
        {checked && <p className={`nq-result ${ok ? 'right' : 'wrong'}`}><b>{ok ? 'Correct.' : 'Not quite.'}</b> Both MACs change (a new frame for each link) and TTL drops by 1 at every router. The IP addresses stay the same from end to end.{' '}
          {!finished && <button type="button" className="btn nt-small" onClick={() => { setHop((h) => h + 1); setMarks([]); setChecked(false); }}>Next hop</button>}</p>}
        {finished && <div className="nt-done"><b>You got {score} of 3.</b><span>Trap: IP addresses never change on the path; MAC addresses change at every router (unless NAT is used).</span><button type="button" className="btn secondary nt-small" onClick={restart}>Again</button></div>}
      </div>
    </Box>
  );
}

// ---------- 4. Fault finder ----------
function FaultIcon({ i }: { i: Icon }) {
  const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (i) {
    case 'switch': return <KitArt k="switch" />;
    case 'router': return <KitArt k="router" />;
    case 'plug': return <g><path d="M-16 0h8M-8 -5h8v10h-8zM0 -3h4M0 3h4" {...s} /><path d="M9 -6l4 12M13 -6l-4 12" {...s} /><rect x="14" y="-6" width="6" height="12" rx="1" {...s} /></g>;
    case 'wave': return <path d="M-16 0c2-6 4 6 6 0s4 6 6 0 4-8 6 0 3 7 5 0 3-5 5 0" {...s} />;
    case 'door': return <g><rect x="-8" y="-12" width="16" height="24" rx="1" {...s} /><path d="M-13 -13l26 26" {...s} /><circle cx="4" cy="1" r="1.3" fill="currentColor" /></g>;
    case 'clock': return <g><circle r="11" {...s} /><path d="M0 -6v6l4 3" {...s} /></g>;
    case 'text': return <g><rect x="-14" y="-10" width="28" height="20" rx="2" {...s} /><path d="M-9 -3h4M-2 -3h4M5 -3h4M-9 4h4M-2 4h4" {...s} /><text x="0" y="-13" fontSize="7" textAnchor="middle" fill="currentColor">? ▯ ?</text></g>;
    case 'lock': return <g><rect x="-9" y="-2" width="18" height="13" rx="2" {...s} /><path d="M-5 -2v-4a5 5 0 0 1 10 0v4" {...s} /></g>;
    case 'globe': return <g><circle r="11" {...s} /><path d="M-11 0h22M0 -11c-6 6-6 16 0 22M0 -11c6 6 6 16 0 22" {...s} /></g>;
    case 'mail': return <g><rect x="-13" y="-8" width="26" height="16" rx="2" {...s} /><path d="M-13 -8l13 9l13-9" {...s} /></g>;
  }
}
function Faults() {
  const r = useRound(FAULTS.length);
  const [pick, setPick] = useState<number | null>(null);
  if (r.at === null) return <Box title="Fault finder: which layer is broken?"><Done right={r.right} of={r.n} again={() => { r.restart(); setPick(null); }} /></Box>;
  const f = FAULTS[r.at];
  return (
    <Box title="Fault finder: which layer is broken?">
      <div className="ol-fault">
        <svg viewBox="-22 -17 44 34" className="ol-ficon" aria-hidden="true"><g className="dl-art"><FaultIcon i={f.icon} /></g></svg>
        <p className="nt-job"><span className="muted">{r.pos + 1} / {r.n}</span> {f.text}</p>
      </div>
      <div className="ol-tower" role="group" aria-label="OSI layers, 7 at the top">
        {[7, 6, 5, 4, 3, 2, 1].map((l) => {
          const st = pick === null ? '' : l === f.layer ? ' right' : l === pick ? ' wrong' : ' dim';
          return <button key={l} type="button" disabled={pick !== null} className={`ol-floor l${l}${st}`} onClick={() => { setPick(l); if (l === f.layer) r.score(); }}><b>{l}</b><span>{LAYERS[l - 1]}</span><small>{PDU[l - 1]}</small></button>;
        })}
      </div>
      <div aria-live="polite">
        {pick !== null && <p className={`nq-result ${pick === f.layer ? 'right' : 'wrong'}`}><b>{pick === f.layer ? 'Correct.' : `Layer ${f.layer}, ${LAYERS[f.layer - 1]}.`}</b> {f.why}{' '}
          <button type="button" className="btn nt-small" onClick={() => { r.next(); setPick(null); }}>Next</button></p>}
      </div>
      <p className="muted ip-hint">Technicians check from the bottom up: cable and lights first, then the frame, then IP, then ports, then the program.</p>
    </Box>
  );
}

// ---------- 5. Sprint ----------
const BEST_KEY = 'copa-osi-sprint-best';
function Sprint() {
  const [state, setState] = useState<'idle' | 'run' | 'over'>('idle');
  const [left, setLeft] = useState(60);
  const [q, setQ] = useState<SprintQ | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, tried: 0, streak: 0, top: 0 });
  const [best, setBest] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { try { setBest(Number(localStorage.getItem(BEST_KEY)) || 0); } catch { /* private mode */ } }, []);
  useEffect(() => {
    if (state !== 'run') return;
    if (left <= 0) { setState('over'); return; }
    const id = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(id);
  }, [state, left]);
  useEffect(() => {
    if (state === 'over' && score.right > best) { setBest(score.right); try { localStorage.setItem(BEST_KEY, String(score.right)); } catch { /* private mode */ } }
  }, [state, score.right, best]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const go = () => { setScore({ right: 0, tried: 0, streak: 0, top: 0 }); setLeft(60); setQ(sprintQ()); setPick(null); setState('run'); };
  const next = () => { setQ(sprintQ()); setPick(null); };
  const answer = (o: string) => {
    if (!q || pick) return;
    setPick(o);
    const ok = o === q.answer;
    setScore((s) => { const streak = ok ? s.streak + 1 : 0; return { right: s.right + (ok ? 1 : 0), tried: s.tried + 1, streak, top: Math.max(s.top, streak) }; });
    if (ok) timer.current = setTimeout(next, 700);
  };
  return (
    <Box title="Layer sprint: 60 seconds">
      {state === 'idle' && (
        <>
          <p className="muted ip-hint">Endless random questions: which layer a word belongs to, counting layers from the top or bottom, data units, and OSI against TCP/IP.</p>
          <p>Your best: <b>{best}</b></p>
          <button type="button" className="btn" onClick={go}>Start</button>
        </>
      )}
      {state === 'run' && q && (
        <>
          <div className="ipp-hud"><span className={`ipp-clock${left <= 10 ? ' low' : ''}`}>{left}s</span><span>Right <b>{score.right}</b></span><span>Streak <b>{score.streak}</b></span></div>
          <div className="ipp-time" aria-hidden="true"><span style={{ width: `${(left / 60) * 100}%` }} /></div>
          <p className="nt-job ipp-q">{q.q}</p>
          <div className="nt-devices">
            {q.options.map((o) => {
              const st = !pick ? '' : o === q.answer ? 'right' : o === pick ? 'wrong' : 'dim';
              return <button key={o} type="button" disabled={!!pick} className={`nq-opt ${st}`} onClick={() => answer(o)}>{o}</button>;
            })}
          </div>
          <div aria-live="polite">
            {pick && pick !== q.answer && <p className="nq-result wrong"><b>It is {q.answer}.</b> {q.why}{' '}<button type="button" className="btn nt-small" onClick={next}>Next</button></p>}
          </div>
        </>
      )}
      {state === 'over' && (
        <div className="nt-done">
          <b>Time! {score.right} right out of {score.tried}. Longest streak {score.top}.</b>
          <span>{score.right >= best && score.right > 0 ? 'A new best.' : `Your best is ${best}.`}</span>
          <button type="button" className="btn nt-small" onClick={go}>Go again</button>
        </div>
      )}
    </Box>
  );
}
