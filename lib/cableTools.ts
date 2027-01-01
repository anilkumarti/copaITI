// Data behind the Cable lab ({{tool:cablelab}}): cut ends of each cable, the RJ-45 wiring builder, which cable
// joins two devices, the Cat ladder and the Ethernet name decoder. No imports, so the tests can run it directly.
// Facts follow content/notes/networking-transmission-media.md.

// ---------- 1. Inside the cable ----------
export type Layer = { name: string; job: string };
export type Cutaway = { id: 'utp' | 'stp' | 'coax' | 'fibre'; name: string; carries: string; connectors: string; layers: Layer[]; hook: string };
export const CUTAWAYS: Cutaway[] = [
  { id: 'utp', name: 'Twisted pair (UTP)', carries: 'Electricity', connectors: 'RJ-45 (LAN), RJ-11 (telephone)', hook: 'Unshielded: just 4 twisted pairs inside a plastic jacket. Cheap, the usual lab cable.', layers: [
    { name: 'Outer jacket (PVC)', job: 'Protects the pairs. The category, for example "CAT6 UTP", is printed on it.' },
    { name: '4 twisted pairs (8 wires)', job: 'Orange, green, blue and brown pairs. Twisting each pair cancels crosstalk and EMI.' },
  ] },
  { id: 'stp', name: 'Shielded twisted pair (STP)', carries: 'Electricity', connectors: 'Shielded RJ-45', hook: 'UTP plus a metal foil or braid: the shield keeps out noise from motors and power lines.', layers: [
    { name: 'Outer jacket', job: 'Protects everything inside.' },
    { name: 'Foil or braid shield', job: 'Blocks electromagnetic interference (EMI). It must be earthed to work.' },
    { name: '4 twisted pairs (8 wires)', job: 'The same 8 wires as UTP, twisted in pairs.' },
  ] },
  { id: 'coax', name: 'Coaxial cable', carries: 'Electricity', connectors: 'BNC (old Ethernet, CCTV), F-type (TV, dish)', hook: 'One copper core in the centre with a braid around it, all sharing one axis: co-axial.', layers: [
    { name: 'Outer jacket', job: 'The plastic outside.' },
    { name: 'Braided metal shield', job: 'Blocks interference and carries the return signal.' },
    { name: 'Insulation (dielectric)', job: 'White plastic that keeps the core apart from the braid.' },
    { name: 'Centre copper conductor', job: 'Carries the signal. RG-58 is 50 ohm (thin Ethernet); RG-59 and RG-6 are 75 ohm (TV).' },
  ] },
  { id: 'fibre', name: 'Optical fibre', carries: 'Light', connectors: 'LC (small), SC (square), ST (round, twist)', hook: 'Glass core, light bounces inside it by total internal reflection off the cladding. No electricity, so no EMI.', layers: [
    { name: 'Outer jacket', job: 'Protects the fibre.' },
    { name: 'Strength members (Kevlar)', job: 'Yellow fibres that take the pull, so the glass does not snap.' },
    { name: 'Buffer coating', job: 'A plastic coat that protects the glass.' },
    { name: 'Cladding', job: 'Glass with a lower refractive index: it reflects the light back into the core.' },
    { name: 'Core', job: 'The glass the light travels in: about 9 µm in single-mode, 50 or 62.5 µm in multimode.' },
  ] },
];

