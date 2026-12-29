// Networking diagrams for the Visulator: topologies, layer models, addressing, commands and more, drawn in SVG.
// Labels inside a drawing name its parts, not the concept itself, so the drawings also work in the naming quiz.
import type { ReactNode } from 'react';

const INK = '#0f172a';
const MUTED = '#475569';
const BLUE = '#2563eb';
const LBLUE = '#dbeafe';
const GREEN = '#16a34a';
const LGREEN = '#dcfce7';
const ORANGE = '#ea580c';
const LORANGE = '#ffedd5';
const RED = '#dc2626';
const LRED = '#fee2e2';
const PURPLE = '#7c3aed';
const LPURPLE = '#ede9fe';
const GREY = '#e2e8f0';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

function Svg({ w, h, label, children }: { w: number; h: number; label: string; children: ReactNode }) {
  return <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="vz-svg">{children}</svg>;
}

type TP = { x: number; y: number; s?: number; b?: boolean; a?: 'start' | 'middle' | 'end'; c?: string; mono?: boolean; children: ReactNode };
function T({ x, y, s = 14, b = false, a = 'middle', c = INK, mono = false, children }: TP) {
  return <text x={x} y={y} fontSize={s} fontWeight={b ? 700 : 400} textAnchor={a} fill={c} fontFamily={mono ? MONO : undefined}>{children}</text>;
}

function L({ x1, y1, x2, y2, c = INK, w = 2.5, dash }: { x1: number; y1: number; x2: number; y2: number; c?: string; w?: number; dash?: string }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />;
}

// A line with an arrowhead at its end (drawn as a polygon, so no shared SVG ids are needed).
function Arrow({ x1, y1, x2, y2, c = INK, w = 2.5, dash }: { x1: number; y1: number; x2: number; y2: number; c?: string; w?: number; dash?: string }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const k = 10;
  const p = (d: number) => `${x2 - k * Math.cos(a + d)},${y2 - k * Math.sin(a + d)}`;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - 6 * Math.cos(a)} y2={y2 - 6 * Math.sin(a)} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      <polygon points={`${x2},${y2} ${p(0.45)} ${p(-0.45)}`} fill={c} />
    </g>
  );
}

function Box({ x, y, w, h, fill = LBLUE, stroke = BLUE, r = 8, label, s = 14, b = true, sub, c = INK }: {
  x: number; y: number; w: number; h: number; fill?: string; stroke?: string; r?: number; label?: ReactNode; s?: number; b?: boolean; sub?: ReactNode; c?: string;
}) {
  const cy = y + h / 2 + s * 0.35 - (sub ? 8 : 0);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth="2" />
      {label !== undefined && <T x={x + w / 2} y={cy} s={s} b={b} c={c}>{label}</T>}
      {sub !== undefined && <T x={x + w / 2} y={cy + 17} s={12} c={MUTED}>{sub}</T>}
    </g>
  );
}

// A small computer: screen and stand, centred on (x, y).
function PC({ x, y, label, tone = BLUE }: { x: number; y: number; label?: string; tone?: string }) {
  return (
    <g>
      <rect x={x - 17} y={y - 14} width="34" height="23" rx="3" fill="#fff" stroke={tone} strokeWidth="2.5" />
      <rect x={x - 12} y={y - 10} width="24" height="15" rx="1" fill={tone} opacity="0.18" />
      <line x1={x} y1={y + 9} x2={x} y2={y + 15} stroke={tone} strokeWidth="2.5" />
      <line x1={x - 9} y1={y + 15} x2={x + 9} y2={y + 15} stroke={tone} strokeWidth="2.5" strokeLinecap="round" />
      {label && <T x={x} y={y + 31} s={12} c={MUTED}>{label}</T>}
    </g>
  );
}

// A network box (hub, switch, router…) centred on (x, y).
function Dev({ x, y, label, w = 70, fill = LORANGE, stroke = ORANGE }: { x: number; y: number; label: string; w?: number; fill?: string; stroke?: string }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - 15} width={w} height="30" rx="6" fill={fill} stroke={stroke} strokeWidth="2.5" />
      <T x={x} y={y + 5} s={13} b>{label}</T>
    </g>
  );
}

// A table: column widths, a header row and body rows. Cells can be plain text.
function Table({ x = 10, y = 10, cols, head, rows, s = 13, rh = 26, hl }: { x?: number; y?: number; cols: number[]; head: string[]; rows: ReactNode[][]; s?: number; rh?: number; hl?: number[] }) {
  const xs = cols.reduce<number[]>((acc, w, i) => [...acc, (acc[i - 1] ?? x) + (i ? cols[i - 1] : 0)], []);
  const total = cols.reduce((a, b) => a + b, 0);
  return (
    <g>
      <rect x={x} y={y} width={total} height={rh} fill={BLUE} rx="4" />
      {head.map((h, i) => <T key={h + i} x={xs[i] + 8} y={y + rh * 0.66} s={s} b a="start" c="#fff">{h}</T>)}
      {rows.map((r, j) => (
        <g key={j}>
          <rect x={x} y={y + rh * (j + 1)} width={total} height={rh} fill={hl?.includes(j) ? LORANGE : j % 2 ? '#f8fafc' : '#fff'} stroke={GREY} />
          {r.map((cell, i) => <T key={i} x={xs[i] + 8} y={y + rh * (j + 1) + rh * 0.66} s={s} a="start" b={i === 0}>{cell}</T>)}
        </g>
      ))}
    </g>
  );
}

// A command prompt window with lines of output. A line starting with "> " is what the user types.
function Term({ lines, w = 480, title = 'Command Prompt' }: { lines: string[]; w?: number; title?: string }) {
  const h = 46 + lines.length * 19;
  return (
    <Svg w={w} h={h} label={`${title} window with command output`}>
      <rect x="0" y="0" width={w} height={h} rx="10" fill="#0b1220" />
      <rect x="0" y="0" width={w} height="26" rx="10" fill="#1e293b" />
      <rect x="0" y="16" width={w} height="10" fill="#1e293b" />
      <circle cx="16" cy="13" r="5" fill="#f87171" /><circle cx="32" cy="13" r="5" fill="#fbbf24" /><circle cx="48" cy="13" r="5" fill="#4ade80" />
      <T x={w / 2} y={18} s={12} c="#cbd5e1">{title}</T>
      {lines.map((l, i) => (
        <text key={i} x="14" y={48 + i * 19} fontSize="13" fontFamily={MONO} fill={l.startsWith('> ') ? '#86efac' : l.startsWith('!') ? '#fbbf24' : '#e2e8f0'} xmlSpace="preserve">
          {l.startsWith('> ') ? `C:\\>${l.slice(2)}` : l.startsWith('!') ? l.slice(1) : l}
        </text>
      ))}
    </Svg>
  );
}

// A labelled layer stack (OSI, TCP/IP).
const OSI = [
  ['7', 'Application', 'HTTP, FTP, SMTP, DNS', 'Data', 'Gateway'],
  ['6', 'Presentation', 'Encryption, compression, JPEG', 'Data', ''],
  ['5', 'Session', 'Opens and closes sessions', 'Data', ''],
  ['4', 'Transport', 'TCP, UDP, port numbers', 'Segment', ''],
  ['3', 'Network', 'IP address, routing', 'Packet', 'Router'],
  ['2', 'Data Link', 'MAC address, frames', 'Frame', 'Switch, bridge'],
  ['1', 'Physical', 'Cables, signals, bits', 'Bits', 'Hub, repeater'],
];
const LAYER_TONE = ['#f3e8ff', '#ede9fe', '#e0e7ff', '#dbeafe', '#dcfce7', '#fef9c3', '#ffedd5'];

