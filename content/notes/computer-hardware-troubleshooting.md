## Concept explanation
**Troubleshooting** means finding the cause of a fault step by step. Check simple things first.

```
 Identify -> guess cause -> test -> fix -> verify -> record
```

## Important definitions
- **POST beep code**: sounds that point to a hardware fault.
- **Safe Mode**: Windows with minimum drivers.
- **BSOD**: Windows stop error screen.
- **Device Manager**: lists hardware and driver problems.

## Important facts for the exam
| Symptom | First checks |
| --- | --- |
| Dead, no fan | Power cord, switch, SMPS |
| Fans run, no display | Monitor cable, RAM |
| Wrong date each start | CMOS battery |
| No boot device | Boot order, disk cable |
| Clicking disk | Back up at once |
| Overheats | Dust, fan, thermal paste |

## Comparisons and differences
| Hardware fault | Software fault |
| --- | --- |
| Appears even before the OS loads | Appears inside the OS |
| Fix by reseating or replacing | Fix by updating or reinstalling |

## Practical example
A printer stops after a driver update. Check Device Manager, then **roll back** the driver.

## Important exam points
- `ipconfig` and `ping` diagnose network faults.
- `chkdsk` checks a disk for errors.
- **System Restore** returns system settings to an earlier point.
- Change one thing at a time.

## Commonly confused
- **Restart vs reinstall**: try the small fix first.
- **System Restore vs backup**: system settings versus your files.

## Quick revision
1. Start with cables and power.
2. CMOS battery for date errors.
3. Back up a clicking disk immediately.
4. Safe Mode isolates driver problems.
5. Record the fix.

## More exam facts
**Six steps of troubleshooting**
1. Identify the problem. 2. Find a likely cause. 3. Test the cause. 4. Plan and fix. 5. Check it works fully. 6. Document it.

| Symptom | First check |
| --- | --- |
| Shuts down after some minutes | CPU fan, dust, overheating |
| Faded laser prints | toner level |
| No Internet, 169.254.x.x address | DHCP / cable / switch port |
| Yellow mark in Device Manager | driver |
| Picture only when cable is pressed | video cable |
| Disk errors | run **chkdsk** |

- Useful commands: **ipconfig**, **ping**, **chkdsk**, **sfc /scannow**, **tasklist**.

## Practice questions
**Q1 (Easy).** Which Windows tool shows devices with driver problems?
- A) Device Manager  B) Calculator  C) Paint  D) Notepad
- **Answer: A.**

**Q2 (Easy).** A PC loses its date after every power-off. Replace the:
- A) keyboard  B) network cable  C) monitor  D) CMOS battery
- **Answer: D.**

**Q3 (Medium).** Which mode starts Windows with minimum drivers?
- A) Sleep  B) Safe Mode  C) Full screen  D) Hibernate
- **Answer: B.**

**Q4 (Medium).** A hard disk starts clicking loudly. The first action is to:
- A) defragment it  B) format it  C) shake it  D) back up important data
- **Answer: D.**

**Q5 (Medium).** Which command checks a disk for errors?
- A) chkdsk  B) ping  C) cls  D) ver
- **Answer: A.**

**Q6 (Hard).** After a new driver causes crashes, the most direct fix is to:
- A) change the wallpaper  B) buy a UPS  C) roll back the driver  D) replace the CPU
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
