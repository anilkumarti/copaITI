> **Exam focus:** About **1 to 2 of the 100 questions** (estimate from the 2024 papers) come from protocols and ports. Most asked: **TCP vs UDP**, **what each protocol does** (HTTP, FTP, SMTP, POP3, IMAP, DNS, DHCP, ARP, ICMP, Telnet, SSH), **well-known port numbers**, and older link protocols (**SLIP, PPP**) and **RPC**.

## 1. Understand the topic

A **protocol** is a set of rules for how two devices send and understand data. The internet uses the **TCP/IP suite**: many protocols, each doing one job.

A **port number** (0 to 65535) tells the computer **which program** should get the data. An **IP address finds the computer; the port finds the program on it.** IP address + port together make a **socket**, for example 192.168.1.10:80.

| Range | Name | Example |
| --- | --- | --- |
| **0–1023** | **Well-known ports** | 80 HTTP, 443 HTTPS |
| 1024–49151 | Registered ports | 3306 MySQL, 3389 RDP |
| 49152–65535 | Dynamic / private (temporary) | Used by your browser for one connection |

Try it: step through every protocol your PC uses to open one web page. Choose HTTP to see what is missing.

{{tool:journey}}

## 2. TCP and UDP (Transport layer)

| | **TCP** (Transmission Control Protocol) | **UDP** (User Datagram Protocol) |
| --- | --- | --- |
| Connection | **Connection-oriented**: sets up a connection first | **Connectionless**: just sends |
| Reliability | **Reliable**: acknowledgements, resends lost data, keeps order | **No guarantee**: no acknowledgements, no resend |
| Speed | Slower, more overhead (20-byte header) | **Faster**, low overhead (8-byte header) |
| Data unit | **Segment** | **Datagram** |
| Used by | Web (HTTP/HTTPS), email, FTP, SSH | **DNS queries, DHCP, video/voice streaming, online games, TFTP, SNMP** |

**TCP three-way handshake:** **SYN → SYN-ACK → ACK**. Closing uses **FIN** and ACK. **Flow control** (sliding window) stops a fast sender from flooding a slow receiver.

Try it: sort everyday apps into TCP or UDP, then match each protocol to its secure version.

{{tool:tcpudp}}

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

Try it: flip the cards until you know every port both ways (port → protocol and protocol → port).

{{tool:ports}}

See the ports as pictures: walk round a building with one door per protocol, tap the right part of everyday screens, and label the arrows on network diagrams.

{{tool:portpics}}

Practise ports five ways: guard a server as its firewall, split the look-alike twins, learn a story hook for each number, name a server from a port scan, and race the 60-second sprint.

{{tool:portlab}}

## 4. Older and other protocols asked

- **SLIP** (Serial Line Internet Protocol): an early way to send IP packets over a **serial line** (dial-up modem). No error checking, no login.
- **PPP** (Point-to-Point Protocol): **replaced SLIP**; adds **error checking and authentication** (PAP, CHAP). PPPoE is used on broadband.
- **RPC** (Remote Procedure Call): a program **calls a procedure that actually runs on another computer**, as if it were local.
- **BOOTP**: the older protocol that DHCP grew out of.
- **Routing protocols**: **RIP** (counts hops, maximum 15), **OSPF** (link-state, inside one organisation), **BGP** (between ISPs; the routing protocol of the internet).
- **HTTP status codes:** **200** OK, **301** moved permanently, **404 not found**, **500** server error.
- **HTTP methods:** **GET** asks for a page (data in the URL); **POST** sends form data in the request body.

Try it: read the job and tap the protocol that does it.

{{tool:pick}}

## 5. Exam insights
**Learn ports in families, not as a list:**

