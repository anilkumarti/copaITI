// One picture per hardware part, used by every hardware tool so a part always looks the same.
// Memory that loses its data when the power goes off (volatile) carries a small yellow lightning badge.
import type { ReactNode } from 'react';

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

const GLYPH: Record<string, ReactNode> = {
  cpu: <><rect x="6" y="6" width="12" height="12" rx="1.5" {...P} /><rect x="9" y="9" width="6" height="6" {...P} /><path d="M9 2.5v3M12 2.5v3M15 2.5v3M9 18.5v3M12 18.5v3M15 18.5v3M2.5 9h3M2.5 12h3M2.5 15h3M18.5 9h3M18.5 12h3M18.5 15h3" {...P} /></>,
  ram: <><rect x="2" y="7" width="20" height="8" rx="1" {...P} /><path d="M5 10h2v2H5zM9 10h2v2H9zM13 10h2v2h-2zM17 10h2v2h-2zM4 15v2.5M7 15v2.5M10 15v2.5M14 15v2.5M17 15v2.5M20 15v2.5" {...P} /></>,
  cache: <><rect x="4" y="4" width="16" height="16" rx="2" {...P} /><path d="M8 9h8M8 12h8M8 15h5" {...P} /></>,
  registers: <><rect x="3" y="5" width="18" height="4" rx="1" {...P} /><rect x="3" y="10" width="18" height="4" rx="1" {...P} /><rect x="3" y="15" width="18" height="4" rx="1" {...P} /></>,
  hdd: <><rect x="3.5" y="2.5" width="17" height="19" rx="2" {...P} /><circle cx="12" cy="10.5" r="5" {...P} /><circle cx="12" cy="10.5" r="1" {...P} /><path d="M12 10.5l5 7" {...P} /></>,
  ssd: <><rect x="3.5" y="4" width="17" height="16" rx="2" {...P} /><rect x="7" y="8" width="4" height="4" {...P} /><rect x="13" y="8" width="4" height="4" {...P} /><path d="M7 16h10" {...P} /></>,
  nvme: <><rect x="2" y="9" width="20" height="6" rx="1" {...P} /><path d="M5 11h3v2H5zM10 11h3v2h-3zM15 11h3v2h-3zM21 10v4" {...P} /></>,
  gpu: <><rect x="2" y="6" width="20" height="10" rx="1.5" {...P} /><circle cx="8" cy="11" r="3" {...P} /><circle cx="16" cy="11" r="3" {...P} /><path d="M5 16v3h9v-3" {...P} /></>,
  psu: <><rect x="2.5" y="5" width="19" height="14" rx="1.5" {...P} /><circle cx="9" cy="12" r="4" {...P} /><path d="M9 8v8M5 12h8" {...P} /><path d="M16 9l-2 3h3l-2 3" {...P} /></>,
  board: <><rect x="3" y="3" width="18" height="18" rx="1.5" {...P} /><rect x="6" y="6" width="6" height="6" {...P} /><path d="M15 6v8M17.5 6v8M6 15.5h9M6 18h9" {...P} /></>,
  fan: <><circle cx="12" cy="12" r="9" {...P} /><circle cx="12" cy="12" r="1.5" {...P} /><path d="M12 10.5c0-3 1-5 3-5.5M13.5 12c3 0 5 1 5.5 3M12 13.5c0 3-1 5-3 5.5M10.5 12c-3 0-5-1-5.5-3" {...P} /></>,
  heatsink: <><path d="M3 19h18M5 19V8M8 19V5M11 19V8M14 19V5M17 19V8M20 19V5" {...P} /></>,
  cmos: <><circle cx="12" cy="12" r="8" {...P} /><path d="M9 12h6M12 9v6" {...P} /></>,
  bios: <><rect x="6" y="5" width="12" height="14" rx="1" {...P} /><path d="M3.5 8H6M3.5 12H6M3.5 16H6M18 8h2.5M18 12h2.5M18 16h2.5M9.5 9h5" {...P} /></>,
  chip: <><rect x="5" y="5" width="14" height="14" rx="2" {...P} /><path d="M9 2.5v2.5M15 2.5v2.5M9 19v2.5M15 19v2.5M2.5 9H5M2.5 15H5M19 9h2.5M19 15h2.5" {...P} /></>,
  nic: <><rect x="2" y="6" width="16" height="10" rx="1" {...P} /><rect x="18" y="8" width="4" height="6" {...P} /><path d="M5 16v3h8v-3M6 10h4" {...P} /></>,
  sound: <><rect x="2" y="6" width="16" height="10" rx="1" {...P} /><circle cx="20" cy="9" r="1.5" {...P} /><circle cx="20" cy="13.5" r="1.5" {...P} /><path d="M5 16v3h8v-3M6 11c1-2 2-2 3 0s2 2 3 0" {...P} /></>,
  optical: <><circle cx="12" cy="12" r="9" {...P} /><circle cx="12" cy="12" r="2.5" {...P} /><path d="M12 5.5a6.5 6.5 0 0 1 6.5 6.5" {...P} /></>,
  tape: <><rect x="2.5" y="5" width="19" height="14" rx="2" {...P} /><circle cx="8" cy="11" r="2.5" {...P} /><circle cx="16" cy="11" r="2.5" {...P} /><path d="M8 13.5h8M6 19l2-3h8l2 3" {...P} /></>,
  pendrive: <><rect x="7" y="8" width="10" height="14" rx="2" {...P} /><path d="M9 8V3h6v5M10.5 5h1M12.5 5h1" {...P} /></>,
  ups: <><rect x="6" y="3" width="12" height="18" rx="1.5" {...P} /><path d="M12.5 7l-2.5 5h4l-2.5 5" {...P} /></>,
};

