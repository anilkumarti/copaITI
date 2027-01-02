> **Exam focus:** About **5 of the 100 questions** come from network models, addressing and topologies, and networking as a whole rose sharply in 2024. Most asked: **which OSI layer does a job**, **layer order**, **TCP vs UDP**, **IPv4/IPv6/MAC sizes**, **subnet masks and IP classes**, **topologies**, **transmission modes** and **protocols such as ARP, DHCP, PPP**.

## 1. Understand the topic
A **computer network** is two or more computers connected to share data and resources (printers, internet). A **protocol** is an agreed set of rules for communication, like a common language.

Moving a message needs many jobs: making signals, finding the right computer, choosing a route, checking errors and showing the result. **Network models** split these jobs into **layers**; each layer serves the one above it.

- The **OSI model** (Open Systems Interconnection) has **7 layers**. It was published by **ISO** in 1984. It is a **reference model** used for learning and troubleshooting.
- The **TCP/IP model** has **4 layers** (some books say 5). It is the model the **Internet actually uses**; it came from the US ARPANET project.

```
 SENDER                                   RECEIVER
 7 Application    data                        ^
 6 Presentation   data                        |
 5 Session        data                        |
 4 Transport      segment (TCP) / datagram    |
 3 Network        packet                      |
 2 Data Link      frame                       |
 1 Physical       bits  ----------------->  bits
```

Going down at the sender, each layer adds its own header (**encapsulation**). Going up at the receiver, the headers are removed (**decapsulation**). The data at each layer is a **PDU** (protocol data unit).

Try it: build a packet layer by layer, decode each header, then unwrap it at the server. Change the app to see which parts change.

{{tool:packet}}

## 2. The seven OSI layers
| No. | Layer | Main job | Protocols and devices | PDU |
| --- | --- | --- | --- | --- |
| 7 | **Application** | Network services for user programs; closest to the user | HTTP, HTTPS, FTP, SMTP, POP3, IMAP, DNS, Telnet, SSH, SNMP, DHCP | Data |
| 6 | **Presentation** | Translation of formats, **encryption**, **compression** | JPEG, GIF, MPEG, ASCII, EBCDIC, SSL/TLS | Data |
| 5 | **Session** | Opens, manages and closes sessions (dialogue control, checkpoints) | RPC, NetBIOS, PPTP, SQL session | Data |
| 4 | **Transport** | End-to-end delivery, **port numbers**, segmentation, **flow control**, error recovery | **TCP, UDP** | Segment |
| 3 | **Network** | **Logical (IP) addressing** and **routing** | **IP**, ICMP, IGMP, ARP*, OSPF, RIP; **router**, layer-3 switch | Packet |
| 2 | **Data Link** | Framing, **MAC addressing**, error detection (CRC), media access | Ethernet, PPP, HDLC, Wi-Fi (802.11); **switch, bridge, NIC** | Frame |
| 1 | **Physical** | Sends raw **bits** as electrical, light or radio signals; cables and connectors | **Hub, repeater**, cables, RJ45, modem | Bits |

*ARP links layers 2 and 3; most books place it at the Network layer.

- Order from the **bottom (1) to the top (7)**: Physical, Data Link, Network, **Transport (4th)**, Session, Presentation, Application.
- Memory trick, bottom to top: **Please Do Not Throw Sausage Pizza Away**. Top to bottom: **All People Seem To Need Data Processing**.
- The Data Link layer has two sub-layers: **LLC** (Logical Link Control) and **MAC** (Media Access Control).

Try it: tap a layer to see its data unit, devices, protocols and a common exam question.

{{tool:osi}}

## 3. TCP/IP model and OSI side by side
| TCP/IP layer | Matching OSI layers | Protocols |
| --- | --- | --- |
| **Application** | Application + Presentation + Session (top three) | HTTP, FTP, SMTP, DNS, DHCP |
| **Transport** (Host-to-host) | Transport | TCP, UDP |
| **Internet** | Network | IP, ICMP, ARP |
| **Network Access** (Link) | Data Link + Physical | Ethernet, Wi-Fi |

