// Data behind three more networking note tools: the cable matcher (transmission media), the wireless sorter
// (wireless and mobile) and the practice command prompt (commands and troubleshooting). Facts follow those notes.

export type LabDrillItem = { prompt: string; options: string[]; answer: string; why: string };
export type LabOrderTask = { title: string; hint: string; steps: { label: string; note: string }[] };

// ---------- Cable matcher ----------
const UTP = 'Twisted pair (UTP)';
const STP = 'Shielded twisted pair (STP)';
const COAX = 'Coaxial';
const SMF = 'Single-mode fibre';
const MMF = 'Multimode fibre';

export const CABLE_TASKS: LabDrillItem[] = [
  { prompt: 'A computer lab: 30 PCs, each about 30 m from the switch, at the lowest cost.', options: [UTP, SMF, COAX, STP], answer: UTP, why: 'UTP Cat 5e or Cat 6 is cheap, easy to fit with RJ-45 plugs, gives 1 Gbps and reaches 100 m.' },
  { prompt: 'Joining two college buildings 5 km apart at high speed.', options: [UTP, MMF, SMF, COAX], answer: SMF, why: 'Single-mode fibre uses a laser and a very thin core, so light travels many kilometres with little loss.' },
  { prompt: 'Taking the signal from a dish antenna to a TV set-top box.', options: [COAX, UTP, MMF, STP], answer: COAX, why: 'Coaxial cable (RG-6, F-type connector) carries cable and dish TV signals.' },
  { prompt: 'Copper cable on a factory floor next to large electric motors.', options: [UTP, STP, COAX, SMF], answer: STP, why: 'STP has a foil or braid shield around the pairs that keeps out electromagnetic interference (EMI).' },
  { prompt: 'A data centre: 10 Gbps between racks about 200 m apart, with cheaper optics.', options: [MMF, SMF, UTP, COAX], answer: MMF, why: 'Multimode fibre suits short high-speed runs (about 300–550 m at 10 Gbps); its LED or VCSEL light sources cost less than lasers.' },
  { prompt: 'Old thin Ethernet (10BASE2) with BNC T-connectors.', options: [COAX, UTP, STP, MMF], answer: COAX, why: '10BASE2 is thin coax, RG-58 (50 ohm), up to 185 m per segment.' },
  { prompt: 'A link that must not be affected by lightning or electrical noise at all.', options: [STP, COAX, SMF, UTP], answer: SMF, why: 'Fibre carries light, not electricity, so it is immune to EMI. (Single-mode also reaches the furthest.)' },
  { prompt: 'Which category gives 10 Gbps over the full 100 m?', options: ['Cat 5', 'Cat 5e', 'Cat 6', 'Cat 6a'], answer: 'Cat 6a', why: 'Cat 6a (500 MHz) gives 10 Gbps up to 100 m. Cat 6 manages 10 Gbps only up to about 55 m.' },
  { prompt: 'The cheapest category commonly used for 1 Gbps (1000BASE-T) in labs.', options: ['Cat 3', 'Cat 5', 'Cat 5e', 'Cat 7'], answer: 'Cat 5e', why: 'Cat 5e ("enhanced") supports Gigabit Ethernet and is the usual lab cable. Cat 5 is 100 Mbps, Cat 3 is 10 Mbps.' },
  { prompt: 'PC to a switch port.', options: ['Straight-through', 'Crossover', 'Rollover', 'Coaxial'], answer: 'Straight-through', why: 'Unlike devices (PC–switch, router–switch) use a straight-through cable: the same standard on both ends.' },
  { prompt: 'PC to PC directly, with old network cards that have no Auto-MDIX.', options: ['Straight-through', 'Crossover', 'Rollover', 'Console USB'], answer: 'Crossover', why: 'Like devices (PC–PC, switch–switch) need a crossover: T568A on one end, T568B on the other (1↔3, 2↔6).' },
  { prompt: 'A PC to the console port of a router to set it up.', options: ['Straight-through', 'Crossover', 'Rollover', 'Coaxial'], answer: 'Rollover', why: 'A rollover (console) cable reverses the pins, 1↔8, and joins a PC to the console port.' },
  { prompt: 'A PC is 150 m from the switch. What do you use?', options: ['A longer Cat 6 cable', 'Fibre, or a switch in between', 'A crossover cable', 'Cat 3 cable'], answer: 'Fibre, or a switch in between', why: 'One twisted-pair run is limited to 100 m. Beyond that use fibre, or put a switch or repeater in the middle.' },
];

