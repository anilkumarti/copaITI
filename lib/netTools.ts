// Data and maths behind the interactive tools in the networking notes ({{tool:…}} lines in a note).

export const NOTE_TOOLS = ['subnet', 'osi', 'ports', 'devices'] as const;
export type NoteToolName = (typeof NOTE_TOOLS)[number];
export const isNoteTool = (s: string): s is NoteToolName => (NOTE_TOOLS as readonly string[]).includes(s);

// ---------- Subnet calculator ----------
export type Subnet = {
  ip: string; prefix: number; mask: string; wildcard: string; network: string; broadcast: string;
  first: string | null; last: string | null; total: number; usable: number; block: number; blockOctet: number | null;
  cls: 'A' | 'B' | 'C' | 'D' | 'E' | 'Loopback' | 'This network'; scope: string; binaryMask: string;
};

const toInt = (o: number[]) => ((o[0] << 24) >>> 0) + (o[1] << 16) + (o[2] << 8) + o[3];
const toIp = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');

// Reads "192.168.1.10/26", "192.168.1.10 255.255.255.192" or a bare address (its class's default prefix).
export function parseSubnet(input: string): Subnet | { error: string } {
  const m = input.trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})(?:\s*\/\s*(\d{1,2})|\s+(\d{1,3}(?:\.\d{1,3}){3}))?$/);
  if (!m) return { error: 'Type an address such as 192.168.1.10/24 or 10.0.0.5 255.0.0.0.' };
  const oct = m[1].split('.').map(Number);
  if (oct.some((o) => o > 255)) return { error: 'Each of the four numbers must be 0 to 255.' };
  const cls: Subnet['cls'] = oct[0] === 0 ? 'This network' : oct[0] === 127 ? 'Loopback' : oct[0] < 128 ? 'A' : oct[0] < 192 ? 'B' : oct[0] < 224 ? 'C' : oct[0] < 240 ? 'D' : 'E';
  let prefix: number;
  if (m[2] !== undefined) {
    prefix = Number(m[2]);
    if (prefix > 32) return { error: 'The prefix after / must be 0 to 32.' };
  } else if (m[3]) {
    const mo = m[3].split('.').map(Number);
    if (mo.some((o) => o > 255)) return { error: 'Each number in the mask must be 0 to 255.' };
    const bits = toInt(mo).toString(2).padStart(32, '0');
    if (!/^1*0*$/.test(bits)) return { error: `${m[3]} is not a valid mask: its 1-bits must all come first.` };
    prefix = bits.indexOf('0') === -1 ? 32 : bits.indexOf('0');
  } else {
    if (cls === 'D' || cls === 'E') return { error: `Class ${cls} addresses have no default mask. Add a prefix, such as /24.` };
    prefix = cls === 'A' || cls === 'Loopback' || cls === 'This network' ? 8 : cls === 'B' ? 16 : 24;
  }
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const ipInt = toInt(oct);
  const net = (ipInt & maskInt) >>> 0;
  const bc = (net | (~maskInt >>> 0)) >>> 0;
  const total = 2 ** (32 - prefix);
  // /31 links use both addresses; /32 is one host.
  const usable = prefix === 32 ? 1 : prefix === 31 ? 2 : total - 2;
  const first = prefix >= 31 ? toIp(net) : toIp(net + 1);
  const last = prefix >= 31 ? toIp(bc) : toIp(bc - 1);
  // The "block size" shortcut applies in the octet where the mask stops (only when it stops inside an octet).
  const octIdx = prefix % 8 === 0 ? null : Math.floor(prefix / 8);
  const block = octIdx === null ? 0 : 2 ** (8 - (prefix % 8));
  const a = oct[0], b = oct[1];
  const scope = a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ? 'Private (RFC 1918)'
    : a === 127 ? 'Loopback (this computer)'
    : a === 169 && b === 254 ? 'APIPA / link-local: DHCP did not answer'
    : a >= 224 && a <= 239 ? 'Multicast'
    : a >= 240 ? 'Reserved / experimental'
    : a === 100 && b >= 64 && b <= 127 ? 'Shared (carrier-grade NAT)'
    : a === 0 ? 'This network' : 'Public';
  const binaryMask = maskInt.toString(2).padStart(32, '0').match(/.{8}/g)!.join('.');
  return {
    ip: m[1], prefix, mask: toIp(maskInt), wildcard: toIp(~maskInt >>> 0), network: toIp(net), broadcast: toIp(bc),
    first, last, total, usable, block, blockOctet: octIdx === null ? null : octIdx + 1, cls, scope, binaryMask,
  };
}

