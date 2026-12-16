-- Official notes. Notes can only be created by a signed-in user, so this acts as the first admin account
-- for this one transaction; the notes appear under that admin's name.
do $q$
declare
  v_admin uuid := (select p.id from profiles p join auth.users u on u.id = p.id where p.role = 'admin' order by u.created_at limit 1);
  r record; v_topic uuid; v_new int := 0; v_upd int := 0;
begin
  if v_admin is null then raise exception 'no admin account'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v_admin, 'role', 'authenticated')::text, true);
  for r in select * from (values
    ('networking', 'devices', 'Network devices and cabling: exam notes', $n$## Concept explanation
Network devices join computers and move data between them. To remember what a device does, ask **which address it reads**. A hub reads none, a switch reads MAC addresses and a router reads IP addresses.

```
 PC ─┐
 PC ─┼─ SWITCH ── ROUTER ── MODEM ── Internet
 PC ─┘   (LAN)    (between networks)
```

## Important definitions
- **LAN**: network in a small area such as a room or building.
- **MAN**: network covering a city. **WAN**: network covering countries. The Internet is the largest WAN.
- **NIC**: network interface card. It carries the MAC address.
- **Topology**: the layout of a network (bus, star, ring, mesh, tree).
- **Bandwidth**: data a link can carry per second, measured in bps.

## Important facts for the exam
| Device | OSI layer | What it does |
| --- | --- | --- |
| Repeater | 1 | Regenerates a weak signal |
| Hub | 1 | Sends incoming data to every port |
| Switch | 2 | Sends a frame only to the port of the destination MAC |
| Bridge | 2 | Joins two LAN segments |
| Access point | 2 | Lets wireless devices join a wired LAN |
| Router | 3 | Moves packets between networks using IP |
| Gateway | Up to 7 | Joins networks that use different protocols |
| Modem | 1 | Converts digital signals for the line and back |

- A UTP cable uses an **RJ-45** connector. A telephone line uses RJ-11.
- UTP copper Ethernet segments are limited to **100 metres**.
- **Optical fibre** carries light, is fast and is not affected by electrical interference.
- Wi-Fi is the **IEEE 802.11** family. Ethernet is **IEEE 802.3**.

## Comparisons and differences
| Straight-through cable | Crossover cable |
| --- | --- |
| Same wiring on both ends (T568B to T568B) | T568A on one end, T568B on the other |
| Unlike devices: PC to switch | Like devices: PC to PC |

| Topology | Strength | Weakness |
| --- | --- | --- |
| Bus | Little cable | A break in the backbone stops the network |
| Star | One cable failure affects one PC | Central device failure stops all |
| Ring | Orderly access | One break can stop the ring |
| Mesh | Many paths, very reliable | Costly cabling |

## Practical example
In a lab, three PCs connect to one switch with straight cables. The switch connects to a router, which connects to the Internet. Test a PC with `ping` to the router's address: a reply shows the cable, switch and IP settings work.

## Important exam points
- A full mesh of **n** devices needs **n(n−1)/2** links. For 5 devices that is 10.
- A switch splits collision domains. A router splits broadcast domains.
- Patch panels terminate fixed cabling. A punch-down tool fits the wires.
- Modern switch ports often detect cable type automatically (auto MDI-X).

## Commonly confused
- **Hub vs switch**: the hub repeats to all, the switch chooses one port.
- **Modem vs router**: the modem connects you to the provider, the router shares that connection among devices.
- **Bandwidth vs speed felt**: bandwidth is the capacity; delay (latency) is separate.
- **bps vs Bps**: small b is bits, capital B is bytes. 8 bits make 1 byte.

## Quick revision
1. Hub and repeater: layer 1.
2. Switch and bridge: layer 2.
3. Router: layer 3.
4. RJ-45 for LAN, 100 m limit on UTP.
5. 802.3 Ethernet, 802.11 Wi-Fi.
6. Star is the usual LAN topology.
7. Full mesh links are n(n−1)/2.

## Practice questions
**Q1 (Easy).** Which device sends incoming data out of all its other ports?
- A) Switch  B) Hub  C) Router  D) Modem
- **Answer: B.** A hub does not read addresses.

