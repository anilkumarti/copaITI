// Data and maths behind the interactive tools in the networking notes ({{tool:…}} lines in a note).

// Network tools first, then the hardware ones (data in hwTools.ts), then three more network ones (data in netLabTools.ts).
export const NOTE_TOOLS = ['subnet', 'osi', 'ports', 'devices', 'journey', 'email', 'pick', 'tcpudp', 'boot', 'cycle', 'numconv', 'memory', 'assembly', 'parts', 'portid', 'fix', 'io', 'cable', 'wireless', 'terminal', 'topology', 'nettypes', 'storage', 'power', 'safety', 'tools', 'maint', 'laptop', 'nic', 'packet', 'portlab', 'portpics', 'board', 'backpanel', 'hwscreens', 'bench', 'pyramid', 'cablelab', 'wirelesslab', 'devicelab', 'iplab', 'ipplay', 'osilab'] as const;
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

// ==================== Port lab ({{tool:portlab}}) ====================
// Five ways to practise port numbers. Every port comes from PORT_CARDS above, so the facts cannot drift apart.
export type LabItem = { prompt: string; options: string[]; answer: string; why: string };

// Port number → its card. "20, 21" and "161, 162" give one entry per number.
export const PORT_OF: Map<number, PortCard> = new Map(
  PORT_CARDS.flatMap((c) => c.port.split(/,\s*/).map((p) => [Number(p), c] as [number, PortCard])),
);
export const cardFor = (port: number): PortCard => {
  const c = PORT_OF.get(port);
  if (!c) throw new Error(`no port card for ${port}`);
  return c;
};
export const cardNamedSafe = (name: string): PortCard | undefined => PORT_CARDS.find((x) => x.name === name);
const cardNamed = (name: string): PortCard => {
  const c = PORT_CARDS.find((x) => x.name === name);
  if (!c) throw new Error(`no port card named ${name}`);
  return c;
};

// ---------- 1. Firewall game ----------
// Plain-text protocols: letting them in from outside exposes passwords and data.
const PLAIN: Record<number, string> = {
  21: 'FTP sends the login and the files as plain text.',
  23: 'Telnet sends every key you type, even the password, as plain text.',
  69: 'TFTP has no login at all: anyone could read or replace files.',
  80: 'Plain HTTP is not encrypted; a web server should send visitors to HTTPS.',
  110: 'Plain POP3 sends the mail password unencrypted; use POP3S (995).',
  143: 'Plain IMAP sends the mail password unencrypted; use IMAPS (993).',
  161: 'SNMP lets anyone who guesses the community name read or change device settings.',
  3389: 'Remote Desktop open to the internet is a favourite target of password-guessing attacks.',
  3306: 'A database should never be reachable straight from the internet.',
  445: 'SMB open to the internet is how the WannaCry worm spread in 2017.',
};

export type FirewallRound = { id: string; server: string; rule: string; allow: number[]; packets: number[] };
export const FIREWALL_ROUNDS: FirewallRound[] = [
  { id: 'web', server: 'web server', rule: 'Visitors use secure web pages only. You log in with secure remote login.', allow: [443, 22], packets: [443, 80, 22, 23, 3389, 443, 21, 3306] },
  { id: 'mail', server: 'mail server', rule: 'Receive mail from other servers, and let staff read mail over the secure versions only.', allow: [25, 993, 995], packets: [25, 993, 143, 995, 110, 23, 80, 25] },
  { id: 'office', server: 'office file server (on the LAN)', rule: 'Staff share Windows files, and the admin logs in securely. Nothing in plain text.', allow: [445, 22], packets: [445, 21, 69, 22, 23, 445, 161, 3389] },
  { id: 'net', server: 'network services box', rule: 'It gives PCs their IP addresses, answers name look-ups and keeps clocks in step.', allow: [67, 53, 123], packets: [53, 67, 123, 23, 80, 53, 161, 69] },
];

export type FirewallVerdict = { allow: boolean; card: PortCard; why: string };
export function firewallVerdict(round: FirewallRound, port: number): FirewallVerdict {
  const card = cardFor(port);
  const allow = round.allow.includes(port);
  const what = `Port ${port} is ${card.name} (${card.full}): ${card.use.charAt(0).toLowerCase()}${card.use.slice(1)}.`;
  const why = allow
    ? `${what} The rule needs it, so it is allowed.`
    : `${what} ${PLAIN[port] ?? `The ${round.server} does not need it, and every open port is one more way in.`} Block it.`;
  return { allow, card, why };
}

