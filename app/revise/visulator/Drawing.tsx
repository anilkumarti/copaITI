// Diagrams drawn in the app for ideas a photo cannot show well: circuit symbols, wire colours and printing colours.
// Symbols follow IEC 60617 / IEC 60417; ANSI forms are shown where students meet both.
import type { ReactNode } from 'react';
import { NET_DRAWINGS } from './NetDrawings';

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

function Sym({ children, label, w = 200 }: { children: ReactNode; label?: string; w?: number }) {
  return (
    <svg viewBox={`0 0 ${w} 120`} role="img" aria-label={label} className="vz-svg vz-sym">
      <g {...S}>{children}</g>
    </svg>
  );
}

function Lead({ x1 = 20, x2 = 70, y = 60 }: { x1?: number; x2?: number; y?: number }) {
  return <line x1={x1} y1={y} x2={x2} y2={y} />;
}

function Swatches({ rows, label }: { rows: { c: string; name: string; note: string; stripe?: string }[]; label: string }) {
  const h = 46;
  return (
    <svg viewBox={`0 0 420 ${rows.length * h + 10}`} role="img" aria-label={label} className="vz-svg">
      {rows.map((r, i) => (
        <g key={r.name + i} transform={`translate(10 ${i * h + 6})`}>
          <rect width="70" height="36" rx="8" fill={r.c} stroke="#0f172a" strokeOpacity="0.25" />
          {r.stripe && <path d="M8 36 L30 0 H44 L22 36 Z M40 36 L62 0 H70 V12 L56 36 Z" fill={r.stripe} />}
          <text x="86" y="16" fontSize="15" fontWeight="700" fill="currentColor">{r.name}</text>
          <text x="86" y="32" fontSize="13" fill="currentColor" opacity="0.75">{r.note}</text>
        </g>
      ))}
    </svg>
  );
}

const T568 = {
  A: [['#fff', '#16a34a', 'White-green'], ['#16a34a', '', 'Green'], ['#fff', '#f97316', 'White-orange'], ['#2563eb', '', 'Blue'], ['#fff', '#2563eb', 'White-blue'], ['#f97316', '', 'Orange'], ['#fff', '#7c4a1e', 'White-brown'], ['#7c4a1e', '', 'Brown']],
  B: [['#fff', '#f97316', 'White-orange'], ['#f97316', '', 'Orange'], ['#fff', '#16a34a', 'White-green'], ['#2563eb', '', 'Blue'], ['#fff', '#2563eb', 'White-blue'], ['#16a34a', '', 'Green'], ['#fff', '#7c4a1e', 'White-brown'], ['#7c4a1e', '', 'Brown']],
};

function Plug({ std, x }: { std: 'A' | 'B'; x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <text x="100" y="22" textAnchor="middle" fontSize="16" fontWeight="800" fill="currentColor">T568{std}</text>
      {T568[std].map(([base, stripe, name], i) => (
        <g key={i} transform={`translate(${10 + i * 24} 34)`}>
          <rect width="18" height="120" rx="4" fill={base} stroke="#0f172a" strokeOpacity="0.35" />
          {stripe && [0, 1, 2, 3, 4].map((k) => <rect key={k} y={8 + k * 24} width="18" height="10" fill={stripe} />)}
          <text x="9" y="170" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor">{i + 1}</text>
          <text transform="translate(13 184) rotate(60)" fontSize="11" fill="currentColor" opacity="0.8">{name}</text>
        </g>
      ))}
    </g>
  );
}

