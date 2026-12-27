-- Exam notes for the seven networking topics added in 0067, which had none. Same layout as the existing
-- official notes: exam focus, numbered sections, past-paper facts, traps, memory aids, revision and practice questions.
-- Posted as the author of the existing official networking notes (or else the first admin), so they are official.
-- Safe to run again: a topic that already has a note with the same title is skipped.
do $$
declare
  v_author uuid := coalesce(
    (select n.author_id from public.notes n join public.topics t on t.id = n.topic_id join public.subjects s on s.id = t.subject_id
     where s.slug = 'networking' and n.official order by n.created_at limit 1),
    (select id from public.profiles where role = 'admin' order by created_at limit 1));
  v_added int;
begin
  if v_author is null then raise notice 'no admin found; networking notes not added'; return; end if;
  -- The notes trigger takes the author and the official flag from the signed-in user.
  perform set_config('request.jwt.claims', json_build_object('sub', v_author, 'role', 'authenticated')::text, true);

  insert into public.notes (topic_id, title, body, difficulty)
  select t.id, v.title, v.body, 2
  from (values
    ('network-basics', 'Network basics and topologies: exam notes', $note$> **Exam focus:** About **2 of the 100 questions** (estimate from the 2024 papers) come from network basics. Most asked: **topologies** (bus, star, ring, mesh, tree) and their weak points, **peer-to-peer vs client–server**, **LAN, MAN, WAN and PAN**, **intranet, extranet and VPN**, and **Ethernet basics** (IEEE 802.3, Xerox PARC, CSMA/CD).

## 1. Understand the topic

A **computer network** is two or more computers joined so they can **share data, files, printers and an internet connection**. Every network needs:

- **nodes** (computers, printers, phones);
- a **medium** to carry signals (cable or radio);
- **devices** to join the nodes (switch, router, access point);
- **protocols**, the rules both sides follow (TCP/IP).

**Why networks are used:** resource sharing (one printer for the lab), file sharing, communication (email, chat), central backup, and sharing one internet line.

## 2. Network types by size

| Type | Full form | Covers | Example |
| --- | --- | --- | --- |
| **PAN** | Personal Area Network | A few metres around one person | Phone + Bluetooth earphones + smartwatch |
| **LAN** | Local Area Network | One room, building or campus | ITI computer lab |
| **MAN** | Metropolitan Area Network | A city | Cable TV network, city-wide bank branches |
| **WAN** | Wide Area Network | Countries and continents | **The internet** (largest WAN) |

Others asked: **CAN** (Campus Area Network, often counted as a LAN), **SAN** (Storage Area Network, joins servers to storage), **WLAN** (wireless LAN).

## 3. Network models

| | Peer-to-peer (P2P) | Client–server |
| --- | --- | --- |
| Central server | **None** | **Yes**, a dedicated server |
| Role of each PC | **Every PC is both client and server** | Clients request, the server serves |
| Cost | Cheap | Costly (server hardware, software) |
| Security and backup | Each user manages their own | **Central**, easier to control |
| Best for | Home, small office (up to about 10 PCs) | Large offices, banks, schools |
| Windows name | **Workgroup** | **Domain** |

## 4. Topologies

**Topology** is the layout of a network. **Physical topology** = how cables actually run; **logical topology** = how data actually flows.

| Topology | Layout | Strength | Weakness |
| --- | --- | --- | --- |
| **Bus** | All PCs on **one main cable (backbone)** with a **terminator at each end** | Least cable, cheap | **A break in the backbone stops the whole network**; slows down as PCs are added |
| **Star** | Every PC on its own cable to a **central hub or switch** | Easy to add PCs; one cable fault affects one PC | **If the central device fails, all stop** |
| **Ring** | Each PC joined to the next in a **closed loop**; data goes one way | No collisions (token passing) | One break can stop the ring (unless it is a dual ring, like **FDDI**) |
| **Mesh** | Every PC joined to every other | **Most reliable**, many paths | Most cable and cost |
| **Tree** | **Several star networks joined to one bus backbone** | Easy to expand in levels | Backbone failure cuts off branches |
| **Hybrid** | A mix of two or more | Flexible | Complex |

**Full mesh formula:** links = **n(n − 1) / 2**. For 5 PCs: 5 × 4 / 2 = **10 links**. Each PC needs **n − 1** ports.

**Why terminators?** They **absorb the signal at the cable end so it does not reflect back** and corrupt data.

**Token passing:** in a token ring, a small frame called the **token** goes round; only the PC holding the token can send. Standard: **IEEE 802.5**.

## 5. Ethernet in brief

- **Ethernet** is the standard for **wired LANs**, defined in **IEEE 802.3**.
- Developed at **Xerox PARC** in the 1970s by **Robert Metcalfe** and David Boggs.
- The original Ethernet shared one cable and used **CSMA/CD** (Carrier Sense Multiple Access with **Collision Detection**): listen, send, and if a collision happens, stop and retry after a random wait.
- **Wi-Fi uses CSMA/CA** (Collision **Avoidance**) instead, because a radio cannot listen while it sends.
- Modern Ethernet runs on a **star topology** with switches, full duplex, so collisions no longer happen.

## 6. Intranet, extranet, internet and VPN

| Term | Who can use it |
| --- | --- |
| **Internet** | Everyone in the world; public |
| **Intranet** | **Only the organisation's own staff**; a private network using internet technology (web pages, email) |
| **Extranet** | Part of an intranet **opened to chosen outsiders** such as suppliers, partners or dealers |
| **VPN** (Virtual Private Network) | Makes a **secure, encrypted tunnel over the public internet** so a remote user can work as if inside the office LAN |

## 7. Other basic terms

- **Node**: any device on the network. **Host**: a node with an IP address that sends or receives data.
- **Server**: a computer that provides a service (file, print, web, mail). **Client**: a computer that uses it.
- **Bandwidth**: the most data a link can carry per second, in **bps** (bits per second). 1 Gbps = 1000 Mbps.
- **Backbone**: the main high-speed cable or link that joins smaller networks.
- **Network interface card (NIC)**: the card that joins a computer to the network.

## 8. Asked in past papers

- Which network model keeps files on a central computer that serves others → **client–server**.
- In which network is every computer both client and server → **peer-to-peer**.
- Why a bus needs terminators → **to stop signals reflecting back**.
- Data passing from one computer to the next in a closed loop → **ring**.
- Several star networks joined through one main cable → **tree**.
- IEEE 802.3 describes → **Ethernet**; Ethernet was developed at → **Xerox PARC**.

## 9. Easily confused

- **Tree vs hybrid**: a tree is specifically **stars on a bus**; hybrid is any mix.
- **Physical vs logical topology**: a hub-based star is **physically a star but logically a bus** (every PC hears every signal).
- **Intranet vs extranet**: intranet = staff only; extranet = staff **plus selected outsiders**.
- **CSMA/CD vs CSMA/CA**: **D** = Detect (wired Ethernet); **A** = Avoid (Wi-Fi).
- **MAN vs WAN**: MAN is one **city**; WAN crosses **countries**.

## 10. Memory aids

- Size order: **P-L-M-W** (Personal, Local, Metropolitan, Wide): "**P**lease **L**et **M**e **W**in".
- **Bus** = one road, a pothole stops all traffic. **Star** = a wheel hub, break the hub and all stop.
- **Mesh links** = n(n − 1) / 2, the same as handshakes in a room.

## 11. One-minute revision

- PAN < LAN < MAN < WAN; the internet is the largest WAN.
- P2P = no server, every PC is both; client–server = central server.
- Bus: backbone + terminators; Star: central switch; Ring: closed loop, token; Mesh: most reliable; Tree: stars on a bus.
- Ethernet = IEEE 802.3, Xerox PARC, CSMA/CD. Wi-Fi = 802.11, CSMA/CA.
- Intranet = inside only; extranet = plus partners; VPN = secure tunnel over the internet.

## 12. Practice questions

**Q1 (Easy).** Which network covers a single computer lab?
- A) WAN  B) MAN  C) LAN  D) PAN
- **Answer: C.** A LAN covers a room, building or campus.

