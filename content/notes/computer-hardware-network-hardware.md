> **Exam focus:** This topic gives **under 1 of the 100 questions** on its own; the networking subject covers devices in more depth. Learn **NIC and MAC address**, **cable types and categories**, **RJ-45 crimping (T-568A/B)**, **straight vs crossover cables** and **cable testers**.

## 1. Understand the topic
**Network hardware** is the physical equipment that joins computers: cards, cables, connectors and boxes such as switches and routers.

```
 PC (NIC) ──Cat 6 cable (RJ-45)──▶ Switch ──▶ Router ──▶ Modem / ONT ──▶ ISP (internet)
                                       ▲
                     Laptop ── Wi-Fi ── Access point
```

## 2. NIC and MAC address
- **NIC** = **Network Interface Card** (network adapter, LAN card). Most motherboards have one **onboard** with an **RJ-45** port; Wi-Fi adapters are wireless NICs.
- Every NIC has a **MAC address** (Media Access Control): a **48-bit** (6-byte) hardware address written in **hexadecimal**, such as `3C-52-82-1A-7F-09`. The first half identifies the maker (OUI).
- See it in Windows with **`ipconfig /all`** (Physical Address) or `getmac`.
- **IP address** = logical address (can change); **MAC** = physical address (burned in).
- Link lights on the port: green = link, blinking = activity.

## 3. Cables
| Cable | Fact |
| --- | --- |
| **Twisted pair (UTP)** | 4 pairs (8 wires) twisted to cut interference; **100 m** maximum per run; RJ-45 |
| STP | Shielded twisted pair for noisy places |
| **Coaxial** | Copper core with a shield; cable TV; **BNC** or F connector |
| **Optical fibre** | Light through glass; fastest, longest, immune to electrical noise; **single-mode** (long distance, laser) and **multi-mode** (short, LED) |

**Twisted pair categories**
| Category | Speed |
| --- | --- |
| Cat 5 | 100 Mbps |
| **Cat 5e** | **1 Gbps** |
| **Cat 6** | 1 Gbps (10 Gbps up to about 55 m) |
| Cat 6a | 10 Gbps up to 100 m |
| Cat 7 / Cat 8 | 10 Gbps / 25-40 Gbps (short data-centre links) |

## 4. Crimping an RJ-45 cable
**Colour order T-568B** (pins 1 to 8): **white-orange, orange, white-green, blue, white-blue, green, white-brown, brown**.
**T-568A**: white-green, green, white-orange, blue, white-blue, orange, white-brown, brown (orange and green pairs swap).

| Cable | Ends | Joins |
| --- | --- | --- |
| **Straight-through** | **Same** standard on both ends (B-B) | **Different devices**: PC to switch, switch to router |
| **Crossover** | **A on one end, B on the other** | **Same devices**: PC to PC, switch to switch |
| Rollover (console) | Order reversed | PC to a router's console port |

- Modern ports with **Auto-MDIX** work with either cable.
- Tools: **crimping tool**, **wire stripper**, **punch-down tool** (for patch panels and wall jacks), **LAN cable tester** (lights 1-8 on both ends).

## 5. Network devices (quick table)
| Device | Layer | Job |
| --- | --- | --- |
| **Hub** | 1 (physical) | Sends data to **every** port |
| **Repeater** | 1 | Boosts the signal over distance |
| **Switch** | 2 (data link) | Sends data only to the right port using **MAC addresses** |
| **Bridge** | 2 | Joins two LAN segments |
| **Router** | 3 (network) | Joins **different networks**, uses **IP addresses** |
| **Modem** | | Modulates and demodulates: digital ↔ analog (phone/cable lines) |
| **ONT / ONU**<small>Optical Network Terminal / Optical Network Unit</small> | | Fibre modem for FTTH broadband |
| **Access point** | 2 | Gives Wi-Fi to a wired network |
| **Gateway** | Up to 7 | Joins networks with **different protocols** |
| **Firewall** | | Allows or blocks traffic by rules |
| **Patch panel** | | Neat termination point for many cables in a rack |

