> **Exam focus:** Troubleshooting gives **under 1 of the 100 questions**. The papers asked that troubleshooting is **iterative** (the steps repeat until the fault is gone). Learn **the six-step method**, **common symptoms and causes**, and **Windows tools for fixing problems**.

## 1. Understand the topic
**Troubleshooting** is a step-by-step way to **find the cause of a fault and fix it**. Good technicians do not guess: they test one idea at a time.

**The six-step method (CompTIA model)**
1. **Identify the problem**: ask the user, note error messages, ask "what changed?", back up data.
2. **Establish a theory** of probable cause (start with the **simple and obvious**).
3. **Test the theory**: if it is wrong, form a **new theory** and test again.
4. **Plan and carry out** the fix.
5. **Verify** the whole system works, and take steps to **prevent** it happening again.
6. **Document** the problem, the cause and the fix.

- The process is **iterative**: test, check the result, try the next cause, until it is solved.
- Work **from the simple to the complex**: power cable before motherboard.
- **Change one thing at a time**, so you know what fixed it.
- **Swap test**: replace a doubtful part with a known good one.

## 2. Start-up problems
| Symptom | Likely cause | Check or fix |
| --- | --- | --- |
| **Dead: no lights, no fan** | No power | Plug, socket, SMPS switch, power cable, SMPS itself (paper-clip or PSU tester), front panel switch wires |
| Fans spin, **no display**, no beep | RAM, CPU, graphics, monitor | Reseat RAM; check monitor cable and input; try one RAM stick |
| **Beep codes** | POST found a fault | Look up the board's code (long repeated beeps = RAM) |
| "**No boot device**" / "Operating system not found" | Wrong boot order, failed drive, loose cable | BIOS boot order, SATA cables, drive health |
| Date and time reset | **CMOS battery** weak | Replace the CR2032 |
| Restarts or shuts down by itself | **Overheating**, weak SMPS, malware | Clean dust, check fans and thermal paste, test the SMPS |
| **Blue screen (BSOD)** | Driver or RAM fault, bad update | Note the stop code; update or roll back drivers; Windows Memory Diagnostic |

## 3. Performance and device problems
| Symptom | Likely cause | Check or fix |
| --- | --- | --- |
| **Slow computer** | Too many start-up programs, low RAM, full disk, malware | Task Manager → Startup; Disk Cleanup; antivirus scan; add RAM; move to SSD |
| Freezing | Heat, RAM, failing disk | Temperatures; memory test; chkdsk |
| **Clicking noise** from an HDD | Failing hard disk | **Back up at once** and replace |
| Device not working | Missing or wrong **driver** | **Device Manager** (a yellow ! means a driver problem) |
| No sound | Muted, wrong output device, driver | Volume mixer; playback device; driver |
| Printer not printing | Offline, paper jam, stuck queue | Restart the **print spooler**; clear the queue; check cables |
| Keyboard types wrong characters | Wrong language layout, Num Lock | Language settings; toggle keys |
| Display flickers | Loose cable, wrong refresh rate | Reseat cable; set refresh rate |

## 4. Network problems
| Symptom | Check |
| --- | --- |
| No internet | Cable and link lights; Wi-Fi on? **Restart the modem/router** |
| IP starts with **169.254** | No DHCP address (APIPA): router or cable problem; `ipconfig /release` and `/renew` |
| Sites by IP work but not by name | **DNS** problem; `ipconfig /flushdns`; try another DNS |
| Testing steps | **`ping 127.0.0.1`** (own network stack) → ping the gateway → ping a website; **`tracert`** shows where it stops |

## 5. Windows tools
| Tool | Use |
| --- | --- |
| **Task Manager** (Ctrl + Shift + Esc) | End frozen programs; CPU, memory, disk use; start-up apps |
| **Device Manager** | Drivers: update, roll back, disable |
| **Event Viewer** | Logs of errors and warnings |
| **Safe Mode** | Starts with minimum drivers, to remove bad software or drivers |
| **System Restore** | Returns system settings to an earlier restore point (files stay) |
| **System File Checker** (`sfc /scannow`) | Repairs Windows files |
| **chkdsk** | Finds and fixes disk errors |
| Windows Memory Diagnostic | Tests RAM |
| msconfig | Start-up and boot options |
| Reset this PC | Reinstalls Windows (keep or remove files) |