export type CableFacts = { name: string; speed: string; distance: string; connector: string; noise: string; cost: string; use: string };
export const CABLE_COMPARE: CableFacts[] = [
  { name: 'UTP', speed: 'Up to 10 Gbps (Cat 6a)', distance: '100 m per run', connector: 'RJ-45 (RJ-11 for phones)', noise: 'Picks up interference; twisting reduces it', cost: 'Cheapest', use: 'Office and lab LANs' },
  { name: 'STP', speed: 'Up to 10 Gbps and more (Cat 6a, 7, 8)', distance: '100 m per run', connector: 'Shielded RJ-45', noise: 'Shield keeps out most interference', cost: 'More than UTP; harder to fit', use: 'Factories, near motors, data centres' },
  { name: 'Coaxial', speed: '10 Mbps as old Ethernet; high for TV', distance: '185 m (RG-58) / 500 m (thick)', connector: 'BNC, F-type', noise: 'Good shield (braid around the core)', cost: 'Low to medium', use: 'Cable TV, dish, CCTV, old 10BASE2/5' },
  { name: 'Multimode fibre', speed: '10 Gbps and more', distance: 'About 300–550 m at high speed (up to about 2 km)', connector: 'LC, SC, ST', noise: 'Immune to EMI (light, not electricity)', cost: 'Medium to high', use: 'Inside buildings, data centres' },
  { name: 'Single-mode fibre', speed: '10 Gbps and more', distance: 'Many km (10 km for 10GBASE-LR, far more for ISPs)', connector: 'LC, SC', noise: 'Immune to EMI', cost: 'Highest (laser optics)', use: 'Between buildings, ISPs, undersea links' },
];

export const T568B_ORDER: LabOrderTask = {
  title: 'T568B: tap the colours from pin 1 to pin 8',
  hint: 'Hold the RJ-45 plug with the clip underneath, pins facing you. T568B starts with white–orange.',
  steps: [
    { label: 'White–orange', note: 'Pin 1' }, { label: 'Orange', note: 'Pin 2' }, { label: 'White–green', note: 'Pin 3' },
    { label: 'Blue', note: 'Pin 4' }, { label: 'White–blue', note: 'Pin 5' }, { label: 'Green', note: 'Pin 6' },
    { label: 'White–brown', note: 'Pin 7' }, { label: 'Brown', note: 'Pin 8 (T568A swaps the orange and green pairs)' },
  ],
};

// ---------- Wireless and mobile sorter ----------
export const WIFI_ITEMS: LabDrillItem[] = [
  { prompt: 'Wi-Fi 6 is which IEEE standard?', options: ['802.11n', '802.11ac', '802.11ax', '802.11be'], answer: '802.11ax', why: 'Wi-Fi 4 = 802.11n, Wi-Fi 5 = 802.11ac, Wi-Fi 6 = 802.11ax, Wi-Fi 7 = 802.11be.' },
  { prompt: 'Wi-Fi 4, the standard that brought MIMO (several antennas).', options: ['802.11g', '802.11n', '802.11ac', '802.11b'], answer: '802.11n', why: '802.11n (2009) works on 2.4 and 5 GHz, up to 600 Mbps, and brought MIMO.' },
  { prompt: 'Wi-Fi 5, working on 5 GHz only.', options: ['802.11a', '802.11n', '802.11ac', '802.11ax'], answer: '802.11ac', why: '802.11ac (2013) is 5 GHz only, about 3.5–6.9 Gbps.' },
  { prompt: 'The early standard: 2.4 GHz at 11 Mbps (1999).', options: ['802.11a', '802.11b', '802.11g', '802.11n'], answer: '802.11b', why: '802.11b gave 11 Mbps on 2.4 GHz. 802.11a gave 54 Mbps on 5 GHz the same year.' },
  { prompt: 'Wi-Fi 6E adds which band?', options: ['2.4 GHz', '5 GHz', '6 GHz', '60 GHz'], answer: '6 GHz', why: 'Wi-Fi 6E is 802.11ax with the extra 6 GHz band.' },
  { prompt: 'Which band goes further and through walls, but is slower and crowded?', options: ['2.4 GHz', '5 GHz'], answer: '2.4 GHz', why: 'Lower frequency reaches further. 2.4 GHz has only 3 non-overlapping channels: 1, 6 and 11.' },
  { prompt: 'The IEEE family for Ethernet (wired LAN).', options: ['802.3', '802.11', '802.15', '802.16'], answer: '802.3', why: '"3 is on the wire, 11 is in the air." 802.15 is Bluetooth/PAN.' },
  { prompt: 'The name of a Wi-Fi network, shown in the list of networks.', options: ['SSID', 'BSSID', 'WPS', 'MAC'], answer: 'SSID', why: 'SSID = Service Set Identifier, the network name. WPS is push-button joining.' },
];

