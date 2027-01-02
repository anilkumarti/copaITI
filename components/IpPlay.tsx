'use client';

// Subnet workshop ({{tool:ipplay}}): same network or not (the AND), fix a PC's settings, size a subnet,
// NAT sharing one public address, and a 60-second subnet sprint. Data and maths: lib/ipPlayTools.ts.
import { useEffect, useRef, useState } from 'react';
import { FIX_TASKS, LADDER, NAT_DEVICES, PAIR_TASKS, PUBLIC_IP, SIZE_TASKS, keyOctet, maskOf, natIn, natOut, netOf, sameNet, smallestPrefix, sprintQ, type Field, type NatRow, type SprintQ } from '@/lib/ipPlayTools';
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
/** Walks a shuffled list of tasks: position, score and restart. */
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

export default function IpPlay() {
  const parts: [string, React.ReactNode][] = [['Same network?', <Same key="s" />], ['Fix the PC', <Fix key="f" />], ['Size it', <Size key="z" />], ['NAT', <Nat key="n" />], ['Sprint', <Sprint key="p" />]];
  const [at, setAt] = useState(0);
  return (
    <div>
      <div className="nt-seg nt-switch cl-switch wl-switch" role="group" aria-label="Choose a subnet workshop tool">
        {parts.map(([label], i) => <button key={label} type="button" className={i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => setAt(i)}>{label}</button>)}
      </div>
      {parts[at][1]}
    </div>
  );
}

// ---------- 1. Same network? ----------
const bin8 = (n: number) => n.toString(2).padStart(8, '0');
function Same() {
  const r = useRound(PAIR_TASKS.length);
  const [pick, setPick] = useState<boolean | null>(null);
  if (r.at === null) return <Box title="Same network, or through the router?"><Done right={r.right} of={r.n} again={() => { r.restart(); setPick(null); }} /></Box>;
  const t = PAIR_TASKS[r.at];
  const same = sameNet(t);
  const k = keyOctet(t.prefix);
  const m = Number(maskOf(t.prefix).split('.')[k]);
  const oa = Number(t.a.split('.')[k]), ob = Number(t.b.split('.')[k]);
  const lit = pick === null ? '' : same ? ' direct' : ' routed';
  return (
    <Box title="Same network, or through the router?">
      <p className="nt-job"><span className="muted">{r.pos + 1} / {r.n}</span> PC A sends to PC B. Both use the mask <span className="ip-mono">{maskOf(t.prefix)}</span> (/{t.prefix}).</p>
      <svg className={`ipp-pair${lit}`} viewBox="0 0 300 120" role="img" aria-label={`PC A ${t.a}, PC B ${t.b}, a router between`}>
        <path d="M60 80 H240" className="ipp-wire d" />
        <path d="M60 80 L150 30 L240 80" className="ipp-wire r" />
        <g transform="translate(150 28)"><rect x="-22" y="-14" width="44" height="28" rx="6" className="dl-card" /><g className="dl-art"><KitArt k="router" /></g><text y="26" className="dl-label small">Router (gateway)</text></g>
        {[[50, 'A', t.a], [250, 'B', t.b]].map(([x, n, ip]) => (
          <g key={n as string} transform={`translate(${x} 82)`}><rect x="-22" y="-16" width="44" height="30" rx="6" className="dl-card" /><g className="dl-art"><KitArt k="pc" /></g>
            <text y="26" className="dl-label">PC {n}</text><text y="36" className="dl-label small ip-mono">{ip}</text></g>
        ))}
      </svg>
      <div className="nt-devices ipp-two">
        {[true, false].map((v) => {
          const st = pick === null ? '' : v === same ? 'right' : v === pick ? 'wrong' : 'dim';
          return <button key={String(v)} type="button" disabled={pick !== null} className={`nq-opt ${st}`} onClick={() => { setPick(v); if (v === same) r.score(); }}>{v ? 'Same network: send direct' : 'Different: send to the router'}</button>;
        })}
      </div>
      <div aria-live="polite">
        {pick !== null && (
          <div className={`nq-result ${pick === same ? 'right' : 'wrong'}`}>
            <b>{pick === same ? 'Correct.' : same ? 'They are on the same network.' : 'They are on different networks.'}</b> The PC ANDs each address with the mask. Octet {k + 1} decides it:
            <div className="ipp-and" role="table" aria-label="AND of the deciding octet">
              {[['A', oa], ['B', ob]].map(([n, o]) => (
                <div key={n as string} role="row" className="ipp-androw">
                  <span role="cell">PC {n}</span><span role="cell" className="ip-mono">{bin8(o as number)} <small>({o})</small></span>
                  <span role="cell" className="ip-mono muted">AND {bin8(m)}</span><span role="cell" className="ip-mono"><b>= {(o as number) & m}</b></span>
                </div>
              ))}
            </div>
            Networks: <span className="ip-mono">{netOf(t.a, t.prefix)}</span> and <span className="ip-mono">{netOf(t.b, t.prefix)}</span>. {same ? 'Equal, so A sends straight to B.' : 'Not equal, so A sends the packet to its default gateway (the router).'}{' '}
            <button type="button" className="btn nt-small" onClick={() => { r.next(); setPick(null); }}>Next</button>
          </div>
        )}
      </div>
    </Box>
  );
}