**Q2 (Easy).** In which topology does every computer connect to a central switch?
- A) Bus  B) Star  C) Ring  D) Mesh
- **Answer: B.**

**Q3 (Easy).** Which is the largest WAN in the world?
- A) Intranet  B) The internet  C) Extranet  D) A city MAN
- **Answer: B.**

**Q4 (Medium).** How many links does a full mesh of 6 computers need?
- A) 12  B) 15  C) 30  D) 36
- **Answer: B.** 6 × 5 / 2 = 15.

**Q5 (Medium).** A company lets its dealers log in to part of its private network to place orders. This part is an:
- A) Intranet  B) Extranet  C) Internet  D) PAN
- **Answer: B.** Selected outsiders get access.

**Q6 (Medium).** What is the main weakness of a bus topology?
- A) It needs the most cable  B) A break in the main cable stops the network  C) Each PC needs many ports  D) It cannot use Ethernet
- **Answer: B.**

**Q7 (Medium).** Which access method did the original Ethernet use?
- A) Token passing  B) CSMA/CA  C) CSMA/CD  D) Polling
- **Answer: C.**

**Q8 (Hard).** A hub-based star network behaves logically like which topology?
- A) Ring  B) Bus  C) Mesh  D) Tree
- **Answer: B.** The hub repeats every signal to every PC, as on a shared bus.

## Sources

- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE 802.3 Ethernet working group: https://www.ieee802.org/3/
- Facts asked in the MPESB COPA papers of 2022 and 2024.$note$),
    ('transmission-media', 'Transmission media and cables: exam notes', $note$> **Exam focus:** About **1 to 2 of the 100 questions** (estimate from the 2024 papers) come from transmission media. Most asked: **guided vs unguided media**, **twisted pair categories** (Cat 5e, Cat 6), **coaxial cable types** (RG-58, RG-59), **optical fibre** (single-mode vs multimode, connectors LC/SC/ST), **connectors** (RJ-45, RJ-11, BNC) and **straight-through vs crossover** cables.

## 1. Understand the topic

A **transmission medium** is the path a signal travels on between two devices.

- **Guided (wired) media**: the signal follows a physical path: **twisted pair, coaxial cable, optical fibre**.
- **Unguided (wireless) media**: the signal travels through air or space: **radio waves, microwaves, infrared**.

Copper cables carry **electrical signals**; fibre carries **light**; wireless carries **electromagnetic waves**.

## 2. Twisted pair cable

Pairs of insulated copper wires are **twisted together to reduce crosstalk and electromagnetic interference (EMI)**. A LAN cable has **4 pairs (8 wires)** and uses an **RJ-45** connector; a telephone line uses **RJ-11**.

- **UTP** (Unshielded Twisted Pair): no shield; cheap; **most common LAN cable**.
- **STP** (Shielded Twisted Pair): has a foil or braid shield; better against interference; costlier.

| Category | Top speed (common use) | Notes |
| --- | --- | --- |
| Cat 3 | 10 Mbps | Old 10BASE-T Ethernet, telephones |
| Cat 5 | 100 Mbps | Fast Ethernet |
| **Cat 5e** | **1 Gbps** | "enhanced"; most common in labs |
| **Cat 6** | 1 Gbps (10 Gbps up to about 55 m) | 250 MHz |
| Cat 6a | 10 Gbps up to 100 m | 500 MHz |
| Cat 7 / Cat 8 | 10 Gbps / 25–40 Gbps | shielded, data centres |

**The 100 m rule:** one twisted-pair Ethernet run (switch to PC) should be at most **100 metres**. For longer runs use a **switch or repeater in between, or optical fibre**.

## 3. Coaxial cable

A **centre copper conductor**, then **insulation (dielectric)**, then a **braided metal shield**, then an **outer jacket**. The shield blocks interference.

| Cable | Impedance | Use |
| --- | --- | --- |
| **RG-58** | **50 ohm** | **Thin Ethernet (10BASE2)**, up to 185 m |
| RG-8 | 50 ohm | **Thick Ethernet (10BASE5)**, up to 500 m |
| **RG-59** | **75 ohm** | **Cable TV**, CCTV |
| RG-6 | 75 ohm | Cable TV, satellite dish, cable broadband |

Connector: **BNC** (Bayonet Neill–Concelman); a **T-connector** joined PCs on thin Ethernet, and a **terminator** closed each end.

## 4. Optical fibre

Data travels as **pulses of light** through a glass or plastic **core**, kept inside by **total internal reflection** at the **cladding**.

**Advantages:** highest bandwidth, longest distance, **immune to electrical interference**, hard to tap, light and thin. **Disadvantages:** costly, fragile, needs special tools to join (splicing).

| | Single-mode (SMF) | Multimode (MMF) |
| --- | --- | --- |
| Core | Very thin (about **9 µm**) | Thicker (**50 or 62.5 µm**) |
| Light source | **Laser** | **LED** or low-cost laser |
| Distance | **Long (many km)** | Short (up to about 2 km, often 300–550 m at high speed) |
| Use | ISP links, between cities, FTTH | Inside buildings, data centres |

**Fibre connectors:** **LC** (Lucent / little connector, small, push-pull), **SC** (square, push-pull), **ST** (round, bayonet twist). A **media converter** joins copper RJ-45 to fibre.

## 5. Ethernet naming

Read **10BASE-T** as **10** Mbps, **BASE**band, **T**wisted pair.

| Name | Speed | Medium | Max length |
| --- | --- | --- | --- |
| 10BASE5 | 10 Mbps | Thick coax | 500 m |
| 10BASE2 | 10 Mbps | Thin coax (RG-58) | 185 m (about 200) |
| 10BASE-T | 10 Mbps | Cat 3 UTP | 100 m |
| **100BASE-TX** | **100 Mbps (Fast Ethernet)** | Cat 5 UTP | 100 m |
| **1000BASE-T** | **1 Gbps (Gigabit)** | Cat 5e/6 UTP | 100 m |
| 1000BASE-SX / LX | 1 Gbps | Multimode / single-mode fibre | 550 m / 5 km |
| 10GBASE-SR / **LR** | 10 Gbps | Multimode / **single-mode fibre** | 300 m / **10 km** |

## 6. Making LAN cables (T568A and T568B)

| Pin | T568B colour | T568A colour |
| --- | --- | --- |
| 1 | White–orange | White–green |
| 2 | Orange | Green |
| 3 | White–green | White–orange |
| 4 | Blue | Blue |
| 5 | White–blue | White–blue |
| 6 | Green | Orange |
| 7 | White–brown | White–brown |
| 8 | Brown | Brown |

- **Straight-through cable**: **same standard on both ends** (B–B). Joins **unlike devices**: PC to switch, router to switch.
- **Crossover cable**: **T568A on one end, T568B on the other**. Joins **like devices**: PC to PC, switch to switch. (Pins 1↔3 and 2↔6 cross.)
- **Rollover (console) cable**: pins reversed 1↔8; joins a PC to the **console port** of a router or switch.
- In 10/100 Mbps Ethernet, **pins 1, 2, 3 and 6** carry data; Gigabit uses all 8.
- Tools: **crimping tool** (fixes RJ-45 plugs), **punch-down tool** (fixes wires into a patch panel or keystone jack), **cable tester**.
- Modern switch ports have **Auto-MDIX**, so either cable type usually works.

## 7. Unguided (wireless) media

| Medium | Range and use |
| --- | --- |
| **Radio waves** | All directions; pass through walls; Wi-Fi, FM radio, mobile phones |
| **Microwaves** | **Line of sight**; dish antennas on towers; satellite links |
| **Infrared** | Very short range, **cannot pass through walls**; TV remote |

## 8. Signal problems

- **Attenuation**: the signal **gets weaker with distance**; fixed with a **repeater**.
- **Crosstalk**: a signal leaking from one wire pair into another; reduced by **twisting**.
- **EMI / noise**: interference from motors, power lines; reduced by **shielding** or fibre.

## 9. Asked in past papers

- Impedance of RG-59 → **75 ohm**; coax used in thin Ethernet (10BASE2) → **RG-58**.
- Ethernet standard carrying 10 Gbps over single-mode fibre up to 10 km → **10GBASE-LR**.
- Which is a fibre-optic connector → **LC**.

## 10. Easily confused

- **RJ-45 vs RJ-11**: RJ-45 = 8 pins, LAN; RJ-11 = 4 or 6 positions, telephone.
- **RG-58 vs RG-59**: 58 = **50 ohm**, Ethernet; 59 = **75 ohm**, TV.
- **Single-mode vs multimode**: single = thin core, laser, **long**; multi = thick core, LED, short.
- **Straight vs crossover**: unlike devices → straight; like devices → crossover.
- **Attenuation vs crosstalk**: weakening vs leaking.

## 11. Memory aids

- "**Single** person goes **far** alone": single-mode = long distance.
- "**59** is for **TV**" (RG-59, 75 ohm). "**58** is for **Ethernet**" (50 ohm).
- **T568B** starts with **orange**: "**B**right **o**range first".
- **10BASE-T**: speed, BASE, medium (T = twisted, F = fibre, 2 ≈ 200 m, 5 = 500 m).

## 12. One-minute revision

- Guided: twisted pair, coax, fibre. Unguided: radio, microwave, infrared.
- UTP is the usual LAN cable; RJ-45; 100 m limit; Cat 5e/6 for gigabit.
- Coax: centre conductor, insulation, braided shield, jacket; BNC connector.
- Fibre: light, total internal reflection; SMF = laser, km; MMF = LED, short; LC/SC/ST.
- Straight = unlike devices; crossover = like devices; rollover = console.

## 13. Practice questions

**Q1 (Easy).** Which connector is used on a twisted pair LAN cable?
- A) RJ-11  B) RJ-45  C) BNC  D) LC
- **Answer: B.**

