## Concept explanation
Assembling a PC means fitting the parts in a safe order.

```
 1 CPU  2 cooler  3 RAM   (on the board)
 4 board into case   5 SMPS   6 drives
 7 cards   8 cables   9 test
```

## Important definitions
- **ESD**: electrostatic discharge that can damage chips.
- **ZIF socket**: zero insertion force CPU socket with a lever.
- **Standoff**: spacer under the motherboard.
- **Thermal paste**: fills gaps between CPU and cooler.

## Important facts for the exam
| Cable | Connects |
| --- | --- |
| 24-pin ATX | SMPS to board |
| 4 or 8-pin | CPU power |
| SATA data (7-pin) | Drive to board |
| SATA power (15-pin) | SMPS to drive |
| Front panel wires | Switches and LEDs |

- Match the **triangle mark** on the CPU with the socket.

## Comparisons and differences
| Pin 1 aid | Where |
| --- | --- |
| Triangle | CPU and socket |
| Notch | RAM and slot |
| Keyed shape | SATA and ATX plugs |

## Practical example
After assembly there is no display. Recheck the RAM seating, the 8-pin CPU power and the monitor cable.

## Important exam points
- Unplug power and wear an anti-static strap.
- Never force a part: check its orientation.
- The CPU cooler fan goes on the **CPU_FAN** header.
- After assembly: check BIOS, then install the OS.

## Commonly confused
- **CPU power vs PCIe power**: similar plugs, not interchangeable.
- **Case fan header vs CPU_FAN**: the board watches CPU_FAN.

## Quick revision
1. ESD protection first.
2. CPU, cooler, RAM, then board into case.
3. Use standoffs.
4. 24-pin and CPU power both needed.
5. Test with POST.

## More exam facts
**Usual order of assembly**
1. Ground yourself (wrist strap), switch off and unplug.
2. Fit CPU, thermal paste, cooler and RAM on the motherboard.
3. Fit standoffs and I/O shield, then the motherboard in the cabinet.
4. Fit the SMPS, drives and expansion cards.
5. Connect 24-pin, CPU 4/8-pin, SATA data and power, front panel and fan cables.
6. Tie the cables for airflow, close the case.
7. Power on, enter BIOS/UEFI to check all parts are detected, then install the OS and drivers.

- A SATA drive needs a 7-pin data cable and a 15-pin power cable.
- The CPU fan goes on the **CPU_FAN** header.

## Practice questions
**Q1 (Easy).** The lever-operated CPU socket is called:
- A) SATA  B) AGP  C) ZIF  D) DIMM
- **Answer: C.**

**Q2 (Easy).** What protects parts from static charge while assembling?
- A) Anti-static wrist strap  B) Jumper  C) Thermal paste  D) Cable tie
- **Answer: A.**

**Q3 (Medium).** The SATA data connector has how many pins?
- A) 40  B) 15  C) 24  D) 7
- **Answer: D.**

**Q4 (Medium).** The CPU cooler fan should be plugged into:
- A) F_PANEL  B) the audio header  C) a USB header  D) CPU_FAN
- **Answer: D.**

**Q5 (Medium).** The triangle mark on a CPU helps to:
- A) measure heat  B) align it correctly in the socket  C) count its cores  D) show its speed
- **Answer: B.**

**Q6 (Hard).** Which is normally done first?
- A) Close the side panel  B) Fit the CPU to the motherboard  C) Connect the printer  D) Install the operating system
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