export const SHORT_RANGE_ITEMS: LabDrillItem[] = [
  { prompt: 'Tap your phone on a card machine to pay (about 4 cm).', options: ['NFC', 'Bluetooth', 'Infrared', 'Wi-Fi'], answer: 'NFC', why: 'NFC (Near Field Communication) works only a few centimetres apart, which suits payments.' },
  { prompt: 'A TV remote that must point at the TV.', options: ['Bluetooth', 'Infrared', 'Zigbee', 'NFC'], answer: 'Infrared', why: 'Infrared (IrDA) needs line of sight and works under about 1 m for data.' },
  { prompt: 'Wireless earphones, about 10 m away (IEEE 802.15.1).', options: ['Wi-Fi', 'Bluetooth', 'RFID', 'Li-Fi'], answer: 'Bluetooth', why: 'Bluetooth uses 2.4 GHz, about 10 m (class 2), and forms a PAN; a piconet is 1 master + up to 7 active devices.' },
  { prompt: 'FASTag on a car windscreen at a toll plaza.', options: ['NFC', 'RFID', 'Infrared', 'Bluetooth'], answer: 'RFID', why: 'RFID tags are read by radio without contact: FASTag, library books, shop tags.' },
  { prompt: 'Low-power smart-home sensors (IEEE 802.15.4).', options: ['Zigbee', 'Wi-Fi', 'Infrared', 'Li-Fi'], answer: 'Zigbee', why: 'Zigbee is low-power and low-rate, made for sensors and smart homes.' },
  { prompt: 'Data sent by the light of LED lamps; it cannot pass through walls.', options: ['Li-Fi', 'Wi-Fi', 'Infrared', 'NFC'], answer: 'Li-Fi', why: 'Li-Fi uses visible light from LEDs: fast, and it stays inside the room.' },
  { prompt: 'A laptop joins the internet anywhere in a house.', options: ['Wi-Fi', 'NFC', 'Bluetooth', 'RFID'], answer: 'Wi-Fi', why: 'Wi-Fi (IEEE 802.11) is the wireless LAN; an access point joins it to the wired network.' },
  { prompt: 'Sharing a phone\u2019s mobile data with a laptop over a cable or Wi-Fi.', options: ['Tethering', 'Roaming', 'Pairing', 'Handoff'], answer: 'Tethering', why: 'Tethering (or a mobile hotspot) shares the phone\u2019s mobile data with other devices.' },
];

const GENS = ['1G', '2G', '3G', '4G', '5G'];
export const MOBILE_ITEMS: LabDrillItem[] = [
  { prompt: 'Analog voice calls only (AMPS, 1980s).', options: GENS, answer: '1G', why: '1G (AMPS, 1980s) carried analog voice only: no SMS and no data.' },
  { prompt: 'Digital voice and SMS with GSM and a SIM card (1991).', options: GENS, answer: '2G', why: '2G brought GSM (and CDMA): digital voice and SMS.' },
  { prompt: 'GPRS and EDGE added slow data to which generation?', options: GENS, answer: '2G', why: 'GPRS (2.5G) and EDGE (2.75G) were data add-ons to 2G GSM.' },
  { prompt: 'The first real mobile internet and video calls (UMTS, HSPA).', options: GENS, answer: '3G', why: '3G (2001, UMTS and HSPA) brought real mobile internet and video calling.' },
  { prompt: 'LTE: all-IP high-speed data and VoLTE calls.', options: GENS, answer: '4G', why: '4G LTE is all-IP; VoLTE carries calls over the data network.' },
  { prompt: 'Very high speed and very low latency for IoT; launched in India in October 2022.', options: GENS, answer: '5G', why: '5G NR (New Radio) gives very high speed and low latency.' },
];

