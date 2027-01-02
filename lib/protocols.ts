// Protocol cards: tapping a protocol's name in a note table opens these details in a pop-up.
// Ports are the standard (IANA) ones. "Layer" is the OSI layer.
// Only names written exactly (case ignored) match, so "HTTP vs HTTPS" rows stay plain.

export type Protocol = {
  name: string; full: string; what: string;
  port?: string; transport?: string; layer: string;
  how: string[]; exam: string[]; confuse?: string;
};

export const PROTOCOLS: Protocol[] = [
  {
    name: 'HTTP', full: 'HyperText Transfer Protocol', what: 'Carries web pages, pictures and files between a web server and a browser.',
    port: '80', transport: 'TCP', layer: 'Application (layer 7)',
    how: ['The browser sends a request (GET to fetch a page, POST to send a form).', 'The server replies with a status code and the page: 200 OK, 404 Not Found, 500 Server Error.', 'It is stateless: each request stands alone, so sites use cookies to remember you.'],
    exam: ['Port 80. Data is sent as plain text, not encrypted.', 'Invented by Tim Berners-Lee (1989–91) with HTML and the WWW.', 'A URL starting http:// uses it.'],
    confuse: 'HTTPS is the same protocol made secure with TLS, on port 443.',
  },
  {
    name: 'HTTPS', full: 'HyperText Transfer Protocol Secure', what: 'HTTP with encryption, so no one in between can read or change the page, passwords or card details.',
    port: '443', transport: 'TCP', layer: 'Application (layer 7)',
    how: ['The browser and server first agree on keys using TLS (older name: SSL).', 'The server proves who it is with a digital certificate from a certificate authority.', 'Everything after that travels encrypted.'],
    exam: ['Port 443. The browser shows a padlock.', 'Security comes from SSL/TLS.', 'Needed for banking, shopping and login pages.'],
    confuse: 'HTTP (port 80) is not encrypted. SSL/TLS is the security layer, not a separate web protocol.',
  },
  {
    name: 'FTP', full: 'File Transfer Protocol', what: 'Uploads and downloads files between a client and a server.',
    port: '20 (data), 21 (control)', transport: 'TCP', layer: 'Application (layer 7)',
    how: ['Port 21 carries the commands: log in, list folders, get, put.', 'Port 20 carries the file itself (active mode).', 'Supports anonymous login on public servers.'],
    exam: ['Uses two connections: 21 control, 20 data.', 'User name and password go as plain text.', 'Clients: FileZilla, the ftp command.'],
    confuse: 'TFTP is a simple version on UDP 69 with no login. SFTP (port 22) and FTPS are the secure ones.',
  },
  {
    name: 'SFTP', full: 'SSH File Transfer Protocol', what: 'Secure file transfer that runs inside an SSH connection.',
    port: '22', transport: 'TCP', layer: 'Application (layer 7)',
    how: ['Opens an SSH session first, then moves files through it.', 'Login and data are both encrypted.', 'Needs only one port.'],
    exam: ['Port 22, the same as SSH.', 'Secure replacement for FTP.'],
    confuse: 'FTPS is FTP with SSL/TLS added (ports 989/990), a different protocol.',
  },
  {
    name: 'TFTP', full: 'Trivial File Transfer Protocol', what: 'A very small file transfer protocol with no login and no folder listing.',
    port: '69', transport: 'UDP', layer: 'Application (layer 7)',
    how: ['Sends a file in small blocks, waiting for each to be acknowledged.', 'No user name or password.', 'Used inside LANs, for example to boot a PC over the network or back up router settings.'],
    exam: ['UDP port 69. One of the few file protocols on UDP.', '"Trivial" means simple.'],
    confuse: 'FTP uses TCP 20/21 and needs a login.',
  },
  {
    name: 'SSH', full: 'Secure Shell', what: 'Secure remote login: type commands on another computer over the network, encrypted.',
    port: '22', transport: 'TCP', layer: 'Application (layer 7)',
    how: ['Encrypts the whole session, including the password.', 'Can log in with a key pair instead of a password.', 'Also carries secure file copy (SCP, SFTP).'],
    exam: ['Port 22.', 'Replaced Telnet because Telnet is not encrypted.', 'Tools: PuTTY, the ssh command.'],
    confuse: 'Telnet (port 23) does the same job without encryption.',
  },
  {
    name: 'Telnet', full: 'Teletype Network', what: 'Old remote login protocol: a text terminal on another computer.',
    port: '23', transport: 'TCP', layer: 'Application (layer 7)',
    how: ['Sends every key press, including the password, as plain text.', 'Still used to test whether a port is open (telnet host 80).'],
    exam: ['Port 23. Not secure.', 'Replaced by SSH (port 22).'],
    confuse: 'SSH is the secure version.',
  },
  {
    name: 'SMTP', full: 'Simple Mail Transfer Protocol', what: 'Sends email: from your mail program to the server, and from server to server.',
    port: '25 (587 for sending from a mail app, 465 with SSL)', transport: 'TCP', layer: 'Application (layer 7)',
    how: ['Your mail app hands the message to its outgoing (SMTP) server.', 'That server finds the receiver\'s mail server using DNS (MX record) and passes it on.', 'It only pushes mail; reading mail needs POP3 or IMAP.'],
    exam: ['SMTP = Sending. Port 25.', 'A "push" protocol.'],
    confuse: 'POP3 (110) and IMAP (143) receive mail; SMTP only sends.',
  },
  {
    name: 'POP3', full: 'Post Office Protocol version 3', what: 'Downloads email from the server to one device.',
    port: '110 (995 with SSL)', transport: 'TCP', layer: 'Application (layer 7)',
    how: ['Connects, downloads new mail, and usually deletes it from the server.', 'Mail then lives on that one device, readable offline.', 'Poor for using the same inbox on phone and PC.'],
    exam: ['Port 110. Receiving email.', 'Download-and-delete by default.'],
    confuse: 'IMAP (143) keeps mail on the server and syncs all devices.',
  },
  {
    name: 'IMAP', full: 'Internet Message Access Protocol', what: 'Reads email while keeping it on the server, in step across all your devices.',
    port: '143 (993 with SSL)', transport: 'TCP', layer: 'Application (layer 7)',
    how: ['Mail and folders stay on the server.', 'Read, delete or move a message on one device and the others show the same.', 'Can fetch just the headers first, then the body when opened.'],
    exam: ['Port 143. Receiving email, kept on the server.', 'Used by Gmail and Outlook apps on many devices.'],
    confuse: 'POP3 (110) downloads and removes mail from the server.',
  },
  {
    name: 'DNS', full: 'Domain Name System', what: 'Turns names like www.google.com into IP addresses, like a phone book for the internet.',
    port: '53', transport: 'UDP (TCP for large replies and zone transfers)', layer: 'Application (layer 7)',
    how: ['The PC asks its DNS server (resolver) for the name.', 'If it does not know, it asks the root, then the .com server, then the site\'s own server.', 'Answers are cached for a while; ipconfig /flushdns clears the PC\'s cache.'],
    exam: ['Port 53. Name → IP address.', 'Record types: A (IPv4), AAAA (IPv6), MX (mail server), CNAME (alias).', 'A site opens by IP but not by name → DNS problem.', 'Test it with nslookup.'],
    confuse: 'ARP finds a MAC address from an IP. DHCP gives out IP addresses.',
  },
  {
    name: 'DHCP', full: 'Dynamic Host Configuration Protocol', what: 'Gives each device its IP address, subnet mask, gateway and DNS server automatically.',
    port: '67 (server), 68 (client)', transport: 'UDP', layer: 'Application (layer 7)',
    how: ['Four steps, DORA: Discover, Offer, Request, Acknowledge.', 'The address is lent for a time (a lease) and renewed.', 'Usually the home router is the DHCP server.'],
    exam: ['UDP 67/68. DORA.', 'No DHCP reply → Windows picks 169.254.x.x (APIPA).', 'ipconfig /release and /renew ask for a new address.'],
    confuse: 'DNS turns names into IP addresses; DHCP hands the addresses out.',
  },
  {
    name: 'NTP', full: 'Network Time Protocol', what: 'Keeps computer clocks correct by checking a time server.',
    port: '123', transport: 'UDP', layer: 'Application (layer 7)',
    how: ['The PC asks a time server and adjusts for the delay on the network.', 'Servers are arranged in levels called strata; stratum 0 is an atomic or GPS clock.'],
    exam: ['UDP port 123.', 'Correct time matters for logs, logins and certificates.'],
  },
  {
    name: 'SNMP', full: 'Simple Network Management Protocol', what: 'Lets an admin watch and manage routers, switches, printers and servers from one place.',
    port: '161 (queries), 162 (traps)', transport: 'UDP', layer: 'Application (layer 7)',
    how: ['A manager asks each device\'s agent for values (traffic, errors, temperature).', 'Devices send "traps" on their own when something goes wrong.', 'The values are listed in a MIB (Management Information Base).'],
    exam: ['UDP 161, traps on 162.', 'Used for network monitoring.'],
  },
  {
    name: 'RDP', full: 'Remote Desktop Protocol', what: 'Shows and controls another Windows computer\'s full desktop over the network.',
    port: '3389', transport: 'TCP (and UDP)', layer: 'Application (layer 7)',
    how: ['Made by Microsoft. The client is Remote Desktop Connection (mstsc).', 'Sends the screen one way and your mouse and keys the other.'],
    exam: ['Port 3389.', 'A graphical desktop, unlike SSH and Telnet, which are text only.'],
    confuse: 'SSH and Telnet give a text command line only.',
  },
  {
    name: 'SMB', full: 'Server Message Block', what: 'Windows file and printer sharing on a network: shared folders and network drives.',
    port: '445', transport: 'TCP', layer: 'Application (layer 7)',
    how: ['A folder shared on one PC opens as \\\\PC\\Share on another.', 'net use Z: \\\\PC\\Share maps it as drive Z:.', 'Linux uses Samba to talk SMB.'],
    exam: ['Port 445 (older: NetBIOS on 137–139).', 'Windows file sharing.'],
  },
  {
    name: 'TCP', full: 'Transmission Control Protocol', what: 'Reliable delivery: data arrives complete, in order and checked.',
    transport: '—', layer: 'Transport (layer 4)',
    how: ['Sets up a connection first with a three-way handshake: SYN, SYN-ACK, ACK.', 'Numbers each segment, waits for acknowledgements and resends what is lost.', 'Controls speed so the receiver is not flooded (flow control).'],
    exam: ['Connection-oriented and reliable, but slower; header 20 bytes.', 'Used by web, email, file transfer, remote login.'],
    confuse: 'UDP is connectionless and faster, with no resends.',
  },
  {
    name: 'UDP', full: 'User Datagram Protocol', what: 'Fast delivery with no connection and no guarantee; lost data is not resent.',
    transport: '—', layer: 'Transport (layer 4)',
    how: ['Just sends datagrams; no handshake, no acknowledgements.', 'Small 8-byte header, so little delay.'],
    exam: ['Connectionless, unreliable, fast.', 'Used by DNS, DHCP, TFTP, SNMP, NTP, video calls, live streaming and online games.'],
    confuse: 'TCP is reliable and connection-oriented but slower.',
  },
  {
    name: 'IP', full: 'Internet Protocol', what: 'Gives every device an address and routes packets from network to network.',
    transport: '—', layer: 'Network (layer 3)',
    how: ['Each packet carries the sender\'s and receiver\'s IP address.', 'Routers read the address and pass the packet towards its goal.', 'TTL counts down at each router so lost packets do not loop for ever.'],
    exam: ['IPv4 is 32-bit (e.g. 192.168.1.10); IPv6 is 128-bit, written in hex.', 'Best effort: reliability comes from TCP, not IP.'],
  },
  {
    name: 'ICMP', full: 'Internet Control Message Protocol', what: 'Carries error and test messages between devices; ping and tracert use it.',
    transport: '— (runs directly on IP)', layer: 'Network (layer 3)',
    how: ['ping sends an Echo Request and waits for an Echo Reply.', 'Routers send back messages like "Destination host unreachable" or "Time exceeded".'],
    exam: ['ping and tracert both use ICMP.', 'It has no port numbers.'],
  },
  {
    name: 'ARP', full: 'Address Resolution Protocol', what: 'Finds the MAC address that goes with an IP address on the local network.',
    transport: '—', layer: 'Between Data Link (2) and Network (3)',
    how: ['The PC broadcasts: "Who has 192.168.1.1? Tell me your MAC."', 'The owner replies and the answer is kept in the ARP cache.', 'arp -a shows the cache.'],
    exam: ['IP address → MAC address.', 'RARP did the reverse (MAC → IP).'],
    confuse: 'DNS turns a name into an IP address; ARP turns an IP address into a MAC.',
  },
  {
    name: 'MIME', full: 'Multipurpose Internet Mail Extensions', what: 'Lets email carry attachments, pictures and non-English text, not just plain English text.',
    layer: 'Application (layer 7)',
    how: ['Labels each part with a type, such as text/html or image/jpeg.', 'Encodes files so they can travel inside an email.', 'Web servers use the same types to tell the browser what a file is.'],
    exam: ['Needed for attachments and Hindi text in email.', 'It is an email format standard that works with SMTP.'],
  },
  {
    name: 'VoIP', full: 'Voice over Internet Protocol', what: 'Phone calls carried over the internet instead of phone lines.',
    transport: 'UDP (mostly)', layer: 'Application (layer 7)',
    how: ['The voice is turned into digital packets and sent over IP.', 'Call setup often uses SIP (port 5060).', 'Examples: WhatsApp calls, Skype, office IP phones.'],
    exam: ['Voice over IP; uses UDP because speed matters more than resending.'],
  },
];