See the layers as pictures: fit OSI into TCP/IP, watch the TCP handshake against UDP, follow one packet's addresses across two routers, find which layer a fault is in, and race the 60-second layer sprint.

{{tool:osilab}}

## 4. TCP and UDP
| TCP | UDP |
| --- | --- |
| Transmission Control Protocol | User Datagram Protocol |
| **Connection-oriented**: sets up a connection first with a **three-way handshake (SYN, SYN-ACK, ACK)** | **Connectionless**: just sends |
| **Reliable**: acknowledgements, resends lost data, keeps order | **No delivery guarantee**, no order |
| Slower, bigger header (20 bytes) | **Faster**, small header (8 bytes) |
| Web, email, file transfer | **Video calls, live streaming, online games, DNS queries, VoIP** |

## 5. Addresses
| Address | Size | Layer | Example |
| --- | --- | --- | --- |
| **MAC (physical) address** | **48 bits**, 12 hex digits | Data Link | 00-1A-2B-3C-4D-5E |
| **IPv4 address** | **32 bits**, four numbers 0–255 separated by **dots** | Network | 192.168.1.10 |
| **IPv6 address** | **128 bits**, **eight groups of four hexadecimal digits** separated by **colons** | Network | 2001:0db8:0000:0000:0000:0000:0000:0001 |
| **Port number** | 16 bits (0–65535) | Transport | 443 |

- The MAC address is burned into the **NIC** by the maker; the first half (24 bits) identifies the maker (OUI).
- IPv6 short form: leading zeros may be dropped and **one** run of zero groups replaced by **::** (2001:db8::1).
- IPv4 gives about 4.3 billion addresses (2³²); IPv6 gives 2¹²⁸.

**IPv4 classes**
| Class | First number | Default subnet mask | Use |
| --- | --- | --- | --- |
| A | 1–126 | **255.0.0.0** (/8) | Very large networks |
| B | 128–191 | **255.255.0.0** (/16) | Medium networks |
| C | 192–223 | **255.255.255.0** (/24) | Small networks |
| D | 224–239 | — | **Multicast** |
| E | 240–255 | — | Experimental |

- **127.0.0.1** is the **loopback** address (localhost): the computer talking to itself.
- **Private addresses** (used inside homes and offices, not on the internet): **10.0.0.0–10.255.255.255**, **172.16.0.0–172.31.255.255**, **192.168.0.0–192.168.255.255**.
- **169.254.x.x** (APIPA) is self-assigned when no DHCP server answers.
- A **subnet mask** has **32 bits**; it separates the **network part** of an IP address from the **host (computer) part**. 255.255.255.0 = /24: the first three numbers are the network, the last is the host.
- Hosts in a subnet = 2ⁿ − 2, where n is the number of host bits (a /24 gives 254 usable hosts).
- **Default gateway**: the router address a computer uses to reach other networks.

## 6. Important protocols and port numbers
| Protocol | Job | Port |
| --- | --- | --- |
| **HTTP**<small>HyperText Transfer Protocol</small> | Web pages | **80** |
| **HTTPS**<small>HyperText Transfer Protocol Secure</small> | Secure web (TLS) | **443** |
| **FTP**<small>File Transfer Protocol</small> | File transfer | **20** (data), **21** (control) |
| **SSH**<small>Secure Shell</small> | Secure remote login | **22** |
| **Telnet**<small>Teletype Network</small> | Remote login (not encrypted) | **23** |
| **SMTP**<small>Simple Mail Transfer Protocol</small> | **Sending** email | **25** |
| **DNS**<small>Domain Name System</small> | Names to IP addresses | **53** |
| **DHCP**<small>Dynamic Host Configuration Protocol</small> | **Gives IP addresses automatically** | 67/68 |
| TFTP<small>Trivial File Transfer Protocol</small> | Simple file transfer over UDP | 69 |
| **POP3**<small>Post Office Protocol version 3</small> | **Receiving** email (downloads) | **110** |
| NTP<small>Network Time Protocol</small> | Time synchronisation | 123 |
| **IMAP**<small>Internet Message Access Protocol</small> | Receiving email (kept on server) | **143** |
| SNMP<small>Simple Network Management Protocol</small> | Network management | 161 |
| RDP<small>Remote Desktop Protocol</small> | Windows Remote Desktop | 3389 |

