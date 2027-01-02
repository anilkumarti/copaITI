'use client';

// IP lab ({{tool:iplab}}): octet bit switches, the class strip, the network | host split, subnet blocks,
// what an address means, and squeezing an IPv6 address. Facts and maths come from lib/ipTools.ts.
import { useState } from 'react';
import { ADDR_TASKS, BANDS, BIT_TARGETS, BLOCK_TASKS, CLASS_QS, PLACES, SPLIT_PRESETS, V6_ADDRS, bitsOf, blocksFor, classOf, dropZeros, solveBlock, split, valueOf, zeroRun, type ClassName, type Meaning } from '@/lib/ipTools';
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
const Done = ({ right, of, again }: { right: number; of: number; again: () => void }) => (
  <div className="nt-done"><b>You got {right} of {of}.</b><button type="button" className="btn secondary nt-small" onClick={again}>Again, shuffled</button></div>
);

export default function IpLab() {
  const parts: [string, React.ReactNode][] = [['Bits', <Bits key="b" />], ['Classes', <Classes key="c" />], ['Net | host', <NetHost key="n" />], ['Blocks', <Blocks key="k" />], ['What is it?', <Reader key="r" />], ['IPv6', <Six key="6" />]];
  const [at, setAt] = useState(0);
  return (
    <div>
      <div className="nt-seg nt-switch cl-switch wl-switch" role="group" aria-label="Choose an IP tool">
        {parts.map(([label], i) => <button key={label} type="button" className={i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => setAt(i)}>{label}</button>)}
      </div>
      {parts[at][1]}
    </div>
  );
}

// ---------- 1. Bit switches ----------
function Bits() {
  const [mode, setMode] = useState(0);
  const [bits, setBits] = useState<boolean[]>(bitsOf(0));
  const [order, setOrder] = useState(() => BIT_TARGETS.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const n = valueOf(bits);
  const t = mode === 1 && pos < order.length ? BIT_TARGETS[order[pos]] : null;
  const hit = !!t && n === t.n;
  const start = (m: number) => { setMode(m); setBits(bitsOf(0)); setPos(0); if (m === 1) setOrder(shuffle(BIT_TARGETS.map((_, i) => i))); };
  return (
    <Box title="One octet = 8 light switches">
      <Seg labels={['Play', 'Make the number']} at={mode} onPick={start} label="Bit switch mode" />
      {mode === 1 && !t ? <Done right={order.length} of={order.length} again={() => start(1)} /> : (
        <>
          {t ? <p className="nt-job"><span className="muted">{pos + 1} / {order.length}</span> Switch on the bits that make <b>{t.n}</b>.</p>
            : <p className="muted ip-hint">Tap a switch to turn that bit on. Add the numbers above the switches that are on.</p>}
          <div className="ip-bits" role="group" aria-label="Eight bits">
            {PLACES.map((p, i) => (
              <button key={p} type="button" className={`ip-bit${bits[i] ? ' on' : ''}`} aria-pressed={bits[i]} aria-label={`${p}: ${bits[i] ? 'on' : 'off'}`} disabled={hit}
                onClick={() => setBits((b) => b.map((x, j) => (j === i ? !x : x)))}>
                <span className="ip-place">{p}</span><span className="ip-lever" aria-hidden="true"><span /></span><span className="ip-01">{bits[i] ? 1 : 0}</span>
              </button>
            ))}
          </div>
          <p className="ip-sum" aria-live="polite">
            <span className="ip-mono">{bits.map((b) => (b ? 1 : 0)).join('')}</span> = {PLACES.filter((_, i) => bits[i]).join(' + ') || '0'}{PLACES.filter((_, i) => bits[i]).length > 1 && <> = <b>{n}</b></>}
          </p>
          {hit && <p className="nq-result right"><b>That is {t!.n}.</b> {t!.why}{' '}<button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setBits(bitsOf(0)); }}>Next</button></p>}
          {!t && <p className="muted ip-hint">All 8 on = 255, so each of the 4 numbers in an IPv4 address is 0 to 255. 4 octets × 8 bits = <b>32 bits</b>.</p>}
          {!t && n > 0 && <button type="button" className="btn secondary nt-small" onClick={() => setBits(bitsOf(0))}>All off</button>}
        </>
      )}
    </Box>
  );
}