**Q2 (Medium).** How many links does a full mesh of 6 computers need?
- A) 6  B) 12  C) 15  D) 30
- **Answer: C.** 6 × 5 / 2 = 15.

**Q3 (Easy).** Which cable is least affected by electromagnetic interference?
- A) Optical fibre  B) UTP  C) Coaxial  D) Telephone wire
- **Answer: A.** It carries light.

**Q4 (Medium).** Which cable directly joins two PCs that lack auto MDI-X?
- A) Straight-through  B) Rollover  C) Telephone  D) Crossover
- **Answer: D.**

**Q5 (Medium).** A device that joins two networks using completely different protocols is a:
- A) Repeater  B) Hub  C) Gateway  D) Patch panel
- **Answer: C.**

**Q6 (Hard).** An 8 Mbps link transfers at most how much data per second?
- A) 8 MB  B) 1 MB  C) 64 MB  D) 800 KB
- **Answer: B.** 8 megabits ÷ 8 = 1 megabyte.

## Sources
- DGT COPA CTS 3.0, pages 29-30: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE 802.3 (Ethernet) and IEEE 802.11 (Wi-Fi) standards: https://standards.ieee.org/
- Device layer mapping is standard textbook usage.$n$),
    ('networking', 'internet', 'Internet services and protocols: exam notes', $n$## Concept explanation
The **Internet** is a worldwide network of networks using TCP/IP. The **World Wide Web** is one service on it: linked pages viewed in a browser. Email, file transfer and video calls are other services.

```
 You type a URL
   → DNS finds the IP address
   → Browser connects to the web server
   → Server sends the page (HTTP/HTTPS)
   → Browser displays it
```

## Important definitions
- **URL**: full address of a resource, for example `https://example.com/about`.
- **Domain name**: human-readable name such as example.com.
- **IP address**: number identifying a host.
- **ISP**: Internet service provider.
- **Web browser**: Chrome, Firefox, Edge, Safari.
- **Web server**: computer and software that send web pages, for example Apache or IIS.
- **Search engine**: finds pages, for example Google or Bing. It is not a browser.

## Important facts for the exam
| Protocol | Use | Port |
| --- | --- | --- |
| HTTP | Web pages | 80 |
| HTTPS | Encrypted web pages | 443 |
| FTP | File transfer | 21 (control), 20 (data) |
| SMTP | Sending email | 25 |
| POP3 | Downloading email | 110 |
| IMAP | Reading email kept on the server | 143 |
| DNS | Name to IP address | 53 |
| DHCP | Automatic IP configuration | 67 and 68 |

- **WWW** was proposed by **Tim Berners-Lee** at CERN in 1989.
- **ARPANET** was the forerunner of the Internet.
- Top-level domains: `.com` commercial, `.org` organisation, `.edu` education, `.gov` government, `.in` India.
- A **cookie** is a small piece of data a site stores in your browser.

## Comparisons and differences
| POP3 | IMAP |
| --- | --- |
| Usually downloads mail to one device | Keeps mail on the server |
| Poor for many devices | Syncs across devices |

| HTTP | HTTPS |
| --- | --- |
| Plain text | Encrypted with TLS |
| Port 80 | Port 443 |

## Practical example
Email from ravi@example.com to sita@example.org: Ravi's program sends it with **SMTP**; Sita reads it with **IMAP** or **POP3**.

```
ravi ──SMTP──> mail server ──SMTP──> mail server ──IMAP/POP3──> sita
```

## Important exam points
- In an email address, the part after `@` is the domain.
- **CC** recipients are visible to all. **BCC** recipients are hidden.
- Spam is unwanted bulk email. Phishing is a fake message that steals details.
- `ping` tests reachability. `ipconfig` shows the Windows IP configuration. `nslookup` queries DNS.
- A padlock in the browser means the connection is encrypted. It does not prove the site is honest.

## Commonly confused
- **Internet vs WWW**: the network versus one service on it.
- **Browser vs search engine**: software versus website service.
- **Download vs upload**: to your device versus from your device.
- **DNS vs DHCP**: DNS looks up names; DHCP hands out addresses.

## Quick revision
1. Internet is the network; WWW is a service.
2. HTTP 80, HTTPS 443, DNS 53.
3. SMTP sends; POP3 and IMAP receive.
4. Tim Berners-Lee created the WWW.
5. URL contains protocol, domain and path.
6. BCC is hidden from other recipients.
7. A search engine is not a browser.

## Practice questions
**Q1 (Easy).** Which is a web browser?
- A) Google Search  B) Firefox  C) Gmail  D) Apache
- **Answer: B.**

