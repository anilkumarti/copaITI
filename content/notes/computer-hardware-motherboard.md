> **Exam focus:** The motherboard gives **under 1 of the 100 questions**. Expect **which part sits where** (CPU socket, RAM slots, chipset, CMOS battery), **form factors (ATX, Micro-ATX)**, **expansion slots** and **front-panel connectors**.

## 1. Understand the topic
The **motherboard** (**mainboard**, **system board**) is the main **printed circuit board (PCB)**. Every other part plugs into it, and it carries signals between them through **buses**.

```
 ┌───────────────────── Motherboard (ATX) ─────────────────────┐
 │ [Back panel I/O]   [CPU socket + cooler]   [RAM slots x4]   │
 │ [VRM]              [M.2 slot]              [24-pin power]    │
 │ [PCIe x16 slot]    [Chipset under heatsink] [SATA ports]     │
 │ [PCIe x1 slot]     [CMOS battery] [BIOS chip] [Front panel]  │
 └──────────────────────────────────────────────────────────────┘
```

## 2. Main parts
| Part | Job |
| --- | --- |
| **CPU socket**<small>Central Processing Unit socket</small> | Holds the processor: **LGA** (pins on the board, Intel and newer AMD AM5) or **PGA** (pins on the CPU, older AMD AM4) |
| **RAM slots (DIMM)** | Hold memory; fill **matching colours** for **dual channel** |
| **Chipset** | Controls data between CPU, memory and devices; once **northbridge** (fast: RAM, graphics) and **southbridge** (slow: USB, SATA); today mostly a single **PCH** (Platform Controller Hub) |
| **VRM** | Voltage regulator module: steady power for the CPU |
| **BIOS/UEFI chip**<small>Basic Input/Output System / Unified Extensible Firmware Interface chip</small> | Flash ROM holding firmware |
| **CMOS battery**<small>Complementary Metal-Oxide-Semiconductor battery</small> | CR2032 coin cell for settings and clock |
| **PCIe slots**<small>Peripheral Component Interconnect Express slots</small> | Graphics cards (x16), network and sound cards (x1) |
| **M.2 slots** | NVMe SSDs |
| **SATA ports**<small>Serial Advanced Technology Attachment ports</small> | Hard disks, SSDs, DVD drives |
| **24-pin and 8-pin power** | From the SMPS to the board and CPU |
| **Back panel I/O** | USB, HDMI, LAN (RJ-45), audio jacks |
| **Front panel header** | Power switch, reset switch, power LED, HDD LED |
| Fan headers | CPU fan (CPU_FAN), case fans |
| Jumpers | Small pins to change settings, such as **Clear CMOS** |

- An **onboard (integrated)** device is built into the board: sound, LAN, sometimes graphics.
- The **Front Side Bus (FSB)** linked the CPU and northbridge in older boards.

## 3. Form factors
| Form factor | Size | Use |
| --- | --- | --- |
| **ATX**<small>Advanced Technology eXtended</small> | 12 × 9.6 inches (305 × 244 mm) | Standard desktops; up to 7 slots |
| **Micro-ATX (mATX)** | 9.6 × 9.6 inches | Smaller desktops; up to 4 slots |
| **Mini-ITX**<small>Mini Information Technology eXtended</small> | 6.7 × 6.7 inches | Very small PCs; 1 slot |
| E-ATX<small>Extended ATX</small> | Larger than ATX | Workstations |
| AT<small>Advanced Technology</small> | Old | Replaced by ATX (Intel, **1995**) |

- **ATX** = **Advanced Technology eXtended**. It brought **soft power-off** (the OS can switch off the PC) and the back I/O panel.

## 4. Makers and choosing a board
- Makers: **ASUS, Gigabyte, MSI, ASRock, Intel**.
- The CPU, socket and **chipset must match** (an Intel LGA 1700 CPU needs an LGA 1700 board).
- The board decides the **RAM type** (DDR4 or DDR5) and **maximum RAM**.
- **BIOS updates** may be needed for newer CPUs.