// ---------- 2. Port twins ----------
export type Twin = { a: string; b: string; tell: string; items: LabItem[] };
const twin = (a: string, b: string, tell: string, qs: [string, string, string][]): Twin => ({
  a, b, tell,
  items: qs.map(([prompt, answer, why]) => ({ prompt, options: [a, b], answer, why })),
});
export const TWINS: Twin[] = [
  twin('POP3', 'IMAP', 'POP3 (110) downloads mail to one device; IMAP (143) keeps it on the server and syncs every device.', [
    ['Which uses port 143?', 'IMAP', 'IMAP is 143; POP3 is 110. Hook: the newer protocol has the bigger number.'],
    ['You read mail on your phone and laptop and both show the same folders. Which protocol?', 'IMAP', 'IMAP keeps mail on the server, so every device sees the same thing.'],
  ]),
  twin('SMTP', 'SNMP', 'SMTP (25, TCP) sends email; SNMP (161, UDP) monitors network devices. One letter apart.', [
    ['Which protocol sends email?', 'SMTP', 'Simple Mail Transfer Protocol, port 25. SNMP is Simple Network Management Protocol.'],
    ['Which uses port 161?', 'SNMP', 'SNMP uses 161 (and 162 for traps), over UDP.'],
  ]),
  twin('FTP', 'TFTP', 'FTP (20, 21) uses TCP and a login; TFTP (69) uses UDP and has no login at all.', [
    ['Which file transfer protocol uses UDP and has no login?', 'TFTP', 'Trivial FTP, port 69: used to load settings into routers and IP phones.'],
    ['Which uses port 21 for control?', 'FTP', 'FTP: 21 for commands, 20 for data.'],
  ]),
  twin('HTTP', 'HTTPS', 'HTTP (80) is plain text; HTTPS (443) is HTTP wrapped in TLS encryption.', [
    ['Which uses port 443?', 'HTTPS', 'HTTPS = HTTP + Secure, port 443. Plain HTTP is 80.'],
    ['The browser shows a padlock. Which protocol is the page using?', 'HTTPS', 'The padlock means the connection is encrypted with TLS, which is HTTPS.'],
  ]),
  twin('Telnet', 'SSH', 'Both give remote login. Telnet (23) is plain text; SSH (22) is encrypted and replaced it.', [
    ['Which remote login is encrypted?', 'SSH', 'Secure Shell, port 22. Telnet sends even the password as plain text.'],
    ['Which uses port 23?', 'Telnet', 'Telnet is 23; SSH, its secure replacement, is 22.'],
  ]),
  twin('POP3', 'POP3S', 'Same protocol; POP3 is 110 in plain text, POP3S is 995 over TLS.', [
    ['Which uses port 995?', 'POP3S', 'POP3 over TLS is 995. The secure mail ports are in the 990s: IMAPS 993, POP3S 995.'],
    ['Which sends the mail password unencrypted?', 'POP3', 'Plain POP3 on port 110 is not encrypted.'],
  ]),
  twin('IMAP', 'IMAPS', 'Same protocol; IMAP is 143 in plain text, IMAPS is 993 over TLS.', [
    ['Which uses port 993?', 'IMAPS', 'IMAP over TLS is 993; plain IMAP is 143.'],
    ['Which of the two sends the mail password unencrypted?', 'IMAP', 'Plain IMAP on port 143 is not encrypted; IMAPS on 993 is.'],
  ]),
  twin('SSH', 'RDP', 'Both are remote access. SSH (22) gives a text shell, mostly on Linux; RDP (3389) shows the whole Windows desktop.', [
    ['You need to see and click the whole Windows desktop of a far-away PC. Which protocol?', 'RDP', 'Remote Desktop Protocol, port 3389, sends the screen, keyboard and mouse.'],
    ['Which uses port 22?', 'SSH', 'SSH is 22 and gives a text shell; RDP is 3389 and shows the desktop.'],
  ]),
];