**Q2 (Easy).** Which protocol is used to send email between servers?
- A) POP3  B) IMAP  C) SMTP  D) FTP
- **Answer: C.**

**Q3 (Medium).** In `https://shop.example.in/cart`, which part is the path?
- A) https  B) shop.example.in  C) .in  D) /cart
- **Answer: D.**

**Q4 (Medium).** Which service gives a new laptop its IP address automatically?
- A) DHCP  B) DNS  C) SMTP  D) HTTP
- **Answer: A.**

**Q5 (Medium).** You read the same mailbox on a phone and a PC and want read status to match. Use:
- A) POP3  B) IMAP  C) Telnet  D) FTP
- **Answer: B.**

**Q6 (Hard).** Which statement about a padlock on a website is correct?
- A) The site cannot be a scam  B) The site is government approved  C) The data in transit is encrypted  D) The site has no cookies
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, page 30: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- HTTP, RFC 9110: https://www.rfc-editor.org/rfc/rfc9110
- SMTP, RFC 5321: https://www.rfc-editor.org/rfc/rfc5321
- IMAP, RFC 9051: https://www.rfc-editor.org/rfc/rfc9051
- Port numbers: https://www.iana.org/assignments/service-names-port-numbers$n$),
    ('networking', 'osi-tcpip', 'OSI and TCP/IP: exam notes', $n$## Concept explanation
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
- OSI model, ISO/IEC 7498-1. The layer examples are standard textbook mappings, not checked against the ISO text.$n$),
    ('os-hardware', 'dos', 'DOS commands: exam notes', $n$## Concept explanation
**MS-DOS** is an older text-based operating system: you type a command and press Enter. Windows still offers many DOS-style commands in the **Command Prompt** (`cmd`).

A DOS command is either **internal** or **external**. Internal commands are built into the command interpreter (`COMMAND.COM` in DOS). External commands are separate program files on the disk.

```
 C:\>  dir  /p
 ───   ───  ──
 prompt command switch
```

## Important definitions
- **Prompt**: text showing that DOS is waiting, for example `C:\>`.
- **Switch**: option after a command, starting with `/`.
- **Path**: location of a file, for example `C:\Data\a.txt`.
- **Wildcard**: `*` matches any number of characters, `?` matches one.

## Important facts for the exam
| Internal commands | External commands |
| --- | --- |
| DIR, CD, MD, RD, COPY, DEL, REN, TYPE, CLS, DATE, TIME, VER, VOL | FORMAT, CHKDSK, XCOPY, TREE, ATTRIB, LABEL, DISKCOPY |

- Executable file types: `.COM`, `.EXE`, `.BAT`.
- A batch file has the extension `.BAT` and runs commands in order. DOS runs `AUTOEXEC.BAT` at start-up.
- Classic DOS names follow **8.3**: up to 8 characters, a dot, up to 3 for the extension.
- Reserved characters in names include `\ / : * ? " < > |`.

## Comparisons and differences
| COPY | XCOPY |
| --- | --- |
| Copies files | Copies files and folder trees |
| Internal | External |

| DEL | RD |
| --- | --- |
| Deletes files | Removes an empty folder |

## Practical example
```
C:\>md school
C:\>cd school
C:\school>copy con note.txt
Hello class
^Z
        1 file(s) copied.
C:\school>type note.txt
Hello class
```
`copy con` creates a file from the keyboard. Press **Ctrl + Z** or **F6** to finish.

## Important exam points
- `cd ..` goes up one level; `cd \` goes to the root.
- `dir /w` wide list, `dir /p` page by page, `dir /s` includes subfolders.
- `ren old.txt new.txt` renames. `del *.tmp` deletes all files ending in .tmp.
- `>` writes output to a file, `>>` appends, `|` sends output to another command.
- `help` or `command /?` shows usage.

## Commonly confused
- **md / mkdir** create; **rd / rmdir** remove; **cd / chdir** change folder.
- `*.*` means all files with any name and extension.
- `?at.txt` matches `cat.txt` and `bat.txt`, but not `flat.txt`.
- **VER** shows the OS version; **VOL** shows the disk label.
- **FORMAT** erases a drive. **CHKDSK** checks it.

## Quick revision
1. DOS is a command line, single-user system.
2. DIR, CD, COPY, DEL, CLS are internal.
3. FORMAT, CHKDSK, XCOPY, ATTRIB are external.
4. `*` many characters, `?` one character.
5. 8.3 file naming.
6. Batch files end in .BAT.
7. `copy con` creates a small text file.

## Practice questions
**Q1 (Easy).** Which is an internal DOS command?
- A) FORMAT  B) CHKDSK  C) CLS  D) XCOPY
- **Answer: C.**

**Q2 (Easy).** In a batch file, which command prints a message on the screen?
- A) ECHO  B) TREE  C) VOL  D) VER
- **Answer: A.**

**Q3 (Medium).** `del ?a*.txt` deletes text files whose:
- A) name starts with a  B) second character is a  C) name ends with a  D) name contains no a
- **Answer: B.**

**Q4 (Medium).** Which appends the folder listing to an existing file?
- A) `dir > list.txt`  B) `dir | list.txt`  C) `dir < list.txt`  D) `dir >> list.txt`
- **Answer: D.**

**Q5 (Medium).** You are in `C:\A\B` and type `cd ..`. You are now in:
- A) `C:\`  B) `C:\A`  C) `C:\A\B`  D) `C:\B`
- **Answer: B.**

**Q6 (Hard).** Which name is valid under the 8.3 rule?
- A) result2026a.txt  B) my:file.doc  C) marks25.dat  D) a.html
- **Answer: C.** `.html` has four characters.

## Sources
- DGT COPA CTS 3.0, page 15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Windows commands reference (Microsoft Learn): https://learn.microsoft.com/windows-server/administration/windows-commands/windows-commands
- Internal/external grouping and 8.3 naming refer to classic MS-DOS.$n$),
    ('os-hardware', 'hardware', 'Computer hardware basics: exam notes', $n$## Concept explanation
**Hardware** is the physical part of a computer; **software** is the instructions it runs. Data goes in, is processed, is stored and comes out: the **IPO cycle**.

```
 Input → CPU (ALU + Control unit + Registers) → Output
                     ↕
          RAM (working)  ↔  Storage (permanent)
```

## Important definitions
- **CPU**: central processing unit, carries out instructions.
- **Motherboard**: main circuit board joining all parts.
- **RAM**: working memory, lost when power is off.
- **ROM**: non-volatile memory holding firmware.
- **SMPS**: switched mode power supply, converts mains AC to low DC voltages.
- **BIOS/UEFI**: firmware that starts the computer.

## Important facts for the exam
| Unit | Size |
| --- | --- |
| Nibble | 4 bits |
| Byte | 8 bits |
| KB | 1024 bytes |
| MB | 1024 KB |
| GB | 1024 MB |
| TB | 1024 GB |

- Speed order, fastest first: **registers, cache, RAM, SSD, hard disk**.
- **Input**: keyboard, mouse, scanner, microphone, OMR, MICR, barcode reader.
- **Output**: monitor, printer, speaker, plotter, projector.
- **POST** (power on self test) checks hardware at start-up.
- The **CMOS battery** keeps the clock and settings.

## Comparisons and differences
| RAM | ROM |
| --- | --- |
| Volatile | Non-volatile |
| Read and write | Mainly read |
| Holds running programs | Holds start-up firmware |

| HDD | SSD |
| --- | --- |
| Spinning platters | Flash memory |
| Slower, cheaper per GB | Faster, no moving parts |

| Impact printer | Non-impact printer |
| --- | --- |
| Dot matrix | Inkjet, laser |

## Practical example
A PC shows the wrong date after every power cut. The CMOS battery is weak. Replace it and set the date again in BIOS setup.

## Important exam points
- The **ALU** does arithmetic and logic; the **control unit** directs operations.
- **Primary memory**: RAM and ROM. **Secondary**: HDD, SSD, optical disc, pen drive.
- Electrical fire: use a **CO2** extinguisher, never water.
- **PASS**: pull, aim, squeeze, sweep.
- Wear an anti-static wrist strap when handling components.

## Commonly confused
- **Memory vs storage**: RAM is temporary; disk is permanent.
- **Cache vs virtual memory**: fast memory near the CPU versus disk space used as extra RAM.
- **Firmware vs software**: firmware is stored in the device itself.
- **Plotter vs printer**: a plotter draws large line drawings.
- **Touch screen**: both input and output.

## Quick revision
1. Input, process, output, storage.
2. ALU plus control unit plus registers make the CPU.
3. RAM volatile, ROM non-volatile.
4. 1 byte is 8 bits; 1 KB is 1024 bytes.
5. Registers are the fastest storage.
6. POST runs at start-up.
7. CO2 for electrical fires.

## Practice questions
**Q1 (Easy).** How many nibbles are in 2 bytes?
- A) 2  B) 8  C) 4  D) 16
- **Answer: C.**

**Q2 (Medium).** Which lists memory from fastest to slowest?
- A) Cache, registers, RAM, HDD  B) Registers, cache, RAM, HDD  C) RAM, cache, registers, HDD  D) Registers, RAM, cache, HDD
- **Answer: B.**

**Q3 (Easy).** Which is a secondary storage device?
- A) RAM  B) Cache  C) Register  D) SSD
- **Answer: D.**

**Q4 (Medium).** How many MB are in 3 GB?
- A) 3072  B) 3000  C) 1024  D) 3024
- **Answer: A.** 3 × 1024.

**Q5 (Medium).** A bank reads the special numbers printed on cheques using:
- A) OMR  B) MICR  C) Barcode reader  D) Plotter
- **Answer: B.**

**Q6 (Hard).** Which part of the CPU decides which operation happens next?
- A) ALU  B) Cache  C) Control unit  D) SMPS
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 14-15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Units use the binary convention common in exams (1 KB = 1024 bytes).$n$),
    ('os-hardware', 'linux', 'Linux: exam notes', $n$## Concept explanation
**Linux** is a free, open-source, Unix-like operating system kernel, first released by **Linus Torvalds in 1991**. A **distribution** packages the kernel with tools, for example Ubuntu, Debian and Fedora. You work through a desktop or a **shell** such as bash.

```
 /                 root of the file system
 ├── home          users' folders
 ├── etc           configuration files
 ├── bin           essential programs
 ├── var           logs and changing data
 ├── tmp           temporary files
 └── root          home of the administrator
```

## Important definitions
- **Open source**: source code may be read, changed and shared under its licence.
- **Root**: the administrator account. `sudo` runs one command with higher rights.
- **Process**: a running program, identified by a **PID**.
- **Permissions**: read (r = 4), write (w = 2), execute (x = 1) for **owner, group, others**.

## Important facts for the exam
| Command | Purpose |
| --- | --- |
| `ls -la` | List all files in detail |
| `pwd` | Current folder |
| `cd`, `mkdir`, `rmdir` | Change, create, remove folder |
| `cp`, `mv`, `rm` | Copy, move or rename, delete |
| `cat`, `less`, `head`, `tail` | View files |
| `grep` | Search text |
| `find` | Search for files |
| `chmod`, `chown` | Change permissions, owner |
| `ps`, `top`, `kill` | Processes |
| `passwd` | Change password |
| `man` | Manual page |
| `sudo apt install` | Install software (Debian, Ubuntu) |

## Comparisons and differences
| Linux | Windows |
| --- | --- |
| Open source | Proprietary |
| Paths use `/` | Paths use `\` |
| File names are case-sensitive | Usually not case-sensitive |
| One tree from `/` | Drive letters such as C: |

## Practical example
Reading `-rwxr-xr--`:
```
 -     rwx      r-x      r--
 file  owner    group    others
       4+2+1=7  4+1=5    4
```
This is `chmod 754 file`.

## Important exam points
- Hidden files start with a dot, for example `.bashrc`.
- `.` is the current folder, `..` the parent, `~` your home.
- `rm -r` removes a folder and its contents. There is no Recycle Bin on the command line.
- `>` overwrites, `>>` appends, `|` pipes.
- `d` at the start of a permission string means directory.

## Commonly confused
- **`/` vs `/root`**: top of the tree versus the administrator's home.
- **`cd` alone**: goes to your home folder.
- **`mv`**: also renames.
- **`chmod` vs `chown`**: permissions versus owner.
- **Kernel vs shell**: controls hardware versus reads your commands.

## Quick revision
1. Linus Torvalds, 1991.
2. `/` is the root directory.
3. r = 4, w = 2, x = 1.
4. Names are case-sensitive.
5. `man` for help, `grep` to search text.
6. `ps` and `top` show processes.
7. `sudo` gives higher rights for a command.

## Practice questions
**Q1 (Easy).** Which command prints the current folder?
- A) cd  B) pwd  C) ls  D) man
- **Answer: B.**

**Q2 (Medium).** `chmod 640 notes.txt` gives the group:
- A) read and write  B) no access  C) read only  D) execute only
- **Answer: C.** The middle digit 4 is read.

**Q3 (Medium).** Which shows lines containing "error" in log.txt?
- A) `grep error log.txt`  B) `find error log.txt`  C) `cat -error log.txt`  D) `ps error log.txt`
- **Answer: A.**

**Q4 (Medium).** `Data.txt` and `data.txt` in one Linux folder are:
- A) the same file  B) not allowed  C) both hidden  D) two different files
- **Answer: D.**

**Q5 (Easy).** To read the built-in help for the `ls` command, type:
- A) ls man  B) man ls  C) help-ls  D) cat ls
- **Answer: B.**

**Q6 (Hard).** The numeric form of `rwxr-x---` is:
- A) 754  B) 640  C) 750  D) 705
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, page 15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Linux manual pages: https://man7.org/linux/man-pages/
- Filesystem Hierarchy Standard: https://refspecs.linuxfoundation.org/fhs.shtml$n$),
    ('os-hardware', 'powershell', 'PowerShell: exam notes', $n$## Concept explanation
**PowerShell** is Microsoft's command line shell and scripting language. Unlike Command Prompt, which passes plain text, PowerShell passes **objects** with properties from one command to the next.

Its commands are called **cmdlets** and are named **Verb-Noun**.

```
 Get-Process | Sort-Object CPU -Descending | Select-Object -First 5
 ──────────    ─────────────────────────    ─────────────────────
 get objects        sort them                  keep five
```

## Important definitions
- **Cmdlet**: a built-in PowerShell command such as `Get-Date`.
- **Pipeline** (`|`): sends output objects to the next command.
- **Alias**: a short name for a cmdlet.
- **Variable**: starts with `$`, for example `$name = "Ravi"`.
- **Script file**: extension **.ps1**.
- **Execution policy**: a setting that controls whether scripts may run.

## Important facts for the exam
| Cmdlet | Purpose | Alias |
| --- | --- | --- |
| Get-ChildItem | List files and folders | dir, ls, gci |
| Set-Location | Change folder | cd, sl |
| Get-Location | Show current folder | pwd, gl |
| Get-Content | Show file contents | type, cat, gc |
| Copy-Item | Copy | copy, cp |
| Move-Item | Move | move, mv |
| Remove-Item | Delete | del, rm |
| New-Item | Create file or folder | ni |
| Clear-Host | Clear screen | cls, clear |
| Get-Help | Help for a command | help |

- `ls`, `cat`, `cp`, `mv`, `rm` are aliases in **Windows** PowerShell; on Linux and macOS these names run the system's own programs.

## Comparisons and differences
| Command Prompt | PowerShell |
| --- | --- |
| Text output | Object output |
| Batch files .bat | Scripts .ps1 |
| Few built-in commands | Cmdlets, .NET access |

## Practical example
```
PS C:\> New-Item -ItemType Directory -Name lab
PS C:\> Set-Location lab
PS C:\lab> Set-Content a.txt "Hello"
PS C:\lab> Get-Content a.txt
Hello
```

## Important exam points
- `Get-Command` lists available commands. `Get-Member` shows an object's properties and methods.
- `Get-Process` lists processes; `Stop-Process` ends one. `Get-Service` lists services.
- Comparison operators: `-eq`, `-ne`, `-gt`, `-lt`, `-ge`, `-le`. PowerShell does not use `==`.
- `#` starts a comment.
- PowerShell is **not case-sensitive** for command names.

## Commonly confused
- **Get-Help vs Get-Command**: explains one command versus finds commands.
- **Set-Content vs Add-Content**: overwrite versus append.
- `>` in PowerShell redirects output; it does not mean "greater than". Use `-gt`.

## Quick revision
1. Cmdlets are Verb-Noun.
2. The pipeline carries objects.
3. Scripts end in .ps1.
4. Get-ChildItem lists; Set-Location changes folder.
5. Get-Help explains; Get-Member inspects.
6. Use -eq and -gt for comparison.
7. Execution policy controls scripts.

## Practice questions
**Q1 (Easy).** PowerShell script files use the extension:
- A) .bat  B) .sh  C) .exe  D) .ps1
- **Answer: D.**

