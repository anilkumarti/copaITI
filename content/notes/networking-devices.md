> **Exam focus:** About **4 of the 100 questions** come from network devices and cabling. Most asked: **which device does a job** (hub, switch, router, gateway, repeater, bridge, brouter), **the OSI layer of each device**, **connectors** (RJ-45, RJ-11, BNC, LC/SC/ST), **cable types** and their limits, **Wi-Fi and Ethernet standards**, and **peer-to-peer vs client–server**.

## 1. Understand the topic
Network devices join computers and carry data between them. The easiest way to remember what a device does is to ask **which address it reads**:
- a **hub** or **repeater** reads **no address**; it just repeats bits (Physical layer, 1);
- a **switch** or **bridge** reads **MAC addresses** (Data Link layer, 2);
- a **router** reads **IP addresses** (Network layer, 3);
- a **gateway** understands whole **protocols** (can work at all layers, up to 7).

```
 PC ─┐
 PC ─┼─ SWITCH ── ROUTER ── MODEM / ONT ── ISP ── Internet
 PC ─┘   (inside one LAN)  (between networks)
 Laptop ~~~ ACCESS POINT ─┘ (Wi-Fi joins the wired LAN)
```

**Network models:**
- **Peer-to-peer (P2P)**: **every computer is both client and server**; no central server; cheap and good for a small office or home.
- **Client–server**: files, printers and applications are kept on a **central server**; clients request services. Easier to secure, back up and manage; used in larger offices.

## 2. Network devices
| Device | OSI layer | What it does |
| --- | --- | --- |
| **NIC** (network interface card / network adapter) | 1–2 | Connects a computer to the network; holds the **48-bit MAC address** |
| **Repeater** | **1 Physical** | **Regenerates (strengthens) a weak signal** so it can travel further |
| **Hub** | **1 Physical** | Sends every incoming signal **to all ports**; one shared collision domain. Active hubs amplify; passive hubs do not |
| **Bridge** | **2 Data Link** | Joins **two LAN segments** and filters traffic by MAC address |
| **Switch** | **2 Data Link** | **Learns MAC addresses** and sends each frame **only to the port where it is needed**; each port is its own collision domain |
| Layer-3 switch | 3 | A switch that can also route between VLANs |
| **Router** | **3 Network** | **Moves packets between different networks by reading IP addresses**; chooses the best path using a routing table; separates broadcast domains |
| **Brouter** | 2 and 3 | **Works as both bridge and router**: routes the protocols it knows and bridges the others |
| **Gateway** | **All layers (up to 7)** | **Joins networks that use different protocols** and translates between them |
| **Modem** (modulator–demodulator) | 1 | Converts **digital** computer signals to **analog** line signals and back (dial-up, DSL, cable modem) |
| **Access point (WAP)** | 2 | Lets **wireless devices join a wired LAN** |
| Wireless router | 1–3 | Router + switch + access point in one box (home Wi-Fi) |
| **Firewall** | 3–7 | Allows or blocks traffic by rules |
| Proxy server | 7 | Makes requests on behalf of clients; can cache pages and filter sites |
| ONT / ONU<small>Optical Network Terminal / Optical Network Unit</small> | 1 | Fibre box at home that converts light to Ethernet (FTTH) |
| Patch panel | 1 | Ends fixed building cables in a rack, so short patch cords can link them to a switch |

> **Trap:** A **hub** sends data to **all** ports; a **switch** sends it **only** to the right port. A **router** connects **different networks**; a **switch** connects devices **inside one network**.

Try it: read the job and tap the device that does it.

{{tool:devices}}

See the devices as pictures: walk round an office network, send a frame through a hub and a switch, put each device on its OSI layer, count collision and broadcast domains, and pick the device that fills the gap.

{{tool:devicelab}}

## 3. Twisted-pair cables
Twisted pairs reduce interference (crosstalk). **UTP** (unshielded) is the most common LAN cable; **STP** (shielded) has foil for noisy places.

| Category | Highest speed | Notes |
| --- | --- | --- |
| Cat 3 | 10 Mbps | Telephone, old 10Base-T |
| Cat 5 | 100 Mbps | Fast Ethernet |
| **Cat 5e** | 1 Gbps | Most common in offices |
| Cat 6 | 1 Gbps (10 Gbps up to 55 m) | |
| Cat 6a | 10 Gbps up to 100 m | |
| Cat 7 / 8 | 10 / 25–40 Gbps | Shielded, data centres |