Try it: read the symptom and tap the likely cause.

{{tool:fix}}

Spot the clue on screen: BIOS and POST messages, Device Manager, Task Manager and Disk Management.

{{tool:hwscreens}}

## 6. Asked in past papers
- Repeating the same steps until the fault is gone makes troubleshooting **iterative**.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **Identify vs establish a theory** | Gather facts vs guess the likely cause |
| **Verify vs document** | Check it works vs write it down (last step) |
| **Safe Mode vs System Restore** | Minimal start-up vs go back to a restore point |
| **Device Manager vs Task Manager** | Drivers and hardware vs running programs |
| **chkdsk vs sfc** | Disk errors vs system files |
| **169.254 address vs DNS problem** | No DHCP address vs names not resolving |
| **No power vs no display** | Nothing lights up vs fans spin but the screen stays blank |

> **Trap:** The **last** step of troubleshooting is **documenting** the problem and the fix, not just "verifying".

## 8. Memory aids
- **"I Explore Tests, Plan, Verify, Document"**: Identify, Establish, Test, Plan, Verify, Document.
- **"Simple first: is it plugged in?"**
- **"One change at a time."**
- **"169.254 = I could not find the router."**

## 9. One-minute revision
1. Six steps: identify, theory, test, plan and fix, verify, document.
2. Troubleshooting is iterative; go simple to complex.
3. Change one thing at a time; swap with known good parts.
4. Dead PC: check power first; SMPS test.
5. No display: reseat RAM, check monitor cable.
6. Date reset: CMOS battery.
7. Random shutdowns: overheating or weak SMPS.
8. Yellow ! in Device Manager = driver problem.
9. 169.254 = no DHCP; ping 127.0.0.1 tests your own stack.
10. Safe Mode, System Restore, sfc, chkdsk, Event Viewer.

## 10. Practice questions
**Q1 (Easy).** Troubleshooting steps are repeated until the fault is gone. This process is:
- A) Linear  B) Iterative  C) Random  D) Recursive
- **Answer: B.**

**Q2 (Easy).** What is the first step of troubleshooting?
- A) Replace the motherboard  B) Identify the problem  C) Document the fix  D) Reinstall Windows
- **Answer: B.**

**Q3 (Easy).** A PC shows no lights and no fan when switched on. What is checked first?
- A) RAM  B) Power cable and socket  C) Graphics driver  D) Antivirus
- **Answer: B.**

**Q4 (Medium).** What is the last step of the troubleshooting method?
- A) Test the theory  B) Verify  C) Document  D) Identify
- **Answer: C.**

**Q5 (Medium).** A yellow exclamation mark in Device Manager usually means:
- A) Virus  B) Driver problem  C) Full disk  D) Overheating
- **Answer: B.**

**Q6 (Medium).** The PC's date and time reset at every start. What is the likely cause?
- A) SMPS  B) CMOS battery  C) Hard disk  D) Keyboard
- **Answer: B.**

**Q7 (Medium).** A computer's IP address starts with 169.254. What does it mean?
- A) It has internet  B) It did not get an address from DHCP  C) DNS works  D) It is a server
- **Answer: B.**

**Q8 (Medium).** Which mode starts Windows with only the basic drivers?
- A) Sleep  B) Safe Mode  C) Hibernate  D) Tablet mode
- **Answer: B.**

**Q9 (Hard).** A hard disk makes a clicking sound. What should be done first?
- A) Defragment it  B) Back up the data at once  C) Format it  D) Ignore it
- **Answer: B.**

**Q10 (Hard).** Which command tests the computer's own network software?
- A) ping 127.0.0.1  B) ipconfig /flushdns  C) tracert 8.8.8.8  D) chkdsk
- **Answer: A.**

## Sources
- CompTIA A+ troubleshooting methodology: https://www.comptia.org/certifications/a
- Microsoft, Windows troubleshooting: https://support.microsoft.com/windows
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
