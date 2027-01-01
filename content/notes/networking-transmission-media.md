> **Exam focus:** About **1 to 2 of the 100 questions** (estimate from the 2024 papers) come from transmission media. Most asked: **guided vs unguided media**, **twisted pair categories** (Cat 5e, Cat 6), **coaxial cable types** (RG-58, RG-59), **optical fibre** (single-mode vs multimode, connectors LC/SC/ST), **connectors** (RJ-45, RJ-11, BNC) and **straight-through vs crossover** cables.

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

Try it: pick the right cable for each job, compare the cables side by side, and tap the T568B colours in pin order.

{{tool:cable}}

See the cables as pictures: look inside each cut end, wire both plugs to make a straight-through, crossover or rollover cable, pick the cable that joins two devices, climb the Cat ladder and decode names like 10BASE-T.

{{tool:cablelab}}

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

## 9. Exam insights
**Pick the cable by the situation:**

| Situation | Best choice | Why |
| --- | --- | --- |
| Office LAN, under 100 m | **UTP Cat 6** | Cheap, easy, 1 Gbps (10 Gbps up to 55 m) |
| Near motors, lifts, heavy machines | **STP** or **fibre** | Shielding or no EMI at all |
| Between buildings, kilometres | **Single-mode fibre** | Low loss, very long reach |
| Inside a data centre, short runs | **Multimode fibre** or Cat 6a | Cheaper optics, high speed |
| Cable TV, CCTV | **Coaxial (RG-6 / RG-59)** | 75 Ω, carries video well |
| No cable possible, across a valley | **Microwave** (line of sight) | Wireless link between towers |

**Why each speed has a limit:** signals get weaker (**attenuation**), pick up noise (**EMI**) and leak into nearby pairs (**crosstalk**). Twisting the pairs, shielding and using light instead of electricity all fight these.

**Straight-through or crossover?** Different kinds of device (PC ↔ switch, switch ↔ router) → **straight-through** (both ends T568B). Same kind (PC ↔ PC, switch ↔ switch) → **crossover** (T568A at one end, T568B at the other). Modern ports with **Auto-MDIX** work with either.

> **Trap:** Fibre is immune to **electromagnetic interference**, but it is **not** immune to bending: a sharp bend loses light.

## 10. Asked in past papers

- Impedance of RG-59 → **75 ohm**; coax used in thin Ethernet (10BASE2) → **RG-58**.
- Ethernet standard carrying 10 Gbps over single-mode fibre up to 10 km → **10GBASE-LR**.
- Which is a fibre-optic connector → **LC**.

## 11. Easily confused

- **RJ-45 vs RJ-11**: RJ-45 = 8 pins, LAN; RJ-11 = 6 positions (usually 2 or 4 contacts: 6P2C / 6P4C), telephone.
- **RG-58 vs RG-59**: 58 = **50 ohm**, Ethernet; 59 = **75 ohm**, TV.
- **Single-mode vs multimode**: single = thin core, laser, **long**; multi = thick core, LED, short.
- **Straight vs crossover**: unlike devices → straight; like devices → crossover.
- **Attenuation vs crosstalk**: weakening vs leaking.

## 12. Memory aids

- "**Single** person goes **far** alone": single-mode = long distance.
- "**59** is for **TV**" (RG-59, 75 ohm). "**58** is for **Ethernet**" (50 ohm).
- **T568B** starts with **orange**: "**B**right **o**range first".
- **10BASE-T**: speed, BASE, medium (T = twisted, F = fibre, 2 ≈ 200 m, 5 = 500 m).

## 13. One-minute revision

- Guided: twisted pair, coax, fibre. Unguided: radio, microwave, infrared.
- UTP is the usual LAN cable; RJ-45; 100 m limit; Cat 5e/6 for gigabit.
- Coax: centre conductor, insulation, braided shield, jacket; BNC connector.
- Fibre: light, total internal reflection; SMF = laser, km; MMF = LED, short; LC/SC/ST.
- Straight = unlike devices; crossover = like devices; rollover = console.

## 14. Practice questions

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

**Q9 (Medium).** Which cable would you choose next to heavy electric motors in a workshop?
- A) Plain UTP  B) Optical fibre  C) Telephone cable  D) Any cable
- **Answer: B.** Fibre carries light, so motors cannot interfere with it (STP is the copper choice).

**Q10 (Hard).** Two PCs are joined directly without a switch, and the ports have no Auto-MDIX. Which cable is needed?
- A) Straight-through  B) Crossover  C) Rollover (console)  D) Coaxial
- **Answer: B.** Same kind of device at both ends.

## Sources

- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE 802.3 Ethernet working group: https://www.ieee802.org/3/
- ANSI/TIA-568 cabling standard (T568A and T568B wiring).
- Facts asked in the MPESB COPA papers of 2022 and 2024.