// ---------- 3. Port story hooks ----------
export type PortHook = { name: string; port: number; hook: string };
export const PORT_HOOKS: PortHook[] = [
  { name: 'FTP', port: 21, hook: 'FTP is 21: files come of age at 21. Its data door is one below, at 20.' },
  { name: 'SSH', port: 22, hook: 'SSH and Telnet are next-door neighbours, 22 and 23. The Secure one comes first: S before T.' },
  { name: 'Telnet', port: 23, hook: 'Telnet is 23, the old neighbour after SSH. Old and insecure, so it lives at the back.' },
  { name: 'SMTP', port: 25, hook: 'SMTP sends mail; a postcard once cost 25 paise. Send mail = 25.' },
  { name: 'DNS', port: 53, hook: 'DNS turns names into numbers: 5 letters in "names", 3 letters in "DNS". Names = 53.' },
  { name: 'DHCP', port: 67, hook: 'DHCP hands out addresses: the server at 67 gives, the client at 68 takes (one more).' },
  { name: 'TFTP', port: 69, hook: 'TFTP is 69, right after DHCP 67/68: routers and IP phones use both when they boot.' },
  { name: 'HTTP', port: 80, hook: 'HTTP is 80: the web is eighty percent of what people do online.' },
  { name: 'POP3', port: 110, hook: 'POP3 is 110: the mail POPs down to your one device at 110 and is gone from the server.' },
  { name: 'NTP', port: 123, hook: 'NTP keeps time: count 1, 2, 3 like a clock ticking. Port 123.' },
  { name: 'IMAP', port: 143, hook: 'IMAP is 143, bigger than POP3 110: the newer mail protocol got the bigger number.' },
  { name: 'SNMP', port: 161, hook: 'SNMP manages devices at 161, and their alarms (traps) arrive one door up at 162.' },
  { name: 'HTTPS', port: 443, hook: 'HTTPS is 443: "four-four-three, padlock for me". Plain HTTP stays at 80.' },
  { name: 'SMB', port: 445, hook: 'SMB Windows sharing is 445, two doors past HTTPS 443.' },
  { name: 'IMAPS', port: 993, hook: 'The secure mail ports live in the 990s: IMAPS 993 comes first, because I comes before P.' },
  { name: 'POP3S', port: 995, hook: 'POP3S is 995, two after IMAPS 993: secure mail in the 990s, I before P.' },
  { name: 'MySQL', port: 3306, hook: 'MySQL is 3306: databases live high up in the 3300s, and MySQL is the first, at 06.' },
  { name: 'RDP', port: 3389, hook: 'RDP is 3389: in the 3300s with MySQL, but near the end of the block, at 89. See the whole desktop = 3389.' },
];

// The hook with its port blanked out, for the test mode.
export function blankHook(h: PortHook): string {
  const card = cardNamed(h.name);
  const nums = card.port.split(/,\s*/);
  let s = h.hook;
  for (const n of nums) s = s.replace(new RegExp(`\\b${n}\\b`, 'g'), '__');
  return s;
}
export function hookItems(): LabItem[] {
  return PORT_HOOKS.map((h, i) => {
    const near = [...PORT_HOOKS.slice(i + 1), ...PORT_HOOKS.slice(0, i)].slice(0, 3).map((x) => String(x.port));
    return { prompt: blankHook(h), options: [String(h.port), ...near], answer: String(h.port), why: h.hook };
  });
}

// ---------- 4. Server scan ----------
export type Scan = { open: { port: number; udp?: boolean }[]; options: string[]; answer: string; why: string };
export const SCANS: Scan[] = [
  { open: [{ port: 22 }, { port: 25 }, { port: 993 }, { port: 995 }], options: ['Mail server', 'Web server', 'Database server', 'DNS server'], answer: 'Mail server',
    why: '25 receives mail (SMTP); 993 and 995 let staff read it securely (IMAPS, POP3S); 22 is the admin\'s SSH login.' },
  { open: [{ port: 22 }, { port: 80 }, { port: 443 }], options: ['Web server', 'Mail server', 'File server', 'Time server'], answer: 'Web server',
    why: '80 and 443 serve web pages (HTTP, HTTPS); 22 is SSH for the admin. Port 80 usually just redirects visitors to 443.' },
  { open: [{ port: 53, udp: true }, { port: 53 }], options: ['DNS server', 'DHCP server', 'Web server', 'Mail server'], answer: 'DNS server',
    why: 'Port 53 on both UDP and TCP is DNS: UDP for normal look-ups, TCP for big answers and zone transfers.' },
  { open: [{ port: 445 }, { port: 3389 }], options: ['Windows file server', 'Linux web server', 'Mail server', 'Router'], answer: 'Windows file server',
    why: '445 is SMB (Windows file and printer sharing) and 3389 is RDP (Remote Desktop): both point to Windows.' },
  { open: [{ port: 20 }, { port: 21 }, { port: 22 }], options: ['File transfer server', 'Web server', 'DNS server', 'Time server'], answer: 'File transfer server',
    why: '20 and 21 are FTP (data and control); 22 is SSH, which also carries SFTP, the secure way to transfer files.' },
  { open: [{ port: 22 }, { port: 3306 }], options: ['Database server', 'Mail server', 'Web server', 'Print server'], answer: 'Database server',
    why: '3306 is MySQL. It should only be reachable from the web server inside the network, never from the internet.' },
  { open: [{ port: 53, udp: true }, { port: 67, udp: true }, { port: 123, udp: true }], options: ['Network services box (DHCP, DNS, NTP)', 'Mail server', 'Web server', 'File server'], answer: 'Network services box (DHCP, DNS, NTP)',
    why: '67 gives out IP addresses (DHCP), 53 answers names (DNS) and 123 keeps time (NTP). All three use UDP.' },
  { open: [{ port: 23 }, { port: 80 }, { port: 161, udp: true }], options: ['An old managed switch', 'A modern web server', 'A mail server', 'A database server'], answer: 'An old managed switch',
    why: 'Telnet (23), a plain web page (80) and SNMP (161) are how old network devices are managed. All three are plain text: a security risk.' },
];

