// Data and maths behind the interactive tools in the networking notes ({{tool:…}} lines in a note).

// Network tools first, then the hardware ones (data in hwTools.ts), then three more network ones (data in netLabTools.ts).
export const NOTE_TOOLS = ['subnet', 'osi', 'ports', 'devices', 'journey', 'email', 'pick', 'tcpudp', 'boot', 'cycle', 'numconv', 'memory', 'assembly', 'parts', 'portid', 'fix', 'io', 'cable', 'wireless', 'terminal', 'topology', 'nettypes', 'storage', 'power', 'safety', 'tools', 'maint', 'laptop', 'nic', 'packet'] as const;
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

// ---------- Step-by-step walkthroughs (open a website, send an email) ----------
export type WalkStep = {
  from: number; to: number; // indexes into the walkthrough's places
  title: string; proto: string; port: string; transport: 'TCP' | 'UDP' | 'none'; layer: string;
  says: string[]; // the messages on the wire, in order; a leading '< ' means the reply goes back (to → from)
  why: string; tip?: string;
};
export type Walkthrough = { title: string; places: string[]; modes: { label: string; steps: WalkStep[] }[] };

const DHCP: WalkStep = { from: 0, to: 1, title: 'Get an IP address', proto: 'DHCP', port: '67, 68', transport: 'UDP', layer: 'Application (7)',
  says: ['DISCOVER: is there a DHCP server?', '< OFFER: you can have 192.168.1.20', 'REQUEST: I will take 192.168.1.20', '< ACK: it is yours, with mask, gateway and DNS'],
  why: 'A PC joining the network has no IP address yet, so it broadcasts. The home router answers with an IP address, subnet mask, default gateway and DNS server.',
  tip: 'DORA: Discover, Offer, Request, Acknowledge. Server port 67, client port 68.' };
const ARP: WalkStep = { from: 0, to: 1, title: 'Find the router’s MAC address', proto: 'ARP', port: 'none', transport: 'none', layer: 'Data Link / Network (2–3)',
  says: ['Broadcast: who has 192.168.1.1? Tell 192.168.1.20', '< Reply: 192.168.1.1 is at a4:2b:b0:11:22:33'],
  why: 'Frames on a LAN are sent to MAC addresses. Everything for the internet goes to the default gateway, so the PC needs the router’s MAC.',
  tip: 'ARP turns an IP address into a MAC address. RARP did the reverse.' };
const DNS: WalkStep = { from: 0, to: 2, title: 'Look up the name', proto: 'DNS', port: '53', transport: 'UDP', layer: 'Application (7)',
  says: ['Query: what is the IP address of www.example.com?', '< Answer: www.example.com is 203.0.113.10 (an A record)'],
  why: 'People type names; computers need IP addresses. The DNS server answers from its cache or asks the root, .com and example.com servers in turn.',
  tip: 'A record = IPv4, AAAA = IPv6, MX = mail server, CNAME = another name.' };
const handshake = (port: string): WalkStep => ({ from: 0, to: 3, title: 'Open a connection', proto: 'TCP', port, transport: 'TCP', layer: 'Transport (4)',
  says: ['SYN: can we talk?', '< SYN-ACK: yes, can we?', 'ACK: yes'],
  why: 'TCP sets up a connection before any data moves, so lost pieces can be resent and kept in order. Your PC uses a temporary port (such as 51514) on its side.',
  tip: 'Three-way handshake: SYN → SYN-ACK → ACK.' });
const close: WalkStep = { from: 0, to: 3, title: 'Close the connection', proto: 'TCP', port: '', transport: 'TCP', layer: 'Transport (4)',
  says: ['FIN: I am done', '< ACK', '< FIN: so am I', 'ACK'],
  why: 'Each side closes its half of the connection. Browsers often keep it open a little to reuse it for the next page.',
  tip: 'Connections start with SYN and end with FIN.' };