**Q2 (Easy).** Optical fibre carries data as:
- A) Electric current  B) Radio waves  C) Pulses of light  D) Sound waves
- **Answer: C.**

**Q3 (Easy).** Why are the wires in a twisted pair cable twisted?
- A) To make the cable stronger  B) To reduce crosstalk and interference  C) To carry light  D) To save copper
- **Answer: B.**

**Q4 (Medium).** What is the maximum recommended length of one UTP Ethernet run?
- A) 50 m  B) 100 m  C) 185 m  D) 500 m
- **Answer: B.**

**Q5 (Medium).** Which cable joins two computers directly, without a switch, when the ports lack Auto-MDIX?
- A) Straight-through  B) Crossover  C) Rollover  D) Coaxial
- **Answer: B.** Like devices need a crossover cable.

**Q6 (Medium).** Which fibre type uses a laser and carries signals over many kilometres?
- A) Multimode  B) Single-mode  C) Plastic fibre  D) Coaxial fibre
- **Answer: B.**

**Q7 (Medium).** In 100BASE-TX, what does "T" stand for?
- A) Thick coax  B) Twisted pair  C) Token  D) Terminator
- **Answer: B.**

**Q8 (Hard).** Microwave links between towers need:
- A) A coaxial backbone  B) A clear line of sight  C) A crossover cable  D) Infrared repeaters
- **Answer: B.**

## Sources

- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE 802.3 Ethernet working group: https://www.ieee802.org/3/
- ANSI/TIA-568 cabling standard (T568A and T568B wiring).
- Facts asked in the MPESB COPA papers of 2022 and 2024.$note$),
    ('protocols-ports', 'Protocols and port numbers: exam notes', $note$> **Exam focus:** About **1 to 2 of the 100 questions** (estimate from the 2024 papers) come from protocols and ports. Most asked: **TCP vs UDP**, **what each protocol does** (HTTP, FTP, SMTP, POP3, IMAP, DNS, DHCP, ARP, ICMP, Telnet, SSH), **well-known port numbers**, and older link protocols (**SLIP, PPP**) and **RPC**.

## 1. Understand the topic

A **protocol** is a set of rules for how two devices send and understand data. The internet uses the **TCP/IP suite**: many protocols, each doing one job.

A **port number** (0 to 65535) tells the computer **which program** should get the data. An **IP address finds the computer; the port finds the program on it.** IP address + port together make a **socket**, for example 192.168.1.10:80.

| Range | Name | Example |
| --- | --- | --- |
| **0–1023** | **Well-known ports** | 80 HTTP, 443 HTTPS |
| 1024–49151 | Registered ports | 3306 MySQL, 3389 RDP |
| 49152–65535 | Dynamic / private (temporary) | Used by your browser for one connection |

## 2. TCP and UDP (Transport layer)

| | **TCP** (Transmission Control Protocol) | **UDP** (User Datagram Protocol) |
| --- | --- | --- |
| Connection | **Connection-oriented**: sets up a connection first | **Connectionless**: just sends |
| Reliability | **Reliable**: acknowledgements, resends lost data, keeps order | **No guarantee**: no acknowledgements, no resend |
| Speed | Slower, more overhead (20-byte header) | **Faster**, low overhead (8-byte header) |
| Data unit | **Segment** | **Datagram** |
| Used by | Web (HTTP/HTTPS), email, FTP, SSH | **DNS queries, DHCP, video/voice streaming, online games, TFTP, SNMP** |

**TCP three-way handshake:** **SYN → SYN-ACK → ACK**. Closing uses **FIN** and ACK. **Flow control** (sliding window) stops a fast sender from flooding a slow receiver.

## 3. Important protocols and port numbers

| Protocol | Full form | Job | Port |
| --- | --- | --- | --- |
| **FTP** | File Transfer Protocol | **Upload and download files** | **20 (data), 21 (control)** |
| **SFTP** | SSH File Transfer Protocol | Secure file transfer over SSH | 22 |
| **TFTP** | Trivial FTP | Simple file transfer, no login (UDP) | 69 |
| **SSH** | Secure Shell | **Secure (encrypted) remote login** | **22** |
| **Telnet** | Teletype Network | Remote login, **not encrypted** | **23** |
| **SMTP** | Simple Mail Transfer Protocol | **Send** email | **25** (587 for clients) |
| **DNS** | Domain Name System | Domain name → IP address | **53** (UDP and TCP) |
| **DHCP** | Dynamic Host Configuration Protocol | **Gives IP addresses automatically** | 67 (server), 68 (client), UDP |
| **HTTP** | HyperText Transfer Protocol | Web pages | **80** |
| **POP3** | Post Office Protocol 3 | **Download** email to one device | **110** |
| **NTP** | Network Time Protocol | Sets the clock | 123 |
| **IMAP** | Internet Message Access Protocol | Read email **kept on the server**, synced on all devices | **143** |
| **SNMP** | Simple Network Management Protocol | Monitor and manage network devices | 161 |
| **HTTPS** | HTTP Secure (HTTP over TLS/SSL) | **Encrypted** web pages; padlock | **443** |
| **SMB** | Server Message Block | Windows file and printer sharing | 445 |
| **RDP** | Remote Desktop Protocol | Windows remote desktop | 3389 |

Protocols **without a port** (they work below the Transport layer):

- **IP** (Internet Protocol): addresses and routes packets (Network layer).
- **ARP** (Address Resolution Protocol): finds the **MAC address for a known IP address** on the LAN. **RARP** does the reverse (MAC → IP).
- **ICMP** (Internet Control Message Protocol): error and test messages; **used by ping and tracert**.

## 4. Older and other protocols asked

- **SLIP** (Serial Line Internet Protocol): an early way to send IP packets over a **serial line** (dial-up modem). No error checking, no login.
- **PPP** (Point-to-Point Protocol): **replaced SLIP**; adds **error checking and authentication** (PAP, CHAP). PPPoE is used on broadband.
- **RPC** (Remote Procedure Call): a program **calls a procedure that actually runs on another computer**, as if it were local.
- **BOOTP**: the older protocol that DHCP grew out of.
- **Routing protocols**: **RIP** (counts hops, maximum 15), **OSPF** (link-state, inside one organisation), **BGP** (between ISPs; the routing protocol of the internet).
- **HTTP status codes:** **200** OK, **301** moved permanently, **404 not found**, **500** server error.
- **HTTP methods:** **GET** asks for a page (data in the URL); **POST** sends form data in the request body.

## 5. Asked in past papers

- Protocol made for uploading and downloading files → **FTP**.
- Transport protocol faster than TCP that does not confirm delivery → **UDP**.
- Early protocol for IP over a **serial line** → **SLIP**; its replacement with error checking and login → **PPP**.
- A program calling a procedure that runs on another computer → **RPC**.

## 6. Easily confused

- **SMTP vs POP3 vs IMAP**: SMTP **sends**; POP3 **downloads** (usually removes from server); IMAP **keeps on server** and syncs.
- **SSH vs Telnet**: both remote login; **SSH (22) is encrypted**, Telnet (23) is not.
- **HTTP vs HTTPS**: 80 vs **443**; the S means TLS encryption.
- **ARP vs DNS**: ARP: IP → **MAC**; DNS: **name → IP**.
- **FTP 20 vs 21**: **21 = control (commands)**, 20 = data.
- **DHCP vs DNS**: DHCP **gives** addresses; DNS **looks up** names.

## 7. Memory aids

- Ports in order: **20-21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS**. Say it as "**F**ile **S**ecure **T**elnet **S**end, **D**omain, **W**eb, **P**ost, **I**nbox, **S**ecure-web".
- **UDP = "U Don't get Proof"** of delivery.
- **POP** = post office: you **take the letter home**. **IMAP** = letter **stays in the office**, you read it there from any place.
- TCP handshake: "**SYN**, **SYN-ACK**, **ACK**" = "Hello? Hello, I hear you. Good, let's talk."

## 8. One-minute revision

- TCP: connection-oriented, reliable, segments, handshake. UDP: connectionless, fast, datagrams; DNS, DHCP, streaming.
- FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, HTTP 80, POP3 110, IMAP 143, HTTPS 443, RDP 3389.
- ARP: IP → MAC. ICMP: ping. DHCP: automatic IP. DNS: name → IP.
- SLIP → PPP (adds error check and login). RPC = run a procedure on another computer.
- Well-known ports: 0–1023. IP + port = socket.

## 9. Practice questions

**Q1 (Easy).** Which port does HTTPS use by default?
- A) 80  B) 21  C) 443  D) 25
- **Answer: C.**

