## Concept explanation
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

## Asked in past papers
- **RG-58**: 50 ohm coaxial cable, used in thin Ethernet (10Base2). **RG-59**: 75 ohm, used for cable TV.
- **Fibre connectors**: LC (Lucent Connector), SC and ST.
- **10GBASE-LR**: 10 Gbps over single-mode fibre up to 10 km. 10GBASE-ER reaches 40 km.
- **Brouter**: works as both bridge and router.
- **Peer-to-peer**: all computers are equal. **Client-server**: a server keeps the files and applications.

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
- Device layer mapping is standard textbook usage.
