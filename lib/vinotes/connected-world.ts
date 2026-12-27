// VInotes chapter: Connected World (networking, Internet, DNS, email, video chat, social networking).
// Notes come from the user's own ChatGPT notes (shared 2026-12-23), checked and corrected before adding.
// This file imports nothing, so the node tests can load it directly.

export const CONNECTED_WORLD = {
  slug: 'connected-world',
  title: 'Connected World',
  addedOn: '2026-12-23',
  // Syllabus topics this chapter covers, as "subject-slug/topic-slug" from TOPIC_MARKS.
  topics: ['networking/network-basics', 'networking/transmission-media', 'networking/devices', 'networking/osi-tcpip', 'networking/protocols-ports', 'networking/ip-addressing', 'networking/wireless-mobile', 'networking/commands-troubleshooting', 'networking/internet', 'networking/email-communication', 'basic-computer/networks-web'],
  syllabus: [
    'Computer network, LAN, MAN, WAN',
    'Basic network protocols',
    'Local networks and principles of communication',
    'How Ethernet networks work',
    'How networks are built',
    'Routing across networks',
    'How end-user devices and local networks reach the Internet',
    'Roles of devices in a network',
    'Home networks and how Wi-Fi works',
    'LAN devices and internetworking devices',
    'WWW, Internet, web browsers, servers and search engines',
    'Domain Name System and email',
    'Video chatting tools and social networking',
  ],
  notes: `> **Exam focus:** This chapter feeds the Networking questions (about 13 marks across OSI/TCP-IP, devices and Internet) and part of General Computer. Most asked: **device and its OSI layer**, **protocol and port number**, **LAN/MAN/WAN**, **DNS records**, **email protocols**, **IPv4 vs IPv6**, **Wi-Fi standards** and **full forms**.

## 1. Computer network basics
A **computer network** is two or more computers and other devices connected to **exchange data, share resources and communicate**.

**Why we network:** resource sharing (printers, storage), file sharing, communication (email, video calls), shared databases, central management, lower cost, reliability (backup paths) and remote access.

| Component | Job |
| --- | --- |
| Sender | Sends the message |
| Receiver | Receives the message |
| Transmission medium | Carries the data (cable or wireless) |
| NIC | Connects a device to the network |
| Switch | Connects devices inside a LAN |
| Router | Connects different networks |
| Protocol | The rules of communication |
| Server / Client | Server provides a service; client requests it |

## 2. Types of networks
| Type | Full form | Coverage | Example |
| --- | --- | --- | --- |
| **PAN** | Personal Area Network | A few metres around one person | Phone and Bluetooth earbuds |
| **LAN** | Local Area Network | Room, building, school | Computer lab |
| **CAN** | Campus Area Network | Several buildings | University campus |
| **MAN** | Metropolitan Area Network | A city; joins many LANs | City-wide government network |
| **WAN** | Wide Area Network | Countries and continents | **The Internet** (largest WAN) |
| WLAN | Wireless LAN | Like a LAN, over radio | Home Wi-Fi |
| SAN | Storage Area Network | Data centre | Shared enterprise storage |
| VPN | Virtual Private Network | Over the public Internet | Secure office access from home |
| GAN | Global Area Network | Whole world | Satellite networks |

- Size order: **PAN < LAN < CAN < MAN < WAN**.
- LAN is usually privately owned, fast and cheap; WAN is run by many operators, costly, and uses leased lines, fibre and satellite.
- BAN = Body Area Network (wearable sensors).

> **Trap:** CAN in networking is Campus Area Network, but in vehicles CAN means **Controller Area Network**.

## 3. Network architecture
**Client–server:** a central server gives services (banking, school database, website, email) to clients. Central management, backup and access control are easy; but if the server fails, many users are affected, and it costs more.

**Peer-to-peer (P2P):** computers share directly with no dedicated server. Cheap and simple, good for small networks; hard to manage, secure and back up at scale.

> **Remember:** In P2P, **every computer is both client and server**.

## 4. Principles of communication
Network communication is exchanging information between devices **through a medium, using rules called protocols**.

**Five elements of data communication:** sender, receiver, message, transmission medium, protocol.

**Four characteristics of good data communication:**
- **Delivery**: reach the correct destination.
- **Accuracy**: arrive without errors.
- **Timeliness**: arrive in time.
- **Jitter**: the variation in packet arrival time should be low (matters most for voice and video).

A protocol defines **syntax** (format), **semantics** (meaning) and **timing** (when and how fast).

## 5. Transmission modes and types
| Mode | Direction | At the same time? | Example |
| --- | --- | --- | --- |
| **Simplex** | One way only | No | TV/radio broadcast, keyboard to computer |
| **Half-duplex** | Both ways | **No**, one at a time | **Walkie-talkie** |
| **Full-duplex** | Both ways | **Yes** | **Telephone call** |

- Old shared (hub) Ethernet was half-duplex; modern switched Ethernet is full-duplex.
- **Serial**: one bit after another on one line (USB, SATA). **Parallel**: many bits at once on many lines (old printer port).
- **Asynchronous**: character by character with **start and stop bits**. **Synchronous**: blocks/frames kept in step by a clock. **Isochronous**: steady timed delivery for real-time media.
- **Analog** signals vary continuously; **digital** signals use discrete values (0 and 1).

## 6. Performance terms
| Term | Meaning |
| --- | --- |
| **Bandwidth** | Maximum capacity of a channel |
| **Throughput** | Data actually delivered per second |
| **Latency** | Time for data to travel (delay) |
| **Jitter** | Variation in delay |
| Packet loss | Packets that never arrive |
| **Bit rate** | Bits per second |
| **Baud rate** | Signal changes (symbols) per second |
| Noise | Unwanted disturbance in a signal |
| **Attenuation** | Loss of signal strength over distance |
| Crosstalk | Interference from a neighbouring channel |

> **Trap:** Bandwidth is not throughput. A 100 Mbps link may deliver only 70 Mbps.

## 7. Local networks and topologies
Inside a LAN, computer A builds an **Ethernet frame** with source and destination **MAC addresses**; the **switch** reads the destination MAC and sends the frame out of the right port only.

**Topology** is the physical or logical layout of a network.

| Topology | Layout | Key points |
| --- | --- | --- |
| **Bus** | All devices on one backbone cable | Cheap; **terminators** at both ends; backbone break stops everything |
| **Star** | All devices to a **central hub/switch** | Easy to manage; **most common in Ethernet LANs**; centre fails, all fail |
| **Ring** | Each device joined to two neighbours in a loop | Can use **token passing** |
| **Mesh** | Many links between devices | Most reliable, multiple paths; costly. Full mesh needs n(n-1)/2 links |
| **Tree** | Stars joined in a hierarchy | Scalable; large organisations |
| **Hybrid** | Mix of two or more | Flexible |
| Point-to-point | Two devices directly | Simplest link |

## 8. Ethernet
- Ethernet is the main **wired LAN** technology: **IEEE 802.3**.
- Developed at **Xerox PARC**; **Robert Metcalfe** is its main inventor.
- Uses MAC addresses; runs over twisted pair and fibre.

| Standard | Speed | Medium |
| --- | --- | --- |
| 10BASE-T | 10 Mbps | Twisted pair |
| 100BASE-TX (**Fast Ethernet**) | 100 Mbps | Twisted pair |
| 1000BASE-T (**Gigabit Ethernet**) | 1 Gbps | Twisted pair |
| 10GBASE-T | 10 Gbps | Twisted pair |
| 10GBASE-SR / LR | 10 Gbps | Multimode / single-mode fibre |

In "10BASE-T": 10 = Mbps, BASE = baseband, T = twisted pair.

**Ethernet frame:**
| Field | Size |
| --- | --- |
| Preamble | 7 bytes (synchronises the receiver) |
| Start Frame Delimiter (SFD) | 1 byte |
| Destination MAC | 6 bytes |
| Source MAC | 6 bytes |
| Type/Length | 2 bytes |
| Data + padding | **46 to 1500 bytes** |
| **FCS** (Frame Check Sequence, uses **CRC**) | 4 bytes |

- **Minimum frame 64 bytes; maximum 1518 bytes** (without VLAN tag; preamble and SFD not counted). A VLAN tag adds 4 bytes.
- Standard payload (MTU) = **1500 bytes**.

**CSMA/CD** (Carrier Sense Multiple Access with **Collision Detection**): listen; if free, send; if a collision happens, stop, wait a random **backoff** time, resend. Used by old shared, half-duplex Ethernet.

**CSMA/CA** (Collision **Avoidance**): tries to avoid collisions before sending; used by **Wi-Fi**.

> **Trap:** CSMA/**CD** = Ethernet; CSMA/**CA** = Wi-Fi.

## 9. MAC address
- MAC = **Media Access Control**. A Layer 2 (Data Link) address of a network interface.
- **48 bits = 6 bytes**, written in **hexadecimal**, e.g. 00:1A:2B:3C:4D:5E.
- First 24 bits = **OUI** (Organizationally Unique Identifier, the maker); last 24 bits = the interface.
- Broadcast MAC = **FF:FF:FF:FF:FF:FF**.
- Burned in by the maker, but it can be changed (spoofed) in software.
- MAC works at Layer 2; IP works at Layer 3.

## 10. Building a network: media and connectors
A network needs end devices, NICs, transmission media, connecting devices, protocols, addressing and network services.

**End devices:** PCs, laptops, phones, servers, printers, IP cameras, NAS.

**NIC** (network adapter, LAN card, Ethernet adapter) can be wired or wireless.

**Guided (wired) media:**
- **Twisted pair**: two insulated copper wires twisted to cut interference. **UTP** (Unshielded) and **STP** (Shielded). Connector **RJ-45**.
- **Coaxial**: central conductor, insulator, metal shield, outer jacket. Cable TV. Connectors **BNC**, F-type.
- **Optical fibre**: carries **light**; highest bandwidth, longest distance, **immune to electromagnetic interference**.

| Single-mode fibre (SMF) | Multimode fibre (MMF) |
| --- | --- |
| Small core (about 9 µm) | Larger core (50 or 62.5 µm) |
| One light path | Many light paths |
| Long distance | Short distance |
| Laser source | LED or VCSEL source |

**Unguided (wireless) media:** radio waves (Wi-Fi), microwaves (point-to-point links), infrared (short range, remotes), satellite (long distance), Bluetooth (short range), cellular.

| Cable | Typical capability |
| --- | --- |
| Cat5 | 100 Mbps at 100 m |
| Cat5e | 1 Gbps at 100 m |
| Cat6 | 1 Gbps at 100 m; 10 Gbps up to about 55 m |
| Cat6a | 10 Gbps at 100 m |
| Cat7 | Shielded, 10 Gbps |
| Cat8 | 25/40 Gbps, short runs (about 30 m) |

- Maximum twisted-pair Ethernet run = **100 metres**.

| Connector | Used for |
| --- | --- |
| **RJ-45** | Ethernet (8 pins) |
| **RJ-11** | Telephone line (smaller) |
| **BNC** | Coaxial cable |
| SC, ST, LC | Optical fibre |
| F-type | Cable TV coax |

> **Trap:** RJ-45 = Ethernet, RJ-11 = telephone.

## 11. LAN and internetworking devices
| Device | OSI layer | What it does |
| --- | --- | --- |
| **Repeater** | 1 | **Regenerates** a weak signal to extend distance |
| **Hub** | 1 | Sends every signal to **all ports**; learns nothing; **one collision domain** |
| **Bridge** | 2 | Joins LAN segments; filters by MAC |
| **Switch** | 2 | Keeps a **MAC address table**; sends frames only to the right port; **each port is its own collision domain**; broadcasts still go to the whole VLAN |
| Layer 3 switch | 3 | Switch that can also route |
| **Router** | 3 | Joins **different IP networks**; uses a **routing table**; picks the path; separates broadcast domains |
| **Gateway** | up to 7 | Joins networks with **different protocols** and translates |
| **Modem** | 1 | **Mo**dulator–**dem**odulator: converts digital to analog and back |
| **Access point** | 2 | Lets wireless devices join the wired LAN (IEEE 802.11) |
| NIC | 1 and 2 | Connects a device to the network |

**Other devices:** **Firewall** (allows or blocks traffic by rules), **WLC** (Wireless LAN Controller, manages many APs), **IDS** (Intrusion Detection System, detects), **IPS** (Intrusion Prevention System, detects and blocks), **Proxy server** (go-between for clients), **Load balancer** (spreads requests across servers).

- **Default gateway** = the router a computer uses to reach other networks.

> **Trap:** A switch separates **collision** domains; a router separates **broadcast** domains.

## 12. Routing across networks
Routing is choosing the path for packets from one network to another.

**How it works:** the computer checks if the destination is local; if not, it sends the packet to its **default gateway**; the router reads the **destination IP**, looks in its **routing table**, picks the next hop and forwards it.

- **Static routing**: routes typed in by an administrator. Predictable, no overhead, but manual.
- **Dynamic routing**: routers learn routes automatically using routing protocols.

| Protocol | Full form | Key fact |
| --- | --- | --- |
| **RIP** | Routing Information Protocol | Distance vector; metric = **hop count**; **max 15 hops, 16 = unreachable** |
| **OSPF** | Open Shortest Path First | **Link state**; uses **Dijkstra's** algorithm |
| EIGRP | Enhanced Interior Gateway Routing Protocol | Advanced distance vector (hybrid), Cisco |
| **BGP** | Border Gateway Protocol | Routes **between autonomous systems**; the routing protocol of the Internet |
| IS-IS | Intermediate System to Intermediate System | Link state |

## 13. IP addressing
| | IPv4 | IPv6 |
| --- | --- | --- |
| Length | **32 bits** (4 octets) | **128 bits** (8 groups) |
| Written as | Dotted decimal, 192.168.1.10 | Hexadecimal with colons, 2001:db8::1 |
| Addresses | About 4.3 billion | 2^128 |
| Broadcast | Yes | **No** (multicast and anycast) |
| Header | 20 to 60 bytes | Fixed **40-byte** base header |
| Address resolution | **ARP** | Neighbor Discovery (ICMPv6) |

| Class | First octet | Default mask |
| --- | --- | --- |
| A | 1–126 | 255.0.0.0 (/8) |
| B | 128–191 | 255.255.0.0 (/16) |
| C | 192–223 | 255.255.255.0 (/24) |
| D | 224–239 | Multicast |
| E | 240–255 | Experimental |

**Private IPv4 ranges** (not routed on the Internet):
- **10.0.0.0/8** (10.0.0.0 to 10.255.255.255)
- **172.16.0.0/12** (172.16.0.0 to 172.31.255.255)
- **192.168.0.0/16** (192.168.0.0 to 192.168.255.255)

| Special address | Meaning |
| --- | --- |
| **127.0.0.1** | IPv4 loopback (127.x.x.x reserved) |
| **::1** | IPv6 loopback |
| **169.254.x.x** | Link-local (APIPA): given automatically when **DHCP fails** |
| 0.0.0.0 | "This host / any address" |
| 255.255.255.255 | Limited broadcast |
| 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 | Kept for documentation examples |

**Subnet mask** splits the network part from the host part: 255.0.0.0 = /8, 255.255.0.0 = /16, 255.255.255.0 = /24, .128 = /25, .192 = /26, .224 = /27, .240 = /28.

**Usable hosts = 2^h − 2**, where h = host bits (minus network and broadcast). A /24 has 2^8 − 2 = **254** hosts. (/31 and /32 are special cases.)

## 14. Network protocols
| Protocol | Full form / job |
| --- | --- |
| HTTP / HTTPS | Hypertext Transfer Protocol / HTTP Secure (web pages) |
| FTP / SFTP / TFTP | File Transfer Protocol / SSH File Transfer Protocol / Trivial FTP |
| SMTP | Simple Mail Transfer Protocol (send mail) |
| POP3 | Post Office Protocol version 3 (download mail) |
| IMAP | Internet Message Access Protocol (read mail on server) |
| DNS | Domain Name System (name to IP) |
| DHCP | Dynamic Host Configuration Protocol (gives IP settings) |
| TCP / UDP | Transmission Control Protocol / User Datagram Protocol |
| IP | Internet Protocol |
| **ARP** | Address Resolution Protocol (**IP address to MAC address**) |
| ICMP | Internet Control Message Protocol (ping, errors) |
| SSH / Telnet | Secure Shell (encrypted) / Telnet (not encrypted) remote login |
| SNMP | Simple Network Management Protocol |
| NTP | Network Time Protocol |
| LDAP | Lightweight Directory Access Protocol |
| SIP / RTP / RTCP | Session Initiation Protocol / Real-time Transport Protocol / RTP Control Protocol |
| SMB | Server Message Block (Windows file sharing) |
| MQTT / AMQP | Message Queuing Telemetry Transport (IoT) / Advanced Message Queuing Protocol |

## 15. TCP vs UDP
| TCP | UDP |
| --- | --- |
| **Connection-oriented** | **Connectionless** |
| Reliable: acknowledgements, sequencing, retransmission | No delivery guarantee |
| Flow and congestion control | None |
| Byte stream; unit = **segment** | Unit = **datagram** |
| Header **20 bytes** minimum | Header **8 bytes** |
| Web (HTTP/1.1, HTTP/2), email, file transfer | DNS queries, DHCP, gaming, live audio/video |

- TCP sets up a connection with the **three-way handshake: SYN, SYN-ACK, ACK**.
- **HTTP/3** runs on **QUIC over UDP** (port 443) with TLS 1.3 built in.

## 16. Port numbers
| Service | Port | Transport |
| --- | --- | --- |
| FTP data / FTP control | **20 / 21** | TCP |
| SSH (also SFTP) | **22** | TCP |
| Telnet | **23** | TCP |
| SMTP | **25** | TCP |
| DNS | **53** | UDP (TCP for zone transfers) |
| DHCP server / client | **67 / 68** | UDP |
| **TFTP** | **69** | UDP |
| HTTP | **80** | TCP |
| POP3 | **110** | TCP |
| NTP | **123** | UDP |
| IMAP | **143** | TCP |
| SNMP / SNMP trap | **161 / 162** | UDP |
| HTTPS | **443** | TCP |
| SMB | 445 | TCP |
| SMTPS / SMTP submission | 465 / 587 | TCP |
| IMAPS / POP3S | **993 / 995** | TCP |
| RDP (Remote Desktop) | 3389 | TCP |

> **Remember:** FTP and Telnet send passwords in plain text; SSH and SFTP are encrypted.

## 17. OSI model
OSI = **Open Systems Interconnection**, made by **ISO**, **7 layers**.

| Layer | Name | Job | Data unit (PDU) |
| --- | --- | --- | --- |
| 7 | Application | Services for applications (HTTP, FTP, SMTP, DNS) | Data |
| 6 | Presentation | Format, **encryption, compression** | Data |
| 5 | Session | Starts, manages and ends sessions | Data |
| 4 | Transport | End-to-end delivery (TCP, UDP) | **Segment** / datagram |
| 3 | Network | **Logical (IP) addressing and routing** | **Packet** |
| 2 | Data Link | **Framing, MAC addressing** | **Frame** |
| 1 | Physical | Raw bits on the medium | **Bits** |

> **Remember:** Top to bottom: **All People Seem To Need Data Processing**. Bottom to top: **Please Do Not Throw Sausage Pizza Away**.

Hub = 1, switch = 2, router = 3, MAC = 2, IP = 3, TCP/UDP = 4, HTTP = 7.

## 18. TCP/IP model
| TCP/IP layer | OSI layers |
| --- | --- |
| Application | 5, 6, 7 |
| Transport | 4 |
| Internet | 3 |
| Network Access (Link) | 1, 2 |

- Four layers in the common model; some books use five by splitting Physical and Data Link.
- TCP/IP is a **suite**; TCP is just one protocol in it. The Internet runs on TCP/IP.

## 19. How a device reaches the Internet
The **Internet** is a worldwide network of networks using TCP/IP. It connects computers, phones, servers, routers, data centres and IoT devices.

**Opening a website:**
- The browser checks its cache, then the OS DNS cache.
- **DNS** turns the name into an **IP address**.
- If the server is remote, the computer sends packets to its **default gateway** (home router).
- The router sends them to the **ISP**, which routes them across other networks.
- A TCP (or QUIC) connection is made; HTTPS sites set up **TLS** encryption.
- The browser sends an **HTTP request**; the server sends a **response**; the browser renders the page.

| Term | Meaning |
| --- | --- |
| **ISP** | Internet Service Provider (Jio, Airtel, BSNL) |
| Broadband | High-speed always-on Internet access |
| Backbone | High-capacity links joining major networks |
| PoP | Point of Presence: a provider's access location |
| **IXP** | Internet Exchange Point: where networks swap traffic |
| ASN | Autonomous System Number: identifies a network for BGP routing |

**Packet switching**: data is split into packets that may take different routes and are put back together at the destination. **The Internet uses packet switching.**

**Circuit switching**: a dedicated path for the whole call. Example: the old telephone network.

> **Trap:** DNS gives the **IP address**, not the MAC address. ARP finds the MAC.

## 20. Home network and Wi-Fi
**Home network parts:** modem or **ONT**, wireless router, switch (extra ports), access point, and devices (laptop, phone, smart TV, printer, smart-home devices, NAS).

- **ONT** = **Optical Network Terminal**: turns the fibre's light signal into Ethernet (FTTH, Fibre To The Home).
- A home **Wi-Fi router** is usually a router + switch + access point (+ DHCP server and firewall) in one box.
- Typical addresses: router 192.168.1.1, devices 192.168.1.10 onwards.

**DHCP** gives each device an IP address, subnet mask, default gateway and DNS server. Its steps are **DORA: Discover, Offer, Request, Acknowledge**, on **UDP ports 67 and 68**.

**NAT** (Network Address Translation) lets devices with private addresses use the router's public address.
- **Static NAT**: one private to one public.
- **Dynamic NAT**: from a pool of public addresses.
- **PAT** (Port Address Translation, "NAT overload"): many devices share **one public IP** using different ports. This is what home routers do.

**Wi-Fi** is wireless LAN over radio waves, based on **IEEE 802.11**.

| Band | Notes |
| --- | --- |
| **2.4 GHz** | **Longer range**, more interference, only 3 non-overlapping channels |
| **5 GHz** | More channels, faster, shorter range |
| 6 GHz | Extra spectrum for Wi-Fi 6E and Wi-Fi 7 |

| Standard | Name | Band |
| --- | --- | --- |
| 802.11b | (Wi-Fi 1, unofficial) | 2.4 GHz |
| 802.11a | (Wi-Fi 2, unofficial) | 5 GHz |
| 802.11g | (Wi-Fi 3, unofficial) | 2.4 GHz |
| **802.11n** | **Wi-Fi 4** | 2.4 / 5 GHz |
| **802.11ac** | **Wi-Fi 5** | 5 GHz |
| **802.11ax** | **Wi-Fi 6 / 6E** | 2.4 / 5 / 6 GHz |
| **802.11be** | **Wi-Fi 7** | 2.4 / 5 / 6 GHz |

**IEEE numbers:** 802.3 = Ethernet, **802.11 = Wi-Fi**, 802.15 = Wireless PAN (Bluetooth), 802.16 = WiMAX, **802.1Q = VLAN tagging**, 802.1D = bridging / spanning tree, **802.1X = port-based access control**.

| Security | Notes |
| --- | --- |
| WEP | Wired Equivalent Privacy: old and **insecure** |
| WPA | Wi-Fi Protected Access |
| WPA2 | Uses **AES-CCMP** |
| **WPA3** | Strongest; WPA3-Personal uses **SAE** (Simultaneous Authentication of Equals) |

| Term | Meaning |
| --- | --- |
| **SSID** | Service Set Identifier: the network name |
| BSSID | ID of one access point (its MAC address) |
| WPS | Wi-Fi Protected Setup (push-button pairing) |
| MIMO / MU-MIMO | Multiple Input Multiple Output / Multi-User MIMO |
| OFDM / OFDMA | Orthogonal Frequency Division Multiplexing / Multiple Access |
| Roaming | Moving between access points without dropping |

**Joining Wi-Fi:** scan for SSIDs, pick one, authenticate, set up encryption, get an address by DHCP, then communicate.

- MAC filtering alone is weak security.

> **Trap:** "Wi-Fi" is a brand name, not really an abbreviation. If a question asks for its full form, **Wireless Fidelity** is the expected answer.

## 21. Internet, WWW and history
| Internet | WWW (World Wide Web) |
| --- | --- |
| Global **network infrastructure** | An **information system** running on the Internet |
| Carries email, FTP, web, VoIP and more | Websites and web pages linked by hyperlinks |
| Uses TCP/IP | Uses HTTP/HTTPS, HTML and URLs |

> **Trap:** The Internet and the WWW are **not** the same. The Web is one service of the Internet.

| Year | Event |
| --- | --- |
| 1969 | **ARPANET**: first host-to-host link |
| 1971 | **Ray Tomlinson** sends network email and uses **@** |
| 1974 | **Vint Cerf and Bob Kahn** publish the TCP design |
| 1983 (1 Jan) | ARPANET switches to **TCP/IP**; DNS designed by **Paul Mockapetris** the same year |
| 1989 | **Tim Berners-Lee** proposes the WWW at **CERN** |
| 1990 | First web browser (WorldWideWeb) and web server |
| 1991 | WWW opened to the public |
| 1993 | **Mosaic**, the first popular graphical browser (Marc Andreessen) |

| Person | Known for |
| --- | --- |
| **Vint Cerf** | "Father of the Internet", co-designed TCP/IP |
| Bob Kahn | Co-designed TCP/IP |
| **Tim Berners-Lee** | Invented the WWW |
| Ray Tomlinson | Network email, the @ sign |
| Robert Metcalfe | Ethernet |
| Paul Mockapetris | DNS |
| Leonard Kleinrock, Donald Davies | Packet switching |
| Radia Perlman | Spanning Tree Protocol |
| Jon Postel | Early Internet standards (IANA) |
| Marc Andreessen | Mosaic browser |
| Hedy Lamarr | Frequency hopping (with George Antheil), basis of later wireless tech |

## 22. Browsers, web servers and search engines
A **web browser** is software that fetches and shows web pages: Chrome, Firefox, Edge, Safari, Opera, Brave. It sends HTTP/HTTPS requests, runs HTML, CSS and JavaScript, and keeps bookmarks, history, cookies, downloads and extensions. Parts: user interface, browser engine, rendering engine, JavaScript engine, networking, data storage.

A **web server** stores and delivers web content: **Apache, Nginx, Microsoft IIS, LiteSpeed**. Flow: browser requests, server processes, server responds, browser displays.

- **Static website**: same fixed pages for everyone (HTML, CSS).
- **Dynamic website**: content changes with user or database (PHP, Python, Java, Node.js, ASP.NET).

| Server | Job |
| --- | --- |
| Web | Delivers web pages |
| Mail | Handles email |
| File / FTP | Stores and shares files |
| Database | Manages databases |
| DNS | Resolves names |
| DHCP | Gives IP settings |
| Proxy | Acts as a go-between |
| Print | Manages printers |

A **search engine** finds information on the web: Google, Bing, DuckDuckGo, Yahoo, Baidu (China), Yandex (Russia). It works in three steps: **crawling** (finding pages), **indexing** (storing what they contain) and **ranking** (ordering results).

| Term | Meaning |
| --- | --- |
| Crawler / spider / bot | Program that visits pages (Googlebot is Google's) |
| SERP | Search Engine Results Page |
| SEO | Search Engine Optimization |
| Organic / paid results | Unpaid results / sponsored ads |
| robots.txt | Tells crawlers what not to visit (not a security tool) |
| Sitemap | List of a site's URLs for crawlers |

> **Trap:** **Chrome is a browser; Google Search is a search engine.**

## 23. Domain Name System (DNS)
DNS turns human-friendly names into IP addresses: the **"phonebook of the Internet"**.

**Hierarchy** (read www.example.com from the right): **root** (.) then **TLD** (.com) then **second-level domain** (example) then **subdomain/host** (www).

**DNS servers:** recursive resolver, root name server, TLD name server, authoritative name server.

**Lookup:** check caches; ask the resolver; resolver asks a **root** server, which points to the **TLD** server, which points to the **authoritative** server, which gives the answer; resolver returns it to the client and caches it for its **TTL** (Time To Live).

| Record | Purpose |
| --- | --- |
| **A** | Name to **IPv4** |
| **AAAA** | Name to **IPv6** |
| **CNAME** | **Alias** to another name |
| **MX** | **Mail exchange** server |
| **NS** | Authoritative name server |
| **PTR** | **Reverse lookup** (IP to name) |
| TXT | Text, e.g. SPF |
| SOA | Start of Authority |
| SRV | Service location |
| CAA | Which certificate authorities may issue certificates |

- **Generic TLDs:** .com (commercial), .org (organisation), .net (network), .edu (education), .gov (government), .mil (military).
- **Country-code TLDs:** .in (India), .uk, .au, .jp. In India: **.gov.in** (government), **.ac.in** (academic), .co.in, .nic.in.
- **FQDN** = Fully Qualified Domain Name (complete name, e.g. www.example.com.).
- DNS uses **port 53**, mostly **UDP**; TCP for zone transfers and large answers.
- **DNSSEC** proves DNS answers are genuine; it does **not** encrypt them.

## 24. Email
Email = electronic mail. Services: Gmail, Outlook, Yahoo Mail, Proton Mail.

In **user@example.com**: "user" is the local part, @ is the separator, "example.com" is the domain.

**Path of an email:** the sender's client hands it to the outgoing server by **SMTP**; the server looks up the recipient domain's **MX record**; it passes the mail by SMTP to the receiving server; the recipient reads it with **IMAP or POP3**.

| | SMTP | POP3 | IMAP |
| --- | --- | --- | --- |
| Job | **Send** / relay | **Download** mail | Read and manage mail **on the server** |
| Direction | Outgoing | Incoming | Incoming |
| Ports | 25 / 587 / 465 | 110 / 995 (secure) | 143 / 993 (secure) |
| Multi-device | – | Poor | **Synchronised** |

> **Remember:** SMTP **S**ends; POP3 and IMAP receive.

| Field | Meaning |
| --- | --- |
| To | Main recipient |
| **CC** | **Carbon Copy**: visible to all |
| **BCC** | **Blind Carbon Copy**: hidden from other recipients |
| Subject | Title of the message |
| Attachment | File sent with the mail |
| Reply / Reply All / Forward | To sender / to sender and all recipients / to someone new |

- **MIME** = Multipurpose Internet Mail Extensions: lets email carry attachments and non-English text.
- Spam = unwanted bulk mail; **phishing** = fake mail to steal details; **spoofing** = faking the sender.
- Anti-spoofing: **SPF** (Sender Policy Framework), **DKIM** (DomainKeys Identified Mail), **DMARC** (Domain-based Message Authentication, Reporting and Conformance).

## 25. Video chatting
Real-time audio and video over a network: **Google Meet, Zoom, Microsoft Teams, WhatsApp, Skype**. Needs an Internet connection, camera, microphone, speaker or headphones, an app and enough bandwidth.

| Term | Meaning |
| --- | --- |
| **VoIP** | **Voice over Internet Protocol** |
| **Codec** | Coder–decoder: compresses audio/video (H.264, H.265/HEVC, VP8, VP9, AV1, Opus, G.711) |
| **WebRTC** | Web Real-Time Communication: audio/video **inside the browser** with no plug-in |
| SIP | Sets up, changes and ends call sessions |
| RTP / RTCP | Carries the media / reports on its quality |

- Features: screen sharing, chat, recording, virtual backgrounds, waiting rooms, breakout rooms, mute, live captions.
- **Jitter** makes voice choppy; **latency** causes delay; **packet loss** causes freezes.

## 26. Social networking
Online platforms to connect, share and interact.

| Type | Examples |
| --- | --- |
| General | Facebook |
| **Professional** | **LinkedIn** |
| Photo / video | Instagram, YouTube |
| **Microblogging** | **X (Twitter)** |
| Discussion | Reddit |
| Messaging | WhatsApp, Telegram |
| Publishing / blogging | Medium |

**Terms:** profile, feed, **hashtag** (#keyword), trending, follower, influencer, algorithm, viral, engagement, **cyberbullying** (online harassment), **digital footprint** (trail you leave online).

**Stay safe:** strong passwords, **two-factor authentication**, avoid strange links, never share OTPs, set privacy controls, don't overshare, check facts before forwarding, report fake accounts.

## 27. Network security basics
| Threat | Meaning |
| --- | --- |
| Virus | Code that attaches to a host file |
| **Worm** | **Spreads by itself** across networks |
| **Trojan** | Malware **disguised** as useful software |
| Spyware | Secretly collects data |
| **Ransomware** | Encrypts data and demands payment |
| Phishing | Fake messages to steal information |
| DoS / **DDoS** | Denial of Service / Distributed DoS (from many machines) |
| MITM | Man-in-the-Middle: secretly intercepts traffic |
| Sniffing | Capturing network traffic |
| Spoofing | Pretending to be someone else |
| Brute force | Trying passwords again and again |

**Defences:** firewall, antivirus, VPN, IDS/IPS, encryption, digital certificates, multi-factor authentication, HTTPS/TLS, access control.

| Firewall | Antivirus |
| --- | --- |
| Controls **network traffic** | Finds and removes **malware** |
| Guards the network boundary | Guards files and the system |

- **HTTPS** = HTTP + **TLS** (TLS replaced **SSL**, Secure Sockets Layer). Port 443.
- HTTPS protects the connection; it does not prove the website is honest.

## 28. Standards bodies
| Body | Responsible for |
| --- | --- |
| **ISO** | International standards, the **OSI model** |
| **IEEE** | **802** LAN/Wi-Fi standards |
| **IETF** | Internet standards, published as **RFCs** (Request for Comments) |
| **ICANN** | Domain names and IP address coordination |
| IANA | Port numbers, root zone and IP address registries |
| **W3C** | **Web standards** (HTML, CSS); led by Tim Berners-Lee |
| ITU | International telecom standards |
| ISOC | Internet Society |
| TIA / EIA | Telecom and cabling standards (T568A/B) |

## 29. Numbers to remember
| Fact | Value |
| --- | --- |
| IPv4 / IPv6 address | 32 / 128 bits |
| MAC address | 48 bits (6 bytes) |
| Ethernet frame | 64 to 1518 bytes |
| Ethernet payload (MTU) | 1500 bytes |
| TCP header (min) / UDP header | 20 / 8 bytes |
| IPv4 header (min) / IPv6 base header | 20 / 40 bytes |
| Twisted-pair max length | 100 m |
| RIP max hops | 15 |
| OSI layers / TCP-IP layers | 7 / 4 |
| Hosts in a /24 | 254 |

## 30. Quick differences
| This | vs that | Difference |
| --- | --- | --- |
| Internet | WWW | Network of networks vs information system on it |
| Browser | Search engine | Software to view pages vs service to find pages |
| Hub | Switch | Sends to all ports vs sends to one port using a MAC table |
| Switch | Router | Joins devices in a LAN vs joins different networks |
| Modem | Router | Converts signals vs routes packets |
| TCP | UDP | Reliable, connection vs fast, connectionless |
| HTTP | HTTPS | Plain vs TLS-encrypted |
| POP3 | IMAP | Download vs keep in sync on the server |
| SMTP | POP3 | Send vs receive |
| MAC | IP | Layer 2 physical address vs Layer 3 logical address |
| Static IP | Dynamic IP | Set by hand vs given by DHCP |
| Static routing | Dynamic routing | Typed routes vs learned routes |
| UTP | STP | Unshielded vs shielded |
| Single-mode | Multimode | One light path, long distance vs many paths, short distance |
| Simplex | Duplex | One way vs both ways |
| CSMA/CD | CSMA/CA | Ethernet, detects collisions vs Wi-Fi, avoids collisions |
`,
} as const;