- A twisted-pair Ethernet cable ends in an **RJ-45** connector (**8 pins**, 4 pairs). A telephone line uses **RJ-11** (smaller: 6 positions, usually 2 or 4 contacts, 6P2C / 6P4C).
- A copper Ethernet segment (UTP) can be at most **100 metres** long.
- Colour standards: **T568A** and **T568B**.

| Straight-through cable | Crossover cable |
| --- | --- |
| **Same standard on both ends** (T568B–T568B) | **T568A on one end, T568B on the other** |
| Joins **unlike devices**: PC to switch, switch to router | Joins **like devices**: PC to PC, switch to switch |

A **rollover (console) cable** connects a PC to a router's console port. Modern devices with **Auto-MDIX** work with either cable.

**Tools:** **crimping tool** (fits RJ-45 plugs), **punch-down tool** (fits wires into a patch panel or keystone jack), **cable tester** (checks each wire), wire stripper, **LAN tester**.

## 4. Coaxial cable
A copper centre wire, insulation, a braided shield and an outer cover.
| Cable | Impedance | Use |
| --- | --- | --- |
| **RG-58** | **50 ohm** | **Thin Ethernet (10Base2)** with **BNC** connectors |
| RG-8 | 50 ohm | Thick Ethernet (10Base5) |
| **RG-59** | **75 ohm** | **Cable TV**, CCTV |
| RG-6 | 75 ohm | Cable TV, satellite, broadband (F-connector) |

- **10Base2** = 10 Mbps, baseband, about 185–200 m (thinnet). **10Base5** = 500 m (thicknet).
- Coax connectors: **BNC**, F-type, N-type.

## 5. Optical fibre
**Fibre-optic cable carries data as light** through glass or plastic. It is very fast, goes long distances, and is **not affected by electrical noise** (EMI) or lightning; it is hard to tap, so it is secure.
| Single-mode fibre (SMF) | Multimode fibre (MMF) |
| --- | --- |
| Very thin core (about 9 µm); one light path | Thicker core (50 or 62.5 µm); many paths |
| **Laser** light; very long distances (tens of km) | **LED** or VCSEL light; shorter distances (up to about 500 m at 10 Gbps) |
| Telecom backbones, ISPs | Inside buildings and data centres |

- Fibre connectors: **LC** (Lucent Connector, small), **SC** (square, push-pull), **ST** (round, twist-lock), MT-RJ.
- **10GBASE-SR** = short reach on multimode; **10GBASE-LR** = **10 Gbps over single-mode up to 10 km** (long reach); **10GBASE-ER** = extended reach, 40 km.

## 6. Ethernet naming
**Speed + BASE (baseband) + medium.** Example: **100BASE-TX** = 100 Mbps over twisted pair.
| Standard | Speed | Medium |
| --- | --- | --- |
| 10BASE5 / 10BASE2 | 10 Mbps | Thick / thin coax |
| **10BASE-T** | 10 Mbps | Twisted pair |
| **100BASE-TX** (Fast Ethernet) | 100 Mbps | Cat 5 UTP |
| **1000BASE-T** (Gigabit) | 1 Gbps | Cat 5e/6 UTP |
| 1000BASE-SX / LX | 1 Gbps | Multimode / single-mode fibre |
| 10GBASE-T | 10 Gbps | Cat 6a UTP |

Ethernet uses **CSMA/CD** (Carrier Sense Multiple Access with Collision Detection) on shared media. Wi-Fi uses **CSMA/CA** (Collision Avoidance).

## 7. Wireless standards
| IEEE standard | Name | Band | Top speed |
| --- | --- | --- | --- |
| 802.11b | — | 2.4 GHz | 11 Mbps |
| 802.11a | — | 5 GHz | 54 Mbps |
| 802.11g | — | 2.4 GHz | 54 Mbps |
| 802.11n | Wi-Fi 4 | 2.4 / 5 GHz | 600 Mbps |
| 802.11ac | Wi-Fi 5 | 5 GHz | about 3.5 Gbps |
| 802.11ax | Wi-Fi 6 / 6E | 2.4 / 5 / 6 GHz | about 9.6 Gbps |

