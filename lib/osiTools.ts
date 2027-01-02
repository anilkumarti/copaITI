// OSI picture lab ({{tool:osilab}}): data and rules. No imports, so the Node tests can load it.

/** Index 0 is layer 1 (Physical). */
export const LAYERS = ['Physical', 'Data Link', 'Network', 'Transport', 'Session', 'Presentation', 'Application'];
export const PDU = ['Bits', 'Frame', 'Packet', 'Segment', 'Data', 'Data', 'Data'];
/** TCP/IP layers, bottom first. */
export const TCPIP = ['Network Access', 'Internet', 'Transport', 'Application'];
/** TCPIP index for each OSI layer (index 0 = layer 1). */
export const TCPIP_OF = [0, 0, 1, 2, 3, 3, 3];
export const TCPIP_PROTOS = ['Ethernet, Wi-Fi', 'IP, ICMP, ARP', 'TCP, UDP', 'HTTP, FTP, SMTP, DNS, DHCP'];

/** Layer number counted from the top (1 = Application) → from the bottom. */
export const fromTop = (k: number) => 8 - k;

// ---------- Handshake ----------
export type Msg = { label: string; from: 'c' | 's'; lost?: boolean; note: string };
export const HANDSHAKE: Msg[] = [
  { label: 'SYN', from: 'c', note: '"Can we talk?" The client asks to open a connection.' },
  { label: 'SYN-ACK', from: 's', note: '"Yes, and can you hear me?" The server agrees and asks back.' },
  { label: 'ACK', from: 'c', note: '"I hear you." The connection is open.' },
];
export const HANDSHAKE_DECOYS = ['FIN', 'RST'];
export const TCP_DATA: Msg[] = [
  { label: 'Data 1', from: 'c', note: 'Sent.' },
  { label: 'ACK 1', from: 's', note: 'Received, confirmed.' },
  { label: 'Data 2', from: 'c', lost: true, note: 'Lost on the way: no ACK comes back.' },
  { label: 'Data 2 (resent)', from: 'c', note: 'The timer ran out, so TCP sends it again.' },
  { label: 'ACK 2', from: 's', note: 'Now confirmed. Nothing is missing and the order is kept.' },
  { label: 'FIN', from: 'c', note: 'Closing uses FIN and ACK.' },
];
export const UDP_DATA: Msg[] = [
  { label: 'Data 1', from: 'c', note: 'Sent at once: no handshake first.' },
  { label: 'Data 2', from: 'c', lost: true, note: 'Lost, and nobody notices. UDP never resends.' },
  { label: 'Data 3', from: 'c', note: 'Keeps going. No ACKs at all, so it is fast.' },
];

// ---------- Hop by hop ----------
export type Frame = { srcMac: string; dstMac: string; srcIp: string; dstIp: string; ttl: number };
export type FrameField = keyof Frame;
export const FRAME_FIELDS: [FrameField, string][] = [['srcMac', 'Source MAC'], ['dstMac', 'Destination MAC'], ['srcIp', 'Source IP'], ['dstIp', 'Destination IP'], ['ttl', 'TTL']];
export type HopNode = { id: string; name: string; kit: 'pc' | 'router' | 'server'; ip: string; macIn: string; macOut: string };
export const HOP_NODES: HopNode[] = [
  { id: 'pc', name: 'Your PC', kit: 'pc', ip: '192.168.1.10', macIn: 'AA', macOut: 'AA' },
  { id: 'r1', name: 'Router 1', kit: 'router', ip: '192.168.1.1', macIn: 'B1', macOut: 'B2' },
  { id: 'r2', name: 'Router 2', kit: 'router', ip: '10.0.0.2', macIn: 'C1', macOut: 'C2' },
  { id: 'web', name: 'Web server', kit: 'server', ip: '203.0.113.50', macIn: 'DD', macOut: 'DD' },
];
const START_TTL = 64;
/** The frame on each link: link i joins node i and node i + 1. */
export function hopFrames(nodes: HopNode[] = HOP_NODES): Frame[] {
  const src = nodes[0], dst = nodes[nodes.length - 1];
  return nodes.slice(0, -1).map((n, i) => ({ srcMac: n.macOut, dstMac: nodes[i + 1].macIn, srcIp: src.ip, dstIp: dst.ip, ttl: START_TTL - i }));
}
export const changed = (a: Frame, b: Frame) => FRAME_FIELDS.map(([f]) => f).filter((f) => a[f] !== b[f]);