export type VIQuestion = { q: string; o: [string, string, string, string]; a: 0 | 1 | 2 | 3; why: string; section: string };

// Practice questions for this chapter, written from the notes above. `section` names the note heading to revise.
export const CONNECTED_WORLD_QUESTIONS: VIQuestion[] = [
  { q: 'Which IEEE standard defines Ethernet?', o: ['IEEE 802.11', 'IEEE 802.3', 'IEEE 802.15', 'IEEE 802.16'], a: 1, why: '802.3 is Ethernet; 802.11 is Wi-Fi, 802.15 is wireless PAN and 802.16 is WiMAX.', section: 'Ethernet' },
  { q: 'Which device works mainly at OSI Layer 3?', o: ['Hub', 'Bridge', 'Router', 'Repeater'], a: 2, why: 'A router reads IP addresses, which belong to the Network layer (3). Hub and repeater are Layer 1; a bridge is Layer 2.', section: 'LAN and internetworking devices' },
  { q: 'Which protocol gives computers their IP address automatically?', o: ['DNS', 'DHCP', 'SMTP', 'FTP'], a: 1, why: 'DHCP (Dynamic Host Configuration Protocol) hands out the IP address, mask, gateway and DNS server.', section: 'Home network and Wi-Fi' },
  { q: 'What is the correct order of DHCP messages?', o: ['Offer, Discover, Request, Acknowledge', 'Discover, Offer, Request, Acknowledge', 'Discover, Request, Offer, Acknowledge', 'Request, Discover, Acknowledge, Offer'], a: 1, why: 'DORA: the client Discovers, the server Offers, the client Requests, the server Acknowledges.', section: 'Home network and Wi-Fi' },
  { q: 'Which address is the IPv4 loopback address?', o: ['192.168.1.1', '10.0.0.1', '127.0.0.1', '169.254.1.1'], a: 2, why: '127.0.0.1 always means "this computer". 169.254.x.x is link-local; the other two are private addresses.', section: 'IP addressing' },
  { q: 'Which DNS record tells where to deliver email for a domain?', o: ['A', 'CNAME', 'MX', 'PTR'], a: 2, why: 'MX (Mail Exchange) names the mail server. A maps to IPv4, CNAME is an alias, PTR is reverse lookup.', section: 'Domain Name System (DNS)' },
  { q: 'Which protocol gives secure (encrypted) remote command-line access?', o: ['Telnet', 'SSH', 'HTTP', 'TFTP'], a: 1, why: 'SSH (Secure Shell, port 22) is encrypted. Telnet (port 23) sends everything, even passwords, in plain text.', section: 'Port numbers' },
  { q: 'In which topology are all devices connected to one central hub or switch?', o: ['Ring', 'Bus', 'Star', 'Mesh'], a: 2, why: 'Star topology uses a central device. It is the most common layout in Ethernet LANs.', section: 'Local networks and topologies' },
  { q: 'Which access method detects collisions and was used by classic Ethernet?', o: ['CSMA/CA', 'CSMA/CD', 'Token passing', 'Polling'], a: 1, why: 'CSMA/CD = Collision Detection (Ethernet). CSMA/CA = Collision Avoidance (Wi-Fi).', section: 'Ethernet' },
  { q: 'Which protocol uses UDP port 69?', o: ['DNS', 'TFTP', 'SMTP', 'SNMP'], a: 1, why: 'TFTP (Trivial FTP) uses UDP 69. DNS is 53, SMTP is 25 and SNMP is 161.', section: 'Port numbers' },
  { q: 'How long is an IPv6 address?', o: ['32 bits', '48 bits', '64 bits', '128 bits'], a: 3, why: 'IPv6 is 128 bits. IPv4 is 32 bits and a MAC address is 48 bits.', section: 'IP addressing' },
  { q: 'Which device regenerates a weak signal so it can travel further?', o: ['Router', 'Repeater', 'Firewall', 'Gateway'], a: 1, why: 'A repeater (Layer 1) regenerates the signal to extend the distance of a network.', section: 'LAN and internetworking devices' },
  { q: 'Who invented the World Wide Web?', o: ['Vint Cerf', 'Ray Tomlinson', 'Tim Berners-Lee', 'Robert Metcalfe'], a: 2, why: 'Tim Berners-Lee proposed the WWW at CERN in 1989. Cerf co-designed TCP/IP, Tomlinson made network email, Metcalfe made Ethernet.', section: 'Internet, WWW and history' },
  { q: 'Which protocol is used to send email?', o: ['POP3', 'IMAP', 'SMTP', 'SNMP'], a: 2, why: 'SMTP sends and relays mail. POP3 and IMAP are used to receive it.', section: 'Email' },
  { q: 'What is the default port for HTTPS?', o: ['80', '110', '443', '8080'], a: 2, why: 'HTTPS uses 443. HTTP uses 80 and POP3 uses 110.', section: 'Port numbers' },
  { q: 'Which OSI layer handles logical (IP) addressing and routing?', o: ['Physical', 'Data Link', 'Network', 'Transport'], a: 2, why: 'The Network layer (3) deals with IP addresses and routing. The Data Link layer uses MAC addresses.', section: 'OSI model' },
  { q: 'Which network covers the largest area?', o: ['PAN', 'LAN', 'MAN', 'WAN'], a: 3, why: 'Size order is PAN < LAN < MAN < WAN. The Internet is the biggest WAN.', section: 'Types of networks' },
  { q: 'Which IEEE standard is sold as Wi-Fi 6?', o: ['802.11n', '802.11ac', '802.11ax', '802.11be'], a: 2, why: '802.11n = Wi-Fi 4, 802.11ac = Wi-Fi 5, 802.11ax = Wi-Fi 6, 802.11be = Wi-Fi 7.', section: 'Home network and Wi-Fi' },
  { q: 'Which of these is a private IPv4 address?', o: ['8.8.8.8', '172.20.10.5', '1.1.1.1', '200.1.1.1'], a: 1, why: '172.16.0.0 to 172.31.255.255 is a private range, so 172.20.10.5 is private.', section: 'IP addressing' },
  { q: 'Which protocol finds the MAC address for a known IPv4 address on a LAN?', o: ['ARP', 'DNS', 'ICMP', 'SMTP'], a: 0, why: 'ARP (Address Resolution Protocol) maps an IP address to a MAC address. DNS maps a name to an IP address.', section: 'Network protocols' },
  { q: 'How long is a standard Ethernet MAC address?', o: ['16 bits', '32 bits', '48 bits', '128 bits'], a: 2, why: 'A MAC address is 48 bits (6 bytes), written in hexadecimal.', section: 'MAC address' },
  { q: 'Which of these is a link-state routing protocol?', o: ['RIP', 'OSPF', 'SMTP', 'DHCP'], a: 1, why: 'OSPF is link state and uses Dijkstra\'s algorithm. RIP is distance vector and counts hops.', section: 'Routing across networks' },
  { q: 'Which technology lets many devices with private addresses share one public IP?', o: ['NAT', 'DNS', 'ARP', 'FTP'], a: 0, why: 'NAT (in home routers, its PAT form) translates private addresses to the public address.', section: 'Home network and Wi-Fi' },
  { q: 'Which DNS record is used for reverse lookup (IP address to name)?', o: ['MX', 'PTR', 'AAAA', 'CNAME'], a: 1, why: 'PTR (pointer) records are used for reverse DNS.', section: 'Domain Name System (DNS)' },
  { q: 'Which protocol replaced SSL for securing web traffic?', o: ['FTP', 'TLS', 'ARP', 'ICMP'], a: 1, why: 'TLS (Transport Layer Security) is the successor to SSL. HTTPS = HTTP over TLS.', section: 'Network security basics' },
  { q: 'What is the minimum size of a standard Ethernet frame?', o: ['32 bytes', '46 bytes', '64 bytes', '128 bytes'], a: 2, why: 'Minimum frame is 64 bytes, maximum 1518 bytes. 46 bytes is the minimum data field, not the frame.', section: 'Ethernet' },
  { q: 'Which organisation developed the OSI reference model?', o: ['IEEE', 'ISO', 'IETF', 'ICANN'], a: 1, why: 'ISO (International Organization for Standardization) made the 7-layer OSI model.', section: 'Standards bodies' },
  { q: 'What does FQDN stand for?', o: ['Fast Quality Domain Network', 'Fully Qualified Domain Name', 'File Query Domain Number', 'Fixed Queue Data Network'], a: 1, why: 'FQDN = Fully Qualified Domain Name, the complete name such as www.example.com.', section: 'Domain Name System (DNS)' },
  { q: 'Which technology allows video calls inside a web browser without a plug-in?', o: ['WebRTC', 'SMTP', 'FTP', 'POP3'], a: 0, why: 'WebRTC (Web Real-Time Communication) gives browsers real-time audio, video and data.', section: 'Video chatting' },
  { q: 'Which device keeps a MAC address table?', o: ['Hub', 'Layer 2 switch', 'Repeater', 'Modem'], a: 1, why: 'A switch learns which MAC address is on which port. A hub learns nothing and floods all ports.', section: 'LAN and internetworking devices' },
  { q: 'A switch splits which of these into one per port?', o: ['Broadcast domains', 'Collision domains', 'IP subnets', 'VLAN tags'], a: 1, why: 'Each switch port is its own collision domain. Broadcasts still reach the whole VLAN; a router splits broadcast domains.', section: 'LAN and internetworking devices' },
  { q: 'What is the maximum usable hop count in RIP?', o: ['15', '16', '255', '30'], a: 0, why: 'RIP allows up to 15 hops; 16 means the network is unreachable.', section: 'Routing across networks' },
  { q: 'Which IEEE standard is used for VLAN tagging?', o: ['802.1X', '802.1Q', '802.1D', '802.3'], a: 1, why: '802.1Q adds the VLAN tag. 802.1X is port access control and 802.1D is bridging/spanning tree.', section: 'Home network and Wi-Fi' },
  { q: 'WPA3-Personal uses which method to protect the Wi-Fi password exchange?', o: ['TKIP', 'WEP', 'SAE', 'WPS'], a: 2, why: 'WPA3-Personal uses SAE (Simultaneous Authentication of Equals). WEP is old and insecure.', section: 'Home network and Wi-Fi' },
  { q: 'A computer shows the address 169.254.10.20. What most likely happened?', o: ['It got a public IP from the ISP', 'It could not get an address from DHCP', 'It is using the loopback address', 'It is a multicast address'], a: 1, why: '169.254.x.x is link-local (APIPA), self-assigned when no DHCP server answers.', section: 'IP addressing' },
  { q: 'In an email, recipients in which field are hidden from the other recipients?', o: ['To', 'CC', 'BCC', 'Subject'], a: 2, why: 'BCC = Blind Carbon Copy. CC (Carbon Copy) recipients are visible to everyone.', section: 'Email' },
  { q: 'Which statement about the Internet and the WWW is correct?', o: ['They are the same thing', 'The WWW is a service that runs on the Internet', 'The Internet runs on the WWW', 'The WWW is older than the Internet'], a: 1, why: 'The Internet is the network of networks (from 1969); the Web (1989–91) is one service on it.', section: 'Internet, WWW and history' },
  { q: 'What are the three main steps a search engine follows?', o: ['Crawling, indexing, ranking', 'Hosting, caching, routing', 'Encoding, sending, decoding', 'Browsing, bookmarking, saving'], a: 0, why: 'Crawlers find pages, the index stores them, and ranking orders the results.', section: 'Browsers, web servers and search engines' },
  { q: 'A walkie-talkie is an example of which transmission mode?', o: ['Simplex', 'Half-duplex', 'Full-duplex', 'Parallel'], a: 1, why: 'Both sides can talk, but only one at a time: half-duplex. A phone call is full-duplex.', section: 'Transmission modes and types' },
  { q: 'Which device at home converts the fibre (light) signal into Ethernet?', o: ['ONT', 'Hub', 'Repeater', 'Access point'], a: 0, why: 'The ONT (Optical Network Terminal) ends the FTTH fibre line and gives Ethernet to the router.', section: 'Home network and Wi-Fi' },
  { q: 'Which email protocol keeps mail on the server and in sync across devices?', o: ['POP3', 'IMAP', 'SMTP', 'MIME'], a: 1, why: 'IMAP (port 143, secure 993) keeps mail and folders on the server. POP3 downloads it.', section: 'Email' },
  { q: 'Which cable category carries 10 Gbps for the full 100 metres?', o: ['Cat5', 'Cat5e', 'Cat6', 'Cat6a'], a: 3, why: 'Cat6a gives 10 Gbps at 100 m. Cat6 manages 10 Gbps only up to about 55 m.', section: 'Building a network: media and connectors' },
  { q: 'What does DNSSEC add to DNS?', o: ['Encryption of DNS queries', 'Proof that DNS answers are genuine', 'Faster caching', 'IPv6 support'], a: 1, why: 'DNSSEC signs DNS data so answers can be verified. It does not encrypt the queries.', section: 'Domain Name System (DNS)' },
  { q: 'Which DNS record maps a name to an IPv6 address?', o: ['A', 'AAAA', 'NS', 'SOA'], a: 1, why: 'AAAA ("quad A") is for IPv6; A is for IPv4.', section: 'Domain Name System (DNS)' },
  { q: 'Which network was the forerunner of the Internet, linked in 1969?', o: ['NSFNET', 'ARPANET', 'ERNET', 'USENET'], a: 1, why: 'ARPANET made its first host-to-host link in 1969 and moved to TCP/IP on 1 January 1983.', section: 'Internet, WWW and history' },
  { q: "Which of these is NOT one of the five elements of data communication?", o: ["Sender", "Protocol", "Message", "Firewall"], a: 3, why: "The five are sender, receiver, message, transmission medium and protocol.", section: "Principles of communication" },
  { q: "A protocol defines syntax, semantics and:", o: ["Topology", "Timing", "Bandwidth", "Encryption"], a: 1, why: "Syntax = format, semantics = meaning, timing = when and how fast.", section: "Principles of communication" },
  { q: "Which network type connects a phone to Bluetooth earbuds?", o: ["LAN", "PAN", "MAN", "WAN"], a: 1, why: "A Personal Area Network covers a few metres around one person.", section: "Types of networks" },
  { q: "Which is the correct order of networks from smallest to largest?", o: ["LAN < PAN < MAN < WAN", "PAN < LAN < CAN < MAN < WAN", "PAN < MAN < LAN < WAN", "LAN < CAN < PAN < WAN"], a: 1, why: "PAN < LAN < CAN < MAN < WAN.", section: "Types of networks" },
  { q: "In a peer-to-peer network:", o: ["One server serves all clients", "Every computer can act as both client and server", "Only routers share data", "There is always a domain controller"], a: 1, why: "P2P has no dedicated server; each computer is both client and server.", section: "Network architecture" },
  { q: "A telephone call where both people can talk at the same time is:", o: ["Simplex", "Half-duplex", "Full-duplex", "Broadcast"], a: 2, why: "Full-duplex = both directions at the same time.", section: "Transmission modes and types" },
  { q: "Which transmission method sends each character with start and stop bits?", o: ["Synchronous", "Asynchronous", "Isochronous", "Parallel"], a: 1, why: "Asynchronous transmission frames each character with start and stop bits.", section: "Transmission modes and types" },
  { q: "Loss of signal strength as it travels over distance is called:", o: ["Jitter", "Attenuation", "Crosstalk", "Throughput"], a: 1, why: "Attenuation weakens a signal with distance; repeaters regenerate it.", section: "Performance terms" },
  { q: "The data actually delivered per second on a link is its:", o: ["Bandwidth", "Throughput", "Baud rate", "Latency"], a: 1, why: "Bandwidth is the maximum capacity; throughput is what is actually delivered.", section: "Performance terms" },
  { q: "How many links does a full mesh of 5 devices need?", o: ["5", "10", "20", "25"], a: 1, why: "n(n−1)/2 = 5×4/2 = 10.", section: "Local networks and topologies" },
  { q: "Which topology needs terminators at both ends of the cable?", o: ["Star", "Ring", "Bus", "Mesh"], a: 2, why: "Bus topology uses one backbone cable with a terminator at each end.", section: "Local networks and topologies" },
  { q: "Who is known as the main inventor of Ethernet?", o: ["Vint Cerf", "Robert Metcalfe", "Tim Berners-Lee", "Paul Mockapetris"], a: 1, why: "Robert Metcalfe developed Ethernet at Xerox PARC.", section: "Ethernet" },
  { q: "In 10BASE-T, what does the T stand for?", o: ["Token", "Twisted pair", "Transmission", "Terminal"], a: 1, why: "10 = 10 Mbps, BASE = baseband, T = twisted pair.", section: "Ethernet" },
  { q: "Which Ethernet frame field checks for errors using CRC?", o: ["Preamble", "Type/Length", "FCS", "SFD"], a: 2, why: "The 4-byte Frame Check Sequence uses a CRC.", section: "Ethernet" },
  { q: "Which access method does Wi-Fi use?", o: ["CSMA/CD", "CSMA/CA", "Token passing", "Polling"], a: 1, why: "Wi-Fi uses Collision Avoidance; classic Ethernet used Collision Detection.", section: "Ethernet" },
  { q: "What is the broadcast MAC address?", o: ["00:00:00:00:00:00", "FF:FF:FF:FF:FF:FF", "127.0.0.1", "255.255.255.0"], a: 1, why: "All 48 bits set to 1: FF:FF:FF:FF:FF:FF.", section: "MAC address" },
  { q: "The first 24 bits of a MAC address identify the:", o: ["Network", "Manufacturer (OUI)", "Router", "Subnet"], a: 1, why: "The OUI identifies the maker; the last 24 bits identify the interface.", section: "MAC address" },
  { q: "Which connector is used for a telephone line?", o: ["RJ-45", "RJ-11", "BNC", "LC"], a: 1, why: "RJ-11 = telephone; RJ-45 = Ethernet.", section: "Building a network: media and connectors" },
  { q: "Which medium is immune to electromagnetic interference?", o: ["UTP", "Coaxial cable", "Optical fibre", "STP"], a: 2, why: "Fibre carries light, so electrical interference does not affect it.", section: "Building a network: media and connectors" },
  { q: "Which fibre type has a small core of about 9 µm and is used for long distances?", o: ["Multimode", "Single-mode", "Coaxial", "Plastic"], a: 1, why: "Single-mode fibre uses a laser and one light path for long runs.", section: "Building a network: media and connectors" },
  { q: "What is the maximum length of a twisted-pair Ethernet cable run?", o: ["50 m", "100 m", "185 m", "500 m"], a: 1, why: "Twisted-pair Ethernet runs are limited to 100 metres.", section: "Building a network: media and connectors" },
  { q: "Which device sends every incoming signal out of all its ports?", o: ["Switch", "Hub", "Router", "Bridge"], a: 1, why: "A hub learns nothing and repeats to all ports; it is one collision domain.", section: "LAN and internetworking devices" },
  { q: "Which device separates broadcast domains?", o: ["Hub", "Repeater", "Switch", "Router"], a: 3, why: "A router separates broadcast domains; a switch separates collision domains.", section: "LAN and internetworking devices" },
  { q: "Which device joins networks that use different protocols and translates between them?", o: ["Gateway", "Repeater", "Hub", "Access point"], a: 0, why: "A gateway can work up to Layer 7 and translates protocols.", section: "LAN and internetworking devices" },
  { q: "Which system detects and also blocks attacks?", o: ["IDS", "IPS", "Proxy", "WLC"], a: 1, why: "IDS only detects; IPS detects and prevents.", section: "LAN and internetworking devices" },
  { q: "Which routing protocol uses Dijkstra's algorithm?", o: ["RIP", "OSPF", "BGP", "EIGRP"], a: 1, why: "OSPF is link state and uses Dijkstra's shortest-path algorithm.", section: "Routing across networks" },
  { q: "Which protocol routes traffic between autonomous systems on the Internet?", o: ["RIP", "OSPF", "BGP", "ARP"], a: 2, why: "BGP is the routing protocol of the Internet, between autonomous systems.", section: "Routing across networks" },
  { q: "Routes typed in manually by an administrator are called:", o: ["Dynamic routes", "Static routes", "Default domains", "Link-state routes"], a: 1, why: "Static routing is configured by hand; dynamic routing is learned by protocols.", section: "Routing across networks" },
  { q: "An IPv4 address with first octet 150 belongs to which class?", o: ["A", "B", "C", "D"], a: 1, why: "Class B covers first octets 128–191.", section: "IP addressing" },
  { q: "How many usable hosts are in a /26 subnet?", o: ["30", "62", "64", "126"], a: 1, why: "/26 leaves 6 host bits: 2^6 − 2 = 62.", section: "IP addressing" },
  { q: "Which IPv4 class is used for multicast?", o: ["Class B", "Class C", "Class D", "Class E"], a: 2, why: "Class D (224–239) is multicast; Class E is experimental.", section: "IP addressing" },
  { q: "Which feature does IPv6 NOT have?", o: ["Multicast", "Anycast", "Broadcast", "128-bit addresses"], a: 2, why: "IPv6 drops broadcast and uses multicast and anycast instead.", section: "IP addressing" },
  { q: "Which protocol does the ping command use?", o: ["ICMP", "ARP", "SNMP", "NTP"], a: 0, why: "Ping sends ICMP echo requests.", section: "Network protocols" },
  { q: "Which protocol synchronises clocks across a network?", o: ["SNMP", "NTP", "SMB", "LDAP"], a: 1, why: "Network Time Protocol keeps clocks in step (UDP 123).", section: "Network protocols" },
  { q: "Which protocol is commonly used for IoT device messaging?", o: ["MQTT", "SMTP", "Telnet", "FTP"], a: 0, why: "MQTT is a lightweight publish/subscribe protocol for IoT.", section: "Network protocols" },
  { q: "What is the correct order of the TCP three-way handshake?", o: ["ACK, SYN, SYN-ACK", "SYN, SYN-ACK, ACK", "SYN, ACK, FIN", "SYN-ACK, SYN, ACK"], a: 1, why: "Client SYN, server SYN-ACK, client ACK.", section: "TCP vs UDP" },
  { q: "What is the size of a UDP header?", o: ["8 bytes", "20 bytes", "40 bytes", "64 bytes"], a: 0, why: "UDP header = 8 bytes; TCP header = 20 bytes minimum.", section: "TCP vs UDP" },
  { q: "HTTP/3 runs over which transport?", o: ["TCP", "QUIC over UDP", "SCTP", "ICMP"], a: 1, why: "HTTP/3 uses QUIC, which runs on UDP port 443.", section: "TCP vs UDP" },
  { q: "Which port does Telnet use?", o: ["21", "22", "23", "25"], a: 2, why: "Telnet = 23 (unencrypted); SSH = 22.", section: "Port numbers" },
  { q: "Which port is used by Remote Desktop Protocol (RDP)?", o: ["443", "3389", "8080", "110"], a: 1, why: "RDP uses TCP 3389.", section: "Port numbers" },
  { q: "Which port does POP3 use?", o: ["110", "143", "993", "25"], a: 0, why: "POP3 = 110 (995 secure); IMAP = 143 (993 secure).", section: "Port numbers" },
  { q: "Which OSI layer handles encryption and compression?", o: ["Session", "Presentation", "Transport", "Application"], a: 1, why: "Layer 6, Presentation, formats, encrypts and compresses data.", section: "OSI model" },
  { q: "What is the data unit at the Data Link layer?", o: ["Bits", "Frame", "Packet", "Segment"], a: 1, why: "Layer 2 = frame; Layer 3 = packet; Layer 4 = segment.", section: "OSI model" },
  { q: "The TCP/IP Application layer covers which OSI layers?", o: ["7 only", "5, 6 and 7", "4 and 7", "1 and 2"], a: 1, why: "Application (TCP/IP) = OSI Session, Presentation and Application.", section: "TCP/IP model" },
  { q: "Which switching method does the Internet use?", o: ["Circuit switching", "Packet switching", "Message switching only", "Manual switching"], a: 1, why: "Data is split into packets that can take different routes.", section: "How a device reaches the Internet" },
  { q: "Where do different networks meet to exchange traffic?", o: ["ISP", "IXP", "PoP", "ONT"], a: 1, why: "An Internet Exchange Point is where networks swap traffic.", section: "How a device reaches the Internet" },
  { q: "Which Wi-Fi band has the longest range?", o: ["2.4 GHz", "5 GHz", "6 GHz", "60 GHz"], a: 0, why: "2.4 GHz goes further but has more interference and only 3 non-overlapping channels.", section: "Home network and Wi-Fi" },
  { q: "What does SSID stand for?", o: ["Secure System ID", "Service Set Identifier", "Signal Strength Indicator", "Server Side ID"], a: 1, why: "SSID is the Wi-Fi network name.", section: "Home network and Wi-Fi" },
  { q: "Which IEEE standard is Wi-Fi 5?", o: ["802.11n", "802.11ac", "802.11ax", "802.11g"], a: 1, why: "802.11n = Wi-Fi 4, 802.11ac = Wi-Fi 5, 802.11ax = Wi-Fi 6.", section: "Home network and Wi-Fi" },
  { q: "Which Wi-Fi security standard is old and insecure?", o: ["WEP", "WPA2", "WPA3", "802.1X"], a: 0, why: "WEP is easily broken; use WPA2 or WPA3.", section: "Home network and Wi-Fi" },
  { q: "Who sent the first network email and used the @ sign?", o: ["Ray Tomlinson", "Bob Kahn", "Jon Postel", "Marc Andreessen"], a: 0, why: "Ray Tomlinson, 1971.", section: "Internet, WWW and history" },
  { q: "Mosaic, the first popular graphical web browser, appeared in:", o: ["1983", "1989", "1993", "1999"], a: 2, why: "Mosaic (Marc Andreessen) came out in 1993.", section: "Internet, WWW and history" },
  { q: "Which of these is a web server software?", o: ["Chrome", "Apache", "Google Search", "Outlook"], a: 1, why: "Apache, Nginx and IIS are web servers; Chrome is a browser.", section: "Browsers, web servers and search engines" },
  { q: "What is robots.txt used for?", o: ["Encrypting a website", "Telling crawlers which pages not to visit", "Blocking hackers", "Storing passwords"], a: 1, why: "It guides crawlers; it is not a security tool.", section: "Browsers, web servers and search engines" },
  { q: "Which DNS record creates an alias from one name to another?", o: ["A", "MX", "CNAME", "PTR"], a: 2, why: "CNAME = canonical name (alias).", section: "Domain Name System (DNS)" },
  { q: "In www.example.com, which part is the top-level domain?", o: ["www", "example", "com", "example.com"], a: 2, why: "Read from the right: root, TLD (.com), second-level (example), host (www).", section: "Domain Name System (DNS)" },
  { q: "Which Indian domain is used for government websites?", o: [".ac.in", ".gov.in", ".co.in", ".org.in"], a: 1, why: ".gov.in = government; .ac.in = academic.", section: "Domain Name System (DNS)" },
  { q: "Which standard lets email carry attachments and non-English text?", o: ["MIME", "SPF", "DKIM", "SMTP"], a: 0, why: "MIME = Multipurpose Internet Mail Extensions.", section: "Email" },
  { q: "Which of these is an email anti-spoofing method?", o: ["MIME", "DKIM", "IMAP", "CC"], a: 1, why: "SPF, DKIM and DMARC help prove the sender is genuine.", section: "Email" },
  { q: "What does VoIP stand for?", o: ["Video over IP", "Voice over Internet Protocol", "Virtual Online IP", "Voice Output IP"], a: 1, why: "VoIP carries voice calls over IP networks.", section: "Video chatting" },
  { q: "In a video call, what causes choppy voice due to varying packet delay?", o: ["Jitter", "Bandwidth", "Codec", "SSID"], a: 0, why: "Jitter = variation in delay; latency = delay; packet loss = freezes.", section: "Video chatting" },
  { q: "Which social network is mainly for professional networking?", o: ["Instagram", "LinkedIn", "Reddit", "Telegram"], a: 1, why: "LinkedIn is the professional network; X (Twitter) is microblogging.", section: "Social networking" },
  { q: "The trail of data you leave online is called your:", o: ["Hashtag", "Digital footprint", "Feed", "Algorithm"], a: 1, why: "Your digital footprint is everything you leave behind online.", section: "Social networking" },
  { q: "Which malware spreads by itself across networks without a host file?", o: ["Virus", "Worm", "Trojan", "Spyware"], a: 1, why: "A worm self-replicates; a virus needs a host file.", section: "Network security basics" },
  { q: "Malware that encrypts your files and demands payment is:", o: ["Spyware", "Ransomware", "Adware", "Worm"], a: 1, why: "Ransomware locks data and asks for a ransom.", section: "Network security basics" },
  { q: "Which body publishes Internet standards as RFCs?", o: ["IEEE", "IETF", "ISO", "W3C"], a: 1, why: "The IETF publishes Requests for Comments.", section: "Standards bodies" },
  { q: "Which organisation sets web standards such as HTML and CSS?", o: ["ICANN", "W3C", "ITU", "IANA"], a: 1, why: "The W3C, led by Tim Berners-Lee, sets web standards.", section: "Standards bodies" },
  { q: "What is the size of the IPv6 base header?", o: ["20 bytes", "32 bytes", "40 bytes", "60 bytes"], a: 2, why: "IPv6 has a fixed 40-byte base header; IPv4 is 20–60 bytes.", section: "Numbers to remember" },
  { q: "What is the main difference between a modem and a router?", o: ["They are the same", "A modem converts signals; a router routes packets between networks", "A router converts signals; a modem routes packets", "A modem only works with Wi-Fi"], a: 1, why: "Modem = modulator-demodulator; router = joins networks.", section: "Quick differences" },
  { q: "Which device connects different networks, such as a home LAN and the Internet?", o: ["Switch", "Router", "NIC", "Repeater"], a: 1, why: "A router connects different networks; a switch connects devices inside a LAN.", section: "Computer network basics" },
  { q: "Which is NOT a reason to build a computer network?", o: ["Sharing printers and files", "Communication by email", "Central management and backup", "Making each computer work offline only"], a: 3, why: "Networks exist to share resources and communicate.", section: "Computer network basics" },
];