- **IEEE 802.11 = Wi-Fi (wireless LAN)**, **802.3 = Ethernet**, **802.5 = Token Ring**, **802.15 = Bluetooth (PAN)**, 802.16 = WiMAX.
- **SSID** is the network name. Security: WEP (weak, old) → WPA → **WPA2** → **WPA3** (newest).
- **Bluetooth** (802.15.1) range is about 10 m; it forms a **piconet**. **Infrared** needs line of sight. **NFC** works within a few centimetres.

## 8. Network size and terms
- **PAN** (personal, a few metres), **LAN** (room or building), **CAN** (campus), **MAN** (city), **WAN** (country or world; **the Internet is the largest WAN**).
- **Bandwidth**: the amount of data a link can carry per second, measured in **bps** (Kbps, Mbps, Gbps).
- **Latency**: delay; **throughput**: actual data delivered.
- **Collision domain**: devices whose signals can collide; **switches split collision domains**. **Broadcast domain**: devices that receive a broadcast; **routers split broadcast domains**.
- **VLAN**: one physical switch split into separate logical networks.

## 9. Exam insights
**Choose the device by the question's key word:**

| Key word in the question | Device | Layer |
| --- | --- | --- |
| "Regenerates / amplifies the signal" | **Repeater** | 1 |
| "Sends to all ports", "multiport repeater" | **Hub** | 1 |
| "Uses MAC address table", "sends to one port" | **Switch** | 2 |
| "Joins two LAN segments", "filters by MAC" | **Bridge** | 2 |
| "Joins different networks", "uses IP / best path" | **Router** | 3 |
| "Different protocols", "translates" | **Gateway** | All (up to 7) |
| "Bridge + router" | **Brouter** | 2 and 3 |
| "Digital ↔ analog over phone line" | **Modem** | 1 |
| "Wireless devices join a wired LAN" | **Access point** | 2 |

**Domains (asked as "which device breaks…"):**
- A **hub** = 1 collision domain and 1 broadcast domain for all its ports.
- A **switch** gives **each port its own collision domain**, but all ports are still **one broadcast domain** (unless VLANs are used).
- A **router** gives **each interface its own broadcast domain**.

**Your home "router"** is really several devices in one box: router + switch (the LAN ports) + Wi-Fi access point + DHCP server + firewall + NAT, and often a modem or ONT.

> **Trap:** A **layer-3 switch** can route, but a question asking "which device connects two different networks" still wants **router**.

## 10. Asked in past papers
- **802.11** is the Wi-Fi family; 802.3 Ethernet, 802.5 token ring, 802.15 Bluetooth.
- A twisted-pair cable joins a computer with an **RJ-45** connector; RJ-11 is for telephones.
- A **hub** works at the **Physical** layer.
- In a **peer-to-peer** network every computer is both client and server; in **client–server** files are kept on a central computer.
- A **switch** sends each frame only where it is needed.
- A **gateway** joins networks using different protocols.
- A **repeater** makes a weak signal strong again.
- A **router** sends packets between networks by reading IP addresses.
- **Fibre optic** cable carries data as light; **LC** is a fibre connector.
- **RG-59** coaxial cable is **75 ohm** (cable TV); thin Ethernet **10Base2** used **RG-58** (50 ohm).
- A **brouter** works as both bridge and router.
- **10GBASE-LR** carries 10 Gbps over single-mode fibre up to 10 km.

## 11. Easily confused
| These | The deciding difference |
| --- | --- |
| **Hub vs switch** | Sends to all ports (layer 1) vs only to the destination port by MAC (layer 2) |
| **Switch vs router** | Inside one LAN by MAC vs between networks by IP |
| **Bridge vs switch** | Joins two segments, few ports vs many ports, a "multi-port bridge" |
| **Router vs gateway** | Same protocol, different networks vs different protocols, translates |
| **Repeater vs amplifier** | Regenerates a clean digital signal vs boosts signal and noise |
| **Modem vs router** | Converts signals for the ISP line vs directs packets between networks |
| **Straight vs crossover** | Unlike devices vs like devices |
| **RJ-45 vs RJ-11** | 8-pin network vs smaller telephone connector |
| **Single-mode vs multimode** | Thin core, laser, long distance vs thick core, LED, short distance |
| **UTP vs STP** | No shield vs foil shield against interference |
| **Peer-to-peer vs client–server** | All equal vs central server |