// ---------- Fault finder ----------
export type Icon = 'plug' | 'wave' | 'switch' | 'router' | 'door' | 'clock' | 'text' | 'lock' | 'globe' | 'mail';
export type Fault = { icon: Icon; text: string; layer: number; why: string };
export const FAULTS: Fault[] = [
  { icon: 'plug', text: 'The network cable has come out of the PC. The link light on the NIC is off.', layer: 1, why: 'No signal at all is the Physical layer: cables, connectors, voltage, lights.' },
  { icon: 'wave', text: 'A long cable runs past a big motor, and the signal is too weak and noisy to read.', layer: 1, why: 'Signal strength and noise are about bits on the wire: Physical. A repeater would help.' },
  { icon: 'switch', text: 'The switch port keeps counting CRC errors, and it drops the broken frames.', layer: 2, why: 'CRC (the FCS) is checked per frame, at the Data Link layer.' },
  { icon: 'switch', text: 'Two computers on the LAN were given the same MAC address, and the switch keeps mixing them up.', layer: 2, why: 'The switch forwards by MAC address: Data Link.' },
  { icon: 'router', text: 'The PC can reach others in its own office but no other network: its default gateway is wrong.', layer: 3, why: 'Reaching other networks is routing, by IP address: Network.' },
  { icon: 'router', text: 'tracert stops at one router with "destination network unreachable".', layer: 3, why: 'The router has no route to that network: Network layer.' },
  { icon: 'door', text: 'ping works, but the firewall blocks port 3389, so Remote Desktop cannot connect.', layer: 4, why: 'Port numbers belong to the Transport layer.' },
  { icon: 'door', text: 'A file copy over TCP crawls because the receiver keeps asking the sender to slow down.', layer: 4, why: 'Flow control (the sliding window) is a Transport job.' },
  { icon: 'clock', text: 'The online banking login times out after 5 idle minutes, and you must log in again.', layer: 5, why: 'Opening, keeping and closing a session (dialogue control) is the Session layer.' },
  { icon: 'text', text: 'A Hindi page shows boxes and strange symbols: the text was sent in the wrong character code.', layer: 6, why: 'Translating formats and character codes is the Presentation layer.' },
  { icon: 'lock', text: 'The data arrives but cannot be decrypted, because the two sides use different encryption.', layer: 6, why: 'Encryption and decryption are Presentation jobs.' },
  { icon: 'globe', text: 'ping 142.250.183.4 works, but typing the website name gives "server not found".', layer: 7, why: 'Names to addresses is DNS, an Application-layer service.' },
  { icon: 'mail', text: 'The email program has the wrong outgoing (SMTP) server typed in, so no mail is sent.', layer: 7, why: 'SMTP is an Application-layer protocol.' },
];

// ---------- Sprint ----------
export type Clue = { clue: string; layer: number; why: string };
export const CLUES: Clue[] = [
  ['Cable, voltage and connectors', 1], ['Hub', 1], ['Repeater', 1], ['Sends raw bits', 1], ['RJ45 and light pulses', 1],
  ['MAC address', 2], ['Switch', 2], ['Bridge', 2], ['Frame', 2], ['CRC error check (FCS)', 2], ['LLC and MAC sub-layers', 2], ['Ethernet and PPP', 2],
  ['IP address', 3], ['Router', 3], ['Packet', 3], ['Choosing the route', 3], ['TTL', 3], ['ICMP (ping)', 3],
  ['Port number', 4], ['Segment', 4], ['TCP and UDP', 4], ['Flow control', 4], ['Three-way handshake', 4], ['End-to-end delivery', 4],
  ['Dialogue control', 5], ['Checkpoints to resume', 5], ['Opens and closes sessions', 5], ['RPC, NetBIOS', 5],
  ['Encryption', 6], ['Compression', 6], ['Format translation', 6], ['JPEG, ASCII, EBCDIC', 6],
  ['HTTP, FTP, SMTP', 7], ['DNS', 7], ['Closest to the user', 7], ['DHCP', 7],
].map(([clue, layer]) => ({ clue: clue as string, layer: layer as number, why: `${clue} → layer ${layer}, ${LAYERS[(layer as number) - 1]}.` }));

export type SprintQ = { q: string; answer: string; options: string[]; why: string };
type Rng = () => number;
const pick = <T,>(a: T[], rng: Rng) => a[Math.floor(rng() * a.length)];
function opts(answer: string, pool: string[], rng: Rng): string[] {
  const rest = pool.filter((p) => p !== answer);
  const out = [answer];
  while (out.length < 4) { const p = pick(rest, rng); if (!out.includes(p)) out.push(p); }
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
const UNITS = ['Bits', 'Frame', 'Packet', 'Segment', 'Data'];
/** One random sprint question, with 4 different options. */
export function sprintQ(rng: Rng = Math.random): SprintQ {
  const kind = Math.floor(rng() * 5);
  if (kind <= 1) {
    const c = pick(CLUES, rng);
    return { q: `"${c.clue}": which OSI layer?`, answer: LAYERS[c.layer - 1], options: opts(LAYERS[c.layer - 1], LAYERS, rng), why: c.why };
  }
  if (kind === 2) {
    const n = 1 + Math.floor(rng() * 7), top = rng() < 0.5;
    const layer = top ? fromTop(n) : n;
    const ord = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'][n];
    return { q: `The ${ord} layer from the ${top ? 'top' : 'bottom'}?`, answer: LAYERS[layer - 1], options: opts(LAYERS[layer - 1], LAYERS, rng), why: `${top ? `From the top, the ${ord} is layer ${layer}` : `Layer ${layer}`}: ${LAYERS[layer - 1]}. Bottom up: Please Do Not Throw Sausage Pizza Away.` };
  }
  if (kind === 3) {
    const n = 1 + Math.floor(rng() * 4); // layers 1–4 have their own PDU name
    return { q: `What is the data unit at the ${LAYERS[n - 1]} layer?`, answer: PDU[n - 1], options: opts(PDU[n - 1], UNITS, rng), why: 'Bits → Frames → Packets → Segments → Data (Big Fat Pigs Sit Down).' };
  }
  const n = 1 + Math.floor(rng() * 7);
  const a = TCPIP[TCPIP_OF[n - 1]];
  return { q: `OSI ${LAYERS[n - 1]} fits in which TCP/IP layer?`, answer: a, options: opts(a, TCPIP, rng), why: 'Top three OSI → Application; Transport → Transport; Network → Internet; Data Link + Physical → Network Access.' };
}
