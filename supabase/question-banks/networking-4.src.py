# Source for networking-4.json / .sql. Run: python3 supabase/question-banks/networking-4.src.py
# "Networking and Internet – Practice Set 4 (60 Questions)": 60 new questions on what OSI layer does each job, the
# order of the layers, TCP and UDP, the sizes of IPv4, IPv6 and MAC addresses, subnet masks and IP classes,
# topologies, transmission modes, and ARP, DHCP and PPP. Checked against every published question in the live
# database (2,625 stems, all subjects) so that no fact is asked again with the same answer.
#
# Each item: (topic, subtopic, difficulty 1-4, importance H/M/L, stem, right answer, [three wrong answers],
#             explanation, reference or '').
# Subtopic, importance and reference are review metadata only (kept in networking-4.meta.json).
import json, os, random

Q = [
# ======================================================================== osi-tcpip: which layer does the job (6)
('osi-tcpip', 'OSI layer jobs', 1, 'H', 'Which OSI layer turns bits into electrical, light or radio signals and defines the cables, connectors and voltages?', 'Physical layer', ['Data link layer', 'Network layer', 'Transport layer'], 'Layer 1, the Physical layer, deals with the raw bit stream: signal levels, timing, pins, cables and connectors.', ''),
('osi-tcpip', 'OSI layer jobs', 2, 'H', 'A Layer 2 switch decides which port to send a frame out of by reading the frame\'s:', 'Destination MAC address', ['Destination IP address', 'Destination port number', 'TTL value'], 'A switch learns which MAC address sits on which port and keeps a MAC address table. IP addresses are read by routers at Layer 3.', ''),
('osi-tcpip', 'OSI layer jobs', 1, 'H', 'At which OSI layer does a router mainly work?', 'Network layer (Layer 3)', ['Data link layer (Layer 2)', 'Physical layer (Layer 1)', 'Session layer (Layer 5)'], 'A router reads the destination IP address and picks the best path from its routing table. Hubs work at Layer 1, switches and bridges at Layer 2.', ''),
('osi-tcpip', 'OSI layer jobs', 2, 'M', 'ICMP, the protocol that ping uses, belongs to which OSI layer?', 'Network layer', ['Transport layer', 'Application layer', 'Data link layer'], 'ICMP is carried inside IP packets and reports problems with IP delivery, so it is a Network layer protocol even though it has no port numbers.', ''),
('osi-tcpip', 'OSI layer jobs', 2, 'M', 'Standard formats such as JPEG, GIF, MPEG and ASCII are linked with which OSI layer?', 'Presentation layer', ['Application layer', 'Session layer', 'Transport layer'], 'Layer 6, the Presentation layer, decides how data is represented, so that both computers read the same format.', ''),
('osi-tcpip', 'OSI layer jobs', 3, 'M', 'RPC and NetBIOS, which keep a conversation open between programs on two computers, are linked with which OSI layer?', 'Session layer', ['Presentation layer', 'Network layer', 'Physical layer'], 'Layer 5, the Session layer, opens, manages and closes dialogues between applications. RPC and NetBIOS sessions are the usual textbook examples.', ''),
# ======================================================================== osi-tcpip: layer order (6)
('osi-tcpip', 'Layer order', 1, 'H', 'In the memory aid "Please Do Not Throw Sausage Pizza Away" for the OSI layers from Layer 1 up, what does the letter S stand for?', 'Session', ['Segment', 'Switch', 'Security'], 'Physical, Data link, Network, Transport, Session, Presentation, Application: the first letters give P D N T S P A.', ''),
('osi-tcpip', 'Layer order', 1, 'H', 'Which OSI layer lies between the Network layer and the Session layer?', 'Transport layer', ['Data link layer', 'Presentation layer', 'Application layer'], 'Layer 3 Network, Layer 4 Transport, Layer 5 Session.', ''),
('osi-tcpip', 'Layer order', 1, 'H', 'The Presentation layer is which layer number in the OSI model?', 'Layer 6', ['Layer 5', 'Layer 7', 'Layer 4'], 'From the bottom: 1 Physical, 2 Data link, 3 Network, 4 Transport, 5 Session, 6 Presentation, 7 Application.', ''),
('osi-tcpip', 'Layer order', 1, 'H', 'The Data link layer is which layer number in the OSI model?', 'Layer 2', ['Layer 1', 'Layer 3', 'Layer 4'], 'The Data link layer sits just above the Physical layer (1) and below the Network layer (3).', ''),
('osi-tcpip', 'Layer order', 1, 'M', 'Which OSI layer is directly below the Application layer?', 'Presentation layer', ['Session layer', 'Transport layer', 'Network layer'], 'Application is Layer 7 and Presentation is Layer 6, just under it.', ''),
('osi-tcpip', 'Layer order', 2, 'H', 'What is the order of the four TCP/IP model layers from the bottom up?', 'Network access, Internet, Transport, Application', ['Internet, Network access, Application, Transport', 'Physical, Network, Session, Application', 'Network access, Transport, Internet, Application'], 'Network access (Link) covers OSI 1-2, Internet matches OSI 3, Transport matches OSI 4, and Application covers OSI 5-7.', ''),
# ======================================================================== protocols-ports: TCP vs UDP (8)
('protocols-ports', 'TCP vs UDP', 2, 'H', 'Which statement about UDP is true?', 'It sends data without setting up a connection first', ['It resends lost data automatically', 'It starts every transfer with a three-way handshake', 'It always delivers data in the order sent'], 'UDP is connectionless: no handshake, no acknowledgements, no resending and no ordering. TCP does all of these.', ''),
('protocols-ports', 'TCP vs UDP', 3, 'M', 'How long is a UDP header?', '8 bytes', ['20 bytes', '40 bytes', '16 bytes'], 'The UDP header has just four 2-byte fields: source port, destination port, length and checksum. A TCP header is at least 20 bytes.', ''),
('protocols-ports', 'TCP vs UDP', 2, 'M', 'A unit of data sent by UDP is usually called a:', 'Datagram', ['Segment', 'Frame', 'Cell'], 'TCP data units are called segments and UDP units are called datagrams. Frames belong to the Data link layer.', ''),
('protocols-ports', 'TCP vs UDP', 2, 'H', 'Which of these normally uses TCP, because every byte must arrive correctly?', 'Downloading a file from a web or FTP server', ['A live voice call over the internet', 'Position updates in an online game', 'A live IPTV broadcast'], 'File transfers and web pages need complete, error-free data, so they use TCP. Live voice, games and live TV prefer UDP\'s low delay.', ''),
('protocols-ports', 'TCP vs UDP', 3, 'H', 'Which feature does TCP have that UDP does not?', 'Acknowledgements and resending of lost data', ['Port numbers for each application', 'A checksum to detect damaged data', 'Source and destination port fields'], 'Both TCP and UDP carry port numbers and a checksum. Only TCP acknowledges data and retransmits what is lost.', ''),
('protocols-ports', 'TCP vs UDP', 2, 'M', 'Which of these protocols runs over UDP?', 'DHCP', ['HTTP', 'SSH', 'SMTP'], 'DHCP uses UDP ports 67 (server) and 68 (client). HTTP, SSH and SMTP all run over TCP.', ''),
('protocols-ports', 'TCP vs UDP', 2, 'M', 'Why do video calls prefer UDP to TCP?', 'Low delay matters more than resending a lost packet', ['UDP encrypts the call', 'UDP guarantees every packet arrives', 'UDP has a larger header with more checks'], 'A resent voice packet would arrive too late to be useful. UDP skips the waiting, and the call simply carries on.', ''),
('protocols-ports', 'TCP vs UDP', 3, 'M', 'Which transport protocol can be used for broadcast and multicast traffic?', 'UDP', ['TCP', 'Both TCP and UDP', 'Neither; only ICMP can'], 'TCP needs a connection between exactly two endpoints, so it cannot broadcast or multicast. UDP can send one datagram to many receivers.', ''),
# ======================================================================== ip-addressing: sizes (8)
('ip-addressing', 'Address sizes', 2, 'H', 'How many bytes long is an IPv6 address?', '16 bytes', ['4 bytes', '8 bytes', '32 bytes'], 'An IPv6 address is 128 bits, which is 16 bytes. An IPv4 address is 32 bits (4 bytes) and a MAC address is 48 bits (6 bytes).', ''),
('ip-addressing', 'Address sizes', 2, 'M', 'In a MAC address, the first 24 bits (the OUI) identify the:', 'Manufacturer of the network card', ['Network the computer is on', 'Country of the computer', 'Logged-in user'], 'The Organizationally Unique Identifier is given to each maker by the IEEE. The last 24 bits are a serial number set by the maker.', ''),
('ip-addressing', 'Address sizes', 1, 'H', 'How many groups are there in a full IPv6 address?', '8', ['4', '6', '16'], 'An IPv6 address is written as eight groups of four hexadecimal digits separated by colons.', ''),
('ip-addressing', 'Address sizes', 2, 'M', 'Each group of an IPv6 address holds how many bits?', '16', ['8', '4', '32'], 'Eight groups of 16 bits make 128 bits. Each group is four hex digits, and each hex digit is 4 bits.', ''),
('ip-addressing', 'Address sizes', 2, 'M', 'About how many addresses can IPv4 provide in total?', 'About 4.3 billion', ['About 65,000', 'About 16.7 million', 'About 340 undecillion'], 'IPv4 has 32 bits, so 2^32 = 4,294,967,296 addresses. The huge number is IPv6\'s 2^128.', ''),
('ip-addressing', 'Address sizes', 2, 'M', 'What is the broadcast MAC address, used to send a frame to every device on a LAN?', 'FF:FF:FF:FF:FF:FF', ['00:00:00:00:00:00', '255.255.255.255', 'FF:FF:00:00:00:00'], 'All 48 bits set to 1 make the MAC broadcast. 255.255.255.255 is the IPv4 broadcast address, not a MAC address.', ''),
('ip-addressing', 'Address sizes', 3, 'M', 'What is the minimum size of an IPv4 header?', '20 bytes', ['8 bytes', '40 bytes', '64 bytes'], 'An IPv4 header without options is 20 bytes and can grow to 60. The IPv6 header is a fixed 40 bytes.', ''),
('ip-addressing', 'Address sizes', 3, 'L', 'An IPv6 network with a /64 prefix leaves how many bits for the interface ID (the host part)?', '64', ['32', '16', '96'], '128 bits in total minus the 64-bit prefix leaves 64 bits to identify each interface. /64 is the standard size of an IPv6 LAN.', ''),
# ======================================================================== ip-addressing: subnet masks and classes (11)
('ip-addressing', 'IP classes', 1, 'H', 'What is the default subnet mask of a Class B network?', '255.255.0.0', ['255.0.0.0', '255.255.255.0', '255.255.255.255'], 'Class A uses 255.0.0.0 (/8), Class B uses 255.255.0.0 (/16) and Class C uses 255.255.255.0 (/24).', ''),
('ip-addressing', 'IP classes', 1, 'H', 'The first octet of a Class C IPv4 address lies in which range?', '192 to 223', ['128 to 191', '224 to 239', '1 to 126'], 'Class A 1-126, Class B 128-191, Class C 192-223, Class D 224-239, Class E 240-255.', ''),
('ip-addressing', 'IP classes', 3, 'M', 'How many usable Class A networks are there?', '126', ['128', '127', '256'], 'The Class A first octet can be 0 to 127, but network 0 is reserved and 127 is kept for loopback, leaving 1 to 126.', ''),
('ip-addressing', 'Subnet masks', 1, 'H', 'How is the subnet mask 255.255.0.0 written in CIDR notation?', '/16', ['/8', '/24', '/12'], 'Two octets of all 1s give 8 + 8 = 16 network bits.', ''),
('ip-addressing', 'Subnet masks', 2, 'H', 'Which subnet mask is written /25?', '255.255.255.128', ['255.255.255.192', '255.255.255.0', '255.255.255.252'], '/25 means 24 bits plus one more bit in the last octet. That bit is worth 128, so the mask is 255.255.255.128.', ''),
('ip-addressing', 'Subnet masks', 2, 'H', 'If a subnet has n host bits, how many usable host addresses does it have?', '2^n - 2', ['2^n', '2n - 2', '2^(n-2)'], 'There are 2^n addresses, but the first is the network address and the last is the broadcast address, so 2 are subtracted.', ''),
('ip-addressing', 'IP classes', 3, 'M', 'With its default mask, how many usable host addresses does one Class B network have?', '65,534', ['254', '16,777,214', '65,536'], 'Class B leaves 16 host bits: 2^16 - 2 = 65,534. Class C gives 254 and Class A gives 16,777,214.', ''),
('ip-addressing', 'IP classes', 2, 'M', 'Which of these is a Class C address?', '201.10.5.4', ['126.10.5.4', '191.10.5.4', '224.10.5.4'], '201 lies in 192-223, so it is Class C. 126 is Class A, 191 is Class B and 224 is Class D (multicast).', ''),
('ip-addressing', 'IP classes', 3, 'L', 'A Class C address always begins with which leading bits in binary?', '110', ['0', '10', '1110'], 'Class A starts with 0, Class B with 10, Class C with 110 and Class D with 1110. That is why Class C runs from 192 (11000000) to 223.', ''),
('ip-addressing', 'IP classes', 2, 'H', 'The private IPv4 range set aside in Class C is:', '192.168.0.0 to 192.168.255.255', ['192.0.0.0 to 192.255.255.255', '172.16.0.0 to 172.31.255.255', '10.0.0.0 to 10.255.255.255'], 'RFC 1918 private ranges: 10.0.0.0/8 (Class A), 172.16.0.0/12 (Class B) and 192.168.0.0/16 (Class C). They are not routed on the internet.', ''),
('ip-addressing', 'Subnet masks', 3, 'M', 'How many usable host addresses are in a /22 subnet?', '1022', ['1024', '510', '2046'], '32 - 22 = 10 host bits. 2^10 = 1024 addresses, minus the network and broadcast addresses, gives 1022.', ''),
# ======================================================================== network-basics: topologies (6)
('network-basics', 'Topologies', 3, 'M', 'How many cables are needed to join 6 computers in a full mesh?', '15', ['30', '6', '36'], 'A full mesh of n devices needs n(n-1)/2 links: 6 x 5 / 2 = 15. Each device needs 5 ports.', ''),
('network-basics', 'Topologies', 2, 'H', 'Which topology is the most reliable, because there are many paths between devices, but costs the most in cabling?', 'Mesh', ['Bus', 'Star', 'Ring'], 'In a mesh, data can go round a broken link by another path. The price is many cables and ports.', ''),
('network-basics', 'Topologies', 2, 'M', 'In a simple ring where data travels one way, what happens if one computer or link fails?', 'The whole ring can stop working', ['Only that computer goes offline', 'The ring becomes twice as fast', 'Data is sent the other way automatically'], 'Each computer passes data on to the next, so one break cuts the loop. Dual rings such as FDDI were made to work round this.', ''),
('network-basics', 'Topologies', 2, 'M', 'A tree topology, with star networks joined in levels under one root, is also called a:', 'Hierarchical topology', ['Point-to-point topology', 'Daisy chain', 'Full mesh'], 'A tree arranges star networks in a hierarchy, like the branches of a tree, joined by a backbone.', ''),
('network-basics', 'Topologies', 1, 'M', 'A direct link that joins exactly two devices is called a:', 'Point-to-point connection', ['Multipoint connection', 'Broadcast link', 'Bus'], 'A point-to-point link has only two ends, such as two routers joined by a leased line. A multipoint link is shared by many devices.', ''),
('network-basics', 'Topologies', 2, 'M', 'What does the logical topology of a network describe?', 'How data flows between devices', ['Where the cables are laid in the building', 'The colour code of the cables', 'The number of floors the network covers'], 'The physical topology is the cable layout. The logical topology is the path the data takes, which can differ: a star of cables to a hub behaves as a bus.', ''),
# ======================================================================== osi-tcpip: transmission modes (6)
('osi-tcpip', 'Transmission modes', 3, 'M', 'Computers connected to an old hub can work only in which mode?', 'Half duplex', ['Full duplex', 'Simplex', 'Multiplex'], 'A hub shares one collision domain, so a computer cannot send and receive at once. A switch gives each port its own link, so full duplex works.', ''),
('osi-tcpip', 'Transmission modes', 1, 'M', 'Sending all 8 bits of a byte at the same time over 8 separate wires is called:', 'Parallel transmission', ['Serial transmission', 'Asynchronous transmission', 'Simplex transmission'], 'Parallel sends many bits at once over many wires; it was used by old printer cables. Serial sends one bit after another.', ''),
('osi-tcpip', 'Transmission modes', 1, 'M', 'USB and Ethernet send data one bit after another over a single path. This is called:', 'Serial transmission', ['Parallel transmission', 'Broadcast transmission', 'Analog transmission'], 'Serial links need fewer wires and work over longer distances, so almost all modern links are serial.', ''),
('osi-tcpip', 'Transmission modes', 2, 'M', 'In asynchronous transmission, each character is framed by:', 'A start bit and a stop bit', ['A shared clock signal', 'An IP header', 'A MAC address'], 'With no shared clock, the start bit tells the receiver a character is coming and the stop bit marks its end.', ''),
('osi-tcpip', 'Transmission modes', 3, 'L', 'How does synchronous transmission differ from asynchronous?', 'Sender and receiver share timing, so blocks of data go without start and stop bits for each character', ['It sends one character at a time with idle gaps between characters', 'It can send in only one direction, like a radio broadcast', 'It needs no error checking because the clock prevents mistakes'], 'Synchronous links keep both ends in step with a clock, so whole frames are sent at once, which wastes fewer bits.', ''),
('osi-tcpip', 'Transmission modes', 1, 'M', 'A packet sent from one sender to exactly one receiver is called:', 'Unicast', ['Broadcast', 'Multicast', 'Anycast'], 'Unicast is one-to-one, multicast is one-to-a-group, and broadcast is one-to-all on the network.', ''),
# ======================================================================== protocols-ports: ARP, DHCP and PPP (9)
('protocols-ports', 'DHCP', 2, 'H', 'In which order are the four DHCP messages exchanged when a computer gets an address?', 'Discover, Offer, Request, Acknowledge', ['Request, Offer, Discover, Acknowledge', 'Discover, Request, Offer, Acknowledge', 'Offer, Discover, Acknowledge, Request'], 'Remembered as DORA: the client broadcasts Discover, servers Offer an address, the client Requests one, and the server Acknowledges it.', ''),
('protocols-ports', 'DHCP', 3, 'M', 'A DHCP client sends and receives its messages on which UDP port?', '68', ['67', '53', '69'], 'The DHCP server listens on UDP 67 and the client uses UDP 68. Port 53 is DNS and 69 is TFTP.', ''),
('protocols-ports', 'DHCP', 2, 'M', 'The period for which a computer may use an IP address given by DHCP, before it must renew it, is called the:', 'Lease', ['TTL', 'Scope', 'Timeout window'], 'The client tries to renew at half the lease time. If the lease runs out, it must stop using the address.', ''),
('protocols-ports', 'DHCP', 3, 'M', 'A network printer must get the same IP address from the DHCP server every time. What should the administrator set up?', 'A DHCP reservation for the printer\'s MAC address', ['A shorter lease time', 'A DHCP exclusion for the whole range', 'APIPA on the printer'], 'A reservation ties one IP address to one MAC address, so the printer always gets it while still using DHCP.', ''),
('protocols-ports', 'ARP', 2, 'H', 'How does a computer send an ARP request to find the MAC address for an IP address on its LAN?', 'As a broadcast to every device on the local network', ['As a unicast message sent straight to the DNS server', 'As a request the router forwards to the internet', 'As a multicast to every router in the organisation'], 'The request goes to FF:FF:FF:FF:FF:FF. Only the device that owns the IP address answers, with a unicast ARP reply.', ''),
('protocols-ports', 'ARP', 3, 'M', 'IPv6 has no ARP. Which protocol does the job of finding a neighbour\'s MAC address in IPv6?', 'Neighbor Discovery Protocol (NDP)', ['Reverse ARP (RARP)', 'DHCP for IPv6 (DHCPv6)', 'Internet Group Management Protocol (IGMP)'], 'NDP, part of ICMPv6, uses Neighbor Solicitation and Neighbor Advertisement messages in place of ARP request and reply.', ''),
('protocols-ports', 'PPP', 2, 'H', 'PPP (Point-to-Point Protocol) works at which OSI layer?', 'Data link layer', ['Network layer', 'Transport layer', 'Physical layer'], 'PPP frames data for a direct link between two nodes, the job of Layer 2. It can carry IP and other Layer 3 protocols.', ''),
('protocols-ports', 'PPP', 3, 'M', 'Which part of PPP sets up, tests and ends the link?', 'LCP (Link Control Protocol)', ['NCP (Network Control Protocol)', 'PAP', 'CHAP'], 'LCP handles the link itself. NCPs, such as IPCP for IP, then set up each network protocol. PAP and CHAP check the login.', ''),
('protocols-ports', 'PPP', 2, 'M', 'PPPoE, used by many broadband connections to log in to the ISP, carries PPP over:', 'Ethernet', ['A telephone modem only', 'Satellite links only', 'USB cables'], 'PPP over Ethernet keeps the PPP login and per-user control of dial-up while running on Ethernet-based DSL and fibre links.', ''),
]

