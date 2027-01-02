// "Peek": in the networking and hardware notes, the first mention of a cable, connector, device or tool in each section can be
// tapped to open its Visulator card in a pop-up. This is only the small word list; the cards load on the first tap.
// Terms match whole words. A term with no lower-case letters (UTP, NIC) must match its case; others ignore case.

import { TERMS as HW_TERMS } from './seeit';

export type PeekRef = { subject: 'networking' | 'hardware'; id: string };
export type PeekSet = 'networking' | 'hardware';

const PEEK: [subject: PeekRef['subject'], id: string, terms: string[]][] = [
  // Cables and connectors
  ['networking', 'cable-cats', ['Cat 3', 'Cat3', 'Cat 5', 'Cat5', 'Cat 5e', 'Cat5e', 'Cat 6', 'Cat6', 'Cat 6a', 'Cat6a', 'Cat 7', 'Cat7', 'Cat 8', 'Cat8', 'cable categories', 'cable category']],
  ['networking', 'utp', ['UTP', 'unshielded twisted pair', 'unshielded twisted-pair', 'twisted pair', 'twisted-pair']],
  ['networking', 'stp', ['STP', 'shielded twisted pair', 'shielded twisted-pair']],
  ['networking', 'coax', ['coaxial', 'coax', 'BNC', 'RG-58', 'RG-59', 'RG-6', 'RG-8', 'RG-11', '10BASE2', '10BASE5', 'thinnet', 'thicknet']],
  ['networking', 'fibre', ['optical fibre', 'optical fiber', 'fibre optic', 'fiber optic', 'fibre-optic', 'fiber-optic', 'single-mode', 'multimode', 'multi-mode', 'OFC']],
  ['networking', 'fibre-connectors', ['LC/SC/ST', 'SC connector', 'LC connector', 'ST connector', 'fibre connectors', 'fiber connectors']],
  ['networking', 'rj45', ['RJ-45', 'RJ45', '8P8C']],
  ['networking', 'rj11', ['RJ-11', 'RJ11']],
  ['networking', 't568', ['T568A', 'T568B', 'T-568A', 'T-568B', 'colour code', 'color code']],
  ['networking', 'straight-crossover', ['straight-through', 'crossover', 'cross-over']],
  // Devices
  ['networking', 'nic', ['NIC', 'NICs', 'network interface card', 'network card', 'LAN card']],
  ['networking', 'hub', ['hub', 'hubs']],
  ['networking', 'switch', ['switch', 'switches', 'layer-2 switch', 'layer 2 switch']],
  ['networking', 'router', ['router', 'routers', 'default gateway']],
  ['networking', 'modem', ['modem', 'modems']],
  ['networking', 'repeater', ['repeater', 'repeaters', 'range extender']],
  ['networking', 'bridge', ['bridge', 'bridges']],
  ['networking', 'gateway', ['gateway', 'gateways']],
  ['networking', 'access-point', ['access point', 'access points', 'wireless access point']],
  ['networking', 'firewall', ['firewall', 'firewalls']],
  ['networking', 'patch-panel', ['patch panel', 'patch panels', 'network rack']],
  // Topologies (drawings)
  ['networking', 'bus', ['bus topology']],
  ['networking', 'star', ['star topology']],
  ['networking', 'ring', ['ring topology']],
  ['networking', 'mesh', ['mesh topology', 'full mesh']],
  ['networking', 'tree', ['tree topology']],
  ['networking', 'hybrid', ['hybrid topology']],
  // Wireless hardware
  ['networking', 'bluetooth', ['Bluetooth']],
  ['networking', 'hotspot', ['hotspot', 'tethering', 'data card', 'dongle']],
  ['networking', 'cell-tower', ['mobile tower', 'cell tower', 'cell site']],
  ['networking', 'sat-dish', ['VSAT', 'satellite dish']],
  // Tools (Hardware Visulator)
  ['hardware', 'crimper', ['crimping tool', 'crimper', 'crimping']],
  ['hardware', 'cable-tester', ['cable tester', 'LAN tester']],
  ['hardware', 'punch-down', ['punch-down tool', 'punch down tool', 'punch-down', 'krone']],
];