// Names used in the notes' drills and tools → glyph.
const ALIAS: Record<string, string> = {
  CPU: 'cpu', 'CPU socket': 'cpu', RAM: 'ram', Cache: 'cache', Register: 'registers', Registers: 'registers',
  SSD: 'ssd', 'SATA SSD': 'ssd', 'NVMe SSD': 'nvme', 'M.2': 'nvme', 'M.2 slot': 'nvme', 'Hard disk': 'hdd', HDD: 'hdd',
  SMPS: 'psu', 'Power supply': 'psu', 'SMPS fan': 'fan', 'CPU cooler': 'fan', 'Heat sink': 'heatsink', 'Thermal paste': 'heatsink',
  'CMOS battery': 'cmos', 'CMOS battery (CR2032)': 'cmos', CMOS: 'cmos', 'ROM (BIOS chip)': 'bios', BIOS: 'bios', 'BIOS chip': 'bios', ROM: 'bios',
  Chipset: 'chip', 'Graphics card (GPU)': 'gpu', 'Graphics card': 'gpu', NIC: 'nic', 'Sound card': 'sound', Motherboard: 'board',
  'Blu-ray': 'optical', DVD: 'optical', CD: 'optical', 'Optical disc / tape': 'optical', 'Magnetic tape': 'tape', 'Pen drive': 'pendrive',
  UPS: 'ups', 'UPS battery': 'ups',
};
const VOLATILE = new Set(['ram', 'cache', 'registers']);

export const hwGlyph = (name: string): string | null => ALIAS[name] ?? (name in GLYPH ? name : null);

export default function HwIcon({ name, size = 22, className = '' }: { name: string; size?: number; className?: string }) {
  const g = hwGlyph(name);
  if (!g) return null;
  return (
    <svg className={`proto-icon hw-icon${className ? ` ${className}` : ''}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {GLYPH[g]}
      {VOLATILE.has(g) && <path d="M19.5 13l-3 5h2.5l-1.5 4.5 4-6h-2.5l1.5-3.5z" fill="#eab308" stroke="#a16207" strokeWidth="0.6" />}
    </svg>
  );
}