const DRAWINGS: Record<string, { label: string; node: ReactNode }> = {
  // ---------- Network basics and topologies ----------
  'net-bus': {
    label: 'Every computer joined to one backbone cable with a terminator at each end',
    node: (
      <Svg w={480} h={200} label="Bus topology: computers on one backbone cable with terminators at both ends">
        <L x1={40} y1={110} x2={440} y2={110} w={5} />
        <rect x="24" y="100" width="16" height="20" rx="3" fill={RED} /><rect x="440" y="100" width="16" height="20" rx="3" fill={RED} />
        {[90, 190, 290, 390].map((x, i) => <g key={x}><L x1={x} y1={110} x2={x} y2={i % 2 ? 150 : 70} /><PC x={x} y={i % 2 ? 160 : 52} /></g>)}
        <T x={32} y={142} s={11} c={RED}>Terminator</T><T x={448} y={142} s={11} c={RED}>Terminator</T>
        <T x={240} y={102} s={12} c={MUTED}>Backbone (one shared cable)</T>
      </Svg>
    ),
  },
  'net-star': {
    label: 'Every computer has its own cable to a central device',
    node: (
      <Svg w={420} h={260} label="Star topology: each computer cabled to a central switch">
        {[[210, 40], [360, 90], [340, 215], [80, 215], [60, 90]].map(([x, y], i) => <g key={i}><L x1={210} y1={130} x2={x} y2={y} /><PC x={x} y={y} /></g>)}
        <Dev x={210} y={130} label="Switch" w={84} />
      </Svg>
    ),
  },
  'net-ring': {
    label: 'Each computer joined to two neighbours in a closed loop; data travels one way',
    node: (
      <Svg w={400} h={270} label="Ring topology: computers in a closed loop, data passing one way round">
        <circle cx="200" cy="135" r="95" fill="none" stroke={INK} strokeWidth="3" />
        {[0, 72, 144, 216, 288].map((d) => { const r = (d - 90) * (Math.PI / 180); return <PC key={d} x={200 + 95 * Math.cos(r)} y={135 + 95 * Math.sin(r)} />; })}
        <path d="M 262 63 A 95 95 0 0 1 292 110" fill="none" stroke={BLUE} strokeWidth="4" />
        <polygon points="296,122 284,106 300,104" fill={BLUE} />
        <T x={200} y={140} s={13} c={MUTED}>Token passes round</T>
      </Svg>
    ),
  },
  'net-mesh': {
    label: 'Every computer has a direct link to every other one',
    node: (
      <Svg w={400} h={260} label="Full mesh topology: five computers, each linked to all the others">
        {(() => {
          const pts = [0, 72, 144, 216, 288].map((d) => { const r = (d - 90) * (Math.PI / 180); return [200 + 100 * Math.cos(r), 135 + 100 * Math.sin(r)]; });
          return (
            <g>
              {pts.flatMap((a, i) => pts.slice(i + 1).map((b, j) => <L key={`${i}-${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} w={2} c={MUTED} />))}
              {pts.map(([x, y], i) => <PC key={i} x={x} y={y} />)}
            </g>
          );
        })()}
        <T x={200} y={255} s={12} c={MUTED}>5 computers → 5 × 4 ÷ 2 = 10 links</T>
      </Svg>
    ),
  },
  'net-tree': {
    label: 'Star networks joined under one root, in levels',
    node: (
      <Svg w={460} h={250} label="Tree topology: a root switch with branch switches, each with its own computers">
        <L x1={230} y1={40} x2={120} y2={110} /><L x1={230} y1={40} x2={340} y2={110} />
        {[[120, [60, 120, 180]], [340, [280, 340, 400]]].map(([sx, kids]) => (kids as number[]).map((x) => <g key={x}><L x1={sx as number} y1={110} x2={x} y2={190} /><PC x={x} y={190} /></g>))}
        <Dev x={230} y={40} label="Root" w={80} fill={LPURPLE} stroke={PURPLE} />
        <Dev x={120} y={110} label="Switch" /><Dev x={340} y={110} label="Switch" />
        <T x={230} y={244} s={12} c={MUTED}>Level 1 → level 2 → computers (a hierarchy)</T>
      </Svg>
    ),
  },
  'net-hybrid': {
    label: 'Two different topologies joined together',
    node: (
      <Svg w={480} h={250} label="Hybrid topology: a star network and a ring network joined by a link">
        {[[60, 60], [60, 200], [175, 200]].map(([x, y], i) => <g key={i}><L x1={120} y1={130} x2={x} y2={y} /><PC x={x} y={y} /></g>)}
        <Dev x={120} y={130} label="Switch" w={76} />
        <circle cx="370" cy="130" r="72" fill="none" stroke={INK} strokeWidth="3" />
        {[0, 90, 180, 270].map((d) => { const r = (d - 90) * (Math.PI / 180); return <PC key={d} x={370 + 72 * Math.cos(r)} y={130 + 72 * Math.sin(r)} />; })}
        <L x1={158} y1={130} x2={298} y2={130} c={ORANGE} w={4} dash="8 6" />
        <T x={120} y={30} s={13} b c={MUTED}>Star part</T><T x={370} y={30} s={13} b c={MUTED}>Ring part</T>
      </Svg>
    ),
  },
  'net-scale': {
    label: 'Networks by size: PAN, LAN, MAN and WAN',
    node: (
      <Svg w={480} h={300} label="Network sizes from PAN inside LAN inside MAN inside WAN">
        <ellipse cx="240" cy="150" rx="230" ry="140" fill="#f1f5f9" stroke={MUTED} strokeWidth="2" />
        <ellipse cx="200" cy="165" rx="160" ry="100" fill={LPURPLE} stroke={PURPLE} strokeWidth="2" />
        <ellipse cx="170" cy="180" rx="100" ry="65" fill={LBLUE} stroke={BLUE} strokeWidth="2" />
        <ellipse cx="150" cy="195" rx="48" ry="30" fill={LGREEN} stroke={GREEN} strokeWidth="2" />
        <T x={150} y={192} s={14} b>PAN</T><T x={150} y={208} s={11} c={MUTED}>≈10 m, one person</T>
        <T x={215} y={150} s={14} b>LAN</T><T x={215} y={166} s={11} c={MUTED}>room, building, campus</T>
        <T x={265} y={98} s={14} b>MAN</T><T x={265} y={114} s={11} c={MUTED}>a city</T>
        <T x={380} y={60} s={14} b>WAN</T><T x={380} y={76} s={11} c={MUTED}>country to world</T>
        <T x={380} y={92} s={11} c={MUTED}>(the internet)</T>
      </Svg>
    ),
  },
  'net-p2p-cs': {
    label: 'Peer-to-peer and client-server networks side by side',
    node: (
      <Svg w={480} h={240} label="Peer-to-peer: equal computers linked to each other. Client-server: clients asking one server">
        <rect x="6" y="6" width="226" height="228" rx="12" fill="#f8fafc" stroke={GREY} />
        <rect x="248" y="6" width="226" height="228" rx="12" fill="#f8fafc" stroke={GREY} />
        <T x={119} y={30} s={14} b>Peer-to-peer</T><T x={361} y={30} s={14} b>Client-server</T>
        {[[60, 90], [178, 90], [60, 190], [178, 190]].map(([x, y], i, arr) => arr.slice(i + 1).map(([x2, y2], j) => <L key={`${i}${j}`} x1={x} y1={y} x2={x2} y2={y2} w={2} c={MUTED} />))}
        {[[60, 90], [178, 90], [60, 190], [178, 190]].map(([x, y], i) => <PC key={i} x={x} y={y} label="Peer" />)}
        <rect x="336" y="50" width="50" height="62" rx="6" fill={LPURPLE} stroke={PURPLE} strokeWidth="2.5" />
        {[64, 80, 96].map((y) => <line key={y} x1="344" y1={y} x2="378" y2={y} stroke={PURPLE} strokeWidth="2" />)}
        <T x={361} y={128} s={12} b c={PURPLE}>Server</T>
        {[290, 361, 432].map((x) => <g key={x}><Arrow x1={x} y1={182} x2={361 + (x - 361) * 0.2} y2={138} c={BLUE} w={2} /><PC x={x} y={196} label="Client" /></g>)}
      </Svg>
    ),
  },
  'net-intranet': {
    label: 'Intranet, extranet, internet and a VPN tunnel',
    node: (
      <Svg w={480} h={260} label="An office intranet, a partner on the extranet, the public internet, and a home worker joined by an encrypted VPN tunnel">
        <rect x="10" y="20" width="190" height="150" rx="12" fill={LBLUE} stroke={BLUE} strokeWidth="2" />
        <T x={105} y={42} s={14} b>Intranet</T><T x={105} y={58} s={11} c={MUTED}>staff only, inside the office</T>
        <PC x={60} y={100} /><PC x={150} y={100} /><Dev x={105} y={145} label="Firewall" w={80} fill={LRED} stroke={RED} />
        <ellipse cx="350" cy="80" rx="110" ry="55" fill="#f1f5f9" stroke={MUTED} strokeWidth="2" />
        <T x={350} y={76} s={14} b>Internet</T><T x={350} y={92} s={11} c={MUTED}>public, anyone</T>
        <L x1={145} y1={145} x2={250} y2={100} />
        <rect x="10" y="190" width="190" height="60" rx="12" fill={LGREEN} stroke={GREEN} strokeWidth="2" />
        <T x={105} y={214} s={14} b>Extranet</T><T x={105} y={232} s={11} c={MUTED}>part opened to partners</T>
        <L x1={105} y1={170} x2={105} y2={190} dash="5 5" />
        <PC x={420} y={205} label="Home worker" />
        <path d="M 145 150 C 260 230, 330 230, 400 205" fill="none" stroke={PURPLE} strokeWidth="10" opacity="0.25" />
        <path d="M 145 150 C 260 230, 330 230, 400 205" fill="none" stroke={PURPLE} strokeWidth="2.5" strokeDasharray="7 5" />
        <T x={290} y={238} s={12} b c={PURPLE}>VPN: encrypted tunnel</T>
      </Svg>
    ),
  },

  // ---------- Transmission media and cables ----------
  'net-media-tree': {
    label: 'Guided (wired) and unguided (wireless) transmission media',
    node: (
      <Svg w={480} h={230} label="Transmission media split into guided: twisted pair, coaxial, optical fibre; and unguided: radio, microwave, infrared, satellite">
        <Box x={170} y={10} w={140} h={36} label="Transmission media" s={13} fill={LPURPLE} stroke={PURPLE} />
        <L x1={240} y1={46} x2={120} y2={80} /><L x1={240} y1={46} x2={360} y2={80} />
        <Box x={40} y={80} w={160} h={44} label="Guided (wired)" sub="signal follows a cable" s={13} />
        <Box x={280} y={80} w={160} h={44} label="Unguided (wireless)" sub="signal through the air" s={13} fill={LGREEN} stroke={GREEN} />
        {['Twisted pair', 'Coaxial cable', 'Optical fibre'].map((t, i) => <g key={t}><L x1={120} y1={124} x2={120} y2={146 + i * 26} w={1.5} c={MUTED} /><T x={130} y={150 + i * 26} s={13} a="start">{t}</T></g>)}
        {['Radio waves (Wi-Fi)', 'Microwave', 'Infrared', 'Satellite'].map((t, i) => <g key={t}><L x1={360} y1={124} x2={360} y2={146 + i * 22} w={1.5} c={MUTED} /><T x={370} y={150 + i * 22} s={13} a="start">{t}</T></g>)}
      </Svg>
    ),
  },
  'net-tp-layers': {
    label: 'UTP and STP cable layers compared',
    node: (
      <Svg w={480} h={230} label="UTP: four twisted pairs in a jacket. STP: the pairs wrapped in a foil or braid shield inside the jacket">
        {[[120, 'UTP', false], [360, 'STP', true]].map(([cx, n, sh]) => (
          <g key={n as string}>
            <circle cx={cx as number} cy="105" r="80" fill="#cbd5e1" stroke={MUTED} strokeWidth="2" />
            {sh && <circle cx={cx as number} cy="105" r="68" fill="#e5e7eb" stroke="#94a3b8" strokeWidth="6" strokeDasharray="3 2" />}
            <circle cx={cx as number} cy="105" r={sh ? 60 : 70} fill="#f8fafc" />
            {[['#f97316', -24, -24], ['#16a34a', 24, -24], ['#2563eb', -24, 24], ['#7c4a1e', 24, 24]].map(([c, dx, dy]) => (
              <g key={c as string}>
                <circle cx={(cx as number) + (dx as number) - 9} cy={105 + (dy as number)} r="10" fill={c as string} />
                <circle cx={(cx as number) + (dx as number) + 9} cy={105 + (dy as number)} r="10" fill="#fff" stroke={c as string} strokeWidth="4" />
              </g>
            ))}
            <T x={cx as number} y={210} s={15} b>{n}</T>
            <T x={cx as number} y={226} s={11} c={MUTED}>{sh ? 'foil/braid shield blocks noise' : 'no shield: cheap, flexible'}</T>
          </g>
        ))}
      </Svg>
    ),
  },
  'net-coax-layers': {
    label: 'The four layers of a coaxial cable',
    node: (
      <Svg w={480} h={200} label="Coaxial cable cut back in steps: copper core, insulator, braided shield, outer jacket">
        <rect x="20" y="70" width="170" height="60" rx="10" fill="#1f2937" />
        <rect x="150" y="76" width="130" height="48" fill="#9ca3af" />
        <path d="M150 76 h130 v48 h-130 z" fill="none" stroke="#6b7280" strokeDasharray="4 3" strokeWidth="2" />
        <rect x="250" y="84" width="120" height="32" fill="#f8fafc" stroke="#cbd5e1" />
        <rect x="340" y="95" width="110" height="10" rx="5" fill="#b45309" />
        {[[100, 'Outer jacket (PVC)'], [215, 'Braided shield'], [310, 'Insulator'], [420, 'Copper core']].map(([x, t], i) => (
          <g key={t as string}><L x1={x as number} y1={i % 2 ? 128 : 72} x2={x as number} y2={i % 2 ? 160 : 40} w={1.5} c={MUTED} /><T x={x as number} y={i % 2 ? 176 : 32} s={13} b>{t}</T></g>
        ))}
      </Svg>
    ),
  },
  'net-fibre-modes': {
    label: 'Optical fibre: core, cladding, and single-mode against multimode light paths',
    node: (
      <Svg w={480} h={250} label="Fibre layers: core, cladding, coating. Single-mode: one straight light path in a thin core. Multimode: many bouncing paths in a wider core">
        <T x={240} y={22} s={14} b>Light stays in the core by total internal reflection</T>
        {[[70, 'Single-mode', 8, 'thin core ≈ 9 µm · laser · long distance (km)', false], [170, 'Multimode', 26, 'wider core 50/62.5 µm · LED · short distance', true]].map(([y, n, core, note, multi]) => (
          <g key={n as string}>
            <rect x="20" y={(y as number) - 24} width="440" height="48" rx="24" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2" />
            <rect x="20" y={(y as number) - (core as number) / 2} width="440" height={core as number} fill="#fde68a" />
            {multi
              ? <polyline points={`30,${(y as number) - 4} 90,${(y as number) + 11} 150,${(y as number) - 11} 210,${(y as number) + 11} 270,${(y as number) - 11} 330,${(y as number) + 11} 390,${(y as number) - 11} 450,${(y as number) + 4}`} fill="none" stroke={RED} strokeWidth="2.5" />
              : <L x1={30} y1={y as number} x2={450} y2={y as number} c={RED} w={2.5} />}
            <T x={30} y={(y as number) - 30} s={13} b a="start">{n}</T>
            <T x={240} y={(y as number) + 42} s={12} c={MUTED}>{note}</T>
          </g>
        ))}
        <T x={60} y={243} s={11} c={MUTED} a="start">Yellow = core (glass) · light blue = cladding · red = light</T>
      </Svg>
    ),
  },
  'net-straight-cross': {
    label: 'Straight-through and crossover cable wiring',
    node: (
      <Svg w={480} h={250} label="Straight-through: pin 1 to 1 through 8 to 8, both ends T568B. Crossover: pins 1 and 2 swap with 3 and 6, one end T568A, the other T568B">
        {[[10, 'Straight-through', 'B ↔ B', false], [250, 'Crossover', 'A ↔ B', true]].map(([x0, n, ends, cross]) => (
          <g key={n as string}>
            <T x={(x0 as number) + 110} y={20} s={14} b>{n}</T>
            <T x={(x0 as number) + 110} y={38} s={12} c={MUTED}>{ends}</T>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => {
              const to = cross ? ({ 1: 3, 2: 6, 3: 1, 6: 2 } as Record<number, number>)[p] ?? p : p;
              const y1 = 40 + p * 22; const y2 = 40 + to * 22;
              const hot = cross && to !== p;
              return (
                <g key={p}>
                  <T x={(x0 as number) + 22} y={y1 + 5} s={12} b>{p}</T>
                  <L x1={(x0 as number) + 34} y1={y1} x2={(x0 as number) + 186} y2={y2} c={hot ? ORANGE : MUTED} w={hot ? 3 : 2} />
                  <T x={(x0 as number) + 198} y={y1 + 5} s={12} b>{p}</T>
                </g>
              );
            })}
          </g>
        ))}
        <T x={130} y={244} s={11} c={MUTED}>PC ↔ switch (unlike devices)</T>
        <T x={360} y={244} s={11} c={MUTED}>PC ↔ PC, switch ↔ switch (like devices)</T>
      </Svg>
    ),
  },
  'net-cable-cats': {
    label: 'Twisted-pair cable categories and their speeds',
    node: (
      <Svg w={480} h={236} label="Cable categories Cat3 to Cat8 with speed and bandwidth">
        <Table cols={[70, 160, 110, 120]} head={['Cat', 'Top speed', 'Bandwidth', 'Note']} rows={[
          ['Cat3', '10 Mbps', '16 MHz', 'Phones, 10BASE-T'],
          ['Cat5', '100 Mbps', '100 MHz', 'Old Fast Ethernet'],
          ['Cat5e', '1 Gbps', '100 MHz', 'Most common'],
          ['Cat6', '1 Gbps (10 Gbps ≤ 55 m)', '250 MHz', 'Offices, labs'],
          ['Cat6a', '10 Gbps', '500 MHz', 'Up to 100 m'],
          ['Cat7', '10 Gbps', '600 MHz', 'Fully shielded'],
          ['Cat8', '25–40 Gbps', '2000 MHz', 'Data centres, ≤ 30 m'],
        ]} hl={[2]} />
        <T x={240} y={226} s={12} c={MUTED}>Ethernet over twisted pair: up to 100 m per cable run</T>
      </Svg>
    ),
  },

  // ---------- Network devices ----------
  'net-dev-layers': {
    label: 'Which OSI layer each network device works at',
    node: (
      <Svg w={480} h={250} label="Devices by layer: repeater, hub and modem at layer 1; bridge, switch, NIC and access point at layer 2; router at layer 3; gateway at all layers">
        {[['Layer 7 to 1', 'Gateway (joins different protocols)', LPURPLE, PURPLE], ['Layer 3 · Network', 'Router (IP address)', LGREEN, GREEN], ['Layer 2 · Data Link', 'Switch, bridge, NIC, access point (MAC)', '#fef9c3', '#ca8a04'], ['Layer 1 · Physical', 'Hub, repeater, modem, cables (bits)', LORANGE, ORANGE]].map(([l, d, f, s], i) => (
          <g key={l}>
            <rect x="10" y={14 + i * 58} width="460" height="50" rx="10" fill={f} stroke={s} strokeWidth="2" />
            <T x={24} y={36 + i * 58} s={14} b a="start">{l}</T>
            <T x={24} y={55 + i * 58} s={13} a="start" c={MUTED}>{d}</T>
          </g>
        ))}
      </Svg>
    ),
  },
  'net-hub-switch': {
    label: 'A hub sends a frame to every port; a switch sends it only to the right one',
    node: (
      <Svg w={480} h={220} label="Hub: a frame from PC A goes to B, C and D. Switch: the frame goes only to D">
        {[[120, 'Hub', true], [360, 'Switch', false]].map(([cx, n, all]) => (
          <g key={n as string}>
            <Dev x={cx as number} y={100} label={n as string} w={80} />
            <PC x={(cx as number) - 85} y={40} label="A" tone={GREEN} />
            {[['B', (cx as number) + 85, 40], ['C', (cx as number) - 85, 170], ['D', (cx as number) + 85, 170]].map(([l, x, y]) => <PC key={l as string} x={x as number} y={y as number} label={l as string} tone={l === 'D' ? GREEN : BLUE} />)}
            <Arrow x1={(cx as number) - 66} y1={52} x2={(cx as number) - 30} y2={88} c={GREEN} />
            {(all ? [[52, 'B'], [158, 'C'], [158, 'D']] : [[158, 'D']]).map(([y, l]) => {
              const left = l === 'C';
              return <Arrow key={l as string} x1={(cx as number) + (left ? -30 : 30)} y1={(y as number) < 100 ? 88 : 112} x2={(cx as number) + (left ? -66 : 66)} y2={y as number} c={RED} />;
            })}
            <T x={cx as number} y={214} s={12} c={MUTED}>{all ? 'A → B, C and D (broadcast)' : 'A → D only (MAC table)'}</T>
          </g>
        ))}
      </Svg>
    ),
  },
  'net-bridge': {
    label: 'A bridge joins two LAN segments and passes only frames meant for the other side',
    node: (
      <Svg w={480} h={200} label="Segment A with computers 1 and 2, segment B with computers 3 and 4, and a bridge between them that forwards only the frame from 1 to 4">
        <L x1={20} y1={110} x2={190} y2={110} w={4} /><L x1={290} y1={110} x2={460} y2={110} w={4} />
        {[[60, '1'], [150, '2'], [330, '3'], [420, '4']].map(([x, n]) => <g key={n as string}><L x1={x as number} y1={110} x2={x as number} y2={70} /><PC x={x as number} y={56} label="" tone={n === '1' || n === '4' ? GREEN : BLUE} /><T x={x as number} y={148} s={13} b>PC {n}</T></g>)}
        <Dev x={240} y={110} label="Bridge" w={92} fill={'#fef9c3'} stroke={'#ca8a04'} />
        <T x={105} y={182} s={12} c={MUTED}>Segment A</T><T x={375} y={182} s={12} c={MUTED}>Segment B</T>
        <T x={240} y={160} s={11} c={MUTED}>1 → 2 stays on A</T><T x={240} y={176} s={11} c={GREEN} b>1 → 4 crosses (MAC table)</T>
      </Svg>
    ),
  },
  'net-gateway': {
    label: 'A gateway joins two networks that use different protocols',
    node: (
      <Svg w={480} h={180} label="A gateway in the middle translating between network one and network two, which speak different protocols">
        <rect x="10" y="30" width="150" height="120" rx="12" fill={LBLUE} stroke={BLUE} strokeWidth="2" />
        <rect x="320" y="30" width="150" height="120" rx="12" fill={LGREEN} stroke={GREEN} strokeWidth="2" />
        <T x={85} y={54} s={13} b>Network 1</T><T x={395} y={54} s={13} b>Network 2</T>
        <T x={85} y={130} s={11} c={MUTED}>speaks protocol X</T><T x={395} y={130} s={11} c={MUTED}>speaks protocol Y</T>
        <PC x={60} y={90} /><PC x={110} y={90} /><PC x={370} y={90} /><PC x={420} y={90} />
        <L x1={160} y1={90} x2={200} y2={90} /><L x1={280} y1={90} x2={320} y2={90} />
        <rect x="200" y="62" width="80" height="56" rx="10" fill={LPURPLE} stroke={PURPLE} strokeWidth="2.5" />
        <T x={240} y={88} s={13} b>X ⇄ Y</T><T x={240} y={106} s={11} c={MUTED}>translates</T>
      </Svg>
    ),
  },

  // ---------- OSI and TCP/IP ----------
  'net-osi': {
    label: 'The seven OSI layers with their data units and devices',
    node: (
      <Svg w={480} h={330} label="OSI model: 7 Application, 6 Presentation, 5 Session, 4 Transport, 3 Network, 2 Data Link, 1 Physical">
        <T x={70} y={18} s={11} b c={MUTED}>Layer</T><T x={310} y={18} s={11} b c={MUTED}>Data unit</T><T x={410} y={18} s={11} b c={MUTED}>Device</T>
        {OSI.map(([n, name, what, pdu, dev], i) => (
          <g key={n}>
            <rect x="10" y={26 + i * 42} width="460" height="38" rx="8" fill={LAYER_TONE[i]} stroke="#94a3b8" />
            <circle cx="32" cy={45 + i * 42} r="13" fill={INK} /><T x={32} y={50 + i * 42} s={13} b c="#fff">{n}</T>
            <T x={54} y={42 + i * 42} s={14} b a="start">{name}</T>
            <T x={54} y={58 + i * 42} s={11} a="start" c={MUTED}>{what}</T>
            <T x={310} y={50 + i * 42} s={12} b>{pdu}</T>
            <T x={410} y={50 + i * 42} s={11}>{dev}</T>
          </g>
        ))}
        <T x={240} y={324} s={11} c={MUTED}>Top → bottom: “All People Seem To Need Data Processing”</T>
      </Svg>
    ),
  },
  'net-tcpip': {
    label: 'The four TCP/IP layers matched to the seven OSI layers',
    node: (
      <Svg w={480} h={320} label="TCP/IP Application covers OSI 5 to 7, Transport is OSI 4, Internet is OSI 3, Network Access covers OSI 1 and 2">
        <T x={110} y={18} s={13} b>OSI (7)</T><T x={360} y={18} s={13} b>TCP/IP (4)</T>
        {OSI.map(([n, name], i) => (
          <g key={n}><rect x="10" y={26 + i * 40} width="200" height="36" rx="6" fill={LAYER_TONE[i]} stroke="#94a3b8" /><T x={110} y={49 + i * 40} s={13} b>{n} {name}</T></g>
        ))}
        {[[0, 3, 'Application', 'HTTP, FTP, SMTP, DNS'], [3, 1, 'Transport', 'TCP, UDP'], [4, 1, 'Internet', 'IP, ICMP, ARP'], [5, 2, 'Network Access', 'Ethernet, Wi-Fi']].map(([s, n, name, ex], k) => (
          <g key={name as string}>
            <rect x="270" y={26 + (s as number) * 40} width="200" height={(n as number) * 40 - 4} rx="8" fill={['#ede9fe', '#dbeafe', '#dcfce7', '#ffedd5'][k]} stroke="#64748b" strokeWidth="2" />
            <T x={370} y={26 + (s as number) * 40 + ((n as number) * 40 - 4) / 2 - 2} s={14} b>{name}</T>
            <T x={370} y={26 + (s as number) * 40 + ((n as number) * 40 - 4) / 2 + 15} s={11} c={MUTED}>{ex}</T>
            <L x1={212} y1={26 + (s as number) * 40 + ((n as number) * 40 - 4) / 2} x2={268} y2={26 + (s as number) * 40 + ((n as number) * 40 - 4) / 2} w={1.5} c={MUTED} dash="4 4" />
          </g>
        ))}
        <T x={240} y={312} s={11} c={MUTED}>Some books split the last layer into Data Link and Physical (5 layers)</T>
      </Svg>
    ),
  },
  'net-encap': {
    label: 'Each layer adds its own header as data goes down: data, segment, packet, frame, bits',
    node: (
      <Svg w={480} h={250} label="Encapsulation: data, then a TCP header makes a segment, an IP header makes a packet, Ethernet header and trailer make a frame, sent as bits">
        {[
          ['Data', 0, [['Data', 200, '#f3e8ff']]],
          ['Segment', 1, [['TCP', 50, '#dbeafe'], ['Data', 200, '#f3e8ff']]],
          ['Packet', 2, [['IP', 50, '#dcfce7'], ['TCP', 50, '#dbeafe'], ['Data', 200, '#f3e8ff']]],
          ['Frame', 3, [['MAC', 50, '#fef9c3'], ['IP', 50, '#dcfce7'], ['TCP', 50, '#dbeafe'], ['Data', 200, '#f3e8ff'], ['FCS', 44, '#fef9c3']]],
        ].map(([name, i, parts]) => {
          let x = 110;
          return (
            <g key={name as string}>
              <T x={12} y={40 + (i as number) * 48} s={13} b a="start">{name}</T>
              {(parts as [string, number, string][]).map(([p, w, f]) => { const g = <g key={p}><rect x={x} y={20 + (i as number) * 48} width={w} height="32" fill={f} stroke="#64748b" /><T x={x + w / 2} y={41 + (i as number) * 48} s={12} b>{p}</T></g>; x += w; return g; })}
            </g>
          );
        })}
        <T x={12} y={232} s={13} b a="start">Bits</T>
        <T x={110} y={232} s={14} a="start" mono>1011 0010 0110 1110 0101 …</T>
      </Svg>
    ),
  },

  // ---------- Protocols and ports ----------
  'net-ports': {
    label: 'Well-known port numbers',
    node: (
      <Svg w={480} h={380} label="Port numbers: FTP 20 and 21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67 and 68, HTTP 80, POP3 110, NTP 123, IMAP 143, SNMP 161, HTTPS 443, RDP 3389">
        <Table cols={[110, 90, 70, 190]} head={['Protocol', 'Port', 'Uses', 'Job']} s={13} rh={25} rows={[
          ['FTP', '20, 21', 'TCP', 'File transfer (21 = control)'],
          ['SSH', '22', 'TCP', 'Secure remote login'],
          ['Telnet', '23', 'TCP', 'Remote login, not secure'],
          ['SMTP', '25', 'TCP', 'Send e-mail'],
          ['DNS', '53', 'UDP/TCP', 'Name → IP address'],
          ['DHCP', '67, 68', 'UDP', 'Gives out IP addresses'],
          ['HTTP', '80', 'TCP', 'Web pages'],
          ['POP3', '110', 'TCP', 'Download e-mail'],
          ['NTP', '123', 'UDP', 'Time sync'],
          ['IMAP', '143', 'TCP', 'Read e-mail on server'],
          ['SNMP', '161', 'UDP', 'Manage network devices'],
          ['HTTPS', '443', 'TCP', 'Secure web pages'],
          ['RDP', '3389', 'TCP', 'Remote Desktop'],
        ]} hl={[6, 11]} />
        <T x={240} y={370} s={12} c={MUTED}>Well-known 0–1023 · registered 1024–49151 · dynamic 49152–65535</T>
      </Svg>
    ),
  },
  'net-tcp-udp': {
    label: 'TCP against UDP',
    node: (
      <Svg w={480} h={250} label="TCP: connection-oriented, reliable, ordered, slower. UDP: connectionless, no guarantee, faster">
        <Table cols={[140, 160, 160]} head={['', 'TCP', 'UDP']} rows={[
          ['Connection', 'Yes (handshake first)', 'No (just sends)'],
          ['Delivery', 'Guaranteed, re-sent', 'Not guaranteed'],
          ['Order', 'Kept in order', 'May arrive mixed'],
          ['Speed', 'Slower', 'Faster'],
          ['Header', '20 bytes', '8 bytes'],
          ['Used for', 'Web, e-mail, FTP', 'Video, games, DNS, VoIP'],
        ]} rh={30} s={13} />
      </Svg>
    ),
  },
  'net-handshake': {
    label: 'The TCP three-way handshake',
    node: (
      <Svg w={480} h={240} label="Client sends SYN, server replies SYN-ACK, client sends ACK; then data flows">
        <PC x={70} y={36} label="Client" /><rect x="388" y="14" width="40" height="46" rx="5" fill={LPURPLE} stroke={PURPLE} strokeWidth="2.5" /><T x={408} y={78} s={12} c={MUTED}>Server</T>
        <L x1={70} y1={84} x2={70} y2={230} c={MUTED} dash="4 4" /><L x1={408} y1={84} x2={408} y2={230} c={MUTED} dash="4 4" />
        <Arrow x1={72} y1={100} x2={406} y2={130} c={BLUE} /><T x={240} y={106} s={14} b c={BLUE}>1. SYN</T>
        <Arrow x1={406} y1={145} x2={72} y2={175} c={GREEN} /><T x={240} y={152} s={14} b c={GREEN}>2. SYN-ACK</T>
        <Arrow x1={72} y1={190} x2={406} y2={220} c={PURPLE} /><T x={240} y={196} s={14} b c={PURPLE}>3. ACK</T>
      </Svg>
    ),
  },
  'net-dhcp': {
    label: 'How DHCP gives a computer its address: Discover, Offer, Request, Acknowledge',
    node: (
      <Svg w={480} h={270} label="DHCP DORA: client broadcasts Discover, server sends Offer, client sends Request, server sends Acknowledge with IP address, mask, gateway and DNS">
        <PC x={70} y={36} label="New PC" /><Dev x={408} y={36} label="DHCP server" w={110} fill={LPURPLE} stroke={PURPLE} />
        <L x1={70} y1={84} x2={70} y2={262} c={MUTED} dash="4 4" /><L x1={408} y1={60} x2={408} y2={262} c={MUTED} dash="4 4" />
        {[['D · Discover', 'Is there a DHCP server?', true, BLUE], ['O · Offer', 'You can have 192.168.1.20', false, GREEN], ['R · Request', 'Yes, I want that one', true, BLUE], ['A · Acknowledge', 'It’s yours: mask, gateway, DNS', false, GREEN]].map(([n, say, right, c], i) => (
          <g key={n as string}>
            {right ? <Arrow x1={72} y1={100 + i * 42} x2={406} y2={118 + i * 42} c={c as string} /> : <Arrow x1={406} y1={100 + i * 42} x2={72} y2={118 + i * 42} c={c as string} />}
            <T x={240} y={102 + i * 42} s={13} b c={c as string}>{n}</T>
            <T x={240} y={136 + i * 42} s={11} c={MUTED}>{say}</T>
          </g>
        ))}
      </Svg>
    ),
  },
  'net-dns': {
    label: 'How DNS finds the IP address for a name',
    node: (
      <Svg w={480} h={280} label="Browser asks the DNS resolver for www.example.com; the resolver asks a root server, then the .com server, then example.com's own server, and returns the IP address">
        <PC x={50} y={130} label="Your PC" />
        <Box x={150} y={105} w={110} h={50} label="DNS resolver" sub="(ISP / 8.8.8.8)" s={13} />
        {[['Root server (.)', 30], ['.com server', 120], ['example.com server', 210]].map(([n, y], i) => (
          <g key={n as string}>
            <Box x={330} y={y as number} w={140} h={42} label={n} s={12} fill={LGREEN} stroke={GREEN} />
            <Arrow x1={262} y1={125} x2={328} y2={(y as number) + 15} c={BLUE} w={2} />
            <T x={300} y={(y as number) + 12} s={11} b c={BLUE}>{i + 2}</T>
          </g>
        ))}
        <Arrow x1={72} y1={120} x2={148} y2={120} c={BLUE} /><T x={110} y={112} s={11} b c={BLUE}>1</T>
        <Arrow x1={148} y1={142} x2={72} y2={142} c={GREEN} /><T x={110} y={160} s={11} b c={GREEN}>5</T>
        <T x={240} y={276} s={12} c={MUTED}>www.example.com → 93.184.216.34 (then the browser connects)</T>
      </Svg>
    ),
  },

  // ---------- IP addressing ----------
  'net-ipv4': {
    label: 'An IPv4 address: four octets of 8 bits',
    node: (
      <Svg w={480} h={200} label="IPv4 address 192.168.1.10: four numbers from 0 to 255, each 8 bits, 32 bits in all">
        {['192', '168', '1', '10'].map((o, i) => (
          <g key={i}>
            <rect x={14 + i * 116} y="30" width="100" height="50" rx="8" fill={LBLUE} stroke={BLUE} strokeWidth="2" />
            <T x={64 + i * 116} y={64} s={24} b mono>{o}</T>
            {i < 3 && <T x={122 + i * 116} y={66} s={26} b>.</T>}
            <T x={64 + i * 116} y={106} s={12} mono>{Number(o).toString(2).padStart(8, '0')}</T>
            <T x={64 + i * 116} y={124} s={11} c={MUTED}>octet {i + 1} · 8 bits</T>
          </g>
        ))}
        <T x={240} y={160} s={14} b>4 octets × 8 bits = 32 bits</T>
        <T x={240} y={182} s={12} c={MUTED}>each octet 0–255 · about 4.3 billion addresses (2³²)</T>
      </Svg>
    ),
  },
  'net-classes': {
    label: 'IPv4 address classes A to E',
    node: (
      <Svg w={480} h={210} label="Classes: A first octet 1 to 126, mask 255.0.0.0; B 128 to 191, 255.255.0.0; C 192 to 223, 255.255.255.0; D 224 to 239 multicast; E 240 to 255 experimental">
        <Table cols={[56, 110, 140, 154]} head={['Class', 'First octet', 'Default mask', 'Hosts / use']} rows={[
          ['A', '1 – 126', '255.0.0.0 (/8)', '16,777,214 hosts'],
          ['B', '128 – 191', '255.255.0.0 (/16)', '65,534 hosts'],
          ['C', '192 – 223', '255.255.255.0 (/24)', '254 hosts'],
          ['D', '224 – 239', '—', 'Multicast'],
          ['E', '240 – 255', '—', 'Experimental'],
        ]} rh={28} hl={[2]} />
        <T x={240} y={200} s={12} c={MUTED}>127.x.x.x is kept for loopback (127.0.0.1 = this computer)</T>
      </Svg>
    ),
  },
  'net-private': {
    label: 'Private and special IPv4 addresses',
    node: (
      <Svg w={480} h={230} label="Private ranges 10.0.0.0/8, 172.16 to 172.31, 192.168.0.0/16; loopback 127.0.0.1; APIPA 169.254; broadcast 255.255.255.255">
        <Table cols={[200, 260]} head={['Address', 'Meaning']} rows={[
          ['10.0.0.0 – 10.255.255.255', 'Private (class A)'],
          ['172.16.0.0 – 172.31.255.255', 'Private (class B)'],
          ['192.168.0.0 – 192.168.255.255', 'Private (class C) · home Wi-Fi'],
          ['127.0.0.1', 'Loopback: this computer (localhost)'],
          ['169.254.x.x', 'APIPA: no DHCP server found'],
          ['255.255.255.255', 'Broadcast to the whole network'],
        ]} rh={28} s={12} hl={[2]} />
        <T x={240} y={222} s={12} c={MUTED}>Private addresses are not used on the internet; NAT in the router shares one public IP</T>
      </Svg>
    ),
  },
  'net-subnet': {
    label: 'A subnet mask splits the address into network and host parts',
    node: (
      <Svg w={480} h={230} label="192.168.1.10 with mask 255.255.255.0, written /24: the first 24 bits are the network, the last 8 bits are the host; 2 to the 8 minus 2 equals 254 hosts">
        {['192', '168', '1', '10'].map((o, i) => <g key={i}><rect x={20 + i * 110} y="20" width="100" height="40" rx="6" fill={i < 3 ? LBLUE : LORANGE} stroke={i < 3 ? BLUE : ORANGE} strokeWidth="2" /><T x={70 + i * 110} y={47} s={20} b mono>{o}</T></g>)}
        {['255', '255', '255', '0'].map((o, i) => <g key={i}><rect x={20 + i * 110} y="72" width="100" height="40" rx="6" fill="#f8fafc" stroke="#94a3b8" /><T x={70 + i * 110} y={99} s={20} b mono>{o}</T></g>)}
        <rect x="20" y="126" width="320" height="26" rx="6" fill={BLUE} /><T x={180} y={144} s={13} b c="#fff">Network part: 24 bits (/24)</T>
        <rect x="350" y="126" width="100" height="26" rx="6" fill={ORANGE} /><T x={400} y={144} s={13} b c="#fff">Host: 8 bits</T>
        <T x={240} y={182} s={14} b>Usable hosts = 2ⁿ − 2 = 2⁸ − 2 = 254</T>
        <T x={240} y={204} s={12} c={MUTED}>(n = host bits; the first address names the network, the last is broadcast)</T>
        <T x={240} y={224} s={12} c={MUTED}>/26 = 255.255.255.192 → 62 hosts · /30 = 255.255.255.252 → 2 hosts</T>
      </Svg>
    ),
  },
  'net-ipv6': {
    label: 'An IPv6 address: eight groups of hexadecimal, and how to shorten it',
    node: (
      <Svg w={480} h={220} label="IPv6: 128 bits as 8 groups of 4 hex digits separated by colons. 2001:0db8:0000:0000:0000:ff00:0042:8329 shortens to 2001:db8::ff00:42:8329">
        <T x={240} y={34} s={15} b mono>2001:0db8:0000:0000:0000:ff00:0042:8329</T>
        <T x={240} y={58} s={12} c={MUTED}>8 groups × 16 bits = 128 bits · hexadecimal (0–9, a–f)</T>
        <T x={240} y={98} s={13} a="middle">1. Drop leading zeros in a group</T>
        <T x={240} y={120} s={15} b mono>2001:db8:0:0:0:ff00:42:8329</T>
        <T x={240} y={156} s={13}>2. Replace one run of all-zero groups with ::</T>
        <T x={240} y={178} s={15} b mono c={GREEN}>2001:db8::ff00:42:8329</T>
        <T x={240} y={208} s={12} c={MUTED}>:: only once per address · loopback is ::1</T>
      </Svg>
    ),
  },
  'net-mac': {
    label: 'A MAC address: maker part and device part',
    node: (
      <Svg w={480} h={180} label="MAC address 00-1A-2B-3C-4D-5E: 48 bits in 12 hexadecimal digits; first half is the maker's code (OUI), second half the card's own number">
        {['00', '1A', '2B', '3C', '4D', '5E'].map((o, i) => <g key={i}><rect x={20 + i * 74} y="30" width="62" height="44" rx="6" fill={i < 3 ? LPURPLE : LGREEN} stroke={i < 3 ? PURPLE : GREEN} strokeWidth="2" /><T x={51 + i * 74} y={59} s={20} b mono>{o}</T>{i < 5 && <T x={87 + i * 74} y={58} s={16} b>-</T>}</g>)}
        <rect x="20" y="88" width="210" height="24" rx="6" fill={PURPLE} /><T x={125} y={105} s={12} b c="#fff">OUI: maker’s code (24 bits)</T>
        <rect x="242" y="88" width="210" height="24" rx="6" fill={GREEN} /><T x={347} y={105} s={12} b c="#fff">Device number (24 bits)</T>
        <T x={240} y={144} s={13} b>48 bits = 12 hex digits · fixed in the network card</T>
        <T x={240} y={166} s={12} c={MUTED}>Also written 00:1A:2B:3C:4D:5E · see it with ipconfig /all or getmac</T>
      </Svg>
    ),
  },

  // ---------- Wireless and mobile ----------
  'net-wifi-std': {
    label: 'Wi-Fi (IEEE 802.11) standards',
    node: (
      <Svg w={480} h={230} label="802.11b 2.4 GHz 11 Mbps; a 5 GHz 54 Mbps; g 2.4 GHz 54 Mbps; n Wi-Fi 4 600 Mbps; ac Wi-Fi 5 gigabit on 5 GHz; ax Wi-Fi 6 up to 9.6 Gbps">
        <Table cols={[96, 84, 120, 160]} head={['Standard', 'Name', 'Band', 'Top speed']} rows={[
          ['802.11b', '—', '2.4 GHz', '11 Mbps'],
          ['802.11a', '—', '5 GHz', '54 Mbps'],
          ['802.11g', '—', '2.4 GHz', '54 Mbps'],
          ['802.11n', 'Wi-Fi 4', '2.4 + 5 GHz', '600 Mbps'],
          ['802.11ac', 'Wi-Fi 5', '5 GHz', 'Several Gbps'],
          ['802.11ax', 'Wi-Fi 6/6E', '2.4 + 5 (+6) GHz', '9.6 Gbps'],
        ]} rh={28} hl={[3, 4, 5]} />
        <T x={240} y={222} s={12} c={MUTED}>Security: WEP (weak) → WPA → WPA2 (AES) → WPA3 (best)</T>
      </Svg>
    ),
  },
  'net-mobile-gens': {
    label: 'Mobile network generations from 1G to 5G',
    node: (
      <Svg w={480} h={230} label="1G analogue voice; 2G digital voice and SMS, GSM; 3G mobile internet and video calls; 4G LTE all-IP fast data and VoLTE; 5G very fast, very low delay">
        <Table cols={[50, 160, 250]} head={['Gen', 'Technology', 'What it brought']} rows={[
          ['1G', 'Analogue (AMPS)', 'Voice calls only'],
          ['2G', 'GSM, CDMA', 'Digital voice, SMS; GPRS/EDGE data'],
          ['3G', 'UMTS, HSPA', 'Mobile internet, video calls'],
          ['4G', 'LTE', 'Fast all-IP data, HD video, VoLTE'],
          ['5G', 'NR', 'Gigabit speed, very low delay, IoT'],
        ]} rh={30} />
        <T x={240} y={220} s={12} c={MUTED}>India: 4G from 2012, 5G launched in October 2022</T>
      </Svg>
    ),
  },
  'net-wireless-range': {
    label: 'Wireless technologies by range',
    node: (
      <Svg w={480} h={240} label="Range: NFC a few centimetres, infrared a few metres in line of sight, Bluetooth about 10 metres, Wi-Fi about 50 metres indoors, mobile networks kilometres, satellite the whole country">
        {[['NFC', 'few cm', 40, PURPLE], ['Infrared', 'few m, line of sight', 90, RED], ['Bluetooth', '≈10 m (PAN)', 140, BLUE], ['Wi-Fi', '≈50 m indoors (LAN)', 210, GREEN], ['Mobile (4G/5G)', 'km per tower', 300, ORANGE], ['Satellite', 'whole country', 440, INK]].map(([n, r, w, c], i) => (
          <g key={n as string}>
            <rect x="130" y={18 + i * 36} width={(w as number) * 0.75} height="24" rx="12" fill={c as string} opacity="0.85" />
            <T x={120} y={35 + i * 36} s={13} b a="end">{n}</T>
            <T x={140 + (w as number) * 0.75} y={35 + i * 36} s={12} a="start" c={MUTED}>{r}</T>
          </g>
        ))}
      </Svg>
    ),
  },

  // ---------- Commands and troubleshooting ----------
  'net-cmd-ipconfig': {
    label: 'ipconfig output',
    node: <Term lines={['> ipconfig', '', 'Ethernet adapter Ethernet:', '   IPv4 Address. . . . . : 192.168.1.10', '   Subnet Mask . . . . . : 255.255.255.0', '   Default Gateway . . . : 192.168.1.1', '', '!ipconfig /all also shows the MAC (Physical Address) and DNS']} />,
  },
  'net-cmd-ping': {
    label: 'ping output',
    node: <Term lines={['> ping google.com', '', 'Reply from 142.250.183.14: bytes=32 time=18ms TTL=117', 'Reply from 142.250.183.14: bytes=32 time=17ms TTL=117', 'Reply from 142.250.183.14: bytes=32 time=19ms TTL=117', 'Reply from 142.250.183.14: bytes=32 time=18ms TTL=117', '    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)', '!“Request timed out” = no reply came back']} />,
  },
  'net-cmd-tracert': {
    label: 'tracert output',
    node: <Term lines={['> tracert google.com', '', '  1     1 ms     1 ms     1 ms  192.168.1.1', '  2     6 ms     5 ms     6 ms  10.24.0.1', '  3    12 ms    11 ms    12 ms  72.14.208.1', '  4    18 ms    17 ms    18 ms  142.250.183.14', '', 'Trace complete.', '!Each line is one hop (router) on the way']} />,
  },
  'net-cmd-netstat': {
    label: 'netstat output',
    node: <Term lines={['> netstat -an', '', '  Proto  Local Address        Foreign Address       State', '  TCP    0.0.0.0:135          0.0.0.0:0             LISTENING', '  TCP    192.168.1.10:50432   142.250.183.14:443    ESTABLISHED', '  UDP    0.0.0.0:53           *:*', '', '!Shows connections, ports and their state']} />,
  },
  'net-cmd-nslookup': {
    label: 'nslookup output',
    node: <Term lines={['> nslookup google.com', '', 'Server:   dns.google', 'Address:  8.8.8.8', '', 'Non-authoritative answer:', 'Name:     google.com', 'Address:  142.250.183.14', '!Asks DNS for the IP address of a name']} />,
  },
  'net-cmd-arp': {
    label: 'arp -a output',
    node: <Term lines={['> arp -a', '', 'Interface: 192.168.1.10 --- 0x5', '  Internet Address      Physical Address      Type', '  192.168.1.1           a4-2b-b0-1c-77-e0     dynamic', '  192.168.1.255         ff-ff-ff-ff-ff-ff     static', '', '!ARP matches IP addresses to MAC addresses']} />,
  },
  'net-share': {
    label: 'Reaching a shared folder with a UNC path',
    node: (
      <Svg w={480} h={200} label="UNC path \\LAB-PC1\Notes: two backslashes, the computer name, a backslash, the share name">
        <rect x="20" y="30" width="440" height="56" rx="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
        <T x={240} y={66} s={26} b mono>{'\\\\LAB-PC1\\Notes'}</T>
        <L x1={110} y1={92} x2={110} y2={120} w={1.5} c={MUTED} /><T x={110} y={136} s={12} b>two backslashes</T>
        <L x1={235} y1={92} x2={235} y2={120} w={1.5} c={MUTED} /><T x={235} y={136} s={12} b>computer name</T>
        <L x1={370} y1={92} x2={370} y2={120} w={1.5} c={MUTED} /><T x={370} y={136} s={12} b>share name</T>
        <T x={240} y={176} s={12} c={MUTED}>Type it in File Explorer or Run (Win + R) · permissions: Read, Change, Full Control</T>
      </Svg>
    ),
  },

  // ---------- Internet, WWW and browsers ----------
  'net-url': {
    label: 'The parts of a URL',
    node: (
      <Svg w={580} h={200} label="URL https://www.example.co.in:443/notes/page.html?id=7#top: protocol, subdomain, domain name, top-level domain, port, path, query, fragment">
        {[['https://', '#ede9fe', 'Protocol'], ['www.', '#dbeafe', 'Subdomain'], ['example', '#dcfce7', 'Domain'], ['.co.in', '#fef9c3', 'TLD'], [':443', '#ffedd5', 'Port'], ['/notes/page.html', '#fee2e2', 'Path'], ['?id=7', '#e0f2fe', 'Query'], ['#top', '#f1f5f9', 'Fragment']].reduce<{ x: number; out: ReactNode[] }>((acc, [p, f, n], i) => {
          const w = p.length * 9.2 + 6;
          acc.out.push(
            <g key={p}>
              <rect x={acc.x} y="40" width={w} height="40" fill={f} stroke="#94a3b8" />
              <T x={acc.x + w / 2} y={66} s={15} b mono>{p}</T>
              <L x1={acc.x + w / 2} y1={80} x2={acc.x + w / 2} y2={i % 2 ? 128 : 100} w={1.5} c={MUTED} />
              <T x={acc.x + w / 2} y={i % 2 ? 142 : 114} s={12} b>{n}</T>
            </g>,
          );
          acc.x += w;
          return acc;
        }, { x: 12, out: [] }).out}
        <T x={290} y={186} s={12} c={MUTED}>URL = Uniform Resource Locator: the address of a page on the web</T>
      </Svg>
    ),
  },
  'net-domains': {
    label: 'The domain name tree',
    node: (
      <Svg w={480} h={250} label="DNS tree: root at the top; top-level domains .com, .org, .in and .gov; under .in the second level nic.in and gov.in; below them www.nic.in and mp.gov.in">
        <Box x={200} y={10} w={80} h={34} label="Root ( . )" s={13} fill={LPURPLE} stroke={PURPLE} />
        {['.com', '.org', '.in', '.gov'].map((t, i) => <g key={t}><L x1={240} y1={44} x2={70 + i * 113} y2={80} /><Box x={30 + i * 113} y={80} w={80} h={34} label={t} s={14} /></g>)}
        <L x1={296} y1={114} x2={250} y2={150} /><L x1={296} y1={114} x2={368} y2={150} />
        <Box x={200} y={150} w={100} h={34} label="nic.in" s={13} fill={LGREEN} stroke={GREEN} />
        <Box x={318} y={150} w={100} h={34} label="gov.in" s={13} fill={LGREEN} stroke={GREEN} />
        <L x1={250} y1={184} x2={250} y2={206} /><Box x={200} y={206} w={100} h={30} label="www.nic.in" s={12} fill="#f8fafc" stroke="#94a3b8" />
        <L x1={368} y1={184} x2={368} y2={206} /><Box x={318} y={206} w={100} h={30} label="mp.gov.in" s={12} fill="#f8fafc" stroke="#94a3b8" />
        <T x={70} y={140} s={11} c={MUTED}>gTLD: .com .org .net</T><T x={70} y={156} s={11} c={MUTED}>ccTLD: .in (India)</T>
        <T x={70} y={176} s={11} c={MUTED}>levels read right to left:</T><T x={70} y={192} s={11} c={MUTED} mono>www . nic . in . (root)</T>
      </Svg>
    ),
  },
  'net-browser': {
    label: 'The parts of a web browser window',
    node: (
      <Svg w={480} h={260} label="Browser window: tabs at the top, back, forward and refresh buttons, address bar with padlock, bookmarks bar, page area and menu">
        <rect x="20" y="20" width="440" height="220" rx="10" fill="#fff" stroke="#94a3b8" strokeWidth="2" />
        <rect x="20" y="20" width="440" height="32" rx="10" fill="#e2e8f0" />
        <rect x="34" y="28" width="120" height="24" rx="6" fill="#fff" /><rect x="160" y="30" width="100" height="22" rx="6" fill="#cbd5e1" />
        <T x={94} y={45} s={11}>Notes · COPA</T><T x={210} y={45} s={11}>New tab</T>
        <T x={44} y={78} s={18} b>←</T><T x={70} y={78} s={18} b c="#94a3b8">→</T><T x={96} y={78} s={18} b>↻</T>
        <rect x="116" y="60" width="300" height="26" rx="13" fill="#f1f5f9" stroke="#cbd5e1" />
        <T x={134} y={78} s={13}>🔒</T><T x={150} y={78} s={12} a="start" mono>https://www.example.com</T>
        <T x={440} y={79} s={18} b>⋮</T>
        <rect x="20" y="94" width="440" height="20" fill="#f8fafc" /><T x={34} y={108} s={11} a="start" c={MUTED}>★ Bookmarks bar</T>
        <rect x="40" y="128" width="400" height="96" rx="6" fill="#f8fafc" stroke="#e2e8f0" /><T x={240} y={180} s={12} c={MUTED}>web page</T>
        <T x={240} y={254} s={11} c={MUTED}>Tabs · back/forward/refresh · address bar with padlock · bookmarks · menu</T>
      </Svg>
    ),
  },
  'net-https': {
    label: 'HTTP against HTTPS',
    node: (
      <Svg w={480} h={210} label="HTTP on port 80 sends readable text anyone on the way can see. HTTPS on port 443 sends encrypted data using TLS and shows a padlock">
        <rect x="10" y="10" width="225" height="190" rx="12" fill={LRED} stroke={RED} strokeWidth="2" />
        <rect x="245" y="10" width="225" height="190" rx="12" fill={LGREEN} stroke={GREEN} strokeWidth="2" />
        <T x={122} y={38} s={17} b>http://</T><T x={357} y={38} s={17} b>🔒 https://</T>
        <T x={122} y={60} s={12} c={MUTED}>port 80</T><T x={357} y={60} s={12} c={MUTED}>port 443 · TLS (was SSL)</T>
        <rect x="30" y="80" width="185" height="36" rx="6" fill="#fff" /><T x={122} y={103} s={14} mono>password=abc123</T>
        <rect x="265" y="80" width="185" height="36" rx="6" fill="#fff" /><T x={357} y={103} s={14} mono>x9#Lq@2!vT7%</T>
        <T x={122} y={146} s={12}>Readable by anyone</T><T x={122} y={164} s={12}>on the way</T>
        <T x={357} y={146} s={12}>Encrypted; the site’s</T><T x={357} y={164} s={12}>certificate is checked</T>
      </Svg>
    ),
  },

  // ---------- Email ----------
  'net-email-addr': {
    label: 'The parts of an e-mail address',
    node: (
      <Svg w={480} h={170} label="E-mail address ramesh.k@gmail.com: user name, the at sign, domain name">
        <rect x="40" y="30" width="170" height="50" rx="8" fill={LBLUE} stroke={BLUE} strokeWidth="2" /><T x={125} y={62} s={22} b mono>ramesh.k</T>
        <rect x="216" y="30" width="44" height="50" rx="8" fill={LORANGE} stroke={ORANGE} strokeWidth="2" /><T x={238} y={63} s={24} b>@</T>
        <rect x="266" y="30" width="170" height="50" rx="8" fill={LGREEN} stroke={GREEN} strokeWidth="2" /><T x={351} y={62} s={22} b mono>gmail.com</T>
        <T x={125} y={104} s={13} b>User name</T><T x={238} y={104} s={13} b>at</T><T x={351} y={104} s={13} b>Domain (mail server)</T>
        <T x={240} y={146} s={12} c={MUTED}>No spaces · one @ · the domain says which server holds the mailbox</T>
      </Svg>
    ),
  },
  'net-email-flow': {
    label: 'How an e-mail travels: SMTP sends, POP3 or IMAP collects',
    node: (
      <Svg w={480} h={220} label="Sender's mail program uses SMTP to the sender's mail server, SMTP again to the receiver's mail server, then POP3 or IMAP to the receiver's mail program">
        <PC x={40} y={90} label="Sender" />
        <Box x={110} y={64} w={100} h={50} label="Mail server" sub="sender’s" s={13} fill={LPURPLE} stroke={PURPLE} />
        <Box x={280} y={64} w={100} h={50} label="Mail server" sub="receiver’s" s={13} fill={LPURPLE} stroke={PURPLE} />
        <PC x={440} y={90} label="Receiver" />
        <Arrow x1={60} y1={88} x2={108} y2={88} c={BLUE} /><T x={84} y={60} s={12} b c={BLUE}>SMTP</T>
        <Arrow x1={212} y1={88} x2={278} y2={88} c={BLUE} /><T x={245} y={78} s={12} b c={BLUE}>SMTP</T>
        <Arrow x1={382} y1={88} x2={420} y2={88} c={GREEN} /><T x={400} y={60} s={12} b c={GREEN}>POP3 / IMAP</T>
        <T x={160} y={150} s={12} c={MUTED}>SMTP port 25 (587 for programs)</T>
        <T x={340} y={150} s={12} c={MUTED}>POP3 110: downloads</T>
        <T x={340} y={168} s={12} c={MUTED}>IMAP 143: stays on server</T>
        <T x={240} y={206} s={12} c={MUTED}>Push = SMTP (send) · Pull = POP3 or IMAP (receive)</T>
      </Svg>
    ),
  },
  'net-cc-bcc': {
    label: 'To, CC and BCC: who sees which addresses',
    node: (
      <Svg w={480} h={240} label="An e-mail to Asha, CC Ravi, BCC Meena: Asha and Ravi see each other; nobody sees Meena's address">
        <rect x="10" y="10" width="250" height="220" rx="10" fill="#fff" stroke="#94a3b8" strokeWidth="2" />
        {[['From:', 'teacher@iti.in'], ['To:', 'asha@mail.com'], ['CC:', 'ravi@mail.com'], ['BCC:', 'meena@mail.com'], ['Subject:', 'Lab test on Monday'], ['📎', 'syllabus.pdf']].map(([k, v], i) => (
          <g key={k}><T x={22} y={38 + i * 30} s={13} b a="start">{k}</T><T x={92} y={38 + i * 30} s={12} a="start" mono>{v}</T>{i < 5 && <L x1={20} y1={48 + i * 30} x2={250} y2={48 + i * 30} w={1} c={GREY} />}</g>
        ))}
        {[['Asha (To)', 'sees Ravi', BLUE], ['Ravi (CC)', 'sees Asha', BLUE], ['Meena (BCC)', 'hidden from both', PURPLE]].map(([n, s, c], i) => (
          <g key={n}><PC x={300} y={50 + i * 68} tone={c} /><T x={330} y={46 + i * 68} s={13} b a="start">{n}</T><T x={330} y={64 + i * 68} s={12} a="start" c={MUTED}>{s}</T></g>
        ))}
      </Svg>
    ),
  },
  'net-phishing': {
    label: 'A fake e-mail with its warning signs marked',
    node: (
      <Svg w={480} h={260} label="A fake bank e-mail: a look-alike sender address, an urgent threat, a link whose real address is a different site, and a request for your password or OTP">
        <rect x="10" y="10" width="300" height="240" rx="10" fill="#fff" stroke="#94a3b8" strokeWidth="2" />
        <T x={22} y={36} s={12} b a="start">From:</T><T x={70} y={36} s={12} a="start" mono>alerts@sbi-secure-kyc.com</T>
        <T x={22} y={60} s={12} b a="start">Subject:</T><T x={84} y={60} s={12} a="start">URGENT: account blocked in 24 h</T>
        <L x1={20} y1={72} x2={300} y2={72} w={1} c={GREY} />
        <T x={22} y={98} s={12} a="start">Dear customer, update your KYC now</T>
        <T x={22} y={116} s={12} a="start">or your account will be closed.</T>
        <rect x="22" y="132" width="150" height="30" rx="6" fill={BLUE} /><T x={97} y={152} s={13} b c="#fff">Update KYC</T>
        <T x={22} y={186} s={11} a="start" c={MUTED} mono>link → http://sbi-kyc.xyz/login</T>
        <T x={22} y={214} s={12} a="start">Enter your password and OTP.</T>
        {[[30, 'Look-alike sender'], [58, 'Panic and hurry'], [148, 'Real link is another site'], [208, 'Asks for password / OTP']].map(([y, t], i) => (
          <g key={t as string}>
            <circle cx="318" cy={(y as number) - 4} r="10" fill={RED} /><T x={318} y={y as number} s={12} b c="#fff">{i + 1}</T>
            <T x={334} y={y as number} s={12} b a="start" c={RED}>{t}</T>
          </g>
        ))}
      </Svg>
    ),
  },
};

export const NET_DRAWINGS = DRAWINGS;