// ---------- 2. Class strip ----------
const LEAD: Record<ClassName, string> = { A: '0', B: '10', C: '110', D: '1110', E: '1111' };
// Widths follow the size of each range, softened so the small classes stay readable on a phone.
const GROW: Record<ClassName, number> = { A: 3, B: 2.2, C: 1.6, D: 1.3, E: 1.3 };
function Classes() {
  const [mode, setMode] = useState(0);
  const [open, setOpen] = useState<ClassName | null>('C');
  const [order, setOrder] = useState(() => CLASS_QS.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<ClassName | null>(null);
  const [right, setRight] = useState(0);
  const start = (m: number) => { setMode(m); setPos(0); setPick(null); setRight(0); setOrder(shuffle(CLASS_QS.map((_, i) => i))); };
  const ip = mode === 1 && pos < order.length ? CLASS_QS[order[pos]] : null;
  const ans = ip ? classOf(ip) : null;
  const tap = (c: ClassName) => { if (mode === 0) setOpen(c); else if (ip && !pick) { setPick(c); if (c === ans) setRight((r) => r + 1); } };
  const band = BANDS.find((b) => b.cls === (mode === 0 ? open : pick ? ans : null));
  return (
    <Box title="The first octet decides the class">
      <Seg labels={['Explore', 'Test me']} at={mode} onPick={start} label="Class strip mode" />
      {mode === 1 && !ip ? <Done right={right} of={order.length} again={() => start(1)} /> : (
        <>
          {ip && <p className="nt-job"><span className="muted">{pos + 1} / {order.length}</span> Which class is <span className="ip-mono"><b className="ip-first">{ip.split('.')[0]}</b>.{ip.split('.').slice(1).join('.')}</span>? Tap its band.</p>}
          <div className="ip-strip" role="group" aria-label="First octet from 0 to 255">
            <span className="ip-gap" title="0: this network">0</span>
            {BANDS.map((b) => {
              const st = mode === 0 ? (open === b.cls ? ' open' : '') : !pick ? '' : b.cls === ans ? ' right' : b.cls === pick ? ' wrong' : ' dim';
              return [
                <button key={b.cls} type="button" className={`ip-band c${b.cls}${st}`} style={{ flexGrow: GROW[b.cls] }} aria-label={`Class ${b.cls}, ${b.from} to ${b.to}`} onClick={() => tap(b.cls)} disabled={mode === 1 && !!pick}>
                  <b>{b.cls}</b><span>{b.from}</span><span>to {b.to}</span>
                </button>,
                b.cls === 'A' && <span key="127" className="ip-gap v" title="127: loopback">127</span>,
              ];
            })}
          </div>
          <p className="muted ip-hint ip-gapnote">The two grey gaps: <b>0</b> = "this network", <b>127</b> = loopback, so Class A stops at 126.</p>
          <div aria-live="polite">
            {band && (
              <div className={mode === 1 ? `nq-result ${pick === ans ? 'right' : 'wrong'}` : 'ip-card'}>
                <b>{mode === 1 ? (pick === ans ? `Correct, Class ${band.cls}` : `It is Class ${band.cls}`) : `Class ${band.cls}`}</b>: first octet {band.from}–{band.to}. {band.mask === 'none' ? 'No default mask.' : <>Default mask {band.mask} ({band.prefix}).</>} {band.use}. First bits always <span className="ip-mono">{LEAD[band.cls]}</span>.
                {ip === '172.32.1.1' && ' Class B, but public: only 172.16–172.31 is private.'}
                {ip === '100.64.1.1' && ' (100.64–100.127 is kept for carrier-grade NAT, but its class is still A.)'}
                {mode === 1 && <>{' '}<button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button></>}
              </div>
            )}
          </div>
          {mode === 0 && <p className="muted ip-hint">Memory aid: A 1, B 128, C 192, D 224, E 240. From 128, add 64, then 32, then 16.</p>}
        </>
      )}
    </Box>
  );
}

// ---------- 3. Network | host split ----------
function NetHost() {
  const [prefix, setPrefix] = useState(24);
  const s = split(prefix);
  const set = (p: number) => setPrefix(Math.max(8, Math.min(30, p)));
  return (
    <Box title="Where the network part ends">
      <div className="ip-stepper">
        <button type="button" className="btn secondary nt-small" aria-label="One bit less" onClick={() => set(prefix - 1)} disabled={prefix <= 8}>−</button>
        <b className="ip-prefix" aria-live="polite">/{prefix}</b>
        <button type="button" className="btn secondary nt-small" aria-label="One bit more" onClick={() => set(prefix + 1)} disabled={prefix >= 30}>+</button>
      </div>
      <div className="ip-presets">{SPLIT_PRESETS.map((p) => <button key={p} type="button" className={`nq-opt${p === prefix ? ' picked' : ''}`} onClick={() => setPrefix(p)}>/{p}</button>)}</div>
      <div className="ip-grid" role="img" aria-label={`${prefix} network bits, then ${s.hostBits} host bits`}>
        {[0, 1, 2, 3].map((o) => (
          <div key={o} className="ip-octrow">
            {Array.from({ length: 8 }, (_, b) => { const i = o * 8 + b; return <span key={b} className={i < prefix ? 'net' : 'host'}>{i < prefix ? 1 : 0}</span>; })}
            <b className="ip-octval">{s.mask[o]}</b>
          </div>
        ))}
      </div>
      <p className="ip-legend"><span><i className="ip-key net" /> Network bits (mask 1s)</span><span><i className="ip-key host" /> Host bits (mask 0s)</span></p>
      <div className="ip-facts">
        <div><span>Mask</span><b className="ip-mono">{s.mask.join('.')}</b></div>
        <div><span>Host bits</span><b>32 − {prefix} = {s.hostBits}</b></div>
        <div><span>Usable hosts</span><b>2<sup>{s.hostBits}</sup> − 2 = {s.usable.toLocaleString('en-IN')}</b></div>
        <div><span>Block size</span><b>{s.block === null ? 'none (mask ends on a whole octet)' : `256 − ${256 - s.block} = ${s.block}`}</b></div>
      </div>
    </Box>
  );
}

// ---------- 4. Subnet blocks ----------
function Blocks() {
  const [order, setOrder] = useState(() => BLOCK_TASKS.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const restart = () => { setOrder(shuffle(BLOCK_TASKS.map((_, i) => i))); setPos(0); setPick(null); setRight(0); };
  const t = pos < order.length ? BLOCK_TASKS[order[pos]] : null;
  if (!t) return <Box title="Which block is it in?"><Done right={right} of={order.length} again={restart} /></Box>;
  const sol = solveBlock(t), s = split(t.prefix), last = Number(t.ip.split('.')[3]);
  const blocks = blocksFor(t.prefix);
  // Small blocks (/27 and up make more than 16): show only the quarter of 0–255 that holds the address.
  const zoom = blocks.length > 16 ? Math.floor(last / 64) * 64 : null;
  const shown = zoom === null ? blocks : blocks.filter((b) => b.start >= zoom && b.start < zoom + 64);
  const ok = pick === sol.start;
  const x = (v: number) => 10 + (v / 256) * 280;
  return (
    <Box title="Which block is it in?">
      <p className="nt-job"><span className="muted">{pos + 1} / {order.length}</span> <span className="ip-mono">{t.ip}/{t.prefix}</span>: block size 256 − {256 - (s.block ?? 0)} = <b>{s.block}</b>. Tap the block that holds <b>.{last}</b>.</p>
      <svg className="ip-ruler" viewBox="0 0 300 52" role="img" aria-label={`Last octet 0 to 255 cut into blocks of ${s.block}`}>
        {blocks.map((b, i) => <rect key={b.start} x={x(b.start)} y="14" width={x(b.end + 1) - x(b.start)} height="20" className={`ip-seg${i % 2 ? ' alt' : ''}${pick !== null && b.start === sol.start ? (ok ? ' right' : ' ans') : ''}${pick !== null && !ok && b.start === pick ? ' wrong' : ''}`} />)}
        {blocks.length <= 8 && blocks.map((b) => <text key={b.start} x={x(b.start) + 1} y="46" className="ip-tick">{b.start}</text>)}
        {blocks.length > 8 && [0, 64, 128, 192].map((v) => <text key={v} x={x(v) + 1} y="46" className="ip-tick">{v}</text>)}
        <text x="290" y="46" className="ip-tick" textAnchor="end">255</text>
        {pick !== null && <g><line x1={x(last + 0.5)} y1="11" x2={x(last + 0.5)} y2="37" className="ip-mark" /><text x={x(last + 0.5)} y="9" className="ip-tick mark" textAnchor="middle">.{last}</text></g>}
      </svg>
      {zoom !== null && <p className="muted ip-hint">Zoomed in on {zoom}–{zoom + 63}: {blocks.length} blocks of {s.block} in all.</p>}
      <div className={`ip-blockbtns n${Math.min(shown.length, 8)}`}>
        {shown.map((b) => {
          const st = pick === null ? '' : b.start === sol.start ? 'right' : b.start === pick ? 'wrong' : 'dim';
          return <button key={b.start} type="button" disabled={pick !== null} className={`nq-opt ${st}`} onClick={() => { setPick(b.start); if (b.start === sol.start) setRight((r) => r + 1); }}>{`${b.start}–${b.end}`}</button>;
        })}
      </div>
      <div aria-live="polite">
        {pick !== null && (
          <div className={`nq-result ${ok ? 'right' : 'wrong'}`}>
            <b>{ok ? 'Correct.' : `It is the ${sol.start}–${sol.end} block.`}</b> {last} is between {sol.start} and {sol.end}.
            <div className="ip-facts tight">
              <div><span>Network</span><b className="ip-mono">{sol.network}</b></div>
              <div><span>Usable</span><b className="ip-mono">.{sol.start + 1} to .{sol.end - 1} ({sol.usable})</b></div>
              <div><span>Broadcast</span><b className="ip-mono">{sol.broadcast}</b></div>
            </div>
            <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button>
          </div>
        )}
      </div>
    </Box>
  );
}

// ---------- 5. What is this address? ----------
function Reader() {
  const [order, setOrder] = useState(() => ADDR_TASKS.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState<Meaning | null>(null);
  const [right, setRight] = useState(0);
  const restart = () => { setOrder(shuffle(ADDR_TASKS.map((_, i) => i))); setPos(0); setPick(null); setRight(0); };
  const t = pos < order.length ? ADDR_TASKS[order[pos]] : null;
  return (
    <Box title="What does this address mean?">
      {t ? (
        <>
          <p className="nt-job"><span className="muted">{pos + 1} / {order.length}</span> A PC shows this. What is the address?</p>
          <div className="ip-cmd" role="img" aria-label={`IPv4 address ${t.ip}${t.mask ? `, subnet mask ${t.mask}` : ''}`}>
            <div className="ip-cmdbar"><span /><span /><span /> Command Prompt</div>
            <pre>{`C:\\> ipconfig\n\nEthernet adapter:\n   IPv4 Address. . . : `}<b>{t.ip}</b>{t.mask ? `\n   Subnet Mask . . . : ${t.mask}` : ''}</pre>
          </div>
          <div className="nt-devices">
            {t.options.map((o) => {
              const st = !pick ? '' : o === t.answer ? 'right' : o === pick ? 'wrong' : 'dim';
              return <button key={o} type="button" disabled={!!pick} className={`nq-opt ${st}`} onClick={() => { setPick(o); if (o === t.answer) setRight((n) => n + 1); }}>{o}</button>;
            })}
          </div>
          <div aria-live="polite">
            {pick && <p className={`nq-result ${pick === t.answer ? 'right' : 'wrong'}`}><b>{pick === t.answer ? 'Correct.' : `It is: ${t.answer}.`}</b> {t.why}{' '}
              <button type="button" className="btn nt-small" onClick={() => { setPos((p) => p + 1); setPick(null); }}>Next</button></p>}
          </div>
        </>
      ) : <Done right={right} of={order.length} again={restart} />}
    </Box>
  );
}

// ---------- 6. IPv6 squeeze ----------
function Six() {
  const [at, setAt] = useState(0);
  const [step, setStep] = useState(0);
  const full = V6_ADDRS[at].split(':');
  const lean = dropZeros(full);
  const run = zeroRun(lean);
  const inRun = (i: number) => !!run && i >= run.start && i < run.start + run.len;
  const shown = step === 0 ? full : lean;
  const short = !run ? lean.join(':') : `${lean.slice(0, run.start).join(':')}::${lean.slice(run.start + run.len).join(':')}`;
  return (
    <Box title="Squeeze an IPv6 address">
      <p className="muted ip-hint">8 groups × 16 bits = <b>128 bits</b>. Each group is 4 hex digits, and colons separate the groups.</p>
      <div className="ip-v6" role="img" aria-label={`IPv6 groups: ${shown.join(', ')}`}>
        {shown.map((g, i) => <span key={i} className={`ip-grp${step === 2 && inRun(i) ? ' gone' : ''}${step >= 1 && g !== full[i] ? ' trimmed' : ''}`}><b>{g}</b><small>{i + 1}</small></span>)}
      </div>
      <div className="ip-steps">
        <button type="button" className={`nq-opt${step >= 1 ? ' picked' : ''}`} onClick={() => setStep(1)}>1. Drop front 0s</button>
        <button type="button" className={`nq-opt${step >= 2 ? ' picked' : ''}`} onClick={() => setStep(2)} disabled={step < 1}>2. Zeros → ::</button>
      </div>
      <div aria-live="polite">
        {step === 1 && <p className="ip-card">In each group, zeros at the <b>front</b> can go: 0db8 → db8, 0000 → 0. Zeros inside or at the end stay: 0202 → 202, 00ff → ff, 0010 → 10.</p>}
        {step === 2 && <p className="nq-result right"><b className="ip-mono ip-short">{short}</b><br />{run ? <>The longest run of all-zero groups ({run.len} groups) becomes <b>::</b>. It may be used <b>only once</b>, or nobody could tell how many zeros each :: stands for.</> : 'No run of two or more zero groups, so there is no :: here.'}</p>}
      </div>
      <div className="ip-stepper">
        <span className="muted">Address {at + 1} of {V6_ADDRS.length}</span>
        <button type="button" className="btn secondary nt-small" onClick={() => { setAt((a) => (a + 1) % V6_ADDRS.length); setStep(0); }}>Next address</button>
      </div>
      <p className="muted ip-hint">::1 = IPv6 loopback. FE80:: = link-local. IPv6 has no broadcast.</p>
    </Box>
  );
}
