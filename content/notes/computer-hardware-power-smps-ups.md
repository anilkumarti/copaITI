> **Exam focus:** Power supply gives **under 1 of the 100 questions**. The papers asked **what the SMPS does (turns AC into DC voltages)**. Learn **SMPS output voltages and wire colours**, **online vs offline UPS**, **VA and watts** and **surge protection**.

## 1. Understand the topic
Mains power in India is **AC (alternating current) at 230 V, 50 Hz**. Computer chips need low, steady **DC (direct current)**. The **SMPS** inside the cabinet makes that DC; a **UPS** outside keeps power flowing during a cut.

```
 Mains 230 V AC ─▶ Stabiliser / Surge protector ─▶ UPS ─▶ SMPS ─▶ +12 V, +5 V, +3.3 V DC ─▶ motherboard, drives
```

## 2. SMPS
**SMPS** = **Switched Mode Power Supply**. It **converts AC into the DC voltages** a PC needs by switching very fast, so it is **small, light and efficient** compared with an old linear transformer supply.

| Output | Wire colour | Powers |
| --- | --- | --- |
| **+12 V** | **Yellow** | CPU (through the 4/8-pin EPS), graphics card, fans, drive motors |
| **+5 V** | **Red** | USB, older chips, drives |
| **+3.3 V** | **Orange** | RAM, chipset, M.2 |
| −12 V | Blue | Old serial ports |
| Ground | **Black** | Return path |
| **PS_ON** | **Green** | Turns the SMPS on when shorted to ground |
| Power Good | Grey | Tells the board power is stable |
| +5 V standby | Purple | Keeps wake-up features alive when "off" |

**Connectors**
| Connector | Goes to |
| --- | --- |
| **24-pin ATX** | Main motherboard power (older: 20-pin) |
| **4 or 8-pin EPS / ATX12V** | CPU power |
| **6 or 8-pin PCIe** (and 12V-2x6 / 12VHPWR) | Graphics card |
| **SATA power (15-pin)** | SSDs, hard disks, DVD drives |
| Molex (4-pin) | Old drives and fans |

- Rated in **watts** (450 W, 650 W). **80 PLUS** ratings (Bronze, Silver, Gold, Platinum, Titanium) show efficiency.
- **Paper-clip test**: joining the **green wire to a black wire** on the 24-pin plug starts an SMPS on the bench to check its fan.
- The SMPS fan also cools the cabinet. Never open an SMPS: its **capacitors hold a dangerous charge** after unplugging.

## 3. UPS
**UPS** = **Uninterruptible Power Supply**: gives **battery power during a cut**, so you can save work and shut down safely. Batteries are usually **sealed lead-acid (SMF), 12 V**.

| Type | How it works | Switch-over |
| --- | --- | --- |
| **Offline (standby)** | Mains goes straight to the PC; the inverter starts only when power fails | A few milliseconds (**transfer time**) |
| **Line-interactive** | Like offline, plus **AVR** (automatic voltage regulation) for low or high voltage | Short |
| **Online (double conversion)** | AC → DC (charges battery) → AC **all the time** | **Zero**: best protection, for servers and hospitals |

- UPS size is in **VA** (volt-amperes); **watts = VA × power factor** (a 600 VA UPS with power factor 0.6 gives about 360 W).
- **Backup time** depends on battery size and load.
- An **inverter** is for home backup over longer times; a UPS switches faster.

## 4. Other power devices and problems
| Device | Job |
| --- | --- |
| **Surge protector / spike buster** | Blocks sudden **voltage spikes** (lightning, switching) |
| **Voltage stabiliser** | Keeps voltage steady during low or high supply |
| **CVT** (constant voltage transformer) | Steady voltage for sensitive equipment |
| Earthing | Sends leakage current safely to the ground |

| Problem | Meaning |
| --- | --- |
| **Blackout** | Total power loss |
| **Brownout** (sag) | Voltage drops low for a while |
| **Spike / surge** | Sudden very high voltage |
| Noise | Electrical interference on the line |