| Family | Ports | Hook |
| --- | --- | --- |
| File transfer | **20/21 FTP**, **22 SFTP (via SSH)**, **69 TFTP (UDP)** | "21 = FTP's control desk, 20 = its data truck" |
| Remote login | **22 SSH** (secure), **23 Telnet** (plain text), **3389 RDP** | SSH is one less than Telnet and much safer |
| Email | **25 SMTP** send, **110 POP3**, **143 IMAP**; secure: **465/587**, **995**, **993** | "Send at 25, pop at 110, map at 143" |
| Web | **80 HTTP**, **443 HTTPS**, 8080 alternate HTTP | |
| Names and addresses | **53 DNS**, **67/68 DHCP** (UDP), **123 NTP** | |
| Management | **161/162 SNMP** (UDP), **389 LDAP**, **445 SMB** | |

- **Well-known ports: 0–1023**; registered: 1024–49151; dynamic (temporary client ports): 49152–65535.
- A **socket** = IP address + port, for example `142.250.1.1:443`.
- Protocols that need speed use **UDP**: DNS queries, DHCP, TFTP, SNMP, NTP, VoIP and video.

> **Trap:** **DNS uses both**: UDP 53 for normal lookups, TCP 53 for zone transfers and large replies. If an option says "DNS uses only TCP", it is wrong.

> **Remember:** Secure versions usually get a **new port**: HTTP 80 → HTTPS 443, POP3 110 → POP3S 995, IMAP 143 → IMAPS 993.

## 6. Asked in past papers

- Protocol made for uploading and downloading files → **FTP**.
- Transport protocol faster than TCP that does not confirm delivery → **UDP**.
- Early protocol for IP over a **serial line** → **SLIP**; its replacement with error checking and login → **PPP**.
- A program calling a procedure that runs on another computer → **RPC**.

## 7. Easily confused

- **SMTP vs POP3 vs IMAP**: SMTP **sends**; POP3 **downloads** (usually removes from server); IMAP **keeps on server** and syncs.
- **SSH vs Telnet**: both remote login; **SSH (22) is encrypted**, Telnet (23) is not.
- **HTTP vs HTTPS**: 80 vs **443**; the S means TLS encryption.
- **ARP vs DNS**: ARP: IP → **MAC**; DNS: **name → IP**.
- **FTP 20 vs 21**: **21 = control (commands)**, 20 = data.
- **DHCP vs DNS**: DHCP **gives** addresses; DNS **looks up** names.

## 8. Memory aids

- Ports in order: **20-21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS**. Say it as "**F**ile **S**ecure **T**elnet **S**end, **D**omain, **W**eb, **P**ost, **I**nbox, **S**ecure-web".
- **UDP = "U Don't get Proof"** of delivery.
- **POP** = post office: you **take the letter home**. **IMAP** = letter **stays in the office**, you read it there from any place.
- TCP handshake: "**SYN**, **SYN-ACK**, **ACK**" = "Hello? Hello, I hear you. Good, let's talk."

## 9. One-minute revision

- TCP: connection-oriented, reliable, segments, handshake. UDP: connectionless, fast, datagrams; DNS, DHCP, streaming.
- FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, HTTP 80, POP3 110, IMAP 143, HTTPS 443, RDP 3389.
- ARP: IP → MAC. ICMP: ping. DHCP: automatic IP. DNS: name → IP.
- SLIP → PPP (adds error check and login). RPC = run a procedure on another computer.
- Well-known ports: 0–1023. IP + port = socket.

## 10. Practice questions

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

**Q9 (Medium).** Which port does Remote Desktop Protocol (RDP) use?
- A) 22  B) 443  C) 3389  D) 8080
- **Answer: C.**

**Q10 (Hard).** Which pair of protocols both run over UDP?
- A) HTTP and FTP  B) DHCP and TFTP  C) SMTP and SSH  D) Telnet and IMAP
- **Answer: B.** DHCP (67/68) and TFTP (69) use UDP; the others use TCP.

## Sources

- IANA service name and port number registry: https://www.iana.org/assignments/service-names-port-numbers
- RFC 793 / RFC 9293 (TCP), RFC 768 (UDP), RFC 1661 (PPP), RFC 1055 (SLIP).
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