// ---------- 2. Fix the PC ----------
const FIELDS: [Field, string][] = [['ip', 'IP address'], ['mask', 'Subnet mask'], ['gateway', 'Default gateway'], ['dns', 'Preferred DNS server']];
function Fix() {
  const r = useRound(FIX_TASKS.length);
  const [pick, setPick] = useState<Field | null>(null);
  if (r.at === null) return <Box title="Fix the PC's settings"><Done right={r.right} of={r.n} again={() => { r.restart(); setPick(null); }} /></Box>;
  const t = FIX_TASKS[r.at];
  return (
    <Box title="Fix the PC's settings">
      <p className="nt-job"><span className="muted">{r.pos + 1} / {r.n}</span> {t.symptom} Tap the setting that is wrong.</p>
      <div className="ipp-win" role="group" aria-label="IPv4 properties">
        <div className="ipp-winbar">Internet Protocol Version 4 (TCP/IPv4) Properties</div>
        {FIELDS.map(([f, label]) => {
          const st = pick === null ? '' : f === t.bad ? ' right' : f === pick ? ' wrong' : '';
          return (
            <button key={f} type="button" disabled={pick !== null} className={`ipp-field${st}`} onClick={() => { setPick(f); if (f === t.bad) r.score(); }}>
              <span>{label}:</span><b className="ip-mono">{t[f]}</b>
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {pick && <p className={`nq-result ${pick === t.bad ? 'right' : 'wrong'}`}><b>{pick === t.bad ? 'Found it.' : `It is the ${FIELDS.find(([f]) => f === t.bad)![1].toLowerCase()}.`}</b> {t.why}{' '}
          <button type="button" className="btn nt-small" onClick={() => { r.next(); setPick(null); }}>Next</button></p>}
      </div>
    </Box>
  );
}

// ---------- 3. Size it ----------
function Size() {
  const r = useRound(SIZE_TASKS.length);
  const [pick, setPick] = useState<number | null>(null);
  if (r.at === null) return <Box title="Pick the smallest subnet that fits"><Done right={r.right} of={r.n} again={() => { r.restart(); setPick(null); }} /></Box>;
  const t = SIZE_TASKS[r.at];
  const ans = smallestPrefix(t.need);
  const cap = 2 ** (32 - ans) - 2;
  return (
    <Box title="Pick the smallest subnet that fits">
      <p className="nt-job"><span className="muted">{r.pos + 1} / {r.n}</span> {t.what}: <b>{t.need} host{t.need > 1 ? 's' : ''}</b>. Which prefix?</p>
      <div className="ipp-ladder">
        {LADDER.map((row) => {
          const st = pick === null ? '' : row.prefix === ans ? ' right' : row.prefix === pick ? ' wrong' : ' dim';
          const fits = row.usable >= t.need;
          return (
            <button key={row.prefix} type="button" disabled={pick !== null} className={`ipp-rung${st}`} onClick={() => { setPick(row.prefix); if (row.prefix === ans) r.score(); }}>
              <b className="ip-mono">/{row.prefix}</b>
              <span className="ipp-bar"><span style={{ width: `${(Math.log2(row.usable + 2) / 8) * 100}%` }} />{pick !== null && fits && <i style={{ width: `${(Math.log2(row.usable + 2) / 8) * 100 * Math.min(1, t.need / row.usable)}%` }} />}</span>
              <span className="ipp-cap">{row.usable}</span>
            </button>
          );
        })}
      </div>
      <p className="muted ip-hint">Bar = usable hosts (2ⁿ − 2). After you answer, the dark part shows the {t.need} you need.</p>
      <div aria-live="polite">
        {pick !== null && <p className={`nq-result ${pick === ans ? 'right' : 'wrong'}`}><b>{pick === ans ? 'Correct.' : `It is /${ans}.`}</b>{' '}
          {pick !== ans && LADDER.find((x) => x.prefix === pick)!.usable < t.need ? `/${pick} has only ${LADDER.find((x) => x.prefix === pick)!.usable} usable hosts: too small. ` : pick !== ans ? `/${pick} fits, but wastes more addresses than /${ans}. ` : ''}
          The smallest 2ⁿ − 2 that is {t.need} or more is 2<sup>{32 - ans}</sup> − 2 = {cap}, so {32 - ans} host bits → /{ans} ({maskOf(ans)}).{' '}
          <button type="button" className="btn nt-small" onClick={() => { r.next(); setPick(null); }}>Next</button></p>}
      </div>
    </Box>
  );
}

// ---------- 4. NAT ----------
function Nat() {
  const [table, setTable] = useState<NatRow[]>([]);
  const [last, setLast] = useState<{ row: NatRow; back: boolean } | null>(null);
  const dev = (id: string) => NAT_DEVICES.find((d) => d.id === id)!;
  const send = (id: string) => { const t = natOut(table, dev(id)); setTable(t); setLast({ row: t[t.length - 1], back: false }); };
  const y = (i: number) => 24 + i * 58;
  const li = last ? NAT_DEVICES.findIndex((d) => d.id === last.row.device) : -1;
  return (
    <Box title="NAT: many private addresses, one public address">
      <p className="muted ip-hint">Every device at home has a private address. The router swaps it for its one public address, and keeps a table of port numbers (PAT) so replies reach the right device.</p>
      <svg className="ipp-nat" viewBox="0 0 300 178" role="img" aria-label="Three home devices, a router, the internet">
        {NAT_DEVICES.map((d, i) => <path key={d.id} d={`M62 ${y(i)} L150 82`} className={`ipp-wire${i === li ? ' on' : ''}`} />)}
        <path d="M150 82 H250" className={`ipp-wire${last ? ' on pub' : ''}`} />
        {NAT_DEVICES.map((d, i) => (
          <g key={d.id} transform={`translate(40 ${y(i)})`}><rect x="-22" y="-16" width="44" height="30" rx="6" className={`dl-card${i === li ? ' ipp-hot' : ''}`} /><g className="dl-art"><KitArt k={d.id === 'phone' ? 'phone' : 'pc'} /></g>
            <text y="24" className="dl-label">{d.name}</text><text y="33" className="dl-label small ip-mono">{d.ip}</text></g>
        ))}
        <g transform="translate(150 82)"><rect x="-26" y="-16" width="52" height="32" rx="6" className="dl-card" /><g className="dl-art"><KitArt k="router" /></g><text y="28" className="dl-label small">Router</text><text y="38" className="dl-label small ip-mono">{PUBLIC_IP}</text></g>
        <g transform="translate(268 82)"><g className="dl-art"><KitArt k="internet" /></g><text y="24" className="dl-label small">Internet</text></g>
      </svg>
      <div className="nt-devices">
        {NAT_DEVICES.map((d) => <button key={d.id} type="button" className="nq-opt" onClick={() => send(d.id)}>{d.name} → {d.site}</button>)}
      </div>
      <div aria-live="polite">
        {last && !last.back && (
          <div className="ip-card">
            <b>Going out.</b> The router rewrites the packet:
            <div className="ipp-rewrite ip-mono"><span className="old">{last.row.inside}:{last.row.insidePort}</span> → <span className="new">{PUBLIC_IP}:{last.row.outsidePort}</span></div>
            The website only ever sees {PUBLIC_IP}.{' '}
            <button type="button" className="btn nt-small" onClick={() => setLast({ row: last.row, back: true })}>Send the reply back</button>
          </div>
        )}
        {last && last.back && (
          <p className="nq-result right"><b>Coming back.</b> The reply is for <span className="ip-mono">{PUBLIC_IP}:{last.row.outsidePort}</span>. The router looks up port {last.row.outsidePort} in its table → <span className="ip-mono">{natIn(table, last.row.outsidePort)!.inside}</span>, the {dev(last.row.device).name}. No other device sees it.</p>
        )}
      </div>
      {table.length > 0 && (
        <>
          <p className="dl-tabletitle">Router&apos;s NAT (PAT) table</p>
          <div className="dl-table ipp-table" role="table" aria-label="NAT table">
            <div className="dl-row head" role="row"><span role="columnheader">Inside address : port</span><span role="columnheader">Outside port</span></div>
            {table.map((row) => <div key={row.outsidePort} className={`dl-row${last?.row.outsidePort === row.outsidePort ? ' ipp-now' : ''}`} role="row"><span role="cell" className="ip-mono">{row.inside}:{row.insidePort}</span><span role="cell" className="ip-mono">{row.outsidePort}</span></div>)}
          </div>
          <button type="button" className="btn secondary nt-small ipp-gap" onClick={() => { setTable([]); setLast(null); }}>Clear the table</button>
        </>
      )}
      <p className="muted ip-hint"><b>Port forwarding</b> is the same table written by hand: outside port 8080 → one inside server, so people outside can reach it.</p>
    </Box>
  );
}

// ---------- 5. Sprint ----------
const BEST_KEY = 'copa-ip-sprint-best';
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
    <Box title="Subnet sprint: 60 seconds">
      {state === 'idle' && (
        <>
          <p className="muted ip-hint">Endless random questions: hosts, masks, block sizes, network and broadcast addresses, and classes. A right answer moves on by itself; a wrong one stops to show why.</p>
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
              return <button key={o} type="button" disabled={!!pick} className={`nq-opt ip-mono ${st}`} onClick={() => answer(o)}>{o}</button>;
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
