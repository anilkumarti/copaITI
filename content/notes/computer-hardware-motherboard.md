## Concept explanation
The **motherboard** is the main printed circuit board. Every part connects to it.

```
 CPU socket - RAM slots - chipset
 PCIe slots - SATA/M.2  - BIOS chip
 Power connectors - rear I/O ports
```

## Important definitions
- **Chipset**: chips that manage data flow.
- **Form factor**: standard size and hole layout.
- **Jumper**: small cap that sets an option.
- **Expansion slot**: socket for add-on cards.

## Important facts for the exam
| Form factor | Size |
| --- | --- |
| ATX | 305 x 244 mm |
| Micro-ATX | 244 x 244 mm |
| Mini-ITX | 170 x 170 mm |

- **Northbridge** handled fast parts (RAM, graphics); **southbridge** handled slow parts (USB, SATA). Modern CPUs include most northbridge functions.

## Comparisons and differences
| PCI | PCIe |
| --- | --- |
| Older, shared parallel bus | Serial point-to-point lanes |

| AGP | PCIe x16 |
| --- | --- |
| Old graphics slot | Current graphics slot |

## Practical example
Adding a graphics card: switch off, unplug, open the case, seat the card in PCIe x16, screw it down, connect its power cable and install the driver.

## Important exam points
- The BIOS chip and CMOS battery are on the motherboard.
- Front panel switches connect to the **F_PANEL** header.
- Standoffs stop the board touching the metal case.

## Commonly confused
- **Slot vs socket**: cards and RAM versus the CPU.
- **SATA vs M.2**: cable drive versus card-style drive on the board.

## Quick revision
1. ATX is the common desktop size.
2. PCIe x16 for graphics.
3. Southbridge: slow devices.
4. CMOS battery is on the board.
5. Use standoffs.

## More exam facts
- **Buses**: address bus (one way, CPU to memory), data bus (two way), control bus (read, write, interrupt signals).
- The **CMOS battery** is usually a 3 V **CR2032** coin cell.
- **M.2** slot: NVMe/SATA SSDs and Wi-Fi cards. **DIMM** slots: RAM. **PCIe x1** slots: small cards.
- **VRM** (voltage regulator module) supplies steady low voltage to the CPU; it has heat sinks.
- Rear I/O panel ports are fixed on the board; the cabinet's **I/O shield** covers the gap.
- Form factor sizes: E-ATX > ATX > Micro-ATX > Mini-ITX.

## Practice questions
**Q1 (Easy).** Which slot is used by modern graphics cards?
- A) ISA  B) AGP  C) PCIe x16  D) PCI
- **Answer: C.**

**Q2 (Easy).** The smallest of these form factors is:
- A) Mini-ITX  B) ATX  C) Extended ATX  D) Micro-ATX
- **Answer: A.**

**Q3 (Medium).** In the older two-chip design, USB and SATA were handled by the:
- A) ALU  B) SMPS  C) southbridge  D) northbridge
- **Answer: C.**

**Q4 (Medium).** PCIe differs from PCI mainly because it uses:
- A) wireless links  B) serial point-to-point lanes  C) a shared parallel bus  D) optical fibre
- **Answer: B.**

**Q5 (Medium).** Where is the CPU installed?
- A) Socket  B) SATA port  C) DIMM slot  D) PCI slot
- **Answer: A.**

**Q6 (Hard).** A jumper on a motherboard is used to:
- A) convert AC to DC  B) store the BIOS  C) cool the chipset  D) set a hardware option by closing pins
- **Answer: D.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