export const JOURNEY: Walkthrough = {
  title: 'What happens when you open www.example.com',
  places: ['Your PC', 'Home router', 'DNS server', 'Web server'],
  modes: [
    { label: 'HTTPS', steps: [DHCP, ARP, DNS, handshake('443'),
      { from: 0, to: 3, title: 'Make it secure', proto: 'TLS', port: '443', transport: 'TCP', layer: 'Presentation (6)',
        says: ['Hello: these are the ciphers I know', '< Hello + certificate: I am www.example.com', 'Keys agreed: everything from now on is encrypted'],
        why: 'The browser checks the certificate was signed by a trusted authority for this exact name, then both sides agree on keys. That is the padlock.',
        tip: 'TLS replaced SSL. HTTPS = HTTP inside TLS, port 443.' },
      { from: 0, to: 3, title: 'Ask for the page', proto: 'HTTPS', port: '443', transport: 'TCP', layer: 'Application (7)',
        says: ['GET / HTTP/1.1  Host: www.example.com'],
        why: 'The request names the page (/) and the site. It travels encrypted, so nobody on the way can read it.',
        tip: 'GET asks for a page; POST sends form data.' },
      { from: 3, to: 0, title: 'Get the page back', proto: 'HTTPS', port: '443', transport: 'TCP', layer: 'Application (7)',
        says: ['200 OK  Content-Type: text/html', '<html>…</html>'],
        why: 'The browser draws the HTML, then asks for each picture, style sheet and script it names, often over the same connection.',
        tip: '200 OK, 301 moved, 404 not found, 500 server error.' },
      { ...close, port: '443' }] },
    { label: 'HTTP (not secure)', steps: [DHCP, ARP, DNS, handshake('80'),
      { from: 0, to: 3, title: 'Ask for the page', proto: 'HTTP', port: '80', transport: 'TCP', layer: 'Application (7)',
        says: ['GET / HTTP/1.1  Host: www.example.com'],
        why: 'With plain HTTP there is no TLS step, so anyone on the same Wi-Fi or at the ISP could read or change the page and any password typed.',
        tip: 'Browsers mark HTTP pages “Not secure”.' },
      { from: 3, to: 0, title: 'Get the page back', proto: 'HTTP', port: '80', transport: 'TCP', layer: 'Application (7)',
        says: ['200 OK  Content-Type: text/html', '<html>…</html>'],
        why: 'The same page comes back, but in plain text that anyone on the way can read or change.', tip: '200 OK, 301 moved, 404 not found, 500 server error.' },
      { ...close, port: '80' }] },
  ],
};

const smtpOut = (secureNote: string): WalkStep => ({ from: 0, to: 1, title: 'Send to your mail server', proto: 'SMTP', port: '587', transport: 'TCP', layer: 'Application (7)',
  says: ['MAIL FROM: asha@mail-a.in', 'RCPT TO: ravi@mail-b.in', 'DATA: subject, body, attachments (MIME)', '< 250 OK: queued'],
  why: `Your email app logs in and hands the message to your own provider’s server. ${secureNote}`,
  tip: 'SMTP only sends (push). Clients use 587; servers use 25.' });
const relay: WalkStep = { from: 1, to: 2, title: 'Server passes it on', proto: 'SMTP', port: '25', transport: 'TCP', layer: 'Application (7)',
  says: ['DNS: what is the MX record for mail-b.in?', 'SMTP to that server: here is mail for ravi'],
  why: 'Your server looks up the receiver’s mail server with a DNS MX record, then relays the message to it with SMTP. It waits in Ravi’s mailbox.',
  tip: 'MX record = mail exchanger, the mail server of a domain.' };