**Q2 (Easy).** Which protocol gives IP addresses to computers automatically?
- A) DNS  B) DHCP  C) FTP  D) ARP
- **Answer: B.**

**Q3 (Easy).** Which protocol sends email from a client to a mail server?
- A) POP3  B) IMAP  C) SMTP  D) HTTP
- **Answer: C.**

**Q4 (Medium).** Which statement about UDP is true?
- A) It sets up a connection first  B) It resends lost data  C) It does not confirm delivery  D) It is used for email
- **Answer: C.**

**Q5 (Medium).** What is the correct order of the TCP three-way handshake?
- A) ACK, SYN, SYN-ACK  B) SYN, SYN-ACK, ACK  C) SYN, ACK, FIN  D) FIN, ACK, SYN
- **Answer: B.**

**Q6 (Medium).** Which protocol finds the MAC address that belongs to an IP address on a LAN?
- A) RARP  B) DNS  C) ARP  D) ICMP
- **Answer: C.**

**Q7 (Medium).** Telnet and SSH both give remote login. Why is SSH preferred?
- A) It is faster  B) It encrypts the session  C) It needs no password  D) It uses UDP
- **Answer: B.**

**Q8 (Hard).** Which port does FTP use for its control connection?
- A) 20  B) 21  C) 22  D) 69
- **Answer: B.** Port 20 carries the data.

## Sources