// ---------- 2. Build a cable ----------
export type Wire = 'wo' | 'o' | 'wg' | 'g' | 'wb' | 'b' | 'wbr' | 'br';
export const WIRE_NAMES: Record<Wire, string> = { wo: 'White–orange', o: 'Orange', wg: 'White–green', g: 'Green', wb: 'White–blue', b: 'Blue', wbr: 'White–brown', br: 'Brown' };
export const T568B: Wire[] = ['wo', 'o', 'wg', 'b', 'wb', 'g', 'wbr', 'br'];
export const T568A: Wire[] = ['wg', 'g', 'wo', 'b', 'wb', 'o', 'wbr', 'br'];
export type EndKind = 'A' | 'B' | 'R';
/** Pin colours for one plug: T568A, T568B, or T568B with the pins reversed (the far end of a rollover). */
export const endWires = (k: EndKind): Wire[] => (k === 'A' ? T568A : k === 'B' ? T568B : [...T568B].reverse());
/** For each pin 1..8 on the left plug, the pin number its wire reaches on the right plug. */
export function pinMap(left: EndKind, right: EndKind): number[] {
  const l = endWires(left), r = endWires(right);
  return l.map((w) => r.indexOf(w) + 1);
}
export type CableKind = { name: string; use: string };
export function cableKind(left: EndKind, right: EndKind): CableKind {
  const m = pinMap(left, right);
  if (m.every((p, i) => p === i + 1)) return { name: 'Straight-through', use: 'Same pin to same pin. Joins unlike devices: PC to switch, router to switch.' };
  if (m.every((p, i) => p === 8 - i)) return { name: 'Rollover (console)', use: 'Every pin reversed, 1↔8. Joins a PC to the console port of a router or switch.' };
  if (m[0] === 3 && m[1] === 6 && m[2] === 1 && m[5] === 2) return { name: 'Crossover', use: 'Pins 1↔3 and 2↔6 cross. Joins like devices: PC to PC, switch to switch, PC to router.' };
  return { name: 'Not a standard cable', use: 'These ends do not make a cable that networks use. Use B–B, A–B or B–reversed.' };
}

// ---------- 3. Which cable joins them? ----------
export type Device = 'PC' | 'Laptop' | 'Server' | 'Router' | 'Switch' | 'Hub';
// Two groups: devices that send on pins 1,2 (PC, laptop, server, router) and devices that send on pins 3,6 (switch, hub).
export const GROUP: Record<Device, 'host' | 'switching'> = { PC: 'host', Laptop: 'host', Server: 'host', Router: 'host', Switch: 'switching', Hub: 'switching' };
export const CABLE_OPTIONS = ['Straight-through', 'Crossover', 'Rollover (console)'] as const;
export type JoinTask = { a: Device; b: Device; console?: boolean };
export function joinAnswer(t: JoinTask): (typeof CABLE_OPTIONS)[number] {
  if (t.console) return 'Rollover (console)';
  return GROUP[t.a] === GROUP[t.b] ? 'Crossover' : 'Straight-through';
}
export const JOIN_TASKS: JoinTask[] = [
  { a: 'PC', b: 'Switch' }, { a: 'PC', b: 'PC' }, { a: 'Switch', b: 'Switch' }, { a: 'Router', b: 'Switch' },
  { a: 'PC', b: 'Router' }, { a: 'Laptop', b: 'Router', console: true }, { a: 'Server', b: 'Switch' }, { a: 'Hub', b: 'Switch' },
  { a: 'PC', b: 'Hub' }, { a: 'Router', b: 'Router' }, { a: 'Laptop', b: 'Switch', console: true }, { a: 'Laptop', b: 'PC' },
];
export function joinWhy(t: JoinTask): string {
  if (t.console) return `Setting up the ${t.b.toLowerCase()} from its console port needs a rollover (console) cable: pins 1↔8 reversed.`;
  const same = GROUP[t.a] === GROUP[t.b];
  return same
    ? `${t.a} and ${t.b} are like devices: both send on the same pins, so the wires must cross (1↔3, 2↔6).`
    : `${t.a} and ${t.b} are unlike devices: one sends on pins 1 and 2, the other listens there, so a straight-through cable works.`;
}

