## Concept explanation
**Secondary storage** keeps data when power is off.

```
 Magnetic : HDD, tape
 Optical  : CD, DVD, Blu-ray
 Flash    : SSD, pen drive, memory card
```

## Important definitions
- **Platter**: magnetic disk inside an HDD.
- **Track and sector**: circle on a disk and its segments.
- **Partition**: a division of a drive.
- **Formatting**: preparing a drive with a file system.

## Important facts for the exam
| Media | Typical capacity |
| --- | --- |
| Floppy 3.5 inch | 1.44 MB |
| CD | 700 MB |
| DVD single layer | 4.7 GB |
| DVD dual layer | 8.5 GB |
| Blu-ray single layer | 25 GB |

- HDD speeds: 5400 or 7200 rpm.
- SATA III: 6 Gbps. **NVMe** SSDs use PCIe and are faster.

## Comparisons and differences
| HDD | SSD |
| --- | --- |
| Moving parts | No moving parts |
| Cheaper per GB | Faster |
| Benefits from defragmentation | Do not defragment |

| RAID 0 | RAID 1 | RAID 5 |
| --- | --- | --- |
| Striping, no safety | Mirroring | Striping with parity |

## Practical example
A 1 TB drive shows about 931 GB in Windows: the maker counts 1 TB as 1,000,000,000,000 bytes, Windows divides by 1024.

## Important exam points
- **Seek time**: moving the head to a track.
- **Latency**: waiting for the sector to rotate under the head.
- RAID 5 needs at least 3 disks; RAID 0 and 1 need at least 2.
- **GPT** supports larger disks than **MBR** (about 2 TB limit).

## Commonly confused
- **Partition vs format**: divide versus prepare.
- **CD-R vs CD-RW**: write once versus rewritable.

## Quick revision
1. DVD 4.7 GB, CD 700 MB.
2. SSD has no moving parts.
3. RAID 1 mirrors.
4. MBR limit about 2 TB.
5. NVMe runs over PCIe.

## More exam facts
| Medium | Typical capacity |
| --- | --- |
| Floppy disk (3.5 inch) | 1.44 MB |
| CD | 700 MB |
| DVD (single layer) | 4.7 GB |
| Blu-ray (single layer) | 25 GB |

| RAID | Method | Disks (min) |
| --- | --- | --- |
| 0 | striping, no safety | 2 |
| 1 | mirroring | 2 |
| 5 | striping + parity | 3 |
| 10 | mirror + stripe | 4 |

- Magnetic: HDD, tape. Optical: CD, DVD, Blu-ray. Flash: pen drive, SSD, memory card.
- **NVMe** SSDs use PCIe and are much faster than SATA SSDs.
- HDD speed is in **RPM** (5400, 7200). **Partitioning** creates sections; **formatting** creates the file system.

## Practice questions
**Q1 (Easy).** A single-layer Blu-ray disc holds about:
- A) 700 MB  B) 25 GB  C) 1 TB  D) 4.7 GB
- **Answer: B.**

**Q2 (Easy).** Which drive has no moving parts?
- A) HDD  B) Floppy drive  C) SSD  D) CD drive
- **Answer: C.**

**Q3 (Medium).** Time for the required sector to rotate under the head is:
- A) boot time  B) seek time  C) refresh time  D) latency
- **Answer: D.**

**Q4 (Medium).** The minimum number of disks for RAID 5 is:
- A) 2  B) 1  C) 3  D) 5
- **Answer: C.**

**Q5 (Medium).** NVMe SSDs communicate over:
- A) PCIe  B) RS-232  C) PS/2  D) VGA
- **Answer: A.**

**Q6 (Hard).** Which partition scheme is needed for a 4 TB boot disk on a UEFI system?
- A) NTFS only  B) MBR  C) FAT16  D) GPT
- **Answer: D.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