- IANA service name and port number registry: https://www.iana.org/assignments/service-names-port-numbers
- RFC 793 / RFC 9293 (TCP), RFC 768 (UDP), RFC 1661 (PPP), RFC 1055 (SLIP).
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$note$),
    ('ip-addressing', 'IP addressing and subnetting: exam notes', $note$> **Exam focus:** About **1 to 2 of the 100 questions** (estimate from the 2024 papers) come from IP addressing. Most asked: **IPv4 is 32 bits, IPv6 is 128 bits**, **address classes and their ranges**, **default subnet masks**, **private addresses**, **IPv6 format** (8 groups of 4 hex digits, colons), **MAC address** (48 bits), and simple **subnetting** (hosts in a /24, /26, /28).

## 1. Understand the topic

Every device on a network needs an address so data can find it.

- **IP address**: a **logical** address, set by software or DHCP; it **can change** when the device moves. Used by **routers** (Network layer).
- **MAC address**: a **physical (hardware)** address **burned into the network card**; **48 bits**, written as 12 hex digits such as `00-1A-2B-3C-4D-5E`. Used by **switches** (Data Link layer).

**Static IP** = typed in by hand, stays the same (servers, printers). **Dynamic IP** = given by **DHCP** for a lease period.

## 2. IPv4

- **32 bits**, written as **4 numbers (octets) separated by dots**: **dotted decimal**, for example `192.168.1.10`.
- Each octet is **8 bits**, so each number is **0 to 255**.
- About **4.3 billion** (2³²) addresses in all, which is why they ran out.

**Binary place values for one octet:** 128 64 32 16 8 4 2 1. Example: `11000000` = 128 + 64 = **192**.

## 3. Address classes

| Class | First octet | Default mask | Prefix | Use |
| --- | --- | --- | --- | --- |
| **A** | **1–126** | 255.0.0.0 | /8 | Very large networks |
| **B** | **128–191** | 255.255.0.0 | /16 | Medium networks |
| **C** | **192–223** | **255.255.255.0** | **/24** | Small networks |
| **D** | 224–239 | none | | **Multicast** |
| **E** | 240–255 | none | | **Experimental / reserved** |

**127.x.x.x** is the **loopback** range (127.0.0.1 = this computer, "localhost"), so Class A stops at 126.

## 4. Special addresses

| Address | Meaning |
| --- | --- |
| **Private ranges** (not used on the internet) | **10.0.0.0–10.255.255.255**, **172.16.0.0–172.31.255.255**, **192.168.0.0–192.168.255.255** |
| **127.0.0.1** | Loopback (test your own network software) |
| **169.254.x.x** | **APIPA / link-local**: the PC **could not reach a DHCP server** and gave itself an address |
| **0.0.0.0** | "This network"; **0.0.0.0/0** in a routing table is the **default route** |
| **255.255.255.255** | Limited broadcast to every host on the local network |

**Public IP** = unique on the whole internet, given by the ISP. **NAT** (Network Address Translation) on the router lets **many private addresses share one public address**. **PAT** (NAT overload) tells them apart by **port numbers**. **Port forwarding** lets outside users reach one inside server.

## 5. Subnet mask, network and gateway

The **subnet mask** (also 32 bits) shows which part of the address is the **network** and which is the **host**. The 1-bits mark the network part.

- `255.255.255.0` = 24 ones = **/24** (CIDR or slash notation).
- **Network address**: all host bits 0 (for 192.168.1.25/24 → **192.168.1.0**). It cannot be given to a PC.
- **Broadcast address**: all host bits 1 (→ **192.168.1.255**).
- **Default gateway**: the address of the **router on your own network**; a PC sends all traffic for **other networks** to it.

**CIDR** (Classless Inter-Domain Routing) writes the mask as a slash number and ignores the old classes.

## 6. Subnetting quick rules

- **Usable hosts = 2^(host bits) − 2** (minus the network and broadcast addresses).
- Host bits = 32 − prefix.

| Prefix | Mask | Host bits | Usable hosts | Block size |
| --- | --- | --- | --- | --- |
| /24 | 255.255.255.0 | 8 | **254** | 256 |
| /25 | 255.255.255.128 | 7 | 126 | 128 |
| /26 | 255.255.255.192 | 6 | **62** | 64 |
| /27 | 255.255.255.224 | 5 | 30 | 32 |
| /28 | 255.255.255.240 | 4 | **14** | 16 |
| /29 | 255.255.255.248 | 3 | 6 | 8 |
| /30 | 255.255.255.252 | 2 | **2** (router-to-router link) | 4 |

**Example:** which network is 192.168.5.70/26 in? Block size 64: networks start at 0, 64, 128, 192. 70 is between 64 and 127, so the network is **192.168.5.64** and the broadcast is 192.168.5.127.

**Valid masks** only use the octet values **0, 128, 192, 224, 240, 248, 252, 254, 255**, with all 255s first.

## 7. IPv6

- **128 bits**, written as **8 groups of 4 hexadecimal digits separated by colons**: `2001:0db8:0000:0000:0000:0000:0000:0001`.
- Short form: drop leading zeros in a group, and replace **one** run of all-zero groups with **`::`** → `2001:db8::1`.
- **::1** = IPv6 loopback. **FE80::/10** = **link-local**. Addresses starting **2000::/3** are global (public).
- IPv6 has **no broadcast**; it uses **multicast** and **anycast** instead.
- **SLAAC** lets a device make its own address from the router's advertised prefix, without DHCP.
- **Dual stack** = running IPv4 and IPv6 together.
- Introduced because **IPv4 addresses were running out**; it also has built-in IPsec and simpler headers.

## 8. Asked in past papers

- Hex digits in each IPv6 group → **4**; how the 8 groups are separated → **colons**.
- Bits in an IPv4 subnet mask → **32**.
- Default subnet mask for Class C → **255.255.255.0**.

## 9. Easily confused

- **IP vs MAC**: IP = logical, 32/128 bits, can change; MAC = physical, **48 bits**, fixed in the NIC.
- **IPv4 vs IPv6**: 32 vs **128** bits; dots vs **colons**; decimal vs **hex**; has broadcast vs **no broadcast**.
- **127 vs 169.254**: 127.0.0.1 = loopback; 169.254 = **DHCP failed**.
- **Network vs broadcast address**: host bits all 0 vs all 1; neither can be given to a PC.
- **Class C range**: starts at **192**, not 191 (191 is still Class B).

## 10. Memory aids

- Class first octets: **A 1, B 128, C 192, D 224, E 240**: from 128, add 64, then 32, then 16.
- Private ranges: "**10**, **172.16 to 31**, **192.168**".
- **Hosts = 2ⁿ − 2.** "Two are always reserved: the network's name and its loudspeaker (broadcast)."
- IPv6: **8 × 16 = 128**. IPv4: **4 × 8 = 32**.

## 11. One-minute revision

- IPv4 = 32 bits, 4 octets, 0–255, dotted decimal. IPv6 = 128 bits, 8 groups of 4 hex, colons, `::` once.
- A 1–126 /8; B 128–191 /16; C 192–223 /24; D multicast; E experimental.
- Private: 10/8, 172.16–31, 192.168. Loopback 127.0.0.1. APIPA 169.254.
- Default gateway = your router. NAT shares one public IP.
- /24 = 254 hosts; /26 = 62; /28 = 14; /30 = 2.

## 12. Practice questions

**Q1 (Easy).** How many bits are in an IPv4 address?
- A) 16  B) 32  C) 64  D) 128
- **Answer: B.**

**Q2 (Easy).** Which of these is a private IP address?
- A) 8.8.8.8  B) 192.168.10.5  C) 172.32.0.1  D) 100.1.1.1
- **Answer: B.** 172.32 is outside 172.16–172.31.

**Q3 (Easy).** The address 10.0.0.1 belongs to which class?
- A) Class A  B) Class B  C) Class C  D) Class D
- **Answer: A.**

**Q4 (Medium).** A computer shows the address 169.254.20.7. What does this mean?
- A) It has a public address  B) It could not get an address from DHCP  C) It is the loopback address  D) It is a multicast address
- **Answer: B.**

**Q5 (Medium).** How many usable host addresses are in a /27 network?
- A) 32  B) 30  C) 62  D) 14
- **Answer: B.** 2⁵ − 2 = 30.

**Q6 (Medium).** What is the short form of 2001:0db8:0000:0000:0000:0000:0000:0005?
- A) 2001:db8::5  B) 2001::db8::5  C) 2001:db8:5  D) 21:db8::5
- **Answer: A.** `::` may appear only once.

**Q7 (Medium).** How long is a MAC address?
- A) 32 bits  B) 48 bits  C) 64 bits  D) 128 bits
- **Answer: B.**

**Q8 (Hard).** The host 10.1.1.130/25 is in which network?
- A) 10.1.1.0  B) 10.1.1.64  C) 10.1.1.128  D) 10.1.1.192
- **Answer: C.** Block size 128: networks start at 0 and 128.

## Sources