export function scanLines(scan: Scan, reveal: boolean): string[] {
  return [
    'PORT       STATE  SERVICE',
    ...scan.open.map(({ port, udp }) => `${`${port}/${udp ? 'udp' : 'tcp'}`.padEnd(11)}open   ${reveal ? cardFor(port).name : '?'}`),
  ];
}

// ---------- 5. 60-second sprint ----------
export type SprintQ = { prompt: string; options: string[]; answer: string; name: string };
type Rnd = () => number;
const pick = <T,>(list: T[], rnd: Rnd): T => list[Math.floor(rnd() * list.length)];
function shuffled<T>(list: T[], rnd: Rnd): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** A protocol is picked more often the more times it was missed before (weight 1 + 2 × misses). */
export function sprintQuestion(missed: Record<string, number>, rnd: Rnd = Math.random, not?: string): SprintQ {
  const pool = PORT_CARDS.filter((c) => c.name !== not);
  const weights = pool.map((c) => 1 + 2 * Math.min(missed[c.name] ?? 0, 5));
  let r = rnd() * weights.reduce((s, w) => s + w, 0);
  let card = pool[pool.length - 1];
  for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r < 0) { card = pool[i]; break; } }
  const others = shuffled(PORT_CARDS.filter((c) => c.name !== card.name), rnd).slice(0, 3);
  if (rnd() < 0.5) {
    const port = pick(card.port.split(/,\s*/), rnd);
    return { prompt: `Port ${port} is…`, options: shuffled([card.name, ...others.map((c) => c.name)], rnd), answer: card.name, name: card.name };
  }
  return { prompt: `${card.name} uses port…`, options: shuffled([card.port, ...others.map((c) => c.port)], rnd), answer: card.port, name: card.name };
}

// ==================== Ports in pictures ({{tool:portpics}}) ====================
// 1. Port building: one door per protocol, with a picture that matches its job.
export type Door = { name: string; port: string; picture: string; story: string };
export const DOORS: Door[] = [
  { name: 'FTP', port: '21', picture: 'A door with a box of files', story: 'Door 21 is the loading bay: files go in and out. The goods come through the side door, 20.' },
  { name: 'SSH', port: '22', picture: 'A steel door with a key and a screen', story: 'Door 22 is steel and locked: an encrypted remote login.' },
  { name: 'Telnet', port: '23', picture: 'The same screen, behind an old wooden door left open', story: 'Door 23 is the old wooden one next to SSH. It never locks: everything is plain text.' },
  { name: 'SMTP', port: '25', picture: 'A postbox slot', story: 'Door 25 is the postbox: outgoing mail is dropped here and sent on.' },
  { name: 'DNS', port: '53', picture: 'A phone book', story: 'Door 53 is the enquiry desk with the phone book: names in, IP addresses out.' },
  { name: 'DHCP', port: '67, 68', picture: 'A ticket counter handing out IP tags', story: 'Door 67 is the ticket counter: every new PC gets an IP address tag. The PC waits at 68.' },
  { name: 'HTTP', port: '80', picture: 'A glass door with a globe', story: 'Door 80 is the glass shop front of the web: anyone can see through it.' },
  { name: 'POP3', port: '110', picture: 'A mailbox being emptied', story: 'Door 110 is a mailbox you empty: mail goes home to one device and leaves the server.' },
  { name: 'NTP', port: '123', picture: 'A big wall clock', story: 'Door 123 has the clock: 1, 2, 3, every computer sets its time here.' },
  { name: 'IMAP', port: '143', picture: 'A mailbox that stays full and syncs', story: 'Door 143 is a mailbox that stays full: every device looks in and sees the same mail.' },
  { name: 'SNMP', port: '161, 162', picture: 'A meter board watching every device', story: 'Door 161 is the control room watching the meters of every switch and router. Alarms ring at 162.' },
  { name: 'HTTPS', port: '443', picture: 'The globe door with a padlock', story: 'Door 443 is the web door with a padlock: the same shop, but nobody can read the conversation.' },
  { name: 'SMB', port: '445', picture: 'A shared folder', story: 'Door 445 is the shared cupboard of a Windows office: files and printers.' },
  { name: 'RDP', port: '3389', picture: 'A window showing a whole desktop', story: 'Door 3389 is a window: look through it and use a far-away Windows desktop.' },
];

