// Data behind the Packet Builder in the OSI note ({{tool:packet}}): how each layer wraps the data in its own header.

export type PacketApp = {
  id: string; label: string; proto: string; transport: 'TCP' | 'UDP'; port: number;
  server: string; serverIp: string; message: string; program: string;
};

// The PC, its default gateway (the router) and the made-up servers use documentation-style addresses.
export const PC = { ip: '192.168.1.10', mac: 'AA:BB:CC:11:22:33' };
export const GATEWAY = { ip: '192.168.1.1', mac: '00:1A:2B:3C:4D:5E' };
export const SRC_PORT = 50123;

export const PACKET_APPS: PacketApp[] = [
  { id: 'https', label: 'Open a website (HTTPS)', proto: 'HTTPS', transport: 'TCP', port: 443, server: 'web server', serverIp: '203.0.113.20', message: 'GET /index.html (encrypted by TLS)', program: 'the web server program' },
  { id: 'http', label: 'Open a website (HTTP)', proto: 'HTTP', transport: 'TCP', port: 80, server: 'web server', serverIp: '203.0.113.20', message: 'GET /index.html HTTP/1.1', program: 'the web server program' },
  { id: 'smtp', label: 'Send an email (SMTP)', proto: 'SMTP', transport: 'TCP', port: 25, server: 'mail server', serverIp: '203.0.113.25', message: 'MAIL FROM:<ravi@example.com>', program: 'the mail server program' },
  { id: 'ftp', label: 'Upload a file (FTP)', proto: 'FTP', transport: 'TCP', port: 21, server: 'FTP server', serverIp: '203.0.113.21', message: 'USER student (login on the control connection)', program: 'the FTP server program' },
  { id: 'ssh', label: 'Remote login (SSH)', proto: 'SSH', transport: 'TCP', port: 22, server: 'Linux server', serverIp: '203.0.113.22', message: 'ls -l (typed in an encrypted shell)', program: 'the SSH server program' },
  { id: 'dns', label: 'Look up a name (DNS)', proto: 'DNS', transport: 'UDP', port: 53, server: 'DNS server', serverIp: '8.8.8.8', message: 'Query: what is the IP address of example.com?', program: 'the DNS server program' },
];

export type BandId = 'eth' | 'ip' | 'l4' | 'data' | 'fcs';
export type Band = {
  id: BandId; name: string; layer: number; layerName: string; pdu: string;
  fields: [string, string][]; readBy: string; why: string;
};

export function packetFor(id: string): { app: PacketApp; bands: Band[] } {
  const app = PACKET_APPS.find((a) => a.id === id) ?? PACKET_APPS[0];
  const tcp = app.transport === 'TCP';
  const bands: Band[] = [
    { id: 'eth', name: 'Ethernet header', layer: 2, layerName: 'Data Link', pdu: 'Frame',
      fields: [['Source MAC', PC.mac], ['Destination MAC', `${GATEWAY.mac} (the router)`], ['Type', 'IPv4']],
      readBy: 'Switch (and the NIC)',
      why: `A switch reads the MAC address to send the frame out of the right port. The destination MAC is the router's, not the ${app.server}'s: a MAC address only reaches the next device on the same network.` },
    { id: 'ip', name: 'IP header', layer: 3, layerName: 'Network', pdu: 'Packet',
      fields: [['Source IP', PC.ip], ['Destination IP', `${app.serverIp} (the ${app.server})`], ['Protocol', tcp ? 'TCP (6)' : 'UDP (17)'], ['TTL', '64']],
      readBy: 'Router',
      why: 'A router reads the destination IP address to choose the path. The IP addresses stay the same from end to end; TTL drops by 1 at every router.' },
    { id: 'l4', name: `${app.transport} header`, layer: 4, layerName: 'Transport', pdu: tcp ? 'Segment' : 'Datagram',
      fields: tcp
        ? [['Source port', `${SRC_PORT} (random, on the PC)`], ['Destination port', `${app.port} (${app.proto})`], ['Sequence / ACK', 'numbered, so lost data is sent again']]
        : [['Source port', `${SRC_PORT} (random, on the PC)`], ['Destination port', `${app.port} (${app.proto})`], ['Length / checksum', 'no sequence numbers, no handshake']],
      readBy: `The ${app.server} itself`,
      why: `The port number tells the ${app.server} which program gets the data: port ${app.port} is ${app.proto}. ${tcp ? 'TCP is reliable: it numbers and acknowledges the data.' : 'UDP is quick: one small question and answer, no connection set-up.'}` },
    { id: 'data', name: `${app.proto} data`, layer: 7, layerName: 'Application', pdu: 'Data',
      fields: [['Message', app.message]],
      readBy: app.program[0].toUpperCase() + app.program.slice(1),
      why: `The application layer makes the message. The layers below only wrap it; they never change it.` },
    { id: 'fcs', name: 'Trailer (FCS)', layer: 2, layerName: 'Data Link', pdu: 'Frame',
      fields: [['FCS', 'CRC check value']],
      readBy: 'Switch (and the NIC)',
      why: 'The frame check sequence is a CRC. If the bits were damaged on the way the check fails and the frame is dropped. Only the frame has a trailer.' },
  ];
  return { app, bands };
}

