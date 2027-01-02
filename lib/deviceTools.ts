// Data behind the Device lab ({{tool:devicelab}}): an office network map, hub vs switch delivery, the OSI layer
// tower, collision and broadcast domains, and "which device fits the gap". No imports, so tests run it directly.
// Facts follow content/notes/networking-devices.md.

export type Kit = 'internet' | 'modem' | 'firewall' | 'router' | 'switch' | 'hub' | 'ap' | 'pc' | 'laptop' | 'server' | 'printer' | 'repeater' | 'bridge' | 'gateway' | 'phone';

// ---------- 1. Office map ----------
// Boxes in the drawing's own units (viewBox 0 0 320 300).
export type MapNode = { id: string; kit: Kit; name: string; x: number; y: number; layer: string; reads: string; job: string };
export const MAP_NODES: MapNode[] = [
  { id: 'net', kit: 'internet', name: 'Internet (ISP)', x: 160, y: 24, layer: '—', reads: '—', job: 'The networks of the world, reached through your ISP.' },
  { id: 'modem', kit: 'modem', name: 'Modem / ONT', x: 160, y: 78, layer: 'Layer 1 (Physical)', reads: 'No address: it converts signals', job: 'Converts the line signal (DSL, cable, or light on fibre for an ONT) to Ethernet and back. Modem = modulator–demodulator.' },
  { id: 'fw', kit: 'firewall', name: 'Firewall', x: 160, y: 128, layer: 'Layers 3 to 7', reads: 'IP addresses, ports, even content', job: 'Allows or blocks traffic by rules, guarding the office from the internet.' },
  { id: 'router', kit: 'router', name: 'Router', x: 160, y: 178, layer: 'Layer 3 (Network)', reads: 'IP addresses', job: 'Joins different networks (the office LAN and the internet) and picks the path using its routing table. It is the default gateway of every PC.' },
  { id: 'switch', kit: 'switch', name: 'Switch', x: 96, y: 228, layer: 'Layer 2 (Data Link)', reads: 'MAC addresses', job: 'Joins the PCs inside the LAN. It learns MAC addresses and sends each frame only to the port it is for.' },
  { id: 'ap', kit: 'ap', name: 'Access point', x: 246, y: 228, layer: 'Layer 2 (Data Link)', reads: 'MAC addresses', job: 'Lets laptops and phones join the wired LAN over Wi-Fi.' },
  { id: 'pc', kit: 'pc', name: 'PC (with NIC)', x: 30, y: 278, layer: 'NIC: layers 1 and 2', reads: 'Its NIC holds a 48-bit MAC address', job: 'A client. Its network card (NIC) joins it to the switch with a straight-through cable.' },
  { id: 'server', kit: 'server', name: 'File server', x: 96, y: 278, layer: 'Up to layer 7', reads: '—', job: 'In client–server networks the server keeps shared files, printers and programs for the clients.' },
  { id: 'printer', kit: 'printer', name: 'Network printer', x: 162, y: 278, layer: 'NIC: layers 1 and 2', reads: 'Has its own IP and MAC address', job: 'Shared by everyone on the LAN through the switch.' },
  { id: 'laptop', kit: 'laptop', name: 'Laptop (Wi-Fi)', x: 246, y: 278, layer: 'Wi-Fi NIC: layers 1 and 2', reads: 'Its Wi-Fi card has a MAC address', job: 'Joins the LAN through the access point, using IEEE 802.11.' },
];
export const MAP_LINKS: [string, string][] = [['net', 'modem'], ['modem', 'fw'], ['fw', 'router'], ['router', 'switch'], ['router', 'ap'], ['switch', 'pc'], ['switch', 'server'], ['switch', 'printer'], ['ap', 'laptop']];
export const MAP_QS: { q: string; answer: string }[] = [
  { q: 'Tap the device that joins the office LAN to a different network using IP addresses.', answer: 'router' },
  { q: 'Tap the device that sends a frame only to the PC it is meant for.', answer: 'switch' },
  { q: 'Tap the box that turns the fibre or phone-line signal into Ethernet.', answer: 'modem' },
  { q: 'Tap the device that blocks traffic by rules.', answer: 'fw' },
  { q: 'Tap the device that lets the laptop join the wired LAN.', answer: 'ap' },
  { q: 'Tap the machine that keeps shared files in a client–server network.', answer: 'server' },
  { q: 'Which device is every PC\'s default gateway?', answer: 'router' },
];

// ---------- 2. Hub vs switch ----------
export const STAR_PCS = ['A', 'B', 'C', 'D'] as const;
export type StarPc = (typeof STAR_PCS)[number];
export const MAC_OF: Record<StarPc, string> = { A: 'AA-11', B: 'BB-22', C: 'CC-33', D: 'DD-44' };
/** Which PCs a frame reaches, and what the switch's MAC table becomes. Hubs flood always; switches flood only to unknown MACs. */
export function deliver(kind: 'hub' | 'switch', from: StarPc, to: StarPc, table: Partial<Record<StarPc, number>>): { reached: StarPc[]; table: Partial<Record<StarPc, number>>; flooded: boolean } {
  const others = STAR_PCS.filter((p) => p !== from);
  if (kind === 'hub') return { reached: [...others], table, flooded: true };
  const next = { ...table, [from]: STAR_PCS.indexOf(from) + 1 };
  const known = table[to] !== undefined;
  return { reached: known ? [to] : [...others], table: next, flooded: !known };
}