Try it: match the SMPS wire colours, size a UPS for a lab desk, and name each power device.

{{tool:power}}

## 5. Asked in past papers
- The **SMPS** turns **AC into DC voltages**; a **UPS** gives power during a cut.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **SMPS vs UPS** | AC to DC inside the PC vs backup during a cut, outside |
| **Online vs offline UPS** | Always on the inverter, zero switch-over vs switches when power fails |
| **VA vs watts** | Apparent power vs real power (VA × power factor) |
| **Surge protector vs stabiliser** | Blocks spikes vs evens out low or high voltage |
| **Blackout vs brownout** | No power vs low voltage |
| **Yellow vs red wire** | +12 V vs +5 V |
| **24-pin vs 8-pin EPS** | Motherboard vs CPU |

> **Trap:** The SMPS does **not** store power. If the mains fails, a PC without a UPS shuts down at once.

## 7. Memory aids
- **"Yellow 12, Red 5, Orange 3.3, Black ground, Green go."**
- **"Online = always on the battery path; offline = waits for failure."**
- **"Watts = VA × PF."**

## 8. One-minute revision
1. India's mains: 230 V AC, 50 Hz.
2. SMPS = Switched Mode Power Supply: AC to DC.
3. Outputs +12 V (yellow), +5 V (red), +3.3 V (orange).
4. 24-pin ATX to motherboard; 8-pin EPS to CPU; SATA power to drives.
5. Green PS_ON + black ground starts an SMPS.
6. UPS = Uninterruptible Power Supply.
7. Online UPS: zero transfer time; offline: short switch-over.
8. UPS rated in VA; watts = VA × power factor.
9. Surge protector blocks spikes; stabiliser evens voltage.
10. Blackout = no power; brownout = low voltage.

## 9. Practice questions
**Q1 (Easy).** What does the SMPS in a computer do?
- A) Stores backup power  B) Turns AC into DC voltages  C) Cools the CPU  D) Boosts the internet
- **Answer: B.**

**Q2 (Easy).** What does UPS stand for?
- A) Universal Power System  B) Uninterruptible Power Supply  C) Unit Power Switch  D) Ultra Power Source
- **Answer: B.**

**Q3 (Easy).** Which wire colour carries +12 V in a PC power supply?
- A) Red  B) Orange  C) Yellow  D) Black
- **Answer: C.**

**Q4 (Medium).** Which UPS has zero switch-over time?
- A) Offline  B) Standby  C) Online (double conversion)  D) Line-interactive
- **Answer: C.**

**Q5 (Medium).** The main motherboard power connector has how many pins?
- A) 4  B) 8  C) 15  D) 24
- **Answer: D.**

**Q6 (Medium).** UPS capacity is usually given in:
- A) Hz  B) VA  C) rpm  D) dB
- **Answer: B.**

**Q7 (Medium).** A sudden very high voltage on the line is a:
- A) Brownout  B) Blackout  C) Spike or surge  D) Sag
- **Answer: C.**

**Q8 (Medium).** Which wire is joined to ground to switch on an SMPS for testing?
- A) Red  B) Green (PS_ON)  C) Yellow  D) Purple
- **Answer: B.**

**Q9 (Hard).** A 1000 VA UPS has a power factor of 0.6. About how many watts can it supply?
- A) 1000 W  B) 600 W  C) 1600 W  D) 400 W
- **Answer: B.** 1000 × 0.6.

**Q10 (Hard).** Which connector powers a SATA SSD?
- A) 4-pin Molex  B) 15-pin SATA power  C) 24-pin ATX  D) 6-pin PCIe
- **Answer: B.**

## Sources
- Intel ATX power supply design guide: https://www.intel.com/content/www/us/en/content-details/336521/atx-version-3-multi-rail-desktop-platform-power-supply-design-guide.html
- Bureau of Indian Standards (230 V, 50 Hz supply): https://www.bis.gov.in/
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