export const WIFI_SECURITY_ORDER: LabOrderTask = {
  title: 'Wi-Fi security: tap from weakest to strongest',
  hint: 'W-E-P is "Weak, Easy, Pickable". An open network has no encryption at all.',
  steps: [
    { label: 'Open network', note: 'No encryption: anyone nearby can read the traffic' },
    { label: 'WEP', note: 'Wired Equivalent Privacy: broken, cracked in minutes' },
    { label: 'WPA', note: 'TKIP: old and weak' },
    { label: 'WPA2', note: 'AES encryption: still common and acceptable' },
    { label: 'WPA3', note: 'SAE handshake (2018): the strongest' },
  ],
};

// ---------- Practice command prompt ----------
export type TermLine = { text: string; why?: string };
export type TermCommand = { cmd: string; summary: string; lines: TermLine[] };

const ping = (host: string, ip: string, ms: number[], ttl: number): TermLine[] => [
  { text: `Pinging ${host === ip ? ip : `${host} [${ip}]`} with 32 bytes of data:`, why: host === ip ? 'Ping sends ICMP echo requests of 32 bytes. ICMP has no port number.' : 'DNS first turned the name into an IP address (shown in brackets). Then ping sends ICMP echo requests of 32 bytes.' },
  ...ms.map((t, i) => ({ text: `Reply from ${ip}: bytes=32 time${t < 1 ? '<1' : `=${t}`}ms TTL=${ttl}`, why: i === 0 ? `A reply came back. time = the round trip in milliseconds. TTL = how many more routers the reply could still cross (it starts at ${ttl >= 100 ? 128 : 64} and drops by 1 at each router).` : undefined })),
  { text: '' },
  { text: `Ping statistics for ${ip}:` },
  { text: '    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),', why: 'Windows sends 4 pings by default. Use -n 10 for ten, or -t to keep going until Ctrl + C. 0% loss means a healthy link.' },
  { text: 'Approximate round trip times in milli-seconds:' },
  { text: `    Minimum = ${Math.min(...ms)}ms, Maximum = ${Math.max(...ms)}ms, Average = ${Math.round(ms.reduce((a, b) => a + b, 0) / ms.length)}ms` },
];