// ---------- 4. Cat ladder ----------
export type Cat = { name: string; speed: string; mhz: number; distance: string; note: string };
export const CATS: Cat[] = [
  { name: 'Cat 3', speed: '10 Mbps', mhz: 16, distance: '100 m', note: 'Telephones and old 10BASE-T Ethernet.' },
  { name: 'Cat 5', speed: '100 Mbps', mhz: 100, distance: '100 m', note: 'Fast Ethernet (100BASE-TX).' },
  { name: 'Cat 5e', speed: '1 Gbps', mhz: 100, distance: '100 m', note: '"e" for enhanced: less crosstalk, so Gigabit works. The usual lab cable.' },
  { name: 'Cat 6', speed: '1 Gbps (10 Gbps up to about 55 m)', mhz: 250, distance: '100 m', note: 'Thicker, often with a plastic spine between the pairs.' },
  { name: 'Cat 6a', speed: '10 Gbps', mhz: 500, distance: '100 m', note: '"a" for augmented: 10 Gbps over the full 100 m.' },
  { name: 'Cat 7', speed: '10 Gbps', mhz: 600, distance: '100 m', note: 'Shielded pairs; data centres.' },
  { name: 'Cat 8', speed: '25 to 40 Gbps', mhz: 2000, distance: '30 m', note: 'Shielded, short runs between switches and servers in a data centre.' },
];
export const CAT_QS: { q: string; answer: string }[] = [
  { q: 'The cheapest category usually used for 1 Gbps in a lab.', answer: 'Cat 5e' },
  { q: '10 Gbps over the full 100 m.', answer: 'Cat 6a' },
  { q: 'Telephone lines and 10 Mbps Ethernet.', answer: 'Cat 3' },
  { q: 'Fast Ethernet, 100 Mbps.', answer: 'Cat 5' },
  { q: '250 MHz; 10 Gbps only up to about 55 m.', answer: 'Cat 6' },
  { q: '25 to 40 Gbps, but only 30 m.', answer: 'Cat 8' },
  { q: 'Shielded, 600 MHz, 10 Gbps.', answer: 'Cat 7' },
];

// ---------- 5. Ethernet name decoder ----------
export type EthName = { name: string; speed: string; medium: string; distance: string };
export const ETH_NAMES: EthName[] = [
  { name: '10BASE5', speed: '10 Mbps', medium: 'Thick coax (5 ≈ 500 m)', distance: '500 m' },
  { name: '10BASE2', speed: '10 Mbps', medium: 'Thin coax, RG-58 (2 ≈ 200 m)', distance: '185 m' },
  { name: '10BASE-T', speed: '10 Mbps', medium: 'Twisted pair, Cat 3', distance: '100 m' },
  { name: '100BASE-TX', speed: '100 Mbps (Fast Ethernet)', medium: 'Twisted pair, Cat 5', distance: '100 m' },
  { name: '1000BASE-T', speed: '1 Gbps (Gigabit)', medium: 'Twisted pair, Cat 5e or 6', distance: '100 m' },
  { name: '1000BASE-SX', speed: '1 Gbps', medium: 'Multimode fibre (S = short wavelength)', distance: '550 m' },
  { name: '1000BASE-LX', speed: '1 Gbps', medium: 'Single-mode fibre (L = long wavelength)', distance: '5 km' },
  { name: '10GBASE-SR', speed: '10 Gbps', medium: 'Multimode fibre (SR = short range)', distance: '300 m' },
  { name: '10GBASE-LR', speed: '10 Gbps', medium: 'Single-mode fibre (LR = long range)', distance: '10 km' },
];
/** Splits a name into its speed, "BASE" and medium code, e.g. 10GBASE-LR → ['10G', 'BASE', 'LR']. */
export function splitEth(name: string): [string, string, string] {
  const i = name.indexOf('BASE');
  return [name.slice(0, i), 'BASE', name.slice(i + 4).replace(/^-/, '')];
}
export const CODE_MEANING: Record<string, string> = {
  '5': 'A number: about the segment length in hundreds of metres (5 ≈ 500 m), on coax.',
  '2': 'A number: about 200 m (really 185 m), on thin coax.',
  T: 'T = twisted pair.', TX: 'TX = twisted pair (the Fast Ethernet version).',
  SX: 'S = short-wavelength light: multimode fibre.', LX: 'L = long-wavelength light: single-mode fibre.',
  SR: 'SR = short range: multimode fibre.', LR: 'LR = long range: single-mode fibre.',
};