// ---------- 3. Layer tower ----------
export const OSI = ['Physical', 'Data Link', 'Network', 'Transport', 'Session', 'Presentation', 'Application'];
export type TowerDevice = { name: string; kit: Kit; layers: number[]; why: string };
export const TOWER: TowerDevice[] = [
  { name: 'Hub', kit: 'hub', layers: [1], why: 'A hub repeats bits to every port: no address is read, so layer 1.' },
  { name: 'Repeater', kit: 'repeater', layers: [1], why: 'A repeater only regenerates the signal: layer 1.' },
  { name: 'Modem', kit: 'modem', layers: [1], why: 'A modem converts digital to analog and back: layer 1.' },
  { name: 'Switch', kit: 'switch', layers: [2], why: 'A switch reads MAC addresses: layer 2. (A layer-3 switch can also route.)' },
  { name: 'Bridge', kit: 'bridge', layers: [2], why: 'A bridge filters by MAC address between two segments: layer 2.' },
  { name: 'Access point', kit: 'ap', layers: [2], why: 'An access point bridges Wi-Fi to the wired LAN by MAC address: layer 2.' },
  { name: 'Router', kit: 'router', layers: [3], why: 'A router reads IP addresses: layer 3.' },
  { name: 'Gateway', kit: 'gateway', layers: [7], why: 'A gateway translates between different protocols, so it works at every layer, up to 7.' },
];

// ---------- 4. Collision and broadcast domains ----------
export type DomainNet = { id: string; title: string; collision: number; broadcast: number; why: string };
export const DOMAIN_NETS: DomainNet[] = [
  { id: 'hub4', title: '4 PCs on one hub', collision: 1, broadcast: 1, why: 'A hub shares one wire with everyone: 1 collision domain. No router, so 1 broadcast domain.' },
  { id: 'switch4', title: '4 PCs on one switch', collision: 4, broadcast: 1, why: 'Every switch port is its own collision domain: 4. A switch still passes broadcasts to all: 1 broadcast domain.' },
  { id: 'hubswitch', title: 'A hub with 3 PCs, plugged into a switch with 2 more PCs', collision: 3, broadcast: 1, why: 'The hub and its 3 PCs share one switch port (1), plus one for each of the 2 PCs: 3. Still 1 broadcast domain.' },
  { id: 'router2', title: 'Two switches of 3 PCs each, joined by a router', collision: 8, broadcast: 2, why: 'Each switch has 3 PC ports and 1 router port: 4 + 4 = 8 collision domains. Each router port is its own broadcast domain: 2.' },
];
export const DOMAIN_RULE = 'Each switch or bridge port = 1 collision domain. Each router port = 1 broadcast domain. A hub splits nothing.';

// ---------- 5. Which device fits the gap? ----------
export type GapTask = { left: string; leftKit: Kit; right: string; rightKit: Kit; note: string; answer: string; options: string[]; why: string };
export const GAP_TASKS: GapTask[] = [
  { left: 'Office LAN', leftKit: 'switch', right: 'Internet', rightKit: 'internet', note: 'Two different networks', answer: 'Router', options: ['Router', 'Hub', 'Repeater', 'Bridge'], why: 'Different networks are joined by a router, which reads IP addresses.' },
  { left: 'PC', leftKit: 'pc', right: 'PC, 160 m away', rightKit: 'pc', note: 'The signal is too weak past 100 m', answer: 'Repeater', options: ['Repeater', 'Router', 'Gateway', 'Modem'], why: 'A repeater regenerates a weak signal so the cable can run further (or use fibre).' },
  { left: 'Home PC', leftKit: 'pc', right: 'ISP, over the phone line', rightKit: 'internet', note: 'Digital to analog and back', answer: 'Modem', options: ['Modem', 'Switch', 'Bridge', 'Access point'], why: 'A modem (modulator–demodulator) converts digital signals to analog line signals and back.' },
  { left: 'Laptops and phones', leftKit: 'laptop', right: 'Wired office LAN', rightKit: 'switch', note: 'No cables for the laptops', answer: 'Access point', options: ['Access point', 'Hub', 'Repeater', 'Gateway'], why: 'An access point lets wireless devices join the wired LAN.' },
  { left: 'LAN segment 1', leftKit: 'hub', right: 'LAN segment 2', rightKit: 'hub', note: 'Filter traffic by MAC address', answer: 'Bridge', options: ['Bridge', 'Router', 'Modem', 'Repeater'], why: 'A bridge joins two segments of the same LAN and forwards only frames meant for the other side.' },
  { left: 'TCP/IP office network', leftKit: 'switch', right: 'Old mainframe with its own protocol', rightKit: 'server', note: 'Different protocols', answer: 'Gateway', options: ['Gateway', 'Switch', 'Hub', 'Repeater'], why: 'A gateway joins networks that use different protocols and translates between them.' },
  { left: '12 PCs in a lab', leftKit: 'pc', right: 'Each other, privately', rightKit: 'pc', note: 'Send each frame only to its PC', answer: 'Switch', options: ['Switch', 'Hub', 'Modem', 'Gateway'], why: 'A switch learns MAC addresses and sends each frame only where it is needed. A hub would send it to all 12.' },
];