Try it: read the job and tap the part that does it.

{{tool:parts}}

See the board as a picture: walk round a drawn motherboard and tap each part, then test yourself on where things go.

{{tool:board}}

## 5. Asked in past papers
- No question so far has been only about the motherboard. Questions about its parts (BIOS chip, CMOS battery, slots, ports) come up under those topics.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **Northbridge vs southbridge** | Fast devices (RAM, graphics) vs slow devices (USB, SATA) |
| **LGA vs PGA** | Pins on the board vs pins on the CPU |
| **ATX vs Micro-ATX** | 12 × 9.6 in, 7 slots vs 9.6 × 9.6 in, 4 slots |
| **PCIe x16 vs x1** | Graphics card vs small cards |
| **Chipset vs CPU** | Traffic controller vs processor |
| **Onboard vs add-on card** | Built in vs fitted in a slot |
| **Jumper vs header** | Setting pins vs connector pins |

> **Trap:** The motherboard is also called the **system board** or **mainboard**, not the "main memory".

## 7. Memory aids
- **"North is near the CPU (fast), South serves slow devices."**
- **"LGA: Lands on the CPU, pins on the board."**
- **"ATX = Advanced Technology eXtended, 1995."**
- **"Same colour slots = dual channel."**

## 8. One-minute revision
1. Motherboard = mainboard = system board (PCB).
2. CPU socket: LGA (Intel, AM5) or PGA (old AMD).
3. Chipset: northbridge + southbridge, now PCH.
4. RAM in DIMM slots; matching colours for dual channel.
5. PCIe x16 for graphics; M.2 for NVMe SSDs.
6. SATA ports for drives; 24-pin + 8-pin power.
7. Front panel: power switch, reset, LEDs.
8. ATX 12 × 9.6 in; Micro-ATX 9.6 × 9.6; Mini-ITX 6.7 × 6.7.
9. Clear CMOS jumper resets settings.
10. CPU, socket and chipset must match.

## 9. Practice questions
**Q1 (Easy).** The main circuit board of a computer is the:
- A) Daughterboard  B) Motherboard  C) Keyboard  D) Dashboard
- **Answer: B.**

**Q2 (Easy).** Which slot is used for a graphics card?
- A) PCIe x16  B) DIMM  C) SATA  D) M.2 only
- **Answer: A.**

**Q3 (Easy).** Which is the standard desktop motherboard form factor?
- A) ATX  B) PCB  C) BGA  D) DDR
- **Answer: A.**

**Q4 (Medium).** In older boards, which chip handled fast links to RAM and graphics?
- A) Southbridge  B) Northbridge  C) BIOS  D) VRM
- **Answer: B.**

**Q5 (Medium).** Which socket type has the pins on the motherboard?
- A) PGA  B) LGA  C) ZIF  D) DIP
- **Answer: B.**

**Q6 (Medium).** What are the dimensions of a Micro-ATX board?
- A) 12 × 9.6 in  B) 9.6 × 9.6 in  C) 6.7 × 6.7 in  D) 13 × 12 in
- **Answer: B.**

**Q7 (Medium).** Where do the power switch and reset switch wires from the case connect?
- A) SATA port  B) Front panel header  C) PCIe slot  D) Fan header
- **Answer: B.**

**Q8 (Medium).** A sound card built into the motherboard is called:
- A) Add-on  B) Onboard  C) External  D) Plug-in
- **Answer: B.**

**Q9 (Hard).** RAM sticks in matching-colour slots run in:
- A) Single channel  B) Dual channel  C) Parity mode  D) ECC mode
- **Answer: B.**

**Q10 (Hard).** Which part gives steady power to the CPU on the motherboard?
- A) PCH  B) VRM  C) RTC  D) BIOS
- **Answer: B.**

## Sources
- Intel ATX specification: https://www.intel.com/content/www/us/en/content-details/336521/atx-version-3-multi-rail-desktop-platform-power-supply-design-guide.html
- NCERT Computer Science Class 11, Computer System chapter: https://ncert.nic.in/textbook.php
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