// ---------- OSI stack ----------
export type OsiLayer = { n: number; name: string; pdu: string; job: string; devices: string; protocols: string; tcpip: string; ask: string; answer: string };
export const OSI_LAYERS: OsiLayer[] = [
  { n: 7, name: 'Application', pdu: 'Data', job: 'Network services for user programs; closest to the user', devices: 'Gateway, firewall (proxy)', protocols: 'HTTP, HTTPS, FTP, SMTP, POP3, IMAP, DNS, DHCP, Telnet, SSH, SNMP', tcpip: 'Application', ask: 'At which layer do HTTP and DNS work?', answer: 'Application (7)' },
  { n: 6, name: 'Presentation', pdu: 'Data', job: 'Translates formats, encryption and compression', devices: 'None (software)', protocols: 'JPEG, GIF, MPEG, ASCII, EBCDIC, SSL/TLS', tcpip: 'Application', ask: 'Which layer encrypts and compresses data?', answer: 'Presentation (6)' },
  { n: 5, name: 'Session', pdu: 'Data', job: 'Opens, manages and closes sessions; dialogue control and checkpoints', devices: 'None (software)', protocols: 'RPC, NetBIOS, PPTP', tcpip: 'Application', ask: 'Which layer adds checkpoints so a long transfer can resume?', answer: 'Session (5)' },
  { n: 4, name: 'Transport', pdu: 'Segment (TCP) / Datagram (UDP)', job: 'End-to-end delivery, port numbers, segmentation, flow control, error recovery', devices: 'None (in the computers at each end)', protocols: 'TCP, UDP', tcpip: 'Transport', ask: 'Port numbers belong to which layer?', answer: 'Transport (4)' },
  { n: 3, name: 'Network', pdu: 'Packet', job: 'Logical (IP) addressing and choosing the route', devices: 'Router, layer-3 switch', protocols: 'IP, ICMP, IGMP, ARP*, OSPF, RIP', tcpip: 'Internet', ask: 'A router works mainly at which layer?', answer: 'Network (3)' },
  { n: 2, name: 'Data Link', pdu: 'Frame', job: 'Framing, MAC addresses, error detection (CRC); sub-layers LLC and MAC', devices: 'Switch, bridge, NIC, access point', protocols: 'Ethernet, Wi-Fi (802.11), PPP, HDLC', tcpip: 'Network access (link)', ask: 'Which layer uses MAC addresses?', answer: 'Data Link (2)' },
  { n: 1, name: 'Physical', pdu: 'Bits', job: 'Sends raw bits as electrical, light or radio signals', devices: 'Hub, repeater, modem, cables, RJ-45', protocols: 'Ethernet cabling standards, USB, Bluetooth radio', tcpip: 'Network access (link)', ask: 'A hub and a repeater work at which layer?', answer: 'Physical (1)' },
];

