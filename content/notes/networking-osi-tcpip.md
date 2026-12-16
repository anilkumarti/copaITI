## Concept explanation
A network needs many jobs done to move a message: making signals, finding the right computer, checking errors and showing the result. The **OSI model** splits these jobs into 7 layers. It is a reference model for understanding and troubleshooting. Real networks, including the Internet, run on the **TCP/IP model**.

Memory trick (layer 1 to 7): **Please Do Not Throw Sausage Pizza Away**.

```
 SENDER                              RECEIVER
 7 Application    data                   ^
 6 Presentation   data                   |
 5 Session        data                   |
 4 Transport      segment                |
 3 Network        packet                 |
 2 Data Link      frame                  |
 1 Physical       bits  ------------->  bits
```
Going down, each layer adds its own header (**encapsulation**). Going up, headers are removed (**decapsulation**).

## Important definitions
- **Protocol**: an agreed set of rules for communication.
- **ISO**: the organisation that published the OSI model. OSI means Open Systems Interconnection.
- **PDU**: protocol data unit, the name of the data at a layer (segment, packet, frame, bits).
- **MAC address**: 48-bit hardware address, used at the Data Link layer.
- **IP address**: logical address used at the Network layer. IPv4 is 32-bit, IPv6 is 128-bit.
- **Port number**: identifies an application at the Transport layer.

## Important facts for the exam
| Layer | Name | Main job | Examples | PDU |
| --- | --- | --- | --- | --- |
| 7 | Application | Services to user programs | HTTP, FTP, SMTP, DNS | Data |
| 6 | Presentation | Format, encryption, compression | JPEG, ASCII | Data |
| 5 | Session | Start, manage, end sessions | RPC, NetBIOS | Data |
| 4 | Transport | End-to-end delivery, ports | TCP, UDP | Segment |
| 3 | Network | Logical addressing, routing | IP, ICMP, router | Packet |
| 2 | Data Link | Framing, MAC address, error detection | Ethernet, switch, bridge | Frame |
| 1 | Physical | Bits over the medium | cable, hub, repeater | Bits |

- Common ports: HTTP 80, HTTPS 443, FTP 21, SSH 22, Telnet 23, SMTP 25, DNS 53, POP3 110, IMAP 143.

## Comparisons and differences
| OSI | TCP/IP |
| --- | --- |
| 7 layers | 4 layers |
| Application, Presentation, Session | Application |
| Transport | Transport |
| Network | Internet |
| Data Link, Physical | Network Access (Link) |
| Reference model | Used on the Internet |

| TCP | UDP |
| --- | --- |
| Connection-oriented | Connectionless |
| Reliable, ordered, retransmits | No delivery guarantee |
| Slower, more overhead | Faster, less overhead |
| Web, email, file transfer | Live video, voice, DNS queries |

## Practical example
You open a web page. The browser makes an HTTP request (layer 7), HTTPS encrypts it, TCP cuts it into segments with port 443 (layer 4), IP adds source and destination addresses (layer 3), Ethernet or Wi-Fi adds MAC addresses (layer 2), and signals carry the bits (layer 1).

## Important exam points
- Router works at layer 3. Switch and bridge at layer 2. Hub and repeater at layer 1.
- Encryption and compression are linked with the Presentation layer.
- Error detection with a frame check sequence is done at layer 2.
- Flow control and reliable delivery between hosts are Transport layer jobs.
- TCP sets up a connection with a three-way handshake: SYN, SYN-ACK, ACK.

## Commonly confused
- **MAC vs IP**: MAC identifies the network card on the local link. IP identifies the host across networks.
- **Switch vs router**: a switch forwards frames inside a network using MAC. A router moves packets between networks using IP.
- **Session vs Transport**: Session manages the dialogue. Transport delivers the data.
- **ARP**: finds the MAC address for a known IPv4 address.
- **DNS**: turns a name into an IP address. DHCP gives a device its IP address.

## Quick revision
1. OSI has 7 layers, TCP/IP has 4.
2. Bottom to top: Physical, Data Link, Network, Transport, Session, Presentation, Application.
3. Segment, packet, frame, bits.
4. TCP is reliable, UDP is fast.
5. Router layer 3, switch layer 2, hub layer 1.
6. IPv4 32-bit, IPv6 128-bit, MAC 48-bit.
7. HTTPS uses port 443.

## Asked in past papers
- **SLIP** (Serial Line Internet Protocol) carried IP over a serial line. **PPP** replaced it, with error checking and login.
- **Subnet mask**: 32 bits; it separates the network part of an IP address from the computer part. Class C default: 255.255.255.0.
- **IPv6**: 128 bits, eight groups of four hexadecimal digits, separated by colons.
- **Modes**: radio is simplex, a walkie-talkie is half duplex, a telephone is full duplex.
- **IEEE 802.3** is Ethernet and **802.11** is Wi-Fi. Ethernet was developed at Xerox PARC.
- A **bus** needs a terminator at each end. A **tree** joins star networks through a bus.
- **RPC** (Remote Procedure Call) runs a procedure on another computer. **Samba** shares files between Linux and Windows.

## Practice questions
**Q1 (Easy).** A router decides where to send a packet by looking at its:
- A) MAC address  B) IP address  C) Port number  D) File name
- **Answer: B.** Routing uses logical addresses at the Network layer.

**Q2 (Easy).** The PDU at the Data Link layer is called a:
- A) Segment  B) Packet  C) Frame  D) Bit
- **Answer: C.**

**Q3 (Medium).** Which pair of OSI layers has no separate layer of its own in TCP/IP, being merged into Application?
- A) Session and Presentation  B) Network and Transport  C) Physical and Network  D) Transport and Session
- **Answer: A.**

**Q4 (Medium).** Which protocol finds a MAC address from a known IPv4 address?
- A) DNS  B) DHCP  C) ARP  D) ICMP
- **Answer: C.**

**Q5 (Medium).** Which is the correct order of the TCP handshake?
- A) ACK, SYN, SYN-ACK  B) SYN, ACK, SYN-ACK  C) SYN-ACK, SYN, ACK  D) SYN, SYN-ACK, ACK
- **Answer: D.**

**Q6 (Hard).** A live video call drops a few frames but never pauses to resend them. It most likely uses:
- A) UDP  B) TCP  C) FTP  D) SMTP
- **Answer: A.** UDP does not retransmit.

## Sources
- DGT COPA CTS 3.0, pages 29-30 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- TCP, RFC 9293: https://www.rfc-editor.org/rfc/rfc9293
- UDP, RFC 768: https://www.rfc-editor.org/rfc/rfc768
- ARP, RFC 826: https://www.rfc-editor.org/rfc/rfc826
- Port numbers, IANA registry: https://www.iana.org/assignments/service-names-port-numbers
- OSI model, ISO/IEC 7498-1. The layer examples are standard textbook mappings, not checked against the ISO text.