// 2. Spot it on screen: drawn screens of everyday software, with one part to tap.
export type ScreenPart = { id: string; label?: string; value: string; kind?: 'text' | 'radio' | 'on' | 'button' | 'lock' };
export type ScreenRow = ScreenPart[];
export type Screen = { id: string; title: string; rows: ScreenRow[]; asks: { q: string; answer: string; why: string }[] };
export const SCREENS: Screen[] = [
  { id: 'browser', title: 'Web browser', rows: [[{ id: 'lock', value: '🔒', kind: 'lock' }, { id: 'scheme', value: 'https://' }, { id: 'host', value: 'www.example.com' }, { id: 'path', value: '/login' }]],
    asks: [
      { q: 'Tap the part that shows this page is encrypted.', answer: 'lock', why: 'The padlock means the connection uses TLS. It appears because the page is HTTPS.' },
      { q: 'Tap the part that makes the browser use port 443.', answer: 'scheme', why: 'https:// means HTTPS, which uses port 443. http:// would use port 80.' },
      { q: 'Tap the part that DNS must turn into an IP address.', answer: 'host', why: 'The host name www.example.com is looked up by DNS (port 53) before the page is asked for.' },
    ] },
  { id: 'ftp', title: 'File transfer program', rows: [
    [{ id: 'host', label: 'Host', value: 'ftp.example.com' }, { id: 'user', label: 'Username', value: 'student' }],
    [{ id: 'pass', label: 'Password', value: '••••••' }, { id: 'port', label: 'Port', value: '21' }],
    [{ id: 'go', value: 'Connect', kind: 'button' }]],
    asks: [
      { q: 'Tap the box that says which door of the server to knock on.', answer: 'port', why: 'Port 21 is FTP\'s control connection. The files themselves move over port 20.' },
      { q: 'Plain FTP sends this in plain text, readable on the way. Tap the riskiest box.', answer: 'pass', why: 'FTP has no encryption: the password crosses the network as plain text. SFTP (over SSH, port 22) fixes that.' },
    ] },
  { id: 'remote', title: 'Remote login program', rows: [
    [{ id: 'host', label: 'Host name', value: '192.168.1.20' }, { id: 'port', label: 'Port', value: '22' }],
    [{ id: 'ssh', label: 'Connection type', value: 'SSH', kind: 'radio' }, { id: 'telnet', value: 'Telnet', kind: 'radio' }, { id: 'raw', value: 'Raw', kind: 'radio' }],
    [{ id: 'open', value: 'Open', kind: 'button' }]],
    asks: [
      { q: 'Tap the choice that makes the login encrypted.', answer: 'ssh', why: 'SSH (port 22) encrypts everything. Telnet (port 23) sends every key, even the password, as plain text.' },
      { q: 'If you switch to Telnet, which box changes to 23?', answer: 'port', why: 'Telnet uses port 23; picking it in the program changes the port box from 22 to 23.' },
    ] },
  { id: 'mail', title: 'Email account setup', rows: [
    [{ id: 'intype', label: 'Incoming mail type', value: 'IMAP' }, { id: 'inport', label: 'Port', value: '993' }],
    [{ id: 'inserver', label: 'Incoming server', value: 'imap.example.com' }, { id: 'tls', label: 'Security', value: 'SSL/TLS' }],
    [{ id: 'outserver', label: 'Outgoing (SMTP) server', value: 'smtp.example.com' }, { id: 'outport', label: 'Port', value: '25' }]],
    asks: [
      { q: 'Tap the setting that keeps mail on the server so the phone and laptop match.', answer: 'intype', why: 'IMAP keeps mail on the server and syncs every device. POP3 would download it to one device.' },
      { q: 'Tap the port that means "IMAP over TLS".', answer: 'inport', why: '993 is IMAPS. Plain IMAP is 143; POP3S is 995.' },
      { q: 'Tap the server that sends your mail out.', answer: 'outserver', why: 'SMTP sends mail, on port 25. IMAP and POP3 only fetch it.' },
    ] },
  { id: 'rdp', title: 'Remote Desktop Connection', rows: [
    [{ id: 'ip', label: 'Computer', value: '192.168.1.50' }, { id: 'port', value: ':3389' }],
    [{ id: 'user', label: 'User name', value: 'OFFICE\\anil' }],
    [{ id: 'go', value: 'Connect', kind: 'button' }]],
    asks: [
      { q: 'Tap the port number.', answer: 'port', why: 'RDP listens on port 3389; you can type it after the address, as 192.168.1.50:3389.' },
    ] },
  { id: 'dhcp', title: 'Home router: LAN settings', rows: [
    [{ id: 'dhcp', label: 'DHCP server', value: 'Enabled', kind: 'on' }],
    [{ id: 'start', label: 'Start IP', value: '192.168.1.100' }, { id: 'end', label: 'End IP', value: '192.168.1.199' }],
    [{ id: 'gw', label: 'Default gateway', value: '192.168.1.1' }, { id: 'dns', label: 'DNS server', value: '8.8.8.8' }]],
    asks: [
      { q: 'Tap the setting that gives every PC an IP address automatically.', answer: 'dhcp', why: 'The DHCP server (ports 67 and 68) hands out the addresses from 100 to 199.' },
      { q: 'Tap the address PCs will ask to turn names into IP addresses.', answer: 'dns', why: '8.8.8.8 is a DNS server; PCs send it name look-ups on port 53.' },
      { q: 'Tap the address PCs send traffic to when it leaves the home network.', answer: 'gw', why: 'The default gateway, the router itself at 192.168.1.1, carries traffic out to the internet.' },
    ] },
];