const DRAWINGS: Record<string, { label: string; node: ReactNode }> = {
  'sym-ground': {
    label: 'Earth (ground) symbol',
    node: <Sym label="Earth symbol"><line x1="100" y1="15" x2="100" y2="60" /><line x1="66" y1="60" x2="134" y2="60" /><line x1="78" y1="76" x2="122" y2="76" /><line x1="90" y1="92" x2="110" y2="92" /></Sym>,
  },
  'sym-ac': {
    label: 'Alternating current symbol',
    node: <Sym label="AC symbol"><path d="M40 60 C60 10, 80 10, 100 60 S140 110, 160 60" /></Sym>,
  },
  'sym-dc': {
    label: 'Direct current symbol',
    node: <Sym label="DC symbol"><line x1="40" y1="45" x2="160" y2="45" /><line x1="40" y1="75" x2="70" y2="75" /><line x1="85" y1="75" x2="115" y2="75" /><line x1="130" y1="75" x2="160" y2="75" /></Sym>,
  },
  'sym-resistor': {
    label: 'Resistor symbols: IEC box and ANSI zigzag',
    node: (
      <Sym label="Resistor symbols" w={360}>
        <Lead x1={10} x2={50} /><rect x="50" y="45" width="80" height="30" /><Lead x1={130} x2={170} />
        <Lead x1={190} x2={225} /><path d="M225 60 l8 -16 l16 32 l16 -32 l16 32 l16 -32 l16 32 l8 -16" /><Lead x1={321} x2={350} />
        <text x="90" y="110" textAnchor="middle" fontSize="15" fill="currentColor" stroke="none">IEC</text>
        <text x="272" y="110" textAnchor="middle" fontSize="15" fill="currentColor" stroke="none">ANSI</text>
      </Sym>
    ),
  },
  'sym-capacitor': {
    label: 'Capacitor symbols: fixed and polarised',
    node: (
      <Sym label="Capacitor symbols" w={360}>
        <Lead x1={20} x2={80} /><line x1="80" y1="30" x2="80" y2="90" /><line x1="100" y1="30" x2="100" y2="90" /><Lead x1={100} x2={160} />
        <Lead x1={200} x2={260} /><line x1="260" y1="30" x2="260" y2="90" /><path d="M290 30 Q276 60 290 90" /><Lead x1={283} x2={340} />
        <text x="248" y="32" fontSize="18" fill="currentColor" stroke="none">+</text>
        <text x="90" y="112" textAnchor="middle" fontSize="15" fill="currentColor" stroke="none">Fixed</text>
        <text x="272" y="112" textAnchor="middle" fontSize="15" fill="currentColor" stroke="none">Electrolytic</text>
      </Sym>
    ),
  },
  'sym-diode': {
    label: 'Diode symbol',
    node: <Sym label="Diode symbol"><Lead x1={20} x2={75} /><path d="M75 30 L75 90 L125 60 Z" /><line x1="125" y1="30" x2="125" y2="90" /><Lead x1={125} x2={180} /><text x="70" y="112" fontSize="14" fill="currentColor" stroke="none">Anode</text><text x="112" y="112" fontSize="14" fill="currentColor" stroke="none">Cathode</text></Sym>,
  },
  'sym-led': {
    label: 'LED symbol',
    node: <Sym label="LED symbol"><Lead x1={20} x2={75} /><path d="M75 30 L75 90 L125 60 Z" /><line x1="125" y1="30" x2="125" y2="90" /><Lead x1={125} x2={180} /><path d="M112 26 l18 -18 M122 8 h8 v8 M128 36 l18 -18 M138 18 h8 v8" /></Sym>,
  },
  'sym-transistor': {
    label: 'NPN and PNP transistor symbols',
    node: (
      <Sym label="Transistor symbols" w={360}>
        <circle cx="100" cy="60" r="40" /><Lead x1={30} x2={85} /><line x1="85" y1="35" x2="85" y2="85" /><line x1="85" y1="48" x2="118" y2="22" /><line x1="85" y1="72" x2="118" y2="98" /><path d="M113 87 L118 98 L106 96" />
        <circle cx="270" cy="60" r="40" /><Lead x1={200} x2={255} /><line x1="255" y1="35" x2="255" y2="85" /><line x1="255" y1="48" x2="288" y2="22" /><line x1="255" y1="72" x2="288" y2="98" /><path d="M270 92 L266 81 L278 83" />
        <text x="100" y="116" textAnchor="middle" fontSize="15" fill="currentColor" stroke="none">NPN</text>
        <text x="270" y="116" textAnchor="middle" fontSize="15" fill="currentColor" stroke="none">PNP</text>
      </Sym>
    ),
  },
  'sym-fuse': {
    label: 'Fuse symbol',
    node: <Sym label="Fuse symbol"><Lead x1={20} x2={180} /><rect x="60" y="45" width="80" height="30" /></Sym>,
  },
  'sym-switch': {
    label: 'Switch symbol (open)',
    node: <Sym label="Switch symbol"><Lead x1={20} x2={70} /><circle cx="72" cy="60" r="4" /><line x1="75" y1="58" x2="128" y2="30" /><circle cx="130" cy="60" r="4" /><Lead x1={134} x2={180} /></Sym>,
  },
  'sym-battery': {
    label: 'Cell and battery symbols',
    node: (
      <Sym label="Battery symbol" w={300}>
        <Lead x1={20} x2={90} /><line x1="90" y1="25" x2="90" y2="95" /><line x1="108" y1="42" x2="108" y2="78" strokeWidth="6" /><line x1="126" y1="25" x2="126" y2="95" /><line x1="144" y1="42" x2="144" y2="78" strokeWidth="6" /><Lead x1={144} x2={214} />
        <text x="80" y="22" fontSize="18" fill="currentColor" stroke="none">+</text><text x="150" y="30" fontSize="18" fill="currentColor" stroke="none">−</text>
        <text x="236" y="66" fontSize="14" fill="currentColor" stroke="none">Long = +</text>
      </Sym>
    ),
  },
  'sym-power': {
    label: 'Power and standby button symbols',
    node: (
      <Sym label="Power symbols" w={380}>
        <path d="M60 32 A32 32 0 1 0 100 32" /><line x1="80" y1="18" x2="80" y2="58" />
        <line x1="190" y1="30" x2="190" y2="90" />
        <circle cx="300" cy="60" r="30" />
        <text x="80" y="116" textAnchor="middle" fontSize="14" fill="currentColor" stroke="none">Standby (power)</text>
        <text x="190" y="116" textAnchor="middle" fontSize="14" fill="currentColor" stroke="none">I = On</text>
        <text x="300" y="116" textAnchor="middle" fontSize="14" fill="currentColor" stroke="none">O = Off</text>
      </Sym>
    ),
  },
  'wire-mains': {
    label: 'Mains wiring colours in India',
    node: (
      <Swatches label="Mains wire colours" rows={[
        { c: '#dc2626', name: 'Phase (live) — red', note: 'Older Indian house wiring' },
        { c: '#7c4a1e', name: 'Phase (live) — brown', note: 'IEC colour, on new cords and appliances' },
        { c: '#111827', name: 'Neutral — black', note: 'Older Indian house wiring' },
        { c: '#2563eb', name: 'Neutral — blue', note: 'IEC colour' },
        { c: '#16a34a', name: 'Earth — green', note: 'Older wiring' },
        { c: '#16a34a', stripe: '#facc15', name: 'Earth — green-yellow', note: 'IEC colour' },
      ]} />
    ),
  },
  'wire-atx': {
    label: 'ATX power supply wire colours',
    node: (
      <Swatches label="ATX wire colours" rows={[
        { c: '#facc15', name: 'Yellow  +12 V', note: 'CPU, graphics card, drives (motors)' },
        { c: '#dc2626', name: 'Red  +5 V', note: 'Drives and logic' },
        { c: '#f97316', name: 'Orange  +3.3 V', note: 'RAM and chipset' },
        { c: '#111827', name: 'Black  Ground (0 V)', note: 'Return path' },
        { c: '#7c3aed', name: 'Purple  +5 V standby', note: 'On even when the PC is “off”' },
        { c: '#16a34a', name: 'Green  PS_ON', note: 'Joined to ground to switch the SMPS on' },
        { c: '#9ca3af', name: 'Grey  Power Good', note: 'Tells the board the voltages are steady' },
        { c: '#2563eb', name: 'Blue  −12 V', note: 'Old serial ports; rarely used' },
      ]} />
    ),
  },
  't568': {
    label: 'T568A and T568B wire order',
    node: (
      <svg viewBox="0 0 460 260" role="img" aria-label="T568A and T568B wire order, clip facing down, pin 1 on the left" className="vz-svg">
        <Plug std="A" x={0} /><Plug std="B" x={230} />
      </svg>
    ),
  },
  'audio-colours': {
    label: 'PC audio jack colours',
    node: (
      <Swatches label="Audio jack colours" rows={[
        { c: '#84cc16', name: 'Lime green — Line out', note: 'Speakers or headphones' },
        { c: '#f472b6', name: 'Pink — Microphone in', note: 'Mic' },
        { c: '#7dd3fc', name: 'Light blue — Line in', note: 'Audio from another device' },
        { c: '#f97316', name: 'Orange — Centre / subwoofer', note: '5.1 surround' },
        { c: '#111827', name: 'Black — Rear speakers', note: '5.1 / 7.1 surround' },
        { c: '#9ca3af', name: 'Grey — Side speakers', note: '7.1 surround' },
      ]} />
    ),
  },
  'ps2-colours': {
    label: 'PS/2 port colours',
    node: <Swatches label="PS/2 colours" rows={[{ c: '#7c3aed', name: 'Purple — Keyboard', note: '6-pin mini-DIN' }, { c: '#16a34a', name: 'Green — Mouse', note: '6-pin mini-DIN, same shape' }]} />,
  },
  cmyk: {
    label: 'The four process colours: cyan, magenta, yellow and black',
    node: (
      <svg viewBox="0 0 440 170" role="img" aria-label="CMYK colour swatches" className="vz-svg">
        {[['#00ffff', 'Cyan', 'C'], ['#ff00ff', 'Magenta', 'M'], ['#ffff00', 'Yellow', 'Y'], ['#111111', 'Black', 'K (Key)']].map(([c, n, k], i) => (
          <g key={n} transform={`translate(${10 + i * 108} 10)`}>
            <rect width="96" height="96" rx="14" fill={c} stroke="#0f172a" strokeOpacity="0.2" />
            <text x="48" y="128" textAnchor="middle" fontSize="16" fontWeight="800" fill="currentColor">{n}</text>
            <text x="48" y="148" textAnchor="middle" fontSize="13" fill="currentColor" opacity="0.75">{k}</text>
          </g>
        ))}
      </svg>
    ),
  },
  'rgb-cmyk': {
    label: 'RGB adds light; CMYK subtracts with ink',
    node: (
      <svg viewBox="0 0 460 250" role="img" aria-label="Additive RGB and subtractive CMY colour mixing" className="vz-svg">
        <rect x="0" y="0" width="225" height="250" rx="14" fill="#000" />
        <g style={{ mixBlendMode: 'screen' }}>
          <circle cx="90" cy="95" r="52" fill="#ff0000" /><circle cx="138" cy="95" r="52" fill="#00ff00" /><circle cx="114" cy="138" r="52" fill="#0000ff" />
        </g>
        <text x="112" y="232" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">RGB light: all three = white</text>
        <rect x="235" y="0" width="225" height="250" rx="14" fill="#fff" stroke="#0f172a" strokeOpacity="0.15" />
        <g style={{ mixBlendMode: 'multiply' }}>
          <circle cx="325" cy="95" r="52" fill="#00ffff" /><circle cx="373" cy="95" r="52" fill="#ff00ff" /><circle cx="349" cy="138" r="52" fill="#ffff00" />
        </g>
        <text x="347" y="232" textAnchor="middle" fontSize="15" fontWeight="700" fill="#111">CMY ink: all three = near black</text>
      </svg>
    ),
  },
  'panel-types': {
    label: 'TN, IPS and VA panels compared',
    node: (
      <svg viewBox="0 0 460 230" role="img" aria-label="TN, IPS and VA panels: viewing angle, colour and contrast" className="vz-svg">
        {[
          { n: 'TN', a: 60, rows: ['Fastest, cheapest', 'Colours shift when', 'seen from the side'] },
          { n: 'IPS', a: 160, rows: ['Best colours', 'Widest viewing', 'angle (≈178°)'] },
          { n: 'VA', a: 140, rows: ['Deepest blacks,', 'highest contrast', 'Angle in between'] },
        ].map((p, i) => {
          const cx = 78 + i * 152; const r = 58; const h = (p.a / 2) * (Math.PI / 180);
          return (
            <g key={p.n}>
              <path d={`M${cx} 100 L${cx - r * Math.sin(h)} ${100 - r * Math.cos(h)} A${r} ${r} 0 0 1 ${cx + r * Math.sin(h)} ${100 - r * Math.cos(h)} Z`} fill="var(--brand-200, #bfdbfe)" stroke="var(--brand-600, #2563eb)" strokeWidth="2" />
              <rect x={cx - 36} y="100" width="72" height="10" rx="3" fill="currentColor" />
              <text x={cx} y="138" textAnchor="middle" fontSize="18" fontWeight="800" fill="currentColor">{p.n}</text>
              {p.rows.map((t, k) => <text key={t} x={cx} y={160 + k * 18} textAnchor="middle" fontSize="13" fill="currentColor" opacity="0.8">{t}</text>)}
            </g>
          );
        })}
      </svg>
    ),
  },
};

const ALL: Record<string, { label: string; node: ReactNode }> = { ...DRAWINGS, ...NET_DRAWINGS };

export const DRAWING_IDS = Object.keys(ALL);

export default function Drawing({ id }: { id: string }) {
  const d = ALL[id];
  if (!d) return <div className="vz-missing">Missing drawing: {id}</div>;
  return <div className="vz-drawing">{d.node}</div>;
}