export const TERMINAL: TermCommand[] = [
  { cmd: 'ipconfig', summary: 'Shows this PC\u2019s IP address, subnet mask and default gateway.', lines: [
    { text: 'Windows IP Configuration' }, { text: '' },
    { text: 'Ethernet adapter Ethernet:', why: 'One block per network card (Ethernet, Wi-Fi).' }, { text: '' },
    { text: '   Connection-specific DNS Suffix  . :' },
    { text: '   Link-local IPv6 Address . . . . . : fe80::1c4a:9b2e:73d1:5a10%12', why: 'An IPv6 address that works only on this LAN. Link-local IPv6 addresses start with fe80::.' },
    { text: '   IPv4 Address. . . . . . . . . . . : 192.168.1.25', why: 'This PC\u2019s address, in the private 192.168.x.x range. If it showed 169.254.x.x (APIPA), DHCP did not answer.' },
    { text: '   Subnet Mask . . . . . . . . . . . : 255.255.255.0', why: '255.255.255.0 = /24: the first three numbers are the network (192.168.1), the last is the host.' },
    { text: '   Default Gateway . . . . . . . . . : 192.168.1.1', why: 'The router. Traffic for any other network goes here. No gateway = no internet.' },
  ] },
  { cmd: 'ipconfig /all', summary: 'Everything ipconfig shows, plus the MAC address, DHCP and DNS servers.', lines: [
    { text: 'Windows IP Configuration' }, { text: '' },
    { text: '   Host Name . . . . . . . . . . . . : LAB-PC-07', why: 'The computer\u2019s name (the hostname command shows only this).' },
    { text: '' }, { text: 'Ethernet adapter Ethernet:' }, { text: '' },
    { text: '   Description . . . . . . . . . . . : Realtek PCIe GbE Family Controller', why: 'The network card (NIC) itself.' },
    { text: '   Physical Address. . . . . . . . . : 3C-52-82-4A-1F-90', why: 'The MAC address: 48 bits, written as 6 pairs of hex digits. The first three pairs identify the maker.' },
    { text: '   DHCP Enabled. . . . . . . . . . . : Yes', why: 'The address was given automatically by a DHCP server.' },
    { text: '   IPv4 Address. . . . . . . . . . . : 192.168.1.25(Preferred)' },
    { text: '   Subnet Mask . . . . . . . . . . . : 255.255.255.0' },
    { text: '   Lease Obtained. . . . . . . . . . : 30 December 2026 09:12:40', why: 'A DHCP address is lent for a time (the lease). ipconfig /renew asks for it again.' },
    { text: '   Default Gateway . . . . . . . . . : 192.168.1.1' },
    { text: '   DHCP Server . . . . . . . . . . . : 192.168.1.1', why: 'In homes and small labs the router is usually also the DHCP server.' },
    { text: '   DNS Servers . . . . . . . . . . . : 8.8.8.8', why: 'Where names like google.com are looked up. 8.8.8.8 is Google Public DNS.' },
  ] },
  { cmd: 'ping google.com', summary: 'Tests whether a host answers, using ICMP echo. Works by name only if DNS works.', lines: ping('google.com', '142.250.183.110', [18, 17, 21, 18], 117) },
  { cmd: 'ping 8.8.8.8', summary: 'Pinging an outside IP tests the internet without needing DNS.', lines: ping('8.8.8.8', '8.8.8.8', [14, 13, 15, 14], 117) },
  { cmd: 'ping 192.168.1.1', summary: 'Pinging the default gateway tests the local network.', lines: ping('192.168.1.1', '192.168.1.1', [0, 0, 1, 0], 64) },
  { cmd: 'ping 127.0.0.1', summary: 'Loopback: tests this PC\u2019s own TCP/IP software. No cable is needed.', lines: ping('127.0.0.1', '127.0.0.1', [0, 0, 0, 0], 128) },
  { cmd: 'ping 192.168.1.99', summary: 'Pinging a PC that is switched off, or behind a firewall that blocks ping.', lines: [
    { text: 'Pinging 192.168.1.99 with 32 bytes of data:' },
    { text: 'Request timed out.', why: 'No reply came back in time: the host is off, a firewall blocks ICMP, or the link is broken.' },
    { text: 'Request timed out.' }, { text: 'Request timed out.' }, { text: 'Request timed out.' }, { text: '' },
    { text: 'Ping statistics for 192.168.1.99:' },
    { text: '    Packets: Sent = 4, Received = 0, Lost = 4 (100% loss),', why: '100% loss. A firewall can block ping while the website on that host still works.' },
  ] },
  { cmd: 'tracert google.com', summary: 'Lists every router (hop) on the way to a host. Linux: traceroute.', lines: [
    { text: 'Tracing route to google.com [142.250.183.110]' },
    { text: 'over a maximum of 30 hops:', why: 'It gives up after 30 routers.' }, { text: '' },
    { text: '  1    <1 ms    <1 ms    <1 ms  192.168.1.1', why: 'Hop 1 is your own router, the default gateway. Each hop is tried three times, so there are three times.' },
    { text: '  2     6 ms     5 ms     6 ms  10.120.0.1', why: 'The ISP\u2019s first router. ISPs often use private addresses inside their own network.' },
    { text: '  3     *        *        *     Request timed out.', why: 'This router does not answer trace probes. It is not a fault if the later hops answer.' },
    { text: '  4    12 ms    11 ms    12 ms  72.14.194.18' },
    { text: '  5    18 ms    17 ms    18 ms  142.250.183.110', why: 'The destination. If the trace stopped at one hop and never got further, the problem is there.' },
    { text: '' }, { text: 'Trace complete.' },
  ] },
  { cmd: 'nslookup google.com', summary: 'Asks a DNS server for a name\u2019s IP address (name server lookup).', lines: [
    { text: 'Server:  dns.google', why: 'The DNS server that answered: the one set on this PC.' },
    { text: 'Address:  8.8.8.8' }, { text: '' },
    { text: 'Non-authoritative answer:', why: 'The answer came from a DNS server\u2019s cache, not from google.com\u2019s own name servers.' },
    { text: 'Name:    google.com' },
    { text: 'Addresses:  2404:6800:4009:82a::200e', why: 'An IPv6 address (an AAAA record).' },
    { text: '          142.250.183.110', why: 'An IPv4 address (an A record). If nslookup fails but ping 8.8.8.8 works, the problem is DNS.' },
  ] },
  { cmd: 'netstat -an', summary: 'Lists active connections and listening ports (-a all, -n numbers, -o adds the program\u2019s PID). Linux: ss.', lines: [
    { text: 'Active Connections' }, { text: '' },
    { text: '  Proto  Local Address          Foreign Address        State' },
    { text: '  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING', why: 'A service waits for connections on port 135 (Windows RPC). 0.0.0.0 means on every network card.' },
    { text: '  TCP    0.0.0.0:445            0.0.0.0:0              LISTENING', why: 'Port 445 = SMB, Windows file and printer sharing.' },
    { text: '  TCP    192.168.1.25:52344     142.250.183.110:443    ESTABLISHED', why: 'A live HTTPS connection: your side uses a random high port, the server uses 443.' },
    { text: '  TCP    192.168.1.25:52351     20.190.160.67:443      TIME_WAIT', why: 'A connection that has just closed; Windows keeps it a short while.' },
    { text: '  UDP    0.0.0.0:5353           *:*', why: 'UDP has no State column: it is connectionless.' },
  ] },
  { cmd: 'arp -a', summary: 'Shows the ARP cache: IP addresses on this LAN and the MAC addresses learnt for them.', lines: [
    { text: 'Interface: 192.168.1.25 --- 0xc' },
    { text: '  Internet Address      Physical Address      Type' },
    { text: '  192.168.1.1           a4-2b-b0-5c-7e-01     dynamic', why: 'The gateway router\u2019s MAC, learnt by ARP. "dynamic" entries expire after a while.' },
    { text: '  192.168.1.40          00-1b-44-11-3a-b7     dynamic', why: 'Another device on the LAN, such as a printer, that this PC has talked to.' },
    { text: '  192.168.1.255         ff-ff-ff-ff-ff-ff     static', why: 'The broadcast address: the all-ones MAC reaches every device on the LAN.' },
  ] },
  { cmd: 'getmac', summary: 'Shows this PC\u2019s own MAC addresses (arp -a shows other devices\u2019).', lines: [
    { text: 'Physical Address    Transport Name' },
    { text: '=================== ==========================================================' },
    { text: '3C-52-82-4A-1F-90   \\Device\\Tcpip_{4F1A2C3B-8D7E-4A61-9B2F-0C5D6E7F8A90}', why: 'Your own MAC address, the same as "Physical Address" in ipconfig /all.' },
  ] },
  { cmd: 'hostname', summary: 'Shows the computer\u2019s name on the network.', lines: [{ text: 'LAB-PC-07', why: 'Used when sharing files and printers, as in \\\\LAB-PC-07\\shared.' }] },
  { cmd: 'ipconfig /flushdns', summary: 'Clears the saved DNS answers, so names are looked up again.', lines: [
    { text: 'Windows IP Configuration' }, { text: '' },
    { text: 'Successfully flushed the DNS Resolver Cache.', why: 'Use it when a site moved to a new server but this PC still goes to the old address.' },
  ] },
];

