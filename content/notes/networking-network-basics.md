> **Exam focus:** About **2 of the 100 questions** (estimate from the 2024 papers) come from network basics. Most asked: **topologies** (bus, star, ring, mesh, tree) and their weak points, **peer-to-peer vs client–server**, **LAN, MAN, WAN and PAN**, **intranet, extranet and VPN**, and **Ethernet basics** (IEEE 802.3, Xerox PARC, CSMA/CD).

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

Try it: pick a topology, then cut a cable or make the hub fail and see which PCs lose the network.

{{tool:topology}}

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

Try it: sort networks by size, model and who can use them, then pick the transmission mode.

{{tool:nettypes}}

## 8. Exam insights
**Counting questions on topologies** (asked often, with n devices):

| Topology | Cables or links | Failure effect |
| --- | --- | --- |
| **Full mesh** | **n(n − 1) / 2** links; each device needs **n − 1** ports | Very reliable |
| **Star** | **n** cables, all to the hub/switch | Centre fails → all fail; one cable fails → one PC |
| **Ring** | **n** links | One break can stop the ring (unless dual ring) |
| **Bus** | 1 backbone + n drop lines; **terminators** at both ends | Backbone break stops all |

Example: a full mesh of **6** computers needs 6 × 5 / 2 = **15** links.

**Client–server vs peer-to-peer at a glance:** central control, security and backups favour **client–server**; low cost and small size (up to about 10 PCs) favour **peer-to-peer**.

**Transmission modes with everyday examples:** simplex = **TV broadcast, keyboard to PC**; half-duplex = **walkie-talkie**; full-duplex = **phone call**.

> **Trap:** "Physical star, logical bus" is a **hub**-based network: it is wired as a star but every PC hears every signal, as on a bus.

## 9. Asked in past papers

- Which network model keeps files on a central computer that serves others → **client–server**.
- In which network is every computer both client and server → **peer-to-peer**.
- Why a bus needs terminators → **to stop signals reflecting back**.
- Data passing from one computer to the next in a closed loop → **ring**.
- Several star networks joined through one main cable → **tree**.
- IEEE 802.3 describes → **Ethernet**; Ethernet was developed at → **Xerox PARC**.

## 10. Easily confused

- **Tree vs hybrid**: a tree is specifically **stars on a bus**; hybrid is any mix.
- **Physical vs logical topology**: a hub-based star is **physically a star but logically a bus** (every PC hears every signal).
- **Intranet vs extranet**: intranet = staff only; extranet = staff **plus selected outsiders**.
- **CSMA/CD vs CSMA/CA**: **D** = Detect (wired Ethernet); **A** = Avoid (Wi-Fi).
- **MAN vs WAN**: MAN is one **city**; WAN crosses **countries**.

## 11. Memory aids

- Size order: **P-L-M-W** (Personal, Local, Metropolitan, Wide): "**P**lease **L**et **M**e **W**in".
- **Bus** = one road, a pothole stops all traffic. **Star** = a wheel hub, break the hub and all stop.
- **Mesh links** = n(n − 1) / 2, the same as handshakes in a room.

## 12. One-minute revision

- PAN < LAN < MAN < WAN; the internet is the largest WAN.
- P2P = no server, every PC is both; client–server = central server.
- Bus: backbone + terminators; Star: central switch; Ring: closed loop, token; Mesh: most reliable; Tree: stars on a bus.
- Ethernet = IEEE 802.3, Xerox PARC, CSMA/CD. Wi-Fi = 802.11, CSMA/CA.
- Intranet = inside only; extranet = plus partners; VPN = secure tunnel over the internet.

## 13. Practice questions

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

**Q9 (Medium).** How many links does a full mesh of 6 devices need?
- A) 6  B) 12  C) 15  D) 30
- **Answer: C.** 6 × 5 / 2 = 15.

**Q10 (Hard).** Which topology needs terminators at both ends of the main cable?
- A) Star  B) Ring  C) Bus  D) Mesh
- **Answer: C.** Terminators stop the signal reflecting back along the bus.

## Sources

- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE 802.3 Ethernet working group: https://www.ieee802.org/3/
- Facts asked in the MPESB COPA papers of 2022 and 2024.