- **ARP** (Address Resolution Protocol) finds the **MAC address for a known IP address**; RARP does the reverse.
- **ICMP** carries error and test messages; **ping** uses ICMP echo to test whether another computer answers; **tracert/traceroute** shows the route.
- **SLIP** (Serial Line Internet Protocol) sent IP over a **serial line**. **PPP** (Point-to-Point Protocol) **replaced it**, adding **error checking and login authentication** (PAP, CHAP).
- **RPC** (Remote Procedure Call): a program runs a procedure that actually executes on another computer.
- **Samba** lets Linux/UNIX share files and printers with Windows using the **SMB** protocol.
- **NAT** lets many private addresses share one public IP.
- Useful commands: **ipconfig** (Windows) / **ifconfig** or `ip a` (Linux) show your own address; **ipconfig /all** shows the MAC; **nslookup** queries DNS; **netstat** lists connections.

Try it: read the job and tap the protocol that does it.

{{tool:pick}}

See the ports as pictures: walk round a building with one door per protocol, tap the right part of everyday screens, and label the arrows on network diagrams.

{{tool:portpics}}

Practise ports five ways: guard a server as its firewall, split the look-alike twins, learn a story hook for each number, name a server from a port scan, and race the 60-second sprint.

{{tool:portlab}}

## 7. Topologies
| Topology | Layout | Good | Bad |
| --- | --- | --- | --- |
| **Bus** | All computers on one main cable (backbone) | Cheap, little cable | One cable fault stops all; needs a **terminator at each end** to stop signals reflecting back |
| **Star** | All connect to a central **hub or switch** | Easy to add and find faults | Central device fails → network fails |
| **Ring** | Each computer joined to two neighbours in a **closed loop**; data passes from one to the next | Orderly; token passing avoids collisions | One break can stop the ring |
| **Mesh** | **Every computer linked directly to every other** | Very reliable | Costly; a full mesh of n nodes needs **n(n − 1)/2** links |
| **Tree** | **Star networks joined through a bus backbone** (star-bus) | Expandable, hierarchical | Backbone failure splits it |
| **Hybrid** | Mix of two or more | Flexible | Complex |

## 8. Transmission modes and network types
| Mode | Direction | Example |
| --- | --- | --- |
| **Simplex** | **One way only** | Radio, TV broadcast, keyboard to computer |
| **Half duplex** | **Both ways, one at a time** | **Walkie-talkie** |
| **Full duplex** | **Both ways at the same time** | **Telephone**, mobile call |

| Network | Area |
| --- | --- |
| **PAN** | Personal, a few metres (Bluetooth) |
| **LAN** | A room, building or campus |
| **CAN** | Campus |
| **MAN** | A city (cable TV network) |
| **WAN** | Country or world (the Internet is the largest WAN) |

**IEEE 802 standards:** **802.3 = Ethernet** (wired), **802.11 = Wi-Fi** (wireless LAN), 802.15 = Bluetooth/PAN, 802.16 = WiMAX, 802.5 = Token Ring. **Ethernet** was developed by **Robert Metcalfe** and his team at **Xerox PARC** in the 1970s.

**Peer-to-peer** networks have no central server; every computer is equal. **Client–server** networks have a server that provides services to clients.

## 9. Exam insights
**What happens when you open a website** (the whole model in one story):
1. **DNS** (Application, UDP 53) turns the name into an IP address.
2. **TCP** (Transport) opens a connection with the **three-way handshake: SYN → SYN-ACK → ACK**, to port **443**.
3. **TLS** encrypts the session (Presentation job; TLS 1.3 needs one round trip).
4. **IP** (Network) puts source and destination IP addresses on each packet; routers forward it hop by hop, and **TTL** drops by 1 at each router.
5. **ARP** finds the MAC address of the **default gateway**; Ethernet or Wi-Fi (Data Link) puts it in the frame, with an **FCS/CRC** for error checks.
6. The NIC sends **bits** as electrical, light or radio signals (Physical).

