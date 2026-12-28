# Source for networking-3.json / .sql. Run: python3 supabase/question-banks/networking-3.src.py
# "Networking and Internet – Practice Set 3 (100 Questions)": 100 new questions spread over the ten networking
# topics set up in migration 0067, checked against every question already in the repo (all banks, past-paper
# sets, scenarios, note quizzes and VInotes) so that no concept is asked again with the same answer.
#
# Each item: (topic, subtopic, difficulty 1-4, importance H/M/L, stem, right answer, [three wrong answers],
#             explanation, reference or '').
# Subtopic, importance and reference are review metadata only (kept in networking-3.meta.json).
import json, os, random

Q = [
# ======================================================================== network-basics (12)
('network-basics', 'Purpose', 1, 'H', 'Using one printer from every computer in a lab is an example of which benefit of a network?', 'Resource sharing', ['Data encryption', 'Faster processors', 'Virus protection'], 'Networks let many users share hardware such as printers and scanners, and one internet line, instead of buying one for each computer.', ''),
('network-basics', 'Network types', 1, 'H', 'A network that links the branch offices of a bank across one city is best called a:', 'MAN', ['PAN', 'LAN', 'SAN'], 'A Metropolitan Area Network covers a city. A LAN covers a building or campus; a PAN covers a few metres around one person.', ''),
('network-basics', 'Network types', 2, 'M', 'Which network type joins a smartwatch, a phone and wireless earbuds around one person?', 'PAN', ['MAN', 'WAN', 'CAN'], 'A Personal Area Network spans a few metres, usually over Bluetooth or USB.', ''),
('network-basics', 'Topologies', 2, 'H', 'In a ring topology, how many neighbours is each computer directly joined to?', 'Two', ['One', 'Three', 'All the others'], 'Each node in a ring connects to the node before it and the node after it, closing a loop.', ''),
('network-basics', 'Topologies', 2, 'M', 'Which topology is easiest to troubleshoot because each computer has its own cable to a central device?', 'Star', ['Bus', 'Ring', 'Mesh'], 'In a star, a faulty cable affects only one computer and the central switch shows which port has a problem.', ''),
('network-basics', 'Topologies', 2, 'M', 'Which topology uses the least amount of cable?', 'Bus', ['Star', 'Mesh', 'Tree'], 'All computers share one backbone cable in a bus, so it needs the least cable. A full mesh needs the most.', ''),
('network-basics', 'Topologies', 3, 'M', 'A network has a few main sites joined to each other, plus some extra links for backup, but not every site is joined to every other. This is a:', 'Partial mesh', ['Full mesh', 'Bus', 'Pure star'], 'A partial mesh gives redundancy on the important paths without the cost of joining every pair of nodes.', ''),
('network-basics', 'Models', 2, 'M', 'Which is an advantage of a client-server network over a peer-to-peer network?', 'Central backup and security control', ['No server hardware is needed', 'It is cheaper for two computers', 'Each user manages their own shares'], 'A dedicated server keeps files, user accounts and backups in one place, so security is easier to manage. Peer-to-peer is cheaper but decentralised.', ''),
('network-basics', 'Terms', 2, 'M', 'Any device with an address on a network, such as a computer, printer or phone, is called a:', 'Node', ['Hub', 'Protocol', 'Topology'], 'A node is any addressable device on the network. A host is a node that sends or receives user data, such as a PC or server.', ''),
('network-basics', 'Models', 1, 'H', 'In a client-server network, a computer that asks the server for files or services is called a:', 'Client', ['Host server', 'Router', 'Terminator'], 'Clients request services; the server provides them. In peer-to-peer, every computer is both client and server.', ''),
('network-basics', 'Ethernet', 3, 'M', 'Who is credited with inventing Ethernet in 1973?', 'Robert Metcalfe', ['Tim Berners-Lee', 'Vint Cerf', 'Ray Tomlinson'], 'Robert Metcalfe and David Boggs developed Ethernet at Xerox PARC. Berners-Lee invented the WWW; Cerf co-designed TCP/IP; Tomlinson sent the first network email.', ''),
('network-basics', 'Token ring', 3, 'L', 'Which IEEE standard defines Token Ring networks?', '802.5', ['802.3', '802.11', '802.15'], 'IEEE 802.5 is Token Ring. 802.3 is Ethernet, 802.11 is Wi-Fi and 802.15 covers personal area networks such as Bluetooth.', 'IEEE 802.5'),

# ======================================================================== transmission-media (11)
('transmission-media', 'Wireless media', 2, 'M', 'Which wireless medium can pass through the walls of a building?', 'Radio waves', ['Infrared', 'Visible light (Li-Fi)', 'Laser beams'], 'Radio waves (used by Wi-Fi and mobile phones) pass through walls. Infrared and visible light are blocked by solid objects.', ''),
('transmission-media', 'Twisted pair', 1, 'H', 'How many wires are there in a standard Cat 5e or Cat 6 LAN cable?', '8', ['2', '4', '6'], 'A LAN cable has four twisted pairs, so eight wires, ending in an 8-pin RJ-45 plug.', ''),
('transmission-media', 'Twisted pair', 2, 'M', 'What extra protection does STP cable have that UTP does not?', 'A metal foil or braided shield', ['A glass core', 'A centre copper rod', 'A rubber outer cover'], 'Shielded Twisted Pair wraps the pairs in foil or braid to block electromagnetic interference. UTP has no shield.', ''),
('transmission-media', 'Coaxial', 2, 'M', 'Which coaxial cable is commonly used today for a satellite dish (DTH) and cable TV connection?', 'RG-6', ['RG-58', 'Cat 6', 'RG-8'], 'RG-6 is a 75-ohm coax with low loss at high frequencies, used for DTH dishes, cable TV and cable broadband. RG-58 (50 ohm) was used for thin Ethernet.', ''),
('transmission-media', 'Fibre', 2, 'M', 'In an optical fibre, what is the glass layer that surrounds the core called?', 'Cladding', ['Buffer', 'Shield braid', 'Dielectric'], 'The cladding has a lower refractive index than the core, so it reflects light back into the core. A buffer coating and jacket protect it from outside.', ''),
('transmission-media', 'Fibre', 3, 'M', 'Permanently joining two optical fibres end to end by melting them together with an electric arc is called:', 'Fusion splicing', ['Crimping', 'Punching down', 'Soldering'], 'A fusion splicer aligns two fibre ends and fuses them with an arc, giving a very low-loss joint. Crimping and punch-down are for copper cables.', ''),
('transmission-media', 'Fibre', 2, 'M', 'Why is optical fibre used near heavy electric motors in a workshop?', 'It is not affected by electrical interference', ['It is cheaper than copper', 'It is easier to crimp', 'It carries electricity to the motors'], 'Fibre carries light, so electromagnetic interference from motors and power lines does not disturb the signal.', ''),
('transmission-media', 'Twisted pair', 2, 'M', 'Which twisted pair category is called "enhanced" and is commonly used for gigabit Ethernet in labs?', 'Cat 5e', ['Cat 3', 'Cat 5', 'Cat 4'], 'Cat 5e (enhanced) has tighter crosstalk limits than Cat 5 and supports 1000BASE-T up to 100 m.', 'ANSI/TIA-568'),
('transmission-media', 'Wireless media', 3, 'M', 'Which wireless medium does a DTH television dish receive its signal through?', 'Satellite microwave', ['Infrared', 'Bluetooth', 'Li-Fi'], 'DTH dishes receive microwave signals sent down from geostationary satellites. Satellite links are unguided media.', ''),
('transmission-media', 'Signals', 3, 'M', 'Signal from one pair of wires leaking into a nearby pair in the same cable is called:', 'Crosstalk', ['Attenuation', 'Latency', 'Jitter'], 'Crosstalk is interference between neighbouring pairs. Twisting the pairs reduces it. Attenuation is loss of signal strength with distance.', ''),
('transmission-media', 'Signals', 3, 'M', 'The number of signal changes per second on a line is measured in:', 'Baud', ['Bytes', 'Hertz of the CPU', 'Pixels'], 'Baud rate counts signal changes (symbols) per second. Bit rate counts bits per second; one symbol can carry more than one bit.', ''),

# ======================================================================== devices (10)
('devices', 'Hub', 2, 'M', 'Which type of hub strengthens (amplifies) the signal before sending it out to all ports?', 'Active hub', ['Passive hub', 'Intelligent router', 'Patch panel'], 'An active hub needs power and regenerates the signal. A passive hub only connects the cables without amplifying.', ''),
('devices', 'PoE', 2, 'M', 'A switch that sends electric power along the network cable to IP cameras and access points is called a:', 'PoE switch', ['Unmanaged hub', 'Media converter', 'Repeater'], 'Power over Ethernet (IEEE 802.3af/at) carries power and data on the same cable, so cameras and APs need no separate power point.', 'IEEE 802.3af'),
('devices', 'Hub', 2, 'M', 'Why is a hub slower than a switch when many computers send data?', 'All ports share one collision domain', ['It reads IP addresses', 'It encrypts every frame', 'It uses fibre ports only'], 'A hub repeats every signal to every port, so all computers share the bandwidth and collisions grow. Each switch port is its own collision domain.', ''),
('devices', 'Switch', 3, 'M', 'A 24-port switch has how many collision domains?', '24', ['1', '2', '12'], 'Each switch port is its own collision domain. All ports of a hub share one collision domain.', ''),
('devices', 'Switch', 3, 'M', 'The port on a switch used to connect it to another switch or router higher up in the network is the:', 'Uplink port', ['Console port', 'Serial port', 'USB port'], 'An uplink port joins a switch to the next level of the network. The console port is for setting up the device with a rollover cable.', ''),
('devices', 'Bridge', 3, 'M', 'Compared with a hub, a bridge between two LAN segments:', 'Forwards a frame only if its destination is on the other segment', ['Repeats every signal to both segments', 'Translates between different protocols', 'Assigns IP addresses to both segments'], 'A bridge learns MAC addresses and filters traffic, so local frames stay on their own segment. A hub repeats everything.', ''),
('devices', 'Modem', 2, 'M', 'Modem is short for:', 'Modulator-demodulator', ['Mode emulator', 'Modern demand', 'Mobile data emitter'], 'A modem modulates digital data into analog line signals and demodulates them back, for telephone lines, DSL or cable.', ''),
('devices', 'Router', 2, 'M', 'A typical home Wi-Fi router box usually combines which devices in one?', 'Router, switch and wireless access point', ['Hub, repeater and modem only', 'Firewall and printer', 'Bridge and gateway only'], 'A home router combines routing, a small switch for wired ports, an access point for Wi-Fi, and often a modem and firewall.', ''),
('devices', 'Layer 3 switch', 4, 'L', 'A switch that can also route traffic between VLANs is called a:', 'Layer 3 switch', ['Passive hub', 'Unmanaged switch', 'Repeater'], 'A Layer 3 (multilayer) switch adds routing by IP address to normal switching, so it can pass traffic between VLANs at high speed.', ''),
('devices', 'Router', 3, 'M', 'Which address does a router read to decide where to send a packet?', 'Destination IP address', ['Source MAC address', 'Port number of the switch', 'Computer name'], 'A router looks up the destination IP address in its routing table. A switch reads destination MAC addresses.', ''),

# ======================================================================== osi-tcpip (9)
('osi-tcpip', 'OSI basics', 1, 'H', 'What does OSI stand for?', 'Open Systems Interconnection', ['Open Software Interface', 'Optical System Interconnect', 'Online Service Integration'], 'OSI is the Open Systems Interconnection reference model, published by ISO.', 'ISO/IEC 7498-1'),
('osi-tcpip', 'Data units', 2, 'M', 'At the Physical layer, data travels as:', 'Bits', ['Frames', 'Packets', 'Segments'], 'The Physical layer sends raw bits as electrical, light or radio signals. Frames belong to the Data link layer.', ''),
('osi-tcpip', 'TCP/IP model', 3, 'M', 'In the TCP/IP model, at which layer do port numbers work?', 'Transport layer', ['Internet layer', 'Network access layer', 'Application layer'], 'Port numbers in the TCP and UDP headers identify the program, so they belong to the Transport layer. IP addresses belong to the Internet layer.', ''),
('osi-tcpip', 'Multiplexing', 3, 'M', 'Sending several signals over one link at the same time, for example many phone calls on one fibre, is called:', 'Multiplexing', ['Encapsulation', 'Attenuation', 'Fragmentation'], 'Multiplexing shares one channel among several signals, by time slots (TDM), frequency (FDM) or light wavelength (WDM).', ''),
('osi-tcpip', 'OSI layers', 3, 'M', 'Logging in and keeping a dialogue open between two programs, with checkpoints, belongs to which OSI layer number?', 'Layer 5', ['Layer 3', 'Layer 4', 'Layer 6'], 'Layer 5 is the Session layer. Layer 4 is Transport and Layer 6 is Presentation.', ''),
('osi-tcpip', 'Performance', 2, 'M', 'The actual amount of data delivered per second, which is often lower than the link bandwidth, is called:', 'Throughput', ['Latency', 'Jitter', 'Baud'], 'Bandwidth is the most a link can carry; throughput is what is actually achieved after delays, errors and overhead.', ''),
('osi-tcpip', 'IP', 3, 'M', 'IP itself is described as a connectionless, best-effort protocol. This means:', 'It does not guarantee delivery; TCP adds reliability above it', ['It sets up a circuit before sending', 'It encrypts every packet', 'It works only on wireless links'], 'IP sends each packet on its own with no delivery guarantee. TCP, at the Transport layer, adds acknowledgements and resends.', 'RFC 791'),
('osi-tcpip', 'TCP/IP model', 3, 'M', 'The Application layer of the TCP/IP model does the work of which OSI layers?', 'Session, Presentation and Application', ['Transport and Network', 'Physical and Data link', 'Network only'], 'The top TCP/IP layer covers OSI Layers 5, 6 and 7. TCP/IP Transport = OSI Transport; Internet = OSI Network; Network access = OSI Physical and Data link.', 'RFC 1122'),
('osi-tcpip', 'TCP/IP model', 2, 'M', 'HTTP, FTP and SMTP belong to which layer of the TCP/IP model?', 'Application layer', ['Transport layer', 'Internet layer', 'Network access layer'], 'These protocols serve programs directly, so they sit in the Application layer. TCP and UDP are Transport; IP is Internet.', ''),

# ======================================================================== protocols-ports (10)
('protocols-ports', 'Ports', 2, 'M', 'Which port number is commonly used as an alternative port for web servers during testing?', '8080', ['21', '110', '161'], '8080 is a popular alternative HTTP port for test and proxy servers. 21 is FTP control, 110 POP3 and 161 SNMP.', ''),
('protocols-ports', 'Ports', 3, 'M', 'Which port does a mail program normally use to submit outgoing mail to its server with login?', '587', ['25', '110', '143'], 'Port 587 is the mail submission port for clients, with authentication. Port 25 is mainly for server-to-server SMTP.', 'RFC 6409'),
('protocols-ports', 'Ports', 3, 'M', 'Which port does Windows file sharing (SMB) use over TCP/IP?', '445', ['80', '23', '993'], 'Modern SMB runs directly over TCP port 445. Blocking 445 from the internet is a common firewall rule.', 'IANA'),
('protocols-ports', 'Ports', 3, 'M', 'The MySQL database server listens on which port by default?', '3306', ['1433', '5432', '8080'], 'MySQL uses 3306. Microsoft SQL Server uses 1433 and PostgreSQL uses 5432.', ''),
('protocols-ports', 'Ports', 4, 'L', 'Temporary port numbers that a client picks for its side of a connection come from which range?', '49152 to 65535', ['0 to 1023', '1024 to 4096', '80 to 443'], 'The dynamic (ephemeral) range is 49152-65535. 0-1023 are well-known ports for servers.', 'IANA'),
('protocols-ports', 'Protocols', 3, 'M', 'TFTP, used to copy files to routers and switches, runs over which transport protocol?', 'UDP', ['TCP', 'ICMP', 'ARP'], 'Trivial FTP uses UDP port 69 and has no login. Normal FTP uses TCP ports 20 and 21.', 'RFC 1350'),
('protocols-ports', 'Protocols', 3, 'M', "PPP can check a user's login with which authentication protocol that never sends the password itself?", 'CHAP', ['PAP', 'FTP', 'SNMP'], 'CHAP sends a challenge and checks a hashed reply, so the password does not cross the line. PAP sends the password in plain text.', 'RFC 1994'),
('protocols-ports', 'Protocols', 4, 'L', 'Which feature lets a lab computer start up and load its operating system from a server over the network?', 'PXE boot', ['ARP cache', 'NAT', 'SNMP trap'], 'The Preboot Execution Environment (PXE) uses DHCP and TFTP to load a boot image over the network.', ''),
('protocols-ports', 'TCP', 3, 'M', 'Which flag does TCP use to close a connection normally?', 'FIN', ['SYN', 'URG', 'PSH'], 'FIN (finish) tells the other side there is no more data. SYN opens a connection; RST aborts one.', 'RFC 9293'),
('protocols-ports', 'HTTP', 2, 'M', 'Which HTTP status code means the request succeeded?', '200', ['301', '404', '500'], '200 OK means success. 301 is a permanent redirect, 404 is not found and 500 is a server error.', 'RFC 9110'),

# ======================================================================== ip-addressing (11)
('ip-addressing', 'IPv4', 1, 'H', 'How many octets (groups of 8 bits) make up an IPv4 address?', '4', ['2', '6', '8'], 'An IPv4 address has 32 bits written as four octets, for example 172.16.5.1.', ''),
('ip-addressing', 'Classes', 2, 'H', 'The IP address 150.20.10.5 belongs to which class?', 'Class B', ['Class A', 'Class C', 'Class D'], 'Class B first octets run from 128 to 191. 150 is in that range.', ''),
('ip-addressing', 'Classes', 2, 'M', 'What is the default subnet mask of a Class A network?', '255.0.0.0', ['255.255.0.0', '255.255.255.0', '255.255.255.255'], 'Class A uses /8 (255.0.0.0), Class B /16 (255.255.0.0) and Class C /24 (255.255.255.0).', ''),
('ip-addressing', 'Private', 2, 'H', 'Which private IPv4 range belongs to Class A?', '10.0.0.0 to 10.255.255.255', ['172.16.0.0 to 172.31.255.255', '192.168.0.0 to 192.168.255.255', '127.0.0.0 to 127.255.255.255'], 'RFC 1918 sets aside 10.0.0.0/8 (Class A), 172.16.0.0/12 (Class B) and 192.168.0.0/16 (Class C). 127.x.x.x is loopback.', 'RFC 1918'),
('ip-addressing', 'Classes', 2, 'M', 'The first octet of a Class C IPv4 address lies in which range?', '192 to 223', ['128 to 191', '1 to 126', '224 to 239'], 'Class C runs from 192 to 223 with a default /24 mask. 128-191 is Class B and 224-239 is Class D.', ''),
('ip-addressing', 'Subnetting', 3, 'M', 'How many usable host addresses are in a /29 subnet?', '6', ['8', '14', '30'], 'A /29 leaves 3 host bits: 2^3 = 8 addresses, minus the network and broadcast addresses = 6 usable hosts.', ''),
('ip-addressing', 'Subnet mask', 2, 'M', 'What is the job of a subnet mask?', 'To show which part of an IP address is the network and which is the host', ['To hide the IP address from hackers', 'To change the IP address into a MAC address', 'To give the computer a name'], 'The 1-bits of the mask mark the network part and the 0-bits mark the host part. The computer uses it to decide whether a destination is local.', ''),
('ip-addressing', 'Subnetting', 4, 'M', 'Which subnet mask gives exactly 30 usable hosts per subnet?', '255.255.255.224', ['255.255.255.192', '255.255.255.240', '255.255.255.248'], '255.255.255.224 is /27: 5 host bits, 2^5 - 2 = 30 hosts. /26 gives 62, /28 gives 14 and /29 gives 6.', ''),
('ip-addressing', 'Binary', 3, 'M', 'What is the decimal value of the binary octet 11111111?', '255', ['127', '256', '511'], '128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255, the largest value one octet can hold.', ''),
('ip-addressing', 'IPv6', 2, 'M', 'How many groups of hexadecimal digits are there in a full IPv6 address?', '8', ['4', '6', '16'], 'An IPv6 address has 8 groups of 16 bits each (8 x 16 = 128 bits), separated by colons.', 'RFC 4291'),
('ip-addressing', 'IPv6', 4, 'L', 'An IPv6 address shared by several servers, where a packet goes to the nearest one, is called:', 'Anycast', ['Broadcast', 'Loopback', 'Link-local'], 'Anycast delivers to the nearest of several hosts with the same address. IPv6 has unicast, multicast and anycast, but no broadcast.', 'RFC 4291'),

# ======================================================================== wireless-mobile (10)
('wireless-mobile', 'Wi-Fi standards', 2, 'M', 'Wi-Fi 5 is the marketing name of which IEEE standard?', '802.11ac', ['802.11n', '802.11ax', '802.11g'], 'Wi-Fi 4 = 802.11n, Wi-Fi 5 = 802.11ac, Wi-Fi 6 = 802.11ax.', 'Wi-Fi Alliance'),
('wireless-mobile', 'Wi-Fi standards', 3, 'M', 'What is the top speed of the 802.11g Wi-Fi standard?', '54 Mbps', ['11 Mbps', '300 Mbps', '1 Gbps'], '802.11g (2003) gives up to 54 Mbps in the 2.4 GHz band. 802.11b gave 11 Mbps.', ''),
('wireless-mobile', 'Security', 2, 'H', 'Which encryption does WPA2 use to protect a Wi-Fi network?', 'AES', ['WEP', 'MD5', 'DES only'], 'WPA2 uses AES with CCMP. The older WEP used the weak RC4 cipher and can be cracked quickly.', ''),
('wireless-mobile', 'Wi-Fi standards', 2, 'M', 'Wi-Fi 4 is the name given to which IEEE standard?', '802.11n', ['802.11b', '802.11ac', '802.11ax'], 'Wi-Fi 4 = 802.11n (2009), the first to use MIMO. Wi-Fi 5 = 802.11ac and Wi-Fi 6 = 802.11ax.', 'Wi-Fi Alliance'),
('wireless-mobile', 'Bluetooth', 3, 'M', 'Bluetooth is based on which IEEE standard?', '802.15.1', ['802.3', '802.11', '802.16'], 'IEEE 802.15.1 is Bluetooth (personal area networks). 802.16 is WiMAX.', 'IEEE 802.15.1'),
('wireless-mobile', 'NFC', 2, 'M', 'Tap-to-pay with a phone at a shop counter uses which very short-range technology?', 'NFC', ['Wi-Fi', 'GPS', 'LTE'], 'Near Field Communication works over about 4 cm, which makes it suitable for contactless payment and quick pairing.', ''),
('wireless-mobile', 'Mobile generations', 2, 'M', 'Which mobile generation first brought SMS text messages?', '2G', ['1G', '3G', '4G'], '1G was analog voice only. 2G (GSM) was digital and added SMS. 3G brought mobile internet and 4G brought LTE.', ''),
('wireless-mobile', 'Mobile generations', 3, 'M', 'In which month and year was 5G service launched in India?', 'October 2022', ['August 2019', 'January 2021', 'March 2024'], '5G services were launched in India on 1 October 2022.', ''),
('wireless-mobile', 'Mobile terms', 2, 'M', 'Which card in a GSM phone identifies the subscriber to the mobile network?', 'SIM card', ['SD card', 'NIC card', 'Smart TV card'], 'The SIM (Subscriber Identity Module) holds the subscriber identity and keys. The IMEI identifies the handset itself.', ''),
('wireless-mobile', 'Wi-Fi terms', 2, 'M', 'A café gives free internet to customers over Wi-Fi. The area covered is called a:', 'Wi-Fi hotspot', ['Piconet', 'Firewall', 'Leased line'], 'A hotspot is a place where Wi-Fi internet access is offered, often in cafés, stations and airports.', ''),

# ======================================================================== commands-troubleshooting (10)
('commands-troubleshooting', 'Commands', 2, 'M', 'Which Windows command lists the folders that this computer is sharing on the network?', 'net share', ['net use', 'ipconfig /all', 'getmac'], 'net share lists (or creates) shares on this PC. net use connects to shares on other PCs.', ''),
('commands-troubleshooting', 'Commands', 2, 'M', 'Which Windows command maps the shared folder \\\\LAB1\\Data to drive Z:?', 'net use Z: \\\\LAB1\\Data', ['net share Z: \\\\LAB1\\Data', 'map Z: LAB1 Data', 'ipconfig Z: \\\\LAB1\\Data'], 'net use connects a drive letter to a shared folder. net share lists or creates shares on this computer.', ''),
('commands-troubleshooting', 'Commands', 2, 'M', 'By default, how many echo requests does the Windows ping command send?', '4', ['1', '10', 'Unlimited until stopped'], 'Windows ping sends 4 requests unless -n or -t is given. Linux ping keeps going until Ctrl + C is pressed.', ''),
('commands-troubleshooting', 'Commands', 3, 'M', 'Which Windows command shows the DNS names and addresses the computer has cached?', 'ipconfig /displaydns', ['ipconfig /flushdns', 'ipconfig /release', 'netstat -r'], '/displaydns shows the DNS cache; /flushdns empties it.', ''),
('commands-troubleshooting', 'Commands', 3, 'M', "Which Windows command prints the computer's routing table?", 'route print', ['tracert', 'arp -a', 'hostname'], 'route print (or netstat -r) shows the routing table, including the default route through the gateway.', ''),
('commands-troubleshooting', 'Linux', 3, 'M', 'On Linux, which option makes ping stop after sending 5 packets?', 'ping -c 5', ['ping -n 5', 'ping -t 5', 'ping -s 5'], 'Linux uses -c for count. Windows uses -n for count, and -t to ping until stopped.', ''),
('commands-troubleshooting', 'Troubleshooting', 2, 'H', 'A computer cannot reach anything on the network. What should normally be checked first?', 'The cable and the link light', ['The DNS server settings', 'The website certificate', 'The browser history'], 'Troubleshooting starts at the Physical layer: is the cable plugged in and is the link light on? Then check IP settings, gateway and DNS.', ''),
('commands-troubleshooting', 'Troubleshooting', 3, 'M', 'ping 127.0.0.1 fails on a computer. What does this point to?', 'The TCP/IP software on that computer is faulty', ['The internet line is down', 'The DNS server is wrong', 'The router is switched off'], 'The loopback test never leaves the computer, so a failure means the local TCP/IP stack itself has a problem.', ''),
('commands-troubleshooting', 'Troubleshooting', 3, 'M', 'Ping replies show "Destination host unreachable". What does this usually mean?', 'No route to that network was found', ['The host replied too slowly', 'The DNS name is misspelt', 'The cable is too long'], 'Unreachable means a router or the local computer had no path to the destination. "Request timed out" means no reply came back in time.', ''),
('commands-troubleshooting', 'Commands', 3, 'M', 'Which ping option in Windows also tries to find the host name of the IP address being pinged?', 'ping -a', ['ping -t', 'ping -n', 'ping -l'], '-a resolves the address to a name. -t pings until stopped, -n sets the count and -l sets the packet size.', ''),

# ======================================================================== internet (8)
('internet', 'WWW', 2, 'M', 'At which research centre was the World Wide Web invented?', 'CERN', ['NASA', 'Bell Labs', 'Xerox PARC'], 'Tim Berners-Lee invented the WWW at CERN, near Geneva in Switzerland, in 1989-1990.', 'CERN'),
('internet', 'URL', 2, 'M', 'In the URL https://www.india.gov.in/index.html, what is www.india.gov.in?', 'The domain (host) name', ['The protocol', 'The file path', 'The port number'], 'A URL has a scheme (https), a host or domain name, an optional port and a path (/index.html).', ''),
('internet', 'Domains', 2, 'M', 'Which top-level domain is used by educational institutions in India?', '.ac.in', ['.gov.in', '.org.in', '.co.in'], '.ac.in is for academic institutions, .gov.in for government, .co.in for companies and .org.in for organisations.', ''),
('internet', 'Connection types', 2, 'M', 'Which type of internet connection uses a fibre cable all the way to the user premises?', 'FTTH', ['Dial-up', 'ADSL', 'ISDN'], 'Fibre To The Home brings optical fibre right into the house, giving very high speeds. Dial-up, ADSL and ISDN use telephone copper.', ''),
('internet', 'Search engines', 1, 'H', 'Which of these is a search engine made by Microsoft?', 'Bing', ['Edge', 'Outlook', 'Teams'], "Bing is Microsoft's search engine. Edge is its web browser, Outlook its email program and Teams its meeting app.", ''),
('internet', 'Browsers', 2, 'M', 'Which keyboard shortcut reloads (refreshes) the current page in most browsers?', 'F5', ['F2', 'F7', 'F11'], 'F5 or Ctrl + R reloads the page. F11 switches full-screen mode.', ''),
('internet', 'Browsers', 2, 'M', 'Which keyboard shortcut moves the cursor to the address bar of a browser?', 'Ctrl + L', ['Ctrl + T', 'Ctrl + H', 'Ctrl + D'], 'Ctrl + L (or Alt + D, or F6) selects the address bar. Ctrl + T opens a tab, Ctrl + H history and Ctrl + D bookmarks the page.', ''),
('internet', 'History', 3, 'L', 'In which year did the World Wide Web become free for everyone to use, when CERN put its software in the public domain?', '1993', ['1983', '1989', '2000'], 'On 30 April 1993 CERN released the WWW software royalty-free, which helped the web spread quickly.', 'CERN'),

# ======================================================================== email-communication (9)
('email-communication', 'Email basics', 1, 'H', 'In the email address meena@iti.gov.in, what is "meena"?', 'The user name', ['The domain name', 'The mail server port', 'The protocol'], 'The part before @ is the user name (mailbox). The part after @ is the domain of the mail server.', ''),
('email-communication', 'Email folders', 1, 'H', 'In which folder are newly received emails shown?', 'Inbox', ['Outbox', 'Drafts', 'Sent'], 'The Inbox holds received mail. Outbox holds mail waiting to go; Sent keeps copies of sent mail.', ''),
('email-communication', 'Email actions', 2, 'M', 'Which email option sends a reply only to the person who wrote the message?', 'Reply', ['Reply All', 'Forward', 'CC'], 'Reply goes only to the sender. Reply All also goes to everyone in To and CC; Forward sends the message to a new person.', ''),
('email-communication', 'Email folders', 2, 'M', 'Where does an email go if it cannot be sent at once because the computer is offline?', 'Outbox', ['Inbox', 'Spam', 'Archive'], 'The Outbox holds messages waiting to be sent. They move to Sent once delivered to the mail server.', ''),
('email-communication', 'Spam', 2, 'H', 'Unwanted bulk email sent to many people, usually advertising, is called:', 'Spam', ['A draft', 'A signature', 'An attachment'], 'Spam is unsolicited bulk email. Mail services filter it into a Spam or Junk folder.', ''),
('email-communication', 'Safety', 2, 'H', 'An email asking you to click a link and "verify your bank password" is most likely:', 'Phishing', ['Netiquette', 'Webmail', 'MIME'], 'Phishing emails pretend to be a trusted body to steal passwords or money. Banks never ask for passwords by email.', ''),
('email-communication', 'Email features', 2, 'M', 'Which email feature automatically replies to every message while you are on leave?', 'Vacation responder (out-of-office reply)', ['Spam filter', 'Blind carbon copy', 'Read receipt'], 'An auto-reply or vacation responder sends a set message to people who write while you are away.', ''),
('email-communication', 'Online tools', 2, 'M', 'Google Meet and Microsoft Teams are examples of:', 'Video conferencing tools', ['Web browsers', 'Search engines', 'Email protocols'], 'Video conferencing tools let people hold live meetings with audio, video and screen sharing over the internet.', ''),
('email-communication', 'Government services', 3, 'M', 'BHIM is a Government of India app used for:', 'UPI payments', ['Storing documents', 'Booking train tickets', 'Filing income tax only'], 'BHIM (Bharat Interface for Money) is NPCI\'s UPI app for sending and receiving money. DigiLocker stores documents.', ''),
]