// ---------- Build (encapsulation) ----------
export type BuildStep = { id: 'l4' | 'ip' | 'eth' | 'bits'; label: string; layer: string; pdu: string; done: string };
export function buildSteps(app: PacketApp): BuildStep[] {
  return [
    { id: 'l4', label: `Add the ${app.transport} header`, layer: 'Transport (4)', pdu: app.transport === 'TCP' ? 'Segment' : 'Datagram', done: `Ports ${SRC_PORT} → ${app.port} added. The data is now a ${app.transport === 'TCP' ? 'segment' : 'datagram'}.` },
    { id: 'ip', label: 'Add the IP header', layer: 'Network (3)', pdu: 'Packet', done: `IP addresses ${PC.ip} → ${app.serverIp} added. It is now a packet.` },
    { id: 'eth', label: 'Add the Ethernet header and trailer', layer: 'Data Link (2)', pdu: 'Frame', done: 'MAC addresses and the CRC trailer added. It is now a frame.' },
    { id: 'bits', label: 'Send it as bits', layer: 'Physical (1)', pdu: 'Bits', done: 'The NIC turns the frame into signals on the cable: bits.' },
  ];
}

// Why a tapped step is not next yet.
export function buildHint(next: BuildStep['id'], tapped: BuildStep['id']): string {
  const want: Record<BuildStep['id'], string> = {
    l4: 'First the Transport layer adds the ports, so the server knows which program gets the data.',
    ip: 'The IP header goes outside the TCP/UDP header: routers read IP, and only the end computer reads the ports.',
    eth: 'The frame goes outside the packet: a switch reads the MAC first, then the router opens it to read the IP.',
    bits: 'Bits are last: the Physical layer only sends a finished frame.',
  };
  return tapped === 'bits' ? want.bits : want[next];
}

// ---------- Unwrap (decapsulation at the server) ----------
export function unwrapSteps(app: PacketApp): { layer: string; removes: string; check: string }[] {
  return [
    { layer: 'Physical (1)', removes: 'Signals become bits again', check: 'The NIC reads the signals off the cable.' },
    { layer: 'Data Link (2)', removes: 'Ethernet header and trailer', check: 'Is the destination MAC mine? Does the CRC match? Then pass the packet up.' },
    { layer: 'Network (3)', removes: 'IP header', check: `Is the destination IP (${app.serverIp}) mine? Then pass the ${app.transport === 'TCP' ? 'segment' : 'datagram'} up.` },
    { layer: 'Transport (4)', removes: `${app.transport} header`, check: `Port ${app.port}: hand the data to ${app.program}.${app.transport === 'TCP' ? ' TCP also puts the pieces back in order and sends an ACK.' : ''}` },
    { layer: 'Application (7)', removes: 'Nothing left to remove', check: `${app.program[0].toUpperCase() + app.program.slice(1)} reads: ${app.message}` },
  ];
}