- RFC 791 (IPv4), RFC 1918 (private addresses), RFC 4632 (CIDR), RFC 8200 (IPv6), RFC 5952 (IPv6 text format).
- IANA IPv4 special-purpose address registry: https://www.iana.org/assignments/iana-ipv4-special-registry
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$note$),
    ('wireless-mobile', 'Wireless and mobile networks: exam notes', $note$> **Exam focus:** Usually **0 to 1 of the 100 questions** (estimate from the 2024 papers) come from wireless and mobile networks, but the facts are short and easy marks. Most asked: **Wi-Fi is IEEE 802.11**, **SSID**, **Wi-Fi security (WEP, WPA, WPA2, WPA3)**, **2.4 GHz vs 5 GHz**, **Bluetooth** (piconet, 802.15), **hotspot and tethering**, and **mobile generations (1G to 5G)**.

## 1. Understand the topic

A **wireless network** sends data by **radio waves** instead of cables.

- **WLAN** (Wireless LAN), called **Wi-Fi**, follows the **IEEE 802.11** family.
- An **access point (AP)** or **Wi-Fi router** joins wireless devices to the wired LAN.
- The **SSID** (Service Set Identifier) is the **name of the wireless network** you see in the list.

**Modes:** **Infrastructure mode** = devices talk through an access point (normal). **Ad hoc mode** = devices talk **directly to each other without an access point**.

## 2. Wi-Fi standards

| Standard | Wi-Fi name | Band | Top speed (theory) | Year |
| --- | --- | --- | --- | --- |
| 802.11b | (Wi-Fi 1) | 2.4 GHz | 11 Mbps | 1999 |
| 802.11a | (Wi-Fi 2) | 5 GHz | 54 Mbps | 1999 |
| 802.11g | (Wi-Fi 3) | 2.4 GHz | 54 Mbps | 2003 |
| **802.11n** | **Wi-Fi 4** | 2.4 and 5 GHz | 600 Mbps; brought **MIMO** | 2009 |
| **802.11ac** | **Wi-Fi 5** | 5 GHz | about 3.5–6.9 Gbps | 2013 |
| **802.11ax** | **Wi-Fi 6 / 6E** | 2.4 and 5 GHz (**6E adds 6 GHz**) | about 9.6 Gbps | 2019–2021 |
| 802.11be | Wi-Fi 7 | 2.4, 5 and 6 GHz | about 46 Gbps | 2024 |

**MIMO** (Multiple Input, Multiple Output) = **several antennas send and receive at the same time** for more speed.

**2.4 GHz vs 5 GHz:** 2.4 GHz has **longer range and passes walls better** but is slower and crowded (only **channels 1, 6 and 11 do not overlap**). 5 GHz is **faster with shorter range**.

**Access method:** Wi-Fi uses **CSMA/CA** (collision avoidance); wired Ethernet used CSMA/CD.

## 3. Wi-Fi security

| Method | Full form | Status |
| --- | --- | --- |
| Open | No password | Unsafe |
| **WEP** | Wired Equivalent Privacy | **Broken; can be cracked in minutes; never use** |
| WPA | Wi-Fi Protected Access (TKIP) | Old, weak |
| **WPA2** | WPA2 with **AES** encryption | Still common and acceptable |
| **WPA3** | Latest (2018), SAE handshake | **Strongest** |

Other router settings:

- **WPS** (Wi-Fi Protected Setup): join a device by **pressing a button** or typing a PIN; convenient but risky, so often turned off.
- **MAC filtering**: allows **only listed MAC addresses** to join.
- **Hiding the SSID** (turning off SSID broadcast): the name **does not show in the list**; users must type it. It is weak protection.
- **Guest network**: separate Wi-Fi for visitors.

**Better coverage:** place the access point **high and central**, away from metal and microwaves. A **range extender (repeater)** receives the signal and re-sends it to reach far rooms. A **mesh Wi-Fi** system uses several units working as one network.

## 4. Bluetooth and other short-range wireless

| Technology | Standard and range | Use |
| --- | --- | --- |
| **Bluetooth** | **IEEE 802.15.1**, **2.4 GHz**, about 10 m (class 2) | Earphones, mouse, file sharing; forms a **PAN** |
| **Infrared (IrDA)** | Line of sight, under 1 m | TV remote, old phones |
| **NFC** | Near Field Communication, about 4 cm | Tap-to-pay, phone pairing |
| **Zigbee** | IEEE 802.15.4, low power | Smart home sensors |
| **Li-Fi** | Uses **visible light from LED lamps** | Fast, cannot pass walls |
| **RFID** | Radio tags | Library books, FASTag toll |

A **piconet** is a Bluetooth network of **one master and up to 7 active slaves**. Several piconets joined form a **scatternet**. Bluetooth was named after the Danish king **Harald Bluetooth**.

## 5. Hotspot and tethering

- **Hotspot**: a place or device that gives internet over Wi-Fi.
- **Mobile hotspot / tethering**: a phone **shares its mobile data** with a laptop over **Wi-Fi**, **USB** or **Bluetooth**.

## 6. Mobile network generations

| Generation | Key technology | Main feature |
| --- | --- | --- |
| **1G** (1980s) | AMPS | **Analog voice** only |
| **2G** (1991) | **GSM**, CDMA | **Digital voice, SMS**; GPRS and EDGE gave slow data |
| **3G** (2001) | UMTS, HSPA | **Mobile internet**, video calls |
| **4G** (2009) | **LTE** (Long Term Evolution), WiMAX | **All-IP high-speed data**, HD video, VoLTE |
| **5G** (2019; India from Oct 2022) | NR (New Radio) | **Very high speed, very low latency**, IoT, smart cities |

- **GSM** = **Global System for Mobile communications**; uses a **SIM** (Subscriber Identity Module).
- **CDMA** = Code Division Multiple Access.
- **VoLTE** = Voice over LTE (calls over the 4G data network).
- **IMEI** = the 15-digit number that identifies the phone handset.

## 7. Asked in past papers

- IEEE standard family for wireless LAN (Wi-Fi) → **802.11**.

## 8. Easily confused

- **802.11 vs 802.3 vs 802.15**: Wi-Fi vs **Ethernet** vs **Bluetooth/PAN**.
- **SSID vs password**: SSID is only the **network name**.
- **WEP vs WPA3**: WEP is the **weakest**, WPA3 the **strongest**.
- **Hotspot vs access point**: an access point extends a LAN; a phone hotspot shares mobile data.
- **Ad hoc vs infrastructure**: no AP vs through an AP.

## 9. Memory aids

- "**11 is in the air**" (802.11 = wireless); "**3 is on the wire**" (802.3 = Ethernet).
- Security, worst to best: **W-E-P is "Weak, Easy, Pickable"**, then WPA, WPA2, **WPA3**.
- Bluetooth piconet: **1 + 7 = 8** devices.
- "Wi-Fi **6E** = **6** GHz Extended".

## 10. One-minute revision

- Wi-Fi = IEEE 802.11; SSID = network name; AP joins wireless to wired.
- Wi-Fi 4 = 802.11n, Wi-Fi 5 = 802.11ac, Wi-Fi 6 = 802.11ax; 6E adds 6 GHz.
- 2.4 GHz: longer range, channels 1/6/11; 5 GHz: faster, shorter range.
- WEP broken; WPA2-AES fine; WPA3 strongest. WPS = push button.
- Bluetooth 802.15.1, 2.4 GHz, piconet 1 + 7. 4G = LTE; GSM uses SIM.

## 11. Practice questions

**Q1 (Easy).** What is an SSID?
- A) The Wi-Fi password  B) The name of a wireless network  C) The router's IP address  D) A type of antenna
- **Answer: B.**

**Q2 (Easy).** Which IEEE standard family covers Wi-Fi?
- A) 802.3  B) 802.5  C) 802.11  D) 802.15
- **Answer: C.**

**Q3 (Easy).** Which Wi-Fi security option is the strongest?
- A) WEP  B) WPA  C) WPA2  D) WPA3
- **Answer: D.**

**Q4 (Medium).** Compared with 2.4 GHz, the 5 GHz Wi-Fi band generally gives:
- A) Longer range and lower speed  B) Higher speed and shorter range  C) The same speed and range  D) No support for laptops
- **Answer: B.**

**Q5 (Medium).** A Bluetooth piconet has one master and how many active slaves at most?
- A) 3  B) 5  C) 7  D) 15
- **Answer: C.**

**Q6 (Medium).** A phone shares its mobile data with a laptop over USB. This is called:
- A) Roaming  B) Tethering  C) Bridging  D) Pairing
- **Answer: B.**

**Q7 (Medium).** Which mobile generation brought all-IP high-speed data through LTE?
- A) 2G  B) 3G  C) 4G  D) 1G
- **Answer: C.**

**Q8 (Hard).** Which access method do Wi-Fi networks use?
- A) CSMA/CD  B) CSMA/CA  C) Token passing  D) Polling
- **Answer: B.** A radio cannot detect collisions while sending, so it avoids them.

## Sources

