// Fact cards for cables, cable standards and ports that have no picture in the Visulator:
// the Ethernet standards, the rollover cable, USB versions, eSATA and the card reader. Tapping one in a note opens it.

export type Tech = {
  name: string; full?: string; what: string;
  facts: [label: string, value: string][];
  exam: string[]; confuse?: string;
  // Other spellings in the notes, matched exactly.
  also?: string[];
};

const eth = (name: string, speed: string, medium: string, reach: string, what: string, exam: string[], also: string[] = [], confuse?: string): Tech => ({
  name, what, facts: [['Speed', speed], ['Cable', medium], ['Longest run', reach]], exam, also, confuse,
});

export const TECH: Tech[] = [
  eth('10BASE-T', '10 Mbps', 'Twisted pair (Cat 3 or better), RJ-45', '100 m', 'The first common Ethernet on twisted-pair cable, used with hubs.',
    ['10 = 10 Mbps, BASE = baseband, T = twisted pair.', 'Star topology around a hub or switch.'], ['10Base-T', '10BaseT']),
  eth('100BASE-TX', '100 Mbps', 'Twisted pair, Cat 5 or better, RJ-45', '100 m', 'Fast Ethernet: 100 Mbps over two pairs of a Cat 5 cable.',
    ['Called Fast Ethernet.', 'Uses 2 of the 4 pairs.'], ['100Base-TX', '100BaseTX']),
  eth('1000BASE-T', '1 Gbps', 'Twisted pair, Cat 5e or better, RJ-45', '100 m', 'Gigabit Ethernet over ordinary copper cable; the usual office and home LAN today.',
    ['Called Gigabit Ethernet.', 'Uses all 4 pairs; needs at least Cat 5e.'], ['1000Base-T']),
  eth('1000BASE-SX', '1 Gbps', 'Multimode optical fibre', 'About 550 m', 'Gigabit Ethernet over multimode fibre with short-wavelength light, for inside a building.',
    ['S = short wavelength (850 nm).', 'Multimode: shorter runs, cheaper.'], ['1000Base-SX'], '1000BASE-LX uses long-wavelength light and can run on single-mode fibre for up to about 5 km.'),
  eth('1000BASE-LX', '1 Gbps', 'Single-mode (or multimode) optical fibre', 'About 5 km on single-mode', 'Gigabit Ethernet over fibre with long-wavelength light, for longer runs between buildings.',
    ['L = long wavelength (1310 nm).'], ['1000Base-LX'], '1000BASE-SX is short-wavelength, multimode, about 550 m.'),
  eth('10GBASE-T', '10 Gbps', 'Twisted pair, Cat 6a (or Cat 6 up to 55 m), RJ-45', '100 m on Cat 6a', '10 Gigabit Ethernet over copper cable.',
    ['Needs Cat 6a for the full 100 m.'], ['10GBase-T']),
  eth('10GBASE-SR', '10 Gbps', 'Multimode optical fibre', 'Up to about 300–400 m', '10 Gigabit Ethernet over multimode fibre, used inside data centres.',
    ['S = short range.'], ['10GBase-SR']),
  eth('10GBASE-LR', '10 Gbps', 'Single-mode optical fibre', 'About 10 km', '10 Gigabit Ethernet over single-mode fibre for long links.',
    ['L = long range.'], ['10GBase-LR']),
  {
    name: 'Rollover cable', what: 'A console cable: the wire order at one end is the reverse of the other (pin 1 ↔ 8, 2 ↔ 7…).',
    facts: [['Also called', 'Console cable, Cisco cable'], ['Joins', 'A PC\'s serial or USB port to a router\'s or switch\'s console port'], ['Connector', 'RJ-45 at the device end; DB-9 or USB at the PC end']],
    exam: ['Used to set up (configure) a router or switch for the first time.', 'It does not carry network traffic.'],
    confuse: 'Straight-through joins unlike devices (PC to switch); crossover joins like devices (PC to PC).',
    also: ['Rollover (console)', 'Rollover (console) cable', 'rollover cable', 'Rollover cable', 'Rollover'],
  },
  {
    name: 'USB 1.1', what: 'The early USB version, for keyboards, mice and other slow devices.',
    facts: [['Speed', '12 Mbps (Full Speed); 1.5 Mbps Low Speed'], ['Year', '1998']],
    exam: ['USB 1.1: 12 Mbps. USB 2.0: 480 Mbps. USB 3.0: 5 Gbps.'],
  },
  {
    name: 'USB4', what: 'The newest USB, built on Thunderbolt 3, and only on the Type-C connector.',
    facts: [['Speed', '40 Gbps (USB4 version 2.0: 80 Gbps)'], ['Connector', 'USB Type-C only'], ['Year', '2019']],
    exam: ['USB4 always uses Type-C.', 'It can carry data, video and power on one cable.'],
    confuse: 'Type-C is the shape of the plug; USB4 is the speed standard.',
  },
  {
    name: 'eSATA', full: 'External Serial ATA', what: 'A SATA port on the outside of the PC for fast external hard disks.',
    facts: [['Speed', '3 Gbps (6 Gbps on newer ports)'], ['Power', 'Carries no power (eSATAp, "Power over eSATA", adds it)']],
    exam: ['External version of SATA.', 'Now mostly replaced by USB 3 and Thunderbolt.'],
  },
  {
    name: 'Card reader slot', what: 'A slot that reads memory cards such as SD, microSD and CF.',
    facts: [['Cards', 'SD, microSD (with an adapter), CF, Memory Stick'], ['Shows as', 'A removable drive in File Explorer']],
    exam: ['SD capacities: SD up to 2 GB, SDHC up to 32 GB, SDXC up to 2 TB.'],
    also: ['Card reader', 'card reader'],
  },
];

const BY_NAME = new Map(TECH.flatMap((t) => [t.name, ...(t.also ?? [])].map((n) => [n.toLowerCase(), t] as const)));

// A table cell that is one of these ("1000BASE-SX / LX" counts as 1000BASE-SX).
export function techCell(cell: string): Tech | undefined {
  const main = cell.replace(/<small>[^<]*<\/small>/g, '').replace(/\*\*|`/g, '').trim();
  return BY_NAME.get(main.toLowerCase()) ?? BY_NAME.get(main.replace(/\s*[/(].*$/, '').trim().toLowerCase());
}

// In text, the Ethernet names, "rollover cable", USB 1.1, USB4 and eSATA, as written.
const TEXT = TECH.flatMap((t) => [t.name, ...(t.also ?? [])]).filter((n) => !/^(Rollover|Card reader|card reader|Rollover \(console\))$/.test(n))
  .sort((a, b) => b.length - a.length);
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const TEXT_RE = new RegExp(`(?<![\\w.-])(${TEXT.map(esc).join('|')})(?![\\w-])`, 'g');

export type TechPart = string | { text: string; t: Tech };
export function techSplit(text: string, seen: Set<string>): TechPart[] {
  const out: TechPart[] = [];
  let last = 0;
  for (const m of text.matchAll(TEXT_RE)) {
    const t = BY_NAME.get(m[0].toLowerCase());
    if (!t || seen.has(`tech:${t.name}`)) continue;
    seen.add(`tech:${t.name}`);
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push({ text: m[0], t });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
