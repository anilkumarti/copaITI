// "Peek": in the networking notes, the first mention of a cable, connector, device or tool in each section can be
// tapped to open its Visulator card in a pop-up. This is only the small word list; the cards load on the first tap.
// Terms match whole words. A term with no lower-case letters (UTP, NIC) must match its case; others ignore case.

export type PeekRef = { subject: 'networking' | 'hardware'; id: string };

const PEEK: [subject: PeekRef['subject'], id: string, terms: string[]][] = [
  // Cables and connectors
  ['networking', 'cable-cats', ['Cat 3', 'Cat3', 'Cat 5', 'Cat5', 'Cat 5e', 'Cat5e', 'Cat 6', 'Cat6', 'Cat 6a', 'Cat6a', 'Cat 7', 'Cat7', 'Cat 8', 'Cat8', 'cable categories', 'cable category']],
  ['networking', 'utp', ['UTP', 'unshielded twisted pair', 'unshielded twisted-pair', 'twisted pair', 'twisted-pair']],
  ['networking', 'stp', ['STP', 'shielded twisted pair', 'shielded twisted-pair']],
  ['networking', 'coax', ['coaxial', 'coax', 'BNC', 'RG-58', 'RG-59', 'RG-6', 'RG-11', '10BASE2', '10BASE5', 'thinnet', 'thicknet']],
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

export const PEEK_REFS: PeekRef[] = PEEK.map(([subject, id]) => ({ subject, id }));

const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const B = '(?<![A-Za-z0-9-])';
const A = '(?![A-Za-z0-9-])';
// Longest terms first, so "shielded twisted pair" wins over "twisted pair" and "Cat 5e" over "Cat 5".
const ALL = PEEK.flatMap(([subject, id, terms]) => terms.map((t) => ({ t, ref: { subject, id } as PeekRef }))).sort((a, b) => b.t.length - a.t.length);
const exact = new Map(ALL.filter((x) => !/[a-z]/.test(x.t)).map((x) => [x.t, x.ref]));
const loose = new Map(ALL.filter((x) => /[a-z]/.test(x.t)).map((x) => [x.t.toLowerCase(), x.ref]));
const RE_SRC = `${B}(?:${ALL.map((x) => (/[a-z]/.test(x.t) ? `(?i:${esc(x.t)})` : esc(x.t))).join('|')})${A}`;

let re: RegExp | null = null;
function pattern(): RegExp {
  // Inline (?i:) groups need a recent engine; fall back to one case-insensitive pattern checked against the case rule.
  if (!re) {
    try { re = new RegExp(RE_SRC, 'g'); } catch { re = new RegExp(`${B}(?:${ALL.map((x) => esc(x.t)).join('|')})${A}`, 'gi'); }
  }
  re.lastIndex = 0;
  return re;
}

export type PeekPart = string | { text: string; ref: PeekRef };

/** Splits text into plain parts and tappable terms. A concept is tapped only once: `seen` remembers the ones used. */
export function peekSplit(text: string, seen: Set<string>): PeekPart[] {
  const out: PeekPart[] = [];
  let last = 0;
  for (const m of text.matchAll(pattern())) {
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