- IEEE 802.11 working group: https://www.ieee802.org/11/
- Wi-Fi Alliance, Wi-Fi generations and WPA3: https://www.wi-fi.org
- Bluetooth SIG, technology overview: https://www.bluetooth.com
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$note$),
    ('commands-troubleshooting', 'Network commands, sharing and troubleshooting: exam notes', $note$> **Exam focus:** Usually **0 to 1 of the 100 questions** (estimate from the 2024 papers) come from network commands and sharing, and the practical exam uses them every day. Most asked: **what ipconfig, ping, tracert, netstat, nslookup, arp, hostname and getmac show**, **Linux equivalents** (ifconfig, ip addr, traceroute), **what 169.254.x.x and "Request timed out" mean**, and **sharing files and printers** in Windows (workgroup, domain, SMB, Samba).

## 1. Understand the topic

When a network does not work, a technician checks it **layer by layer**: cable and link light → IP address → gateway → DNS → the website. Windows commands are typed in **Command Prompt (cmd)**; Linux commands in the **terminal**.

## 2. Windows network commands

| Command | What it does |
| --- | --- |
| **ipconfig** | Shows the **IP address, subnet mask and default gateway** |
| **ipconfig /all** | Adds the **MAC (physical) address**, DHCP server, DNS servers and lease times |
| **ipconfig /release** then **/renew** | **Gives up** the DHCP address, then **asks for a new one** |
| **ipconfig /flushdns** | **Clears the saved DNS answers** (DNS cache) |
| **ping** host | Tests if another computer **answers**, using **ICMP echo**; shows reply time and TTL |
| **ping -t** | Keeps pinging **until stopped with Ctrl + C** |
| **ping -n 10** | Sends 10 pings (Windows sends 4 by default) |
| **tracert** host | Lists **every router (hop) on the way** to a host |
| **pathping** host | Traces the route, then **measures packet loss at each router** |
| **netstat -a / -an** | Lists **active TCP connections and listening ports** |
| **nslookup** name | **Asks a DNS server** for a name's IP address |
| **arp -a** | Shows the **ARP cache**: IP addresses and their MAC addresses |
| **getmac** | Shows the MAC address of each network card |
| **hostname** | Shows the **computer's name** |
| **route print** | Shows the routing table |
| **nbtstat** | Shows NetBIOS name information |
| `net use Z: \\PC\Share` | Maps a shared folder to drive Z: |
| **net share** | Lists the folders this PC is sharing |

## 3. Linux equivalents

| Windows | Linux |
| --- | --- |
| ipconfig | **ifconfig** (old) or **ip addr** (modern) |
| tracert | **traceroute** |
| ping (4 times) | ping (**keeps going until Ctrl + C**; use `-c 4` for 4) |
| nslookup | nslookup or **dig** |
| netstat | netstat or **ss** |
| route print | **ip route** |

## 4. Reading the results

| What you see | What it means | What to do |
| --- | --- | --- |
| Address **169.254.x.x** | **APIPA**: the PC **did not get an address from DHCP** | Check the cable, switch and DHCP server; ipconfig /renew |
| **"Request timed out"** | **No reply came back within the time limit** (host off, firewall, broken link) | Check the host and firewall |
| **"Destination host unreachable"** | A router (or your PC) has **no route** to that network | Check the gateway and addresses |
| Can ping **8.8.8.8** but **cannot open sites by name** | **DNS problem** | Check DNS settings; ipconfig /flushdns; nslookup |
| **"Connected, no internet"** | Wi-Fi/LAN link is fine, but **the router has no internet** | Check the ISP line or router |
| Two PCs show an **IP address conflict** | Both were given the **same IP address** | Use DHCP or change one static address |
| Link light **off** on the NIC or switch port | **No physical connection** | Check the cable and port |
| **ping 127.0.0.1** fails | The **TCP/IP software** on the PC itself is faulty | Reset or reinstall the network stack |

**Troubleshooting order (bottom-up):** ping 127.0.0.1 (own stack) → ping own IP → ping default gateway → ping an outside IP → ping a name (DNS).

## 5. Sharing files and printers in Windows

- **Workgroup**: a **peer-to-peer** group; each PC keeps its own user accounts; no central server.
- **Domain**: user accounts and logins are controlled centrally by a **domain controller** running **Active Directory**.
- **Network discovery**: the setting that lets this PC **see other computers and be seen**.
- **Network profile**: choose **Public** (hidden, safer) on station or café Wi-Fi; **Private** at home or in the lab.
- **Share a folder:** right-click → Properties → **Sharing** tab → Advanced Sharing.
- **Share permissions** (Read, Change, Full Control) and **NTFS permissions** both apply; the user gets the **more restrictive** of the two.
- A share name ending in **$** (for example Data$) is a **hidden share**: it does not show when browsing.
- Open a share with a **UNC path**: `\\Computer\Share` (for example `\\LAB1\Reports` in the Run box).
- **Mapping a network drive** = giving a shared folder a drive letter such as Z:.
- Windows file and printer sharing uses **SMB** (Server Message Block), port 445.
- **Samba** lets **Linux or UNIX share files and printers with Windows** using SMB.
- **Printer sharing**: the PC the printer is attached to must be **switched on** and sharing it; or use a **network printer** with its own IP.

## 6. Asked in past papers

- Software that lets Linux or UNIX share files and printers with Windows → **Samba**.

## 7. Easily confused

- **ping vs tracert**: ping = "are you there?"; tracert = "**which routers** are on the way?"
- **tracert vs pathping**: pathping adds **packet loss at each hop**.
- **ipconfig vs ifconfig**: Windows vs Linux.
- **arp -a vs getmac**: arp -a shows **other** devices' MACs it has learned; getmac shows **your own**.
- **Workgroup vs domain**: no central control vs central domain controller.
- **169.254 vs 127.0.0.1**: DHCP failed vs loopback.

## 8. Memory aids

- "**I** **P**ing **T**he **N**et **N**ow": **I**pconfig, **P**ing, **T**racert, **N**etstat, **N**slookup, the five most asked.
- **nslookup** = **n**ame **s**erver **lookup**.
- **UNC** starts with **two backslashes**: "two doors to another PC".

## 9. One-minute revision

- ipconfig (/all, /release, /renew, /flushdns); ping (ICMP, -t); tracert; pathping; netstat; nslookup; arp -a; getmac; hostname.
- Linux: ifconfig / ip addr, traceroute, dig.
- 169.254 = no DHCP; timed out = no reply; IP OK but no names = DNS.
- Workgroup = P2P; domain = domain controller (Active Directory).
- `\\PC\Share`; map drive; $ = hidden share; SMB; Samba for Linux.

## 10. Practice questions

**Q1 (Easy).** Which Windows command shows the IP address, subnet mask and default gateway?
- A) ping  B) ipconfig  C) tracert  D) hostname
- **Answer: B.**

**Q2 (Easy).** Which command tests whether another computer answers on the network?
- A) ping  B) netstat  C) getmac  D) nslookup
- **Answer: A.**

**Q3 (Easy).** Which command shows the computer's name?
- A) ipconfig  B) hostname  C) arp -a  D) route print
- **Answer: B.**

**Q4 (Medium).** A PC can ping 8.8.8.8 but cannot open any website by name. What is most likely wrong?
- A) The cable  B) The network card  C) DNS  D) The monitor
- **Answer: C.**

**Q5 (Medium).** Which command lists every router a packet passes through?
- A) ping  B) tracert  C) ipconfig  D) arp
- **Answer: B.**

**Q6 (Medium).** Which pair of commands gives up the DHCP address and asks for a new one?
- A) ipconfig /all and /flushdns  B) ipconfig /release and /renew  C) ping -t and -n  D) netstat -a and -n
- **Answer: B.**

**Q7 (Medium).** What does a $ at the end of a Windows share name do?
- A) Makes it read-only  B) Hides it from network browsing  C) Encrypts it  D) Charges for access
- **Answer: B.**

**Q8 (Hard).** In a Windows domain, logins are checked centrally by the:
- A) DHCP server  B) Domain controller  C) DNS cache  D) Workgroup leader
- **Answer: B.**

## Sources