// Linux and other spellings, shown with a note and the Windows command's output.
const LINUX: Record<string, [string, string]> = {
  ifconfig: ['ipconfig', 'ifconfig is the old Linux command; here is Windows ipconfig.'],
  'ip addr': ['ipconfig', 'ip addr is the modern Linux command; here is Windows ipconfig.'],
  'ip a': ['ipconfig', 'ip a is the modern Linux command; here is Windows ipconfig.'],
  traceroute: ['tracert google.com', 'On Linux it is traceroute; Windows calls it tracert.'],
  'traceroute google.com': ['tracert google.com', 'On Linux it is traceroute; Windows calls it tracert.'],
  'dig google.com': ['nslookup google.com', 'dig is the Linux DNS tool; here is nslookup.'],
  ss: ['netstat -an', 'ss is the modern Linux tool; here is netstat.'],
  'netstat -ano': ['netstat -an', 'With -o, a PID column is added at the end of each line.'],
  netstat: ['netstat -an', 'Plain netstat shows only active connections; -a adds listening ports, -n shows numbers.'],
  tracert: ['tracert google.com', 'tracert needs a host; here it is google.com.'],
  nslookup: ['nslookup google.com', 'nslookup needs a name; here it is google.com.'],
  ping: ['ping google.com', 'ping needs a host; here it is google.com.'],
};

export type TermResult = { command: TermCommand; note?: string } | { error: string };

