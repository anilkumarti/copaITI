> **Exam focus:** PC assembly gives **under 1 of the 100 questions**, but it is the core of the COPA practical. Expect **the order of steps**, **anti-static precautions**, **thermal paste**, **standoffs**, **which cable goes where** and **what to check if the PC does not start**.

## 1. Understand the topic
**Assembling** a PC means fitting the parts into the **cabinet (case)** and connecting them so the computer starts and passes **POST**.

**Parts list:** cabinet, **SMPS**, motherboard, **CPU** and **cooler**, **RAM**, **SSD/HDD**, graphics card (optional), keyboard, mouse, monitor, cables.

**Before you start**
- Work on a clean, dry, **non-conductive** table with good light.
- Switch off and **unplug** mains power.
- Wear an **anti-static wrist strap** clipped to bare metal of the case (or touch the metal case first).
- Keep parts in their **anti-static bags** until fitted. Hold boards by the **edges**.
- Tools: **Phillips (+) screwdriver**, cable ties, thermal paste, torch.

## 2. Assembly steps (usual order)
1. **Prepare the case**: open the side panels; fit the SMPS (fan facing out or down to a vent).
2. **Fit the CPU** on the motherboard (outside the case): lift the socket lever, match the **golden triangle** (pin 1) mark, place it gently with **zero force** (**ZIF** socket), close the lever.
3. **Apply thermal paste** (a pea-sized dot) if the cooler has none, then fit the **cooler/heat sink** and connect its fan to **CPU_FAN**.
4. **Fit the RAM**: open the clips, match the **notch**, press straight down until both clips click.
5. **Fit the M.2 SSD** if any (at about 30°, then screw it flat).
6. **Fit the I/O shield** in the case, then the **standoffs** (brass spacers) where the board's holes are.
7. **Mount the motherboard** on the standoffs and screw it in.
8. **Fit drives** (2.5 or 3.5 inch) in their bays; connect **SATA data** to the board and **SATA power** from the SMPS.
9. **Fit the graphics card** in the PCIe x16 slot; screw the bracket; connect PCIe power if needed.
10. **Connect power**: **24-pin ATX** to the board, **4/8-pin EPS** to the CPU.
11. **Front panel**: power switch, reset switch, power LED (+/−), HDD LED, front USB and audio headers (see the board manual).
12. **Tidy cables** with ties for airflow; close the case.
13. Connect monitor, keyboard, mouse and power; switch on; enter **BIOS setup** (Del or F2) to check that the CPU, RAM and drives are detected.
14. Install the **operating system** and then the **drivers** (chipset first, then graphics, sound, LAN).

Try it: put the steps in the usual order.

{{tool:assembly}}

Now build it: tap each step in order and watch the PC come together on the bench.

{{tool:bench}}

## 3. Key points
| Point | Why |
| --- | --- |
| **Thermal paste** (thermal compound) | Fills tiny gaps between CPU and heat sink so heat flows out |
| **Standoffs** | Keep the board off the metal case so it does not **short-circuit** |
| **Anti-static strap** | **ESD** (electrostatic discharge) can kill chips without a visible spark |
| Notches and keys | RAM, CPU and connectors fit only one way; never force them |
| Airflow | Front fans pull cool air in; rear and top fans push hot air out |
| Monitor cable | Plug into the **graphics card** if one is fitted, not the board's port |

## 4. First-start problems
| Symptom | Check |
| --- | --- |
| Nothing happens | Mains switch, SMPS switch on the back, **front panel power switch wires** |
| Fans spin, no display | RAM seated? Monitor cable on the right port? CPU power (8-pin) connected? |
| Continuous long beeps | **RAM** not seated |
| CPU overheats and shuts down | Cooler not tight, no thermal paste, fan not connected |
| Drive not detected | SATA data and power cables, BIOS settings |
| Restarts again and again | Short circuit (missing standoff), weak SMPS, overheating |

## 5. Asked in past papers
- No question so far has been only about assembly. Questions on anti-static straps, SMPS and BIOS come up under those topics.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **Thermal paste vs heat sink** | Fills gaps vs carries heat away |
| **Standoff vs screw** | Spacer under the board vs fixes the board |
| **24-pin vs 8-pin** | Motherboard vs CPU power |
| **SATA data vs SATA power** | 7-pin to the board vs 15-pin from the SMPS |
| **CPU_FAN vs case fan header** | CPU cooler (checked at start) vs cabinet fans |
| **Chipset driver vs graphics driver** | Install first vs after |

> **Trap:** Install the CPU, cooler and RAM on the motherboard **before** putting it into the case. It is easier and safer.

## 7. Memory aids
- **"Triangle to triangle"** for the CPU.
- **"Pea of paste, not a plate."**
- **"Standoffs stand the board off the metal."**
- **"Strap first, touch later."**

## 8. One-minute revision
1. Unplug, work on a dry table, wear an anti-static strap.
2. CPU: match the triangle; ZIF socket, no force.
3. Pea-sized thermal paste; cooler fan to CPU_FAN.
4. RAM: match the notch; clips click.
5. Standoffs stop short circuits.
6. 24-pin to board; 8-pin to CPU; SATA data + power to drives.
7. Front panel: power, reset, LEDs.
8. Check detection in BIOS; then OS; then drivers (chipset first).
9. Long beeps usually = RAM.
10. Monitor cable to the graphics card if fitted.

## 9. Practice questions
**Q1 (Easy).** Why is an anti-static wrist strap worn during assembly?
- A) To keep hands clean  B) To protect parts from static electricity  C) To hold screws  D) To measure voltage
- **Answer: B.**

**Q2 (Easy).** What is applied between the CPU and the heat sink?
- A) Glue  B) Thermal paste  C) Oil  D) Tape
- **Answer: B.**

**Q3 (Easy).** Which tool is most used in PC assembly?
- A) Hammer  B) Phillips screwdriver  C) Soldering iron  D) Spanner
- **Answer: B.**

**Q4 (Medium).** What do standoffs do?
- A) Cool the CPU  B) Keep the motherboard from touching the metal case  C) Hold the RAM  D) Connect the SMPS
- **Answer: B.**

**Q5 (Medium).** How is the CPU lined up in its socket?
- A) By colour  B) By the triangle (pin 1) mark  C) By size only  D) Any way
- **Answer: B.**

**Q6 (Medium).** Which connector powers the CPU?
- A) 24-pin ATX  B) 4/8-pin EPS  C) SATA power  D) Molex
- **Answer: B.**

**Q7 (Medium).** After assembly, where do you first check that RAM and drives are detected?
- A) Word  B) BIOS/UEFI setup  C) Control Panel  D) Browser
- **Answer: B.**

**Q8 (Medium).** A new PC gives continuous long beeps. What should be checked first?
- A) Mouse  B) RAM  C) Speaker  D) Printer
- **Answer: B.**

**Q9 (Hard).** Which driver is usually installed first after the OS?
- A) Printer  B) Chipset  C) Graphics  D) Webcam
- **Answer: B.**

**Q10 (Hard).** The monitor shows nothing although a graphics card is fitted and fans spin. What is a likely cause?
- A) The monitor cable is in the motherboard's video port  B) The keyboard is unplugged  C) The DVD drive is empty  D) The mouse is wireless
- **Answer: A.**

## Sources
- Intel, how to build a PC: https://www.intel.com/content/www/us/en/gaming/resources/how-to-build-a-gaming-pc.html
- DGT COPA CTS 3.0 (computer hardware module and practicals): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