const BY_NAME = new Map(PROTOCOLS.map((p) => [p.name.toLowerCase(), p]));

// A table cell's main text (without its <small> full form or a bracketed full form) as a protocol, if it is one.
export function protocolFor(cell: string): Protocol | undefined {
  const main = cell.replace(/<small>[^<]*<\/small>/g, '').replace(/\*\*|`/g, '').replace(/\s*\(.*\)\s*$/, '').trim().toLowerCase();
  return main.length <= 8 ? BY_NAME.get(main) : undefined;
}

// In note text, the first mention of each protocol in a section opens its card. "IP" is left out here
// (it is on nearly every line); "TCP/IP" is the model's name, not TCP.
const INLINE = PROTOCOLS.filter((p) => p.name !== 'IP').map((p) => p.name).sort((a, b) => b.length - a.length);
const INLINE_RE = new RegExp(`(?<![\\w.-])(${INLINE.join('|')})(?![\\w]|-\\w|/IP\\b)`, 'g');

export type ProtocolPart = string | { text: string; p: Protocol };
export function protocolSplit(text: string, seen: Set<string>): ProtocolPart[] {
  const out: ProtocolPart[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE_RE)) {
    const p = BY_NAME.get(m[0].toLowerCase());
    if (!p || seen.has(p.name)) continue;
    seen.add(p.name);
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push({ text: m[0], p });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

// "port 443" in text opens the card of the protocol that uses that port (once per protocol per section).
const BY_PORT = new Map(PROTOCOLS.flatMap((p) => (p.port?.match(/\d+/g) ?? []).map((n) => [n, p] as const)));
const PORT_RE = /(?<![\w-])[Pp]ort (\d{2,5})(?![\w-])/g;
export function portSplit(text: string, seen: Set<string>): ProtocolPart[] {
  const out: ProtocolPart[] = [];
  let last = 0;
  for (const m of text.matchAll(PORT_RE)) {
    const p = BY_PORT.get(m[1]);
    if (!p || seen.has(`port:${p.name}`)) continue;
    seen.add(`port:${p.name}`);
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push({ text: m[0], p });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