export const EMAIL_PATH: Walkthrough = {
  title: 'How an email travels',
  places: ['Asha (sender)', 'mail-a.in server', 'mail-b.in server', 'Ravi (receiver)'],
  modes: [
    { label: 'IMAP', steps: [smtpOut('Secure versions use TLS.'), relay,
      { from: 3, to: 2, title: 'Read it with IMAP', proto: 'IMAP', port: '143 (993 secure)', transport: 'TCP', layer: 'Application (7)',
        says: ['LOGIN ravi', 'SELECT INBOX', 'FETCH the new message', '< The message (a copy; it stays on the server)', 'Mark as read: the server remembers'],
        why: 'The mail stays on the server. Ravi’s phone and laptop both show the same folders, and reading it on one marks it read on the other.',
        tip: 'IMAP = keep on server and sync on every device.' }] },
    { label: 'POP3', steps: [smtpOut('Secure versions use TLS.'), relay,
      { from: 3, to: 2, title: 'Download it with POP3', proto: 'POP3', port: '110 (995 secure)', transport: 'TCP', layer: 'Application (7)',
        says: ['USER ravi / PASS …', 'RETR 1: send me message 1', '< Message 1: subject, body, attachments', 'DELE 1: delete it from the server'],
        why: 'The mail is downloaded to one device and usually deleted from the server, so the phone will not see what the laptop downloaded.',
        tip: 'POP3 = download to one device. Works offline afterwards.' }] },
    { label: 'Webmail', steps: [
      { from: 0, to: 1, title: 'Send from the website', proto: 'HTTPS', port: '443', transport: 'TCP', layer: 'Application (7)',
        says: ['POST /send: to ravi@mail-b.in, subject, body'],
        why: 'In Gmail or Outlook on the web, the browser talks HTTPS to the mail website. The provider’s own server then sends it on with SMTP.',
        tip: 'Webmail needs only a browser; no email app or POP3/IMAP setting.' },
      relay,
      { from: 3, to: 2, title: 'Read it in the browser', proto: 'HTTPS', port: '443', transport: 'TCP', layer: 'Application (7)',
        says: ['GET /inbox', '< 200 OK: the inbox page'],
        why: 'The mail stays on the server, like IMAP, and the inbox is just a web page.', tip: 'SMTP still moves mail between servers.' }] },
  ],
};

// ---------- Which protocol does it? ----------
export type ProtoTask = { job: string; answer: string; options: string[]; why: string };
export const PROTO_TASKS: ProtoTask[] = [
  { job: 'Gives a PC its IP address, mask, gateway and DNS automatically.', answer: 'DHCP', options: ['DHCP', 'DNS', 'ARP', 'NTP'], why: 'DHCP, UDP 67 (server) and 68 (client).' },
  { job: 'Turns www.google.com into an IP address.', answer: 'DNS', options: ['DHCP', 'DNS', 'HTTP', 'ARP'], why: 'DNS, port 53, mostly UDP.' },
  { job: 'Finds the MAC address that belongs to an IP address on the LAN.', answer: 'ARP', options: ['RARP', 'ARP', 'DNS', 'ICMP'], why: 'ARP works inside one LAN and has no port. RARP did the opposite.' },
  { job: 'Carries the ping command and “destination unreachable” messages.', answer: 'ICMP', options: ['ICMP', 'SNMP', 'UDP', 'Telnet'], why: 'ICMP is a Network-layer protocol; it has no port number.' },
  { job: 'Sends an email from your app to the mail server.', answer: 'SMTP', options: ['POP3', 'IMAP', 'SMTP', 'MIME'], why: 'SMTP sends; port 25 between servers, 587 from clients.' },
  { job: 'Downloads email to one device and removes it from the server.', answer: 'POP3', options: ['IMAP', 'POP3', 'SMTP', 'FTP'], why: 'POP3, port 110 (995 secure).' },
  { job: 'Keeps email on the server so phone and laptop show the same folders.', answer: 'IMAP', options: ['IMAP', 'POP3', 'SMTP', 'HTTP'], why: 'IMAP, port 143 (993 secure).' },
  { job: 'Lets an email carry a photo, a PDF or Hindi text.', answer: 'MIME', options: ['SMTP', 'MIME', 'FTP', 'HTML'], why: 'MIME is a format inside the email, not a transport; it has no port.' },
  { job: 'Uploads a website’s files to a server with a username and password.', answer: 'FTP', options: ['TFTP', 'FTP', 'HTTP', 'SMB'], why: 'FTP, port 21 for commands and 20 for data.' },
  { job: 'Copies a boot file to a network device with no login at all.', answer: 'TFTP', options: ['FTP', 'TFTP', 'SFTP', 'SSH'], why: 'Trivial FTP, UDP port 69.' },
  { job: 'Logs in to a remote Linux server with everything encrypted.', answer: 'SSH', options: ['Telnet', 'SSH', 'RDP', 'FTP'], why: 'SSH, TCP port 22. Telnet (23) sends the password in plain text.' },
  { job: 'Shows a Windows computer’s whole desktop from another PC.', answer: 'RDP', options: ['RDP', 'SSH', 'Telnet', 'SMB'], why: 'Remote Desktop Protocol, port 3389.' },
  { job: 'Keeps the clocks of all computers in step.', answer: 'NTP', options: ['NTP', 'SNMP', 'DHCP', 'SMTP'], why: 'Network Time Protocol, UDP port 123.' },
  { job: 'Lets an administrator watch the health of switches and routers.', answer: 'SNMP', options: ['SMTP', 'SNMP', 'ICMP', 'LDAP'], why: 'SNMP, UDP 161 (traps on 162). Do not mix it up with SMTP.' },
  { job: 'Shares folders and printers between Windows PCs.', answer: 'SMB', options: ['SMB', 'FTP', 'NFS', 'HTTP'], why: 'Server Message Block, port 445.' },
  { job: 'Shows a web page with the padlock in the address bar.', answer: 'HTTPS', options: ['HTTP', 'HTTPS', 'FTP', 'SSL'], why: 'HTTPS is HTTP inside TLS, port 443.' },
  { job: 'Checks a username in a company directory such as Active Directory.', answer: 'LDAP', options: ['LDAP', 'DNS', 'SNMP', 'DHCP'], why: 'LDAP, port 389.' },
  { job: 'Connected a home PC to the internet over a dial-up line, with a login.', answer: 'PPP', options: ['SLIP', 'PPP', 'ARP', 'TCP'], why: 'PPP replaced SLIP and added error checking and authentication.' },
];