// ---------- Quiz ----------
export type PacketQuizItem = { prompt: string; options: string[]; answer: string; why: string };
export const PACKET_QUIZ: PacketQuizItem[] = [
  { prompt: 'Adding a header at each layer as data goes down the stack is called:', options: ['Encapsulation', 'Decapsulation', 'Segmentation', 'Multiplexing'], answer: 'Encapsulation', why: 'Going down at the sender each layer wraps the data; going up at the receiver the headers are removed (decapsulation).' },
  { prompt: 'The data unit (PDU) at the Network layer is a:', options: ['Packet', 'Frame', 'Segment', 'Bit'], answer: 'Packet', why: 'Transport = segment, Network = packet, Data Link = frame, Physical = bits.' },
  { prompt: 'The data unit (PDU) at the Data Link layer is a:', options: ['Frame', 'Packet', 'Segment', 'Message'], answer: 'Frame', why: 'The Data Link layer adds the MAC header and the CRC trailer, which makes a frame.' },
  { prompt: 'The data unit at the Transport layer when TCP is used is a:', options: ['Segment', 'Packet', 'Frame', 'Bit'], answer: 'Segment', why: 'TCP data is a segment; with UDP the unit is often called a datagram.' },
  { prompt: 'Port numbers are carried in which header?', options: ['TCP/UDP header', 'IP header', 'Ethernet header', 'Ethernet trailer'], answer: 'TCP/UDP header', why: 'Ports belong to the Transport layer; they pick the program on the computer, such as 443 for HTTPS.' },
  { prompt: 'IP addresses are carried in which header?', options: ['IP header', 'TCP header', 'Ethernet header', 'HTTP data'], answer: 'IP header', why: 'Source and destination IP addresses are in the Network-layer (IP) header, which routers read.' },
  { prompt: 'MAC addresses are carried in which part?', options: ['Ethernet header', 'IP header', 'TCP header', 'UDP header'], answer: 'Ethernet header', why: 'The Data Link (Ethernet) header holds the source and destination MAC addresses, which switches read.' },
  { prompt: 'Which part of the frame holds the CRC used to find damaged bits?', options: ['Trailer (FCS)', 'IP header', 'TCP header', 'Preamble'], answer: 'Trailer (FCS)', why: 'The frame check sequence at the end of the frame is a CRC value; only the Data Link layer adds a trailer.' },
  { prompt: 'Which device reads the destination IP address to choose a path?', options: ['Router', 'Switch', 'Hub', 'Repeater'], answer: 'Router', why: 'A router is a Network-layer (layer 3) device and forwards packets by IP address.' },
  { prompt: 'Which device reads the destination MAC address to pick an output port?', options: ['Switch', 'Router', 'Hub', 'Modem'], answer: 'Switch', why: 'A switch is a Data Link (layer 2) device and forwards frames by MAC address. A hub just repeats bits to every port.' },
  { prompt: 'A PC sends a packet to a server on the internet. The destination MAC in its frame is the MAC of:', options: ['The default gateway (router)', 'The server', 'The DNS server', 'The PC itself'], answer: 'The default gateway (router)', why: 'A MAC address only reaches the next hop on the same network. The destination IP stays the server\'s; the MAC is the router\'s.' },
  { prompt: 'As a packet crosses several routers, which addresses stay the same all the way?', options: ['Source and destination IP', 'Source and destination MAC', 'Both IP and MAC', 'Neither'], answer: 'Source and destination IP', why: 'Each router builds a new frame with new MAC addresses, but the IP addresses (end to end) do not change (without NAT).' },
  { prompt: 'Which layer is the only one that adds a trailer as well as a header?', options: ['Data Link', 'Network', 'Transport', 'Physical'], answer: 'Data Link', why: 'The Data Link layer frames the packet with a header and a CRC trailer (FCS).' },
  { prompt: 'In the TCP/IP model, the Ethernet header is added by which layer?', options: ['Network Access (Link)', 'Internet', 'Transport', 'Application'], answer: 'Network Access (Link)', why: 'TCP/IP\'s Network Access (Link) layer matches OSI layers 1 and 2; the Internet layer adds IP.' },
];