**Q2 (Easy).** Which follows the cmdlet naming style?
- A) Get-Service  B) ServiceGet  C) get_service  D) ListService.exe
- **Answer: A.**

**Q3 (Medium).** Which cmdlet shows the properties of objects in the pipeline?
- A) Get-Help  B) Get-Member  C) Get-Content  D) Get-Location
- **Answer: B.**

**Q4 (Medium).** Which tests whether `$x` equals 5?
- A) `$x == 5`  B) `$x = 5`  C) `$x -eq 5`  D) `$x equals 5`
- **Answer: C.** `=` assigns a value.

**Q5 (Medium).** To add a line to a file without erasing it, use:
- A) Set-Content  B) New-Item  C) Clear-Content  D) Add-Content
- **Answer: D.**

**Q6 (Hard).** What passes through the PowerShell pipeline?
- A) Objects  B) Only plain text  C) Only file names  D) Only numbers
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, page 15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- PowerShell documentation (Microsoft Learn): https://learn.microsoft.com/powershell/scripting/overview
- About aliases: https://learn.microsoft.com/powershell/module/microsoft.powershell.core/about/about_aliases$n$),
    ('os-hardware', 'windows', 'Windows operating system: exam notes', $n$## Concept explanation
An **operating system (OS)** is the software that manages hardware and lets programs run. Without it you cannot open files or applications. **Windows** is Microsoft's OS with a graphical interface: windows, icons, menus and pointer.

```
 User → Applications → Operating system → Hardware
```

## Important definitions
- **Kernel**: the core of an OS that controls CPU, memory and devices.
- **GUI**: graphical user interface. **CLI**: command line interface.
- **File system**: the way files are stored on a disk. Windows uses **NTFS**; **FAT32** and **exFAT** are common on removable drives.
- **Driver**: software that lets the OS use a device.
- **Booting**: starting the computer and loading the OS.

## Important facts for the exam
- Main jobs of an OS: process, memory, file, device and security management.
- Parts of the screen: Desktop, Taskbar, Start button, icons, notification area.
- Deleted files from the hard disk go to the **Recycle Bin**. **Shift + Delete** skips it.
- FAT32 cannot store a single file of **4 GB** or more.
- **Task Manager** shows running programs. **Control Panel** and **Settings** change configuration.
- **Cold boot**: starting from power off. **Warm boot**: restarting.

```
 Power on → POST → BIOS/UEFI → boot loader → Windows kernel → sign in
```

## Comparisons and differences
| System software | Application software |
| --- | --- |
| Runs the computer (OS, drivers) | Does a user task (Word, browser) |

| Shut down | Restart | Sleep | Hibernate |
| --- | --- | --- | --- |
| Powers off | Off then on | State kept in RAM, low power | State saved to disk, then off |

## Practical example
A program stops responding. Press **Ctrl + Shift + Esc**, select the program in Task Manager and choose **End task**. Other programs keep running.

## Important exam points
| Shortcut | Action |
| --- | --- |
| Windows + E | File Explorer |
| Windows + D | Show desktop |
| Windows + L | Lock the computer |
| Windows + R | Run box |
| Alt + Tab | Switch windows |
| Alt + F4 | Close the active window |
| F2 | Rename |
| Ctrl + Shift + N | New folder in File Explorer |

## Commonly confused
- **File vs folder**: a file holds data; a folder holds files and folders.
- **Copy vs cut**: copy keeps the original; cut moves it.
- **Sleep vs hibernate**: RAM versus disk.
- **Delete from a USB drive**: it normally bypasses the Recycle Bin.
- **Open source**: Linux is open source; Windows is proprietary.

## Quick revision
1. OS manages hardware and runs programs.
2. Windows is a GUI operating system.
3. NTFS is the default for Windows system drives.
4. FAT32 file limit is just under 4 GB.
5. Shift + Delete skips the Recycle Bin.
6. Windows + L locks; Windows + E opens File Explorer.
7. Cold boot from off; warm boot is restart.

## Practice questions
**Q1 (Easy).** Which is system software?
- A) Spreadsheet  B) Web browser  C) Operating system  D) Game
- **Answer: C.**