N_EXPECTED = 100
assert len(Q) == N_EXPECTED, len(Q)
TOPICS = ('network-basics', 'transmission-media', 'devices', 'osi-tcpip', 'protocols-ports', 'ip-addressing',
          'wireless-mobile', 'commands-troubleshooting', 'internet', 'email-communication')

rng = random.Random(3100)
positions = [i % 4 for i in range(len(Q))]
rng.shuffle(positions)

out, meta = [], []
for i, (topic, sub, diff, imp, stem, right, wrong, why, ref) in enumerate(Q):
    assert topic in TOPICS, stem
    assert len(wrong) == 3 and right not in wrong and len(set(wrong)) == 3, stem
    assert diff in (1, 2, 3, 4) and imp in ('H', 'M', 'L'), stem
    pos = positions[i]
    opts = wrong[:pos] + [right] + wrong[pos:]
    expl = why + (f' (Ref: {ref})' if ref else '')
    out.append({
        'subject': 'networking', 'topic': topic, 'stem_en': stem,
        'options': [{'key': k, 'en': o} for k, o in zip('ABCD', opts)],
        'correct': 'ABCD'[pos], 'explanation_en': expl, 'marks': 1, 'negative_marks': 0, 'difficulty': diff,
    })
    meta.append({'n': i + 1, 'topic': topic, 'subtopic': sub, 'difficulty': diff,
                 'importance': {'H': 'High', 'M': 'Medium', 'L': 'Low'}[imp], 'reference': ref})

