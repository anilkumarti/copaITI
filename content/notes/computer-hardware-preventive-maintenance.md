## Concept explanation
**Preventive maintenance** is regular care that stops faults before they happen.

```
 Daily: proper shutdown
 Weekly: scan, updates
 Monthly: clean, check disk space, verify backup
```

## Important definitions
- **Backup**: separate copy of data.
- **Defragmentation**: rearranging file pieces on an HDD.
- **Disk Cleanup**: removes temporary files.
- **Antivirus definitions**: data used to recognise malware.

## Important facts for the exam
| Task | Tool |
| --- | --- |
| Remove dust | Soft brush, air blower |
| Clean screen | Microfibre cloth, mild cleaner |
| Free space | Disk Cleanup, Storage Sense |
| Speed up HDD | Defragment |
| Protect power | UPS, surge protector |

- **3-2-1 backup**: 3 copies, 2 media types, 1 off site.

## Comparisons and differences
| Full backup | Incremental | Differential |
| --- | --- | --- |
| Everything | Changes since the last backup | Changes since the last full backup |
| Slow to make | Quick to make | In between |

## Practical example
A lab PC takes backups every day: a full one on Monday and incrementals after. Restoring Thursday needs Monday plus Tuesday, Wednesday and Thursday.

## Important exam points
- Do not defragment an SSD; Windows uses **TRIM** for it.
- Clean only with power off and unplugged.
- Keep the OS and apps updated.

## Commonly confused
- **Incremental vs differential**: since last backup versus since last full.
- **Sleep vs shutdown** before cleaning: always shut down and unplug.

## Quick revision
1. Dust causes heat.
2. 3-2-1 backup rule.
3. Defragment HDD only.
4. Update regularly.
5. Test that backups restore.

## More exam facts
| Task | How often (typical) |
| --- | --- |
| Antivirus and OS updates | automatic, weekly check |
| Backup | daily or weekly (3-2-1 rule) |
| Dust cleaning inside | every 3 to 6 months |
| Disk check, cleanup | monthly |
| UPS battery check | every few months |

- Lab: 20 to 25 °C, dry, dust-free, stable power, earthing.
- Do **not** defragment SSDs; Windows uses **TRIM** for them.
- Keep a **maintenance log** of repairs and part changes.
- Clean keyboards with compressed air and a barely damp lint-free cloth, power off.

## Practice questions
**Q1 (Easy).** In the 3-2-1 rule, the 1 means:
- A) one hard disk only  B) one password  C) one copy kept off site  D) one backup per year
- **Answer: C.**

**Q2 (Easy).** Which drive should not be defragmented?
- A) SSD  B) HDD  C) Both must be  D) Neither exists
- **Answer: A.**

**Q3 (Medium).** Which backup copies changes since the last full backup?
- A) Mirror image of RAM  B) Differential  C) Incremental  D) Full
- **Answer: B.**

**Q4 (Medium).** Which is safest for removing dust inside a cabinet?
- A) Air blower with power off  B) Water spray  C) Wet cloth  D) Metal brush while on
- **Answer: A.**

**Q5 (Medium).** Which backup type is usually quickest to make?
- A) Differential on the first day only  B) Full  C) System image  D) Incremental
- **Answer: D.**

**Q6 (Hard).** Full backup Sunday, differential daily. To restore Wednesday you need:
- A) only Sunday full  B) Sunday full and Wednesday differential  C) all four backups  D) only Wednesday differential
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