- Microsoft Learn, Windows commands reference (ipconfig, ping, tracert, netstat, nslookup): https://learn.microsoft.com/windows-server/administration/windows-commands/windows-commands
- Samba project: https://www.samba.org
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$note$),
    ('email-communication', 'Email and online communication: exam notes', $note$> **Exam focus:** About **1 of the 100 questions** (estimate from the 2024 papers) comes from email and online communication. Most asked: **parts of an email address** (the @ sign, user name, domain), **To, CC and BCC**, **attachments, drafts, forward and Reply All**, **SMTP, POP3 and IMAP**, **spam and netiquette**, and online tools such as **VoIP, video conferencing, DigiLocker and UMANG**.

## 1. Understand the topic

**Email (electronic mail)** sends messages and files from one person to another over the internet. It is **asynchronous**: the receiver reads it later. **Chat** and **video calls** are **real-time (synchronous)**.

**Email address:** `ravi.kumar@example.com`

- `ravi.kumar` = **user name** (mailbox);
- **@** = "at"; **every email address must have exactly one @**;
- `example.com` = **domain name of the mail server**.

**Ray Tomlinson** sent the first network email in **1971** on ARPANET and **chose the @ sign**.

## 2. Parts of an email

| Field or part | Meaning |
| --- | --- |
| **From** | Sender's address |
| **To** | Main receivers |
| **CC** (**Carbon Copy**) | Extra receivers; **everyone can see these addresses** |
| **BCC** (**Blind Carbon Copy**) | Hidden receivers: **others cannot see BCC addresses**; only the sender knows. Use it to mail 50 parents without showing their addresses to each other |
| **Subject** | A **short line telling what the message is about** |
| **Body** | The message itself |
| **Attachment** | A **file sent along with the email** (paper-clip icon). Gmail allows **25 MB** directly; bigger files go as a Drive link |
| **Signature** | Text **added automatically at the end** (name, post, phone) |

## 3. Email folders and actions

| Term | Meaning |
| --- | --- |
| **Inbox** | Received mail |
| **Outbox** | Mail waiting to be sent |
| **Sent** | Copies of mail you sent |
| **Drafts** | **Written and saved but not yet sent** |
| **Spam / Junk** | **Unwanted bulk mail**, filtered automatically |
| **Trash / Bin** | Deleted mail (kept for a while) |
| **Reply** | Answer only the sender |
| **Reply All** | Answer **the sender and everyone in To and CC** |
| **Forward** | Send a received email, **with its attachments**, to **a new person** |
| **Archive** | Remove from the inbox without deleting |

**"Delivery failed" / bounced mail** usually means the **receiver's address is wrong** or the mailbox is full.

## 4. Email protocols

| Protocol | Job | Port |
| --- | --- | --- |
| **SMTP** | **Sends** mail from the client to the server and between servers | 25 (587 for clients) |
| **POP3** | **Downloads** mail to one device; usually **deletes it from the server** | 110 (995 secure) |
| **IMAP** | **Keeps mail on the server** and **syncs folders and read status on every device** | 143 (993 secure) |
| **MIME** | Lets email carry **attachments, pictures and non-English text** (such as Hindi) | n/a |

A **DNS MX record** names the **mail server** for a domain.

## 5. Ways to use email

- **Webmail**: read and send mail **inside a web browser** without installing anything: **Gmail, Outlook.com, Yahoo Mail, Rediffmail**.
- **Email client**: a program installed on the computer: **Microsoft Outlook, Mozilla Thunderbird**, Apple Mail.

## 6. Netiquette (email and online manners)

- Writing **IN CAPITAL LETTERS** is taken as **shouting**.
- Always fill in a clear **subject**; keep messages short; check before **Reply All**.
- Don't forward chain mails or open attachments from unknown senders (**phishing, viruses**).
- Use **BCC** for large groups to protect privacy.

## 7. Online communication tools

| Tool | What it is | Examples |
| --- | --- | --- |
| **Instant messaging / chat** | Real-time text | WhatsApp, Telegram, Google Chat |
| **VoIP** (**Voice over Internet Protocol**) | **Phone calls over the internet** | WhatsApp call, Skype |
| **Video conferencing** | Live meeting with video | **Zoom**, **Google Meet**, Microsoft Teams, Jitsi |
| **Social networking** | Sharing posts and contacts | Facebook, Instagram, X (microblogging) |
| **Professional networking** | **Work contacts and job search** | **LinkedIn** |
| **Blog / wiki** | Online journal / pages many users edit | Blogger, Wikipedia |
| **Forum** | Topic-wise discussion board | Online help forums |

**Government of India online services** (Digital India):

- **DigiLocker**: a government service to **store and share official documents** (Aadhaar, marksheets, licence) digitally.
- **UMANG** (Unified Mobile Application for New-age Governance): **one app giving many government services**.
- **e-Hospital, e-Sign, BHIM UPI, MyGov** are other Digital India services.

## 8. Asked in past papers

- Protocol that lets an email program **download** messages from the server → **POP3**.
- Character that must be in every email address → **@**.

## 9. Easily confused

- **CC vs BCC**: CC addresses are **visible to all**; BCC addresses are **hidden**.
- **Reply All vs Forward**: Reply All goes to the **same people**; Forward goes to a **new person** with attachments.
- **POP3 vs IMAP**: POP3 **downloads** to one device; IMAP **stays on the server**, synced.
- **SMTP vs POP3**: **S**MTP **S**ends; POP3 receives.
- **Drafts vs Outbox**: Drafts = not sent yet by choice; Outbox = waiting to go.
- **Webmail vs email client**: browser vs installed program.

## 10. Memory aids

- "**BCC = Be Careful, Concealed**": hidden addresses.
- "**SMTP = Send Mail To People**".
- **POP** = pick up your post and take it home; **IMAP** = I **M**anage **A**ll **P**laces (every device in sync).
- CAPITALS = shouting.

## 11. One-minute revision

- user@domain; one @; Ray Tomlinson chose @ (1971).
- To, CC (visible), BCC (hidden), Subject, Attachment (Gmail 25 MB), Signature.
- Drafts = saved not sent; Forward = to new person with attachments; Reply All = sender + all.
- SMTP sends (25); POP3 downloads (110); IMAP syncs (143); MIME = attachments and Hindi text; MX record = mail server.
- VoIP = calls over internet; Zoom/Meet = video; LinkedIn = jobs; DigiLocker = documents; UMANG = many govt services.

## 12. Practice questions

**Q1 (Easy).** Which character must be in every email address?
- A) #  B) &  C) @  D) %
- **Answer: C.**

**Q2 (Easy).** A file sent along with an email is called a/an:
- A) Signature  B) Attachment  C) Draft  D) Subject
- **Answer: B.**

**Q3 (Easy).** In email, what does CC stand for?
- A) Central Copy  B) Carbon Copy  C) Common Contact  D) Copy Control
- **Answer: B.**

**Q4 (Medium).** A teacher mails 40 parents and does not want them to see each other's addresses. Which field should hold the addresses?
- A) To  B) CC  C) BCC  D) Subject
- **Answer: C.**

**Q5 (Medium).** Which protocol keeps mail on the server so a phone and a laptop show the same inbox?
- A) POP3  B) SMTP  C) IMAP  D) FTP
- **Answer: C.**

**Q6 (Medium).** An email written and saved but not yet sent is kept in:
- A) Inbox  B) Sent  C) Drafts  D) Spam
- **Answer: C.**

**Q7 (Medium).** What does VoIP stand for?
- A) Video over Internet Protocol  B) Voice over Internet Protocol  C) Voice of Indian Post  D) Virtual Office IP
- **Answer: B.**

**Q8 (Hard).** Which standard lets an email carry pictures, attachments and Hindi text?
- A) SMTP  B) MIME  C) POP3  D) HTML
- **Answer: B.**

## Sources

- RFC 5321 (SMTP), RFC 1939 (POP3), RFC 9051 (IMAP), RFC 2045 (MIME).
- DigiLocker: https://www.digilocker.gov.in ; UMANG: https://web.umang.gov.in
- Gmail Help, attachment size limits: https://support.google.com/mail/answer/6584
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$note$)
  ) as v(slug, title, body)
  join public.subjects s on s.slug = 'networking' and s.track = 'trade'
  join public.topics t on t.subject_id = s.id and t.slug = v.slug
  where not exists (select 1 from public.notes x where x.topic_id = t.id and x.title = v.title);
  get diagnostics v_added = row_count;

  perform set_config('request.jwt.claims', '', true);
  raise notice 'networking notes added: %', v_added;
end $$;

insert into public.schema_updates (name, ran_at) values ('0068_networking_notes', now()) on conflict (name) do nothing;