// Hardware notes use the Hardware Visulator's "See it" words, minus a few that name an idea rather than a thing
// to look at (electrical resistance, a capacitor's capacitance) or that are too common in running text.
const HW_SKIP = new Set(['resistance', 'capacitance', 'fuse', 'cyan', 'magenta', 'TRS', 'first generation', 'second generation', 'third generation', 'fourth generation', '4th generation']);
const HW_EXTRA: typeof PEEK = [['hardware', 'serial', ['Serial (COM)']], ['hardware', 'usb-c', ['USB4']]];
// The networking pictures come too (Cat 6a, crossover, bridge, firewall…), so network hardware in these notes can be tapped.
// Where both lists have a word, the hardware picture wins.
const HARDWARE: typeof PEEK = [...PEEK, ...HW_TERMS.map(([id, , terms]): typeof PEEK[number] => ['hardware', id, terms.filter((t) => !HW_SKIP.has(t))]), ...HW_EXTRA];

// Phrases where a listed word means something else (the chipset's "Platform Controller Hub" is not a network hub,
// a camera's "CMOS" sensor is not the CMOS battery). Words inside them stay plain.
const NOT_HERE = ['Platform Controller Hub', 'CCD or CMOS', 'CMOS sensor', 'CMOS image sensor'];

export const PEEK_REFS: Record<PeekSet, PeekRef[]> = {
  networking: PEEK.map(([subject, id]) => ({ subject, id })),
  // Each card once, though a few are reached from both lists.
  hardware: [...new Map(HARDWARE.map(([subject, id]) => [`${subject}/${id}`, { subject, id }])).values()],
};

const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const B = '(?<![A-Za-z0-9-])';
const A = '(?![A-Za-z0-9-])';

type Matcher = { exact: Map<string, PeekRef>; loose: Map<string, PeekRef>; re: RegExp };
const matchers = new Map<PeekSet, Matcher>();

function matcher(set: PeekSet): Matcher {
  let m = matchers.get(set);
  if (m) return m;
  // Longest terms first, so "shielded twisted pair" wins over "twisted pair" and "Cat 5e" over "Cat 5".
  const all = (set === 'hardware' ? HARDWARE : PEEK).flatMap(([subject, id, terms]) => terms.map((t) => ({ t, ref: { subject, id } as PeekRef })))
    .sort((a, b) => b.t.length - a.t.length);
  const exact = new Map(all.filter((x) => !/[a-z]/.test(x.t)).map((x) => [x.t, x.ref]));
  const loose = new Map(all.filter((x) => /[a-z]/.test(x.t)).map((x) => [x.t.toLowerCase(), x.ref]));
  let re: RegExp;
  // Inline (?i:) groups need a recent engine; fall back to one case-insensitive pattern checked against the case rule.
  try { re = new RegExp(`${B}(?:${all.map((x) => (/[a-z]/.test(x.t) ? `(?i:${esc(x.t)})` : esc(x.t))).join('|')})${A}`, 'g'); }
  catch { re = new RegExp(`${B}(?:${all.map((x) => esc(x.t)).join('|')})${A}`, 'gi'); }
  m = { exact, loose, re };
  matchers.set(set, m);
  return m;
}

export type PeekPart = string | { text: string; ref: PeekRef };

/** Splits text into plain parts and tappable terms. A concept is tapped only once: `seen` remembers the ones used. */
export function peekSplit(text: string, seen: Set<string>, set: PeekSet = 'networking'): PeekPart[] {
  const { exact, loose, re } = matcher(set);
  re.lastIndex = 0;
  const out: PeekPart[] = [];
  let last = 0;
  const skip = NOT_HERE.flatMap((p) => { const i = text.indexOf(p); return i < 0 ? [] : [[i, i + p.length]]; });
  for (const m of text.matchAll(re)) {
    if (skip.some(([a, b]) => m.index >= a && m.index < b)) continue;
    const ref = exact.get(m[0]) ?? loose.get(m[0].toLowerCase());
    if (!ref) continue; // a case-only match the fallback found, such as "nic" for NIC
    const key = `${ref.subject}/${ref.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push({ text: m[0], ref });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Which word list a note uses, from its subject and topic slugs; none for other subjects. */
export function peekSetFor(subject?: string | null, topic?: string | null): PeekSet | undefined {
  if (subject === 'networking') return 'networking';
  // Notes outside Networking that are about networks and network security use the same pictures.
  if ((subject === 'basic-computer' && topic === 'networks-web') || (subject === 'cyber-security' && topic === 'security')) return 'networking';
  if (subject === 'computer-hardware' || (subject === 'os-hardware' && topic === 'hardware')) return 'hardware';
  return undefined;
}