## 12. Memory aids
- **"Hubs Shout, Switches Whisper, Routers Read maps"**: hub to all, switch to one, router by IP.
- **Layer by letters**: **R**epeater and hub **1**; **B**ridge and **S**witch **2**; **R**outer **3**; **G**ateway **all**.
- **RJ-45 = 4 pairs, 8 pins, LAN**; **RJ-11 = 1 phone line**.
- **75 ohm = TV**; **50 ohm = old Ethernet**.
- **S-L-E** for 10G fibre: **S**hort, **L**ong (10 km), **E**xtended (40 km).

## 13. One-minute revision
1. Repeater and hub: layer 1. Bridge and switch: layer 2. Router: layer 3. Gateway: all layers.
2. Switch sends to one port by MAC; hub sends to all.
3. Router joins different networks by IP; gateway joins different protocols.
4. Brouter = bridge + router.
5. RJ-45 for UTP (8 pins); RJ-11 for phone; BNC for coax; LC/SC/ST for fibre.
6. UTP Ethernet limit 100 m.
7. Straight-through for unlike devices; crossover for like devices.
8. Fibre carries light, immune to electrical noise; single-mode for long distance.
9. 802.3 Ethernet, 802.11 Wi-Fi, 802.15 Bluetooth.
10. P2P = all equal; client–server = central server.

## 14. Practice questions
**Q1 (Easy).** Which device sends data only to the port where the destination computer is connected?
- A) Hub  B) Repeater  C) Switch  D) Modem
- **Answer: C.** A hub sends to every port.

**Q2 (Easy).** Which connector is used on a twisted-pair LAN cable?
- A) RJ-11  B) RJ-45  C) BNC  D) LC
- **Answer: B.**

**Q3 (Easy).** Which device regenerates a weak signal?
- A) Router  B) Repeater  C) Gateway  D) Bridge
- **Answer: B.**

**Q4 (Medium).** At which OSI layer does a router work?
- A) Physical  B) Data Link  C) Network  D) Transport
- **Answer: C.** It reads IP addresses.

**Q5 (Medium).** Which cable is best between two buildings 2 km apart near heavy electrical machines?
- A) UTP Cat 5e  B) STP  C) Coaxial RG-59  D) Single-mode fibre
- **Answer: D.** Fibre is immune to electrical noise and covers long distances.

**Q6 (Medium).** Two computers are joined directly without a switch (no Auto-MDIX). Which cable is needed?
- A) Straight-through  B) Crossover  C) Rollover  D) Coaxial
- **Answer: B.** Like devices need a crossover cable.

**Q7 (Medium).** Which IEEE standard is Wi-Fi?
- A) 802.3  B) 802.5  C) 802.11  D) 802.15
- **Answer: C.**

**Q8 (Medium).** A small office has five computers sharing files with no dedicated server. This is a:
- A) Client–server network  B) Peer-to-peer network  C) MAN  D) VLAN
- **Answer: B.**

**Q9 (Hard).** Which device translates between networks that use different protocols?
- A) Switch  B) Bridge  C) Gateway  D) Hub
- **Answer: C.**

**Q10 (Hard).** What is the impedance of RG-59 coaxial cable?
- A) 50 ohm  B) 75 ohm  C) 93 ohm  D) 100 ohm
- **Answer: B.** RG-58 is 50 ohm.

**Q11 (Medium).** A 24-port switch with no VLANs has how many broadcast domains?
- A) 1  B) 2  C) 12  D) 24
- **Answer: A.** Each port is its own collision domain, but a switch forwards broadcasts to every port.

**Q12 (Hard).** Which device joins networks that use different protocols and translates between them?
- A) Bridge  B) Repeater  C) Gateway  D) Hub
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 11-13 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE 802 LAN/MAN standards: https://www.ieee802.org
- Facts asked in the MPESB COPA papers of 2022 and 2024.