// ---------- Port flashcards ----------
export type PortCard = { port: string; name: string; full: string; transport: 'TCP' | 'UDP' | 'TCP/UDP'; use: string };
export const PORT_CARDS: PortCard[] = [
  { port: '20, 21', name: 'FTP', full: 'File Transfer Protocol', transport: 'TCP', use: '21 control, 20 data' },
  { port: '22', name: 'SSH', full: 'Secure Shell', transport: 'TCP', use: 'Encrypted remote login; SFTP and SCP too' },
  { port: '23', name: 'Telnet', full: 'Teletype Network', transport: 'TCP', use: 'Remote login in plain text (not secure)' },
  { port: '25', name: 'SMTP', full: 'Simple Mail Transfer Protocol', transport: 'TCP', use: 'Sending and relaying email' },
  { port: '53', name: 'DNS', full: 'Domain Name System', transport: 'TCP/UDP', use: 'Names to IP addresses (UDP for lookups)' },
  { port: '67, 68', name: 'DHCP', full: 'Dynamic Host Configuration Protocol', transport: 'UDP', use: 'Gives IP addresses automatically (67 server, 68 client)' },
  { port: '69', name: 'TFTP', full: 'Trivial File Transfer Protocol', transport: 'UDP', use: 'Simple file transfer with no login' },
  { port: '80', name: 'HTTP', full: 'HyperText Transfer Protocol', transport: 'TCP', use: 'Web pages' },
  { port: '110', name: 'POP3', full: 'Post Office Protocol 3', transport: 'TCP', use: 'Downloads email to one device' },
  { port: '123', name: 'NTP', full: 'Network Time Protocol', transport: 'UDP', use: 'Keeps clocks in step' },
  { port: '143', name: 'IMAP', full: 'Internet Message Access Protocol', transport: 'TCP', use: 'Reads email kept on the server' },
  { port: '161, 162', name: 'SNMP', full: 'Simple Network Management Protocol', transport: 'UDP', use: 'Monitoring network devices (162 traps)' },
  { port: '389', name: 'LDAP', full: 'Lightweight Directory Access Protocol', transport: 'TCP', use: 'Directory look-ups, such as Active Directory' },
  { port: '443', name: 'HTTPS', full: 'HTTP Secure', transport: 'TCP', use: 'Encrypted web pages (TLS)' },
  { port: '445', name: 'SMB', full: 'Server Message Block', transport: 'TCP', use: 'Windows file and printer sharing' },
  { port: '993', name: 'IMAPS', full: 'IMAP over TLS', transport: 'TCP', use: 'Secure IMAP' },
  { port: '995', name: 'POP3S', full: 'POP3 over TLS', transport: 'TCP', use: 'Secure POP3' },
  { port: '3306', name: 'MySQL', full: 'MySQL database server', transport: 'TCP', use: 'Database connections' },
  { port: '3389', name: 'RDP', full: 'Remote Desktop Protocol', transport: 'TCP', use: 'Windows Remote Desktop' },
];

// ---------- Device picker ----------
export const DEVICES = ['Hub', 'Switch', 'Router', 'Repeater', 'Bridge', 'Gateway', 'Modem', 'Access point'] as const;
export type Device = (typeof DEVICES)[number];
export type DeviceTask = { job: string; answer: Device; why: string };
export const DEVICE_TASKS: DeviceTask[] = [
  { job: 'Sends every incoming signal out of all its ports.', answer: 'Hub', why: 'A hub is a multiport repeater (layer 1); it cannot read addresses.' },
  { job: 'Learns MAC addresses and sends a frame only to the port it is meant for.', answer: 'Switch', why: 'A switch keeps a MAC address table (layer 2).' },
  { job: 'Joins two different networks and picks the best path using IP addresses.', answer: 'Router', why: 'Routing by IP address is layer 3.' },
  { job: 'Regenerates a weak signal so the cable can run further.', answer: 'Repeater', why: 'It only boosts the signal (layer 1).' },
  { job: 'Joins two LAN segments and filters traffic by MAC address.', answer: 'Bridge', why: 'A bridge is a two-port layer-2 device; a switch is a multiport bridge.' },
  { job: 'Connects networks that use different protocols and translates between them.', answer: 'Gateway', why: 'A gateway can work up to layer 7 to translate protocols.' },
  { job: 'Converts digital data to analog signals for a telephone line and back.', answer: 'Modem', why: 'Modulator-demodulator.' },
  { job: 'Lets laptops and phones join a wired LAN by Wi-Fi.', answer: 'Access point', why: 'An access point bridges wireless devices onto the wired network.' },
  { job: 'Gives each of its ports a separate collision domain but keeps one broadcast domain.', answer: 'Switch', why: 'Broadcasts still reach every port of a switch without VLANs.' },
  { job: 'Stops broadcasts: each of its interfaces is a separate broadcast domain.', answer: 'Router', why: 'Routers do not forward broadcasts.' },
  { job: 'Your PC sends all traffic for other networks to this device (the default gateway).', answer: 'Router', why: 'The default gateway is the router on your own network.' },
  { job: 'Makes one collision domain of all the computers plugged into it.', answer: 'Hub', why: 'Every port shares the same signal, so collisions happen.' },
];
