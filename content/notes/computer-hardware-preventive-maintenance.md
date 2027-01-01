> **Exam focus:** Preventive maintenance gives **under 1 of the 100 questions**. Learn **what preventive maintenance means**, **how to clean each part**, **software upkeep (updates, backups, disk tools)** and **the 3-2-1 backup rule**.

## 1. Understand the topic
**Preventive maintenance** is regular care done **before** a fault happens, so that the computer lasts longer, runs faster and loses no data. **Corrective (breakdown) maintenance** is repair **after** a fault.

| Preventive | Corrective |
| --- | --- |
| Planned, on a schedule | After a failure |
| Cleaning, updates, backups, checks | Replacing failed parts, recovering data |
| Less downtime and cost | More downtime and cost |

**Enemies of a computer:** **dust**, **heat**, moisture, **power problems** (spikes, cuts), **static**, **malware**, rough handling.

## 2. Hardware care
| Part | How to clean or care |
| --- | --- |
| Inside the cabinet | **Compressed air** or a blower; hold fans still while blowing; do it with power **unplugged** |
| CPU cooler<small>Central Processing Unit cooler</small> | Clean dust from fins; replace **thermal paste** every few years or if temperatures rise |
| Keyboard | Turn over and tap; compressed air; wipe keys with **isopropyl alcohol (IPA)** |
| Mouse | Wipe the sensor and feet |
| **Monitor screen** | **Lint-free (microfibre) cloth**, slightly damp; **never spray liquid directly** on the screen; no ammonia cleaners |
| Contacts (RAM, cards) | Clean gold contacts with IPA or a pencil eraser |
| Optical drive | Lens-cleaning disc |
| Printer | Clean heads (inkjet tool), remove paper dust, use proper paper |
| Cables | Check for cuts, loose plugs; tidy for airflow |

- Use **isopropyl alcohol**, not water or household cleaners, on electronics.
- Do not use a household **vacuum cleaner** inside a PC: it builds up static.
- Keep the PC off the floor, in a **cool, dry, dust-free** place with space around vents.
- Use a **UPS**, **surge protector** and proper **earthing**.

## 3. Software care
| Task | Tool (Windows) |
| --- | --- |
| **OS and driver updates** | Windows Update, Device Manager |
| **Antivirus updates and scans** | Windows Security (Defender) |
| Free disk space | **Disk Cleanup**, Storage Sense |
| **Defragment** an HDD (not SSD) | **Optimize Drives** (defrag) |
| Check disk errors | **chkdsk** (`chkdsk C: /f`), Error checking |
| Repair system files | **sfc /scannow** |
| Remove unused programs and start-up items | Settings → Apps; **Task Manager → Startup** |
| Restore points | **System Restore** |
| **Backups** | File History, Windows Backup, external drive, cloud |

## 4. Backups
| Type | Copies |
| --- | --- |
| **Full** | Everything, each time (slow, simplest to restore) |
| **Incremental** | Only what changed since the **last backup of any kind** (fastest; restore needs every piece) |
| **Differential** | Everything changed since the **last full backup** |

- **3-2-1 rule**: **3 copies** of data, on **2 different media**, with **1 copy off-site** (or in the cloud).
- Test that backups can actually be restored.

## 5. A simple maintenance schedule
| How often | Task |
| --- | --- |
| Daily | Shut down properly; save work; keep the antivirus on |
| Weekly | Antivirus scan; empty temporary files; back up work |
| Monthly | Updates; Disk Cleanup; check disk health |
| Every 3-6 months | Clean dust inside; check fans and cables |
| Yearly | Thermal paste check; replace UPS batteries when weak (often 2-3 years) |

Keep a **maintenance log** of what was done and when.

Try it: pick a backup type and a day the disk fails, and see which backups you must restore.

{{tool:maint}}

## 6. Asked in past papers
- No question so far has been only about maintenance.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **Preventive vs corrective** | Before a fault vs after a fault |
| **Incremental vs differential** | Since the last backup vs since the last full backup |
| **Disk Cleanup vs defrag** | Deletes junk files vs rearranges file pieces |
| **chkdsk vs sfc** | Disk errors vs Windows system files |
| **IPA vs water** | Safe for electronics, dries fast vs can short circuits |
| **HDD vs SSD upkeep** | Defrag helps vs never defrag (TRIM) |

> **Trap:** **Never spray cleaner directly on a monitor** or inside a PC. Spray the cloth, and only with power off.

## 8. Memory aids
- **"Prevent, don't repair."**
- **"3-2-1: three copies, two media, one away."**
- **"Dust, heat, water: the three enemies."**
- **"Incremental = since last any; Differential = since last full."**

## 9. One-minute revision
1. Preventive = before faults; corrective = after.
2. Enemies: dust, heat, moisture, power problems, static, malware.
3. Compressed air inside; power unplugged; hold fans.
4. Screens: microfibre cloth, no direct spray.
5. Isopropyl alcohol for contacts and keys.
6. Updates, antivirus, Disk Cleanup, defrag (HDD only).
7. chkdsk for disk errors; sfc /scannow for system files.
8. Full, incremental, differential backups.
9. 3-2-1 backup rule.
10. Keep a maintenance log.

## 10. Practice questions
**Q1 (Easy).** Maintenance done before a fault happens is called:
- A) Corrective  B) Preventive  C) Breakdown  D) Emergency
- **Answer: B.**

**Q2 (Easy).** What is best for cleaning dust inside a cabinet?
- A) Wet cloth  B) Compressed air  C) Household vacuum  D) Water spray
- **Answer: B.**

**Q3 (Easy).** Which liquid is used to clean electronic contacts?
- A) Water  B) Isopropyl alcohol  C) Petrol  D) Soap solution
- **Answer: B.**

**Q4 (Medium).** How should a monitor screen be cleaned?
- A) Spray cleaner directly  B) Microfibre cloth, slightly damp  C) Paper towel and ammonia  D) Sandpaper
- **Answer: B.**

**Q5 (Medium).** Which Windows command checks a disk for errors?
- A) ipconfig  B) chkdsk  C) ping  D) format
- **Answer: B.**

**Q6 (Medium).** Which backup copies only data changed since the last full backup?
- A) Full  B) Incremental  C) Differential  D) Mirror
- **Answer: C.**

**Q7 (Medium).** In the 3-2-1 rule, the "1" means:
- A) One full backup  B) One copy off-site  C) One hard disk  D) One day
- **Answer: B.**

**Q8 (Medium).** Which drive should not be defragmented?
- A) HDD  B) SSD  C) External HDD  D) Floppy
- **Answer: B.**

**Q9 (Hard).** Which command repairs damaged Windows system files?
- A) sfc /scannow  B) chkdsk /r  C) defrag C:  D) tracert
- **Answer: A.**

**Q10 (Hard).** Why is a household vacuum cleaner avoided inside a PC?
- A) It is too slow  B) It can build up static electricity  C) It removes thermal paste  D) It cools parts too much
- **Answer: B.**

## Sources
- Microsoft, Back up your Windows PC: https://support.microsoft.com/windows/back-up-your-windows-pc-87a81f8a-78fa-456e-b521-ac0560e32338
- CISA, data backup options: https://www.cisa.gov/resources-tools/resources/data-backup-options
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