**Q2 (Easy).** Which key renames a selected file?
- A) F2  B) F5  C) F1  D) F12
- **Answer: A.**

**Q3 (Medium).** A 6 GB video will not copy to a pen drive with free space. The likely file system is:
- A) NTFS  B) FAT32  C) exFAT  D) ext4
- **Answer: B.**

**Q4 (Medium).** Which saves the session to disk and powers the PC off?
- A) Sleep  B) Lock  C) Restart  D) Hibernate
- **Answer: D.**

**Q5 (Medium).** Which opens Task Manager directly?
- A) Ctrl + Shift + Esc  B) Alt + Tab  C) Windows + D  D) Ctrl + Esc
- **Answer: A.** Ctrl + Esc opens the Start menu.

**Q6 (Hard).** Which is NOT a core job of an operating system?
- A) Memory management  B) Writing your report's content  C) Device management  D) Process scheduling
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 14-15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Keyboard shortcuts in Windows (Microsoft Support): https://support.microsoft.com/windows
- File systems (Microsoft Learn): https://learn.microsoft.com/windows/win32/fileio/filesystem-functionality-comparison$n$)
  ) as t(subject_slug, topic_slug, title, body) loop
    select t.id into v_topic from topics t join subjects s on s.id = t.subject_id
      where s.slug = r.subject_slug and t.slug = r.topic_slug;
    if v_topic is null then raise exception 'unknown topic % / %', r.subject_slug, r.topic_slug; end if;
    update notes set body = r.body where topic_id = v_topic and title = r.title and official;
    if found then v_upd := v_upd + 1;
    else
      insert into notes (topic_id, title, body, difficulty) values (v_topic, r.title, r.body, 2);
      v_new := v_new + 1;
    end if;
  end loop;
  raise notice 'notes: added %, updated %', v_new, v_upd;
end
$q$;
select s.slug, t.slug as topic, n.title, n.official, n.status, char_length(n.body) as chars
from notes n join topics t on t.id = n.topic_id join subjects s on s.id = t.subject_id
where n.title like '%: exam notes' order by s.slug, t.sort_order;