- **PoE** (Power over Ethernet) sends power through the LAN cable to cameras and access points.

Try it: read a MAC address, put the crimping steps in order, and test yourself.

{{tool:nic}}

## 6. Asked in past papers
- No hardware-only question so far; device questions appear in the networking subject.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **MAC vs IP address** | Physical, 48-bit, fixed vs logical, can change |
| **Straight vs crossover** | Different devices vs same devices |
| **T-568A vs T-568B** | Green pair first vs orange pair first |
| **Hub vs switch** | Everyone gets the data vs only the right port |
| **Switch vs router** | MAC, one network vs IP, between networks |
| **Single-mode vs multi-mode fibre** | Long distance, laser vs short, LED |
| **Crimper vs punch-down tool** | RJ-45 plugs vs patch panels and keystone jacks |
| **Cat 5e vs Cat 6a** | 1 Gbps vs 10 Gbps at 100 m |

> **Trap:** A twisted-pair Ethernet run must be **100 metres or less**. Longer runs need a switch in between, or fibre.

## 8. Memory aids
- **"B is for Brown at the end, Orange at the start: WO-O-WG-B-WB-G-WBr-Br."**
- **"Same devices cross, different devices go straight."**
- **"Hub shouts, switch whispers, router directs."**
- **"MAC is 48 bits, written in hex."**

## 9. One-minute revision
1. NIC connects a PC to a network.
2. MAC address: 48-bit, hex, physical; ipconfig /all shows it.
3. UTP: 4 pairs, 100 m max, RJ-45.
4. Cat 5e 1 Gbps; Cat 6a 10 Gbps.
5. Fibre: fastest; single-mode long, multi-mode short.
6. T-568B: WO, O, WG, B, WB, G, WBr, Br.
7. Straight = different devices; crossover = same devices.
8. Tools: crimper, stripper, punch-down, cable tester.
9. Hub layer 1; switch layer 2 (MAC); router layer 3 (IP).
10. Modem: digital to analog and back.

## 10. Practice questions
**Q1 (Easy).** What does NIC stand for?
- A) Network Interface Card  B) New Internet Connection  C) Network Internal Cable  D) Node Interface Chip
- **Answer: A.**

**Q2 (Easy).** Which connector is used on an Ethernet cable?
- A) RJ-11  B) RJ-45  C) BNC  D) VGA
- **Answer: B.**

**Q3 (Easy).** How long is a MAC address?
- A) 32 bits  B) 48 bits  C) 64 bits  D) 128 bits
- **Answer: B.**

**Q4 (Medium).** Which cable joins a PC directly to another PC (without Auto-MDIX)?
- A) Straight-through  B) Crossover  C) Rollover  D) Coaxial
- **Answer: B.**

**Q5 (Medium).** What is the maximum length of one twisted-pair Ethernet run?
- A) 10 m  B) 50 m  C) 100 m  D) 500 m
- **Answer: C.**

**Q6 (Medium).** Which tool fixes an RJ-45 plug onto a cable?
- A) Punch-down tool  B) Crimping tool  C) Soldering iron  D) Multimeter
- **Answer: B.**

**Q7 (Medium).** Which device forwards data using MAC addresses?
- A) Hub  B) Switch  C) Repeater  D) Modem
- **Answer: B.**

**Q8 (Medium).** In T-568B, which colour is pin 1?
- A) White-green  B) White-orange  C) Blue  D) Brown
- **Answer: B.**

**Q9 (Hard).** Which fibre type is used for long distances with a laser source?
- A) Multi-mode  B) Single-mode  C) Coaxial  D) STP
- **Answer: B.**

**Q10 (Hard).** Which Windows command shows the MAC (physical) address?
- A) ping  B) ipconfig /all  C) tracert  D) chkdsk
- **Answer: B.**

## Sources
- IEEE 802.3 Ethernet standards: https://standards.ieee.org/ieee/802.3/10422/
- DGT COPA CTS 3.0 (networking module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