N_EXPECTED = 60
assert len(Q) == N_EXPECTED, len(Q)
TOPICS = ('network-basics', 'transmission-media', 'devices', 'osi-tcpip', 'protocols-ports', 'ip-addressing',
          'wireless-mobile', 'commands-troubleshooting', 'internet', 'email-communication')

rng = random.Random(4060)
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
TITLE = 'Networking and Internet – Practice Set 4 (60 Questions)'
json.dump({'format': 'copa-iti-questions/v1', 'title': TITLE, 'track': 'trade', 'questions': out},
          open(os.path.join(HERE, 'networking-4.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(meta, open(os.path.join(HERE, 'networking-4.meta.json'), 'w'), ensure_ascii=False, indent=1)

# One paper of 60 (under the 200-question limit). Skipped if a paper of that title exists; each question is
# skipped if a published networking question has the same stem.
tpl = open(os.path.join(HERE, 'computer-hardware-3.sql')).read()
head, rest = tpl.split('$j$[', 1)
tail = rest.split(']$j$', 1)[1]
old_title = 'Computer Hardware - Practice Set 3 (All Topics) - 130 Questions'
assert tpl.count(old_title) == 2 and '$j$' not in json.dumps(out)
block = head + '$j$' + json.dumps(out, ensure_ascii=False) + '$j$' + tail
block = block.replace(old_title, TITLE).replace('computer-hardware-3', 'networking-4')
sql = f'-- {TITLE}: {len(out)} questions. Built by networking-4.src.py.\n' + (block.split('\n', 1)[1] if block.startswith('--') else block)
open(os.path.join(HERE, 'networking-4.sql'), 'w').write(sql)
print(len(out), TITLE)