| If the question mentions… | The layer is |
| --- | --- |
| Port number, segment, flow control, TCP/UDP | **4 Transport** |
| IP address, routing, packet, router, TTL | **3 Network** |
| MAC address, frame, switch, CRC | **2 Data Link** |
| Encryption, compression, format translation | **6 Presentation** |
| Dialogue control, checkpoints, session setup | **5 Session** |
| Cable, voltage, hub, repeater, bits | **1 Physical** |

> **Trap:** The **IP address changes never** along the path, but the **MAC addresses change at every router**, because each hop is a new frame.

> **Remember:** TCP = **phone call** (connect first, every word confirmed). UDP = **post card** (just send it). Video calls, DNS lookups and online games use UDP because speed matters more than resending.

## 10. Asked in past papers
- Data passing from one computer to the next in a **closed loop** is a **ring** topology.
- **UDP** is faster than TCP but does not confirm delivery.
- A radio broadcast is **simplex**; a walkie-talkie is **half duplex**; a telephone is **full duplex**.
- A **bridge** works at the **Data Link** layer.
- From the bottom, the **fourth** OSI layer is **Transport**.
- An IPv4 subnet mask has **32 bits**; Class C default mask is **255.255.255.0**.
- **IEEE 802.3** is Ethernet; Ethernet came from **Xerox PARC**.
- **Mesh**: every computer joined to every other.
- **SLIP** sent IP over a **serial line**; **PPP** replaced it with error checking and authentication.
- A **MAC address** is **48 bits**.
- The **Network layer** gives logical addresses and chooses routes.
- The **Presentation layer** handles encryption and format changes.
- The **Application layer** is at the top, closest to the user.
- **ping** tests whether another computer answers.
- **DHCP** gives IP addresses automatically; **ARP** finds the MAC for an IP address.
- A **bus** needs **terminators** to stop signals reflecting.
- IPv6 groups are separated by **colons** and each group has **4 hex digits**.
- TCP/IP's **Application** layer does the work of the top three OSI layers.
- **10.5.20.3** is a private IP address.
- **Samba** shares files between Linux and Windows.
- A **tree** topology joins star networks through one main cable.
- **RPC** runs a procedure on another computer.

## 11. Easily confused
| These | The deciding difference |
| --- | --- |
| **MAC vs IP address** | 48-bit fixed hardware address for the local link vs 32/128-bit logical address across networks |
| **Switch vs router** | Forwards frames inside a LAN by MAC (layer 2) vs moves packets between networks by IP (layer 3) |
| **Hub vs switch** | Repeats to every port (layer 1) vs sends only to the right port (layer 2) |
| **TCP vs UDP** | Reliable, connection-oriented vs fast, connectionless |
| **ARP vs DNS** | IP → MAC vs name → IP |
| **DHCP vs DNS** | Gives an IP address vs looks up an IP address |
| **SMTP vs POP3/IMAP** | Sends mail vs receives mail |
| **POP3 vs IMAP** | Downloads and usually removes from server vs keeps mail on the server in sync |
| **Session vs Transport** | Manages the dialogue vs delivers the data reliably |
| **Half vs full duplex** | One direction at a time vs both together |
| **Packet vs frame vs segment** | Layer 3 vs layer 2 vs layer 4 |

> **Trap:** "Fourth layer" counts **from the bottom** (Transport). Counting from the top, the fourth layer is also Transport, because 7 layers have Transport in the middle. The **third** from the bottom is **Network**; the third from the top is **Session**.

## 12. Memory aids
- **Please Do Not Throw Sausage Pizza Away** (1 → 7).
- **Bits → Frames → Packets → Segments → Data** ("Big Fat Pigs Sit Down").
- **Hub 1, Switch 2, Router 3**.
- **48 – 32 – 128**: MAC, IPv4, IPv6 bits.
- **Ports**: 20/21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS.