HERE = os.path.dirname(os.path.abspath(__file__))
TITLE = 'Networking and Internet – Practice Set 3 (100 Questions)'
json.dump({'format': 'copa-iti-questions/v1', 'title': TITLE, 'track': 'trade', 'questions': out},
          open(os.path.join(HERE, 'networking-3.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(meta, open(os.path.join(HERE, 'networking-3.meta.json'), 'w'), ensure_ascii=False, indent=1)

# One paper of 100 (under the 200-question limit). Skipped if a paper of that title exists; each question is
# skipped if a published networking question has the same stem.
tpl = open(os.path.join(HERE, 'computer-hardware-3.sql')).read()
head, rest = tpl.split('$j$[', 1)
tail = rest.split(']$j$', 1)[1]
old_title = 'Computer Hardware - Practice Set 3 (All Topics) - 130 Questions'
assert tpl.count(old_title) == 2 and '$j$' not in json.dumps(out)
block = head + '$j$' + json.dumps(out, ensure_ascii=False) + '$j$' + tail
block = block.replace(old_title, TITLE).replace('computer-hardware-3', 'networking-3')
sql = f'-- {TITLE}: {len(out)} questions. Built by networking-3.src.py.\n' + (block.split('\n', 1)[1] if block.startswith('--') else block)
open(os.path.join(HERE, 'networking-3.sql'), 'w').write(sql)
print(len(out), TITLE)