// 3. Label the diagram: put the right protocol on each arrow.
export type LabelStep = { from: string; to: string; note: string; answer: string };
export type LabelDiagram = { id: string; title: string; steps: LabelStep[]; extra: string[] };
export const LABEL_DIAGRAMS: LabelDiagram[] = [
  { id: 'email', title: 'Ravi emails Priya', extra: ['POP3', 'HTTP'], steps: [
    { from: 'Ravi\'s PC', to: 'Ravi\'s mail server', note: 'Ravi presses Send', answer: 'SMTP' },
    { from: 'Ravi\'s mail server', to: 'Priya\'s mail server', note: 'Server to server', answer: 'SMTP' },
    { from: 'Priya\'s mail server', to: 'Priya\'s phone', note: 'Mail stays on the server, in step on every device', answer: 'IMAP' },
  ] },
  { id: 'web', title: 'Opening a secure website', extra: ['HTTP', 'FTP'], steps: [
    { from: 'New PC', to: 'Home router', note: 'Get an IP address', answer: 'DHCP' },
    { from: 'PC', to: 'DNS server', note: 'What is the IP of www.example.com?', answer: 'DNS' },
    { from: 'PC', to: 'Web server', note: 'Fetch the page, encrypted', answer: 'HTTPS' },
  ] },
  { id: 'office', title: 'A day in the office network', extra: ['Telnet', 'TFTP'], steps: [
    { from: 'Staff PC', to: 'File server', note: 'Open a shared Windows folder', answer: 'SMB' },
    { from: 'Admin', to: 'Linux server', note: 'Encrypted text login', answer: 'SSH' },
    { from: 'Admin', to: 'Windows server', note: 'See and use its whole desktop', answer: 'RDP' },
    { from: 'Every PC', to: 'Time server', note: 'Set the clock', answer: 'NTP' },
    { from: 'Monitoring PC', to: 'Switches and routers', note: 'Read their status and alarms', answer: 'SNMP' },
  ] },
];

/** The chips for a diagram: each answer once per use, plus the distractors. */
export const labelBank = (d: LabelDiagram): string[] => [...d.steps.map((s) => s.answer), ...d.extra];