// What the practice prompt shows for a typed command.
export function runCommand(input: string): TermResult {
  const typed = input.trim().toLowerCase().replace(/\s+/g, ' ').replace(/^c:\\>\s*/, '');
  if (!typed) return { error: 'Type a command, or tap one below.' };
  const exact = TERMINAL.find((c) => c.cmd === typed);
  if (exact) return { command: exact };
  const alias = LINUX[typed];
  if (alias) return { command: TERMINAL.find((c) => c.cmd === alias[0])!, note: alias[1] };
  const word = typed.split(' ')[0];
  if (['ping', 'tracert', 'nslookup', 'traceroute'].includes(word)) {
    return { error: `This practice prompt knows only a few hosts. Try ${TERMINAL.filter((c) => c.cmd.startsWith(word === 'traceroute' ? 'tracert' : word)).map((c) => c.cmd).join(', ')}.` };
  }
  if (word === 'ipconfig') return { error: 'Try ipconfig, ipconfig /all or ipconfig /flushdns. (/release and /renew change the address, so they are not run here.)' };
  return { error: `'${word}' is not recognized as an internal or external command. Try one of the commands below.` };
}

export const FIX_NET_TASKS: LabDrillItem[] = [
  { prompt: 'ping 8.8.8.8 works, but no website opens by name.', options: ['nslookup google.com', 'ipconfig /release', 'arp -a', 'hostname'], answer: 'nslookup google.com', why: 'The internet works by IP, so names are failing: a DNS problem. Check it with nslookup, then fix the DNS setting or flush the cache.' },
  { prompt: 'ipconfig shows the address 169.254.10.5.', options: ['ipconfig /renew', 'ipconfig /flushdns', 'tracert google.com', 'netstat -an'], answer: 'ipconfig /renew', why: '169.254.x.x (APIPA) means DHCP did not answer. Check the cable and switch, then ask for an address again with /renew.' },
  { prompt: 'Find at which router the packets stop on the way to a site.', options: ['ping', 'tracert', 'nslookup', 'getmac'], answer: 'tracert', why: 'tracert lists every hop; the last one that answers shows where the path breaks.' },
  { prompt: 'Find this PC\u2019s own MAC address with its IP details.', options: ['arp -a', 'ipconfig /all', 'ping 127.0.0.1', 'nslookup'], answer: 'ipconfig /all', why: '"Physical Address" in ipconfig /all is your MAC (getmac shows it too). arp -a shows other devices\u2019 MACs.' },
  { prompt: 'Check that this PC\u2019s own TCP/IP software works, before anything else.', options: ['ping 127.0.0.1', 'ping 192.168.1.1', 'tracert', 'hostname'], answer: 'ping 127.0.0.1', why: 'The loopback address tests the PC itself. Order: 127.0.0.1 → own IP → gateway → outside IP → a name.' },
  { prompt: 'A site moved to a new server, but this PC still goes to the old address.', options: ['ipconfig /flushdns', 'ipconfig /renew', 'arp -a', 'ping -t'], answer: 'ipconfig /flushdns', why: 'The old answer is saved in the DNS cache; /flushdns clears it.' },
  { prompt: 'Which programs are listening on which ports?', options: ['netstat -ano', 'arp -a', 'tracert', 'ipconfig'], answer: 'netstat -ano', why: 'netstat lists connections and listening ports; -o adds the PID of the program using each one.' },
  { prompt: 'Find the MAC address of the gateway router.', options: ['getmac', 'arp -a', 'hostname', 'nslookup'], answer: 'arp -a', why: 'arp -a shows the IP-to-MAC table this PC has learnt, including the gateway\u2019s.' },
  { prompt: 'Is the printer at 192.168.1.40 switched on and reachable?', options: ['ping 192.168.1.40', 'nslookup 192.168.1.40', 'getmac', 'ipconfig /all'], answer: 'ping 192.168.1.40', why: 'ping asks "are you there?"; a reply means the printer is on and reachable.' },
  { prompt: 'Watch a loose cable: keep pinging until you press Ctrl + C.', options: ['ping -t', 'ping -n 4', 'tracert', 'pathping'], answer: 'ping -t', why: 'ping -t keeps going until stopped; replies turning into timeouts show when the cable moves.' },
  { prompt: 'Measure packet loss at each router on the way.', options: ['tracert', 'pathping', 'netstat', 'ping -t'], answer: 'pathping', why: 'pathping traces the route like tracert, then measures loss at every hop.' },
  { prompt: 'ping 127.0.0.1 fails.', options: ['The PC\u2019s TCP/IP software', 'The DNS server', 'The ISP line', 'The website'], answer: 'The PC\u2019s TCP/IP software', why: 'Loopback never leaves the PC, so the network stack on the PC itself is faulty.' },
];