## 13. One-minute revision
1. OSI 7 layers (ISO); TCP/IP 4 layers (Internet).
2. Bottom to top: Physical, Data Link, Network, Transport, Session, Presentation, Application.
3. Router layer 3; switch and bridge layer 2; hub and repeater layer 1.
4. Presentation = encryption, compression, format.
5. TCP reliable with 3-way handshake; UDP fast, no guarantee.
6. MAC 48 bits; IPv4 32 bits with dots; IPv6 128 bits, 8 groups of 4 hex digits with colons.
7. Class C mask 255.255.255.0; private 10.x, 172.16–31.x, 192.168.x; 127.0.0.1 loopback.
8. DHCP gives addresses; DNS names → IP; ARP IP → MAC; ping uses ICMP.
9. Ring = loop; mesh = everyone linked, n(n−1)/2; bus needs terminators; tree = stars on a bus.
10. Simplex radio; half duplex walkie-talkie; full duplex telephone.

## 14. Practice questions
**Q1 (Easy).** Which OSI layer is responsible for routing packets between networks?
- A) Data Link  B) Transport  C) Network  D) Session
- **Answer: C.** Routers and IP work at the Network layer.

**Q2 (Easy).** How many bits are in an IPv4 address?
- A) 16  B) 32  C) 48  D) 128
- **Answer: B.** MAC is 48 and IPv6 is 128.

**Q3 (Easy).** A walkie-talkie works in which mode?
- A) Simplex  B) Half duplex  C) Full duplex  D) Multiplex
- **Answer: B.** Both sides talk, but one at a time.

**Q4 (Medium).** Which protocol gives a laptop its IP address automatically when it joins Wi-Fi?
- A) DNS  B) ARP  C) DHCP  D) SMTP
- **Answer: C.**

**Q5 (Medium).** Which is the default subnet mask of a Class B address?
- A) 255.0.0.0  B) 255.255.0.0  C) 255.255.255.0  D) 255.255.255.255
- **Answer: B.**

**Q6 (Medium).** Which statement about UDP is true?
- A) It uses a three-way handshake  B) It resends lost data  C) It is connectionless and faster than TCP  D) It works at the Network layer
- **Answer: C.**

**Q7 (Medium).** How many links does a full mesh of 6 computers need?
- A) 6  B) 12  C) 15  D) 30
- **Answer: C.** 6 × 5 ÷ 2 = 15.

**Q8 (Medium).** Which OSI layer compresses and encrypts data?
- A) Application  B) Presentation  C) Session  D) Transport
- **Answer: B.**

**Q9 (Hard).** Which address is a private IPv4 address?
- A) 172.32.5.1  B) 192.169.1.1  C) 172.20.10.5  D) 11.0.0.1
- **Answer: C.** The private range is 172.16.0.0 to 172.31.255.255.

**Q10 (Hard).** Which protocol replaced SLIP and added authentication and error detection?
- A) PPTP  B) PPP  C) HDLC  D) ARP
- **Answer: B.** PPP = Point-to-Point Protocol.

**Q11 (Medium).** What is the correct order of the TCP three-way handshake?
- A) ACK, SYN, SYN-ACK  B) SYN, SYN-ACK, ACK  C) SYN, ACK, FIN  D) SYN-ACK, SYN, ACK
- **Answer: B.**

**Q12 (Hard).** As a packet crosses three routers, which address stays the same from source to destination?
- A) Source MAC  B) Destination MAC  C) Destination IP  D) All of them change
- **Answer: C.** MAC addresses are rewritten at every hop; the IP addresses stay (unless NAT is used).

## Sources
- DGT COPA CTS 3.0, pages 11-13 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IANA port number registry: https://www.iana.org/assignments/service-names-port-numbers
- RFC 1918 (private IPv4 addresses): https://www.rfc-editor.org/rfc/rfc1918
- Facts asked in the MPESB COPA papers of 2022 and 2024.