// ---------- TCP or UDP, and secure pairs ----------
export type TcpUdpItem = { app: string; answer: 'TCP' | 'UDP'; why: string };
export const TCP_UDP: TcpUdpItem[] = [
  { app: 'Opening a web page', answer: 'TCP', why: 'Every byte of the page must arrive, in order (HTTP/HTTPS).' },
  { app: 'Live video call', answer: 'UDP', why: 'A late frame is useless; skipping it is better than waiting for a resend.' },
  { app: 'Downloading a file', answer: 'TCP', why: 'One missing piece would break the file.' },
  { app: 'A DNS lookup', answer: 'UDP', why: 'One small question and answer; asking again is cheaper than a handshake.' },
  { app: 'Sending an email', answer: 'TCP', why: 'SMTP needs the whole message delivered.' },
  { app: 'Online multiplayer game', answer: 'UDP', why: 'Speed matters more than every position update.' },
  { app: 'Getting an IP address (DHCP)', answer: 'UDP', why: 'The PC has no IP yet, so it broadcasts; TCP cannot broadcast.' },
  { app: 'Remote login with SSH', answer: 'TCP', why: 'Every keystroke must arrive, in order.' },
  { app: 'Live cricket stream', answer: 'UDP', why: 'Live streams drop late packets instead of pausing.' },
  { app: 'Uploading files with FTP', answer: 'TCP', why: 'FTP needs reliable delivery.' },
  { app: 'Booting a device with TFTP', answer: 'UDP', why: 'TFTP is the simple file transfer that runs on UDP 69.' },
  { app: 'Watching the network with SNMP', answer: 'UDP', why: 'Small, frequent status messages; UDP 161.' },
];

export type SecurePair = { plain: string; plainPort: string; secure: string; securePort: string; note: string };
export const SECURE_PAIRS: SecurePair[] = [
  { plain: 'HTTP', plainPort: '80', secure: 'HTTPS', securePort: '443', note: 'Web pages inside TLS.' },
  { plain: 'Telnet', plainPort: '23', secure: 'SSH', securePort: '22', note: 'Telnet sends passwords as plain text.' },
  { plain: 'FTP', plainPort: '20, 21', secure: 'SFTP', securePort: '22', note: 'SFTP runs inside SSH. (FTPS is FTP with TLS.)' },
  { plain: 'POP3', plainPort: '110', secure: 'POP3S', securePort: '995', note: 'POP3 over TLS.' },
  { plain: 'IMAP', plainPort: '143', secure: 'IMAPS', securePort: '993', note: 'IMAP over TLS.' },
  { plain: 'SMTP', plainPort: '25', secure: 'SMTP with TLS', securePort: '587 (or 465)', note: 'Email apps send on 587 with STARTTLS.' },
];
