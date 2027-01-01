> **Exam focus:** About **1 of the 100 questions** is on storage. The papers asked **NAND flash cell types** (**TLC stores 3 bits** per cell). Also learn **HDD parts**, **SSD types (SATA, NVMe, M.2)**, **CD/DVD/Blu-ray capacities** and **file systems**.

## 1. Understand the topic
**Secondary storage** keeps data permanently (**non-volatile**). It is slower than RAM but much larger and cheaper.

| Kind | How it stores | Examples |
| --- | --- | --- |
| **Magnetic** | Magnetised spots | Hard disk (HDD), magnetic tape, floppy (old) |
| **Optical** | Laser reads pits and lands | CD, DVD, Blu-ray |
| **Solid state (flash)** | Electric charge in NAND cells, no moving parts | SSD, pen drive, memory card |

- **Sequential access**: read in order (tape). **Direct/random access**: jump to any place (disk, SSD).

## 2. Hard disk drive (HDD)
```
 Platter (spinning disk) → divided into tracks (circles)
 Track → divided into sectors (usually 512 bytes or 4 KB)
 Same track on all platters → a cylinder
 Read/write head on an actuator arm floats over the surface
```

| Term | Meaning |
| --- | --- |
| **Platter** | Metal or glass disk with a magnetic coat |
| **Spindle speed** | 5400 or **7200 rpm** (desktops); 10,000-15,000 rpm (servers) |
| **Seek time** | Time to move the head to the track |
| **Rotational latency** | Time for the sector to come under the head |
| Access time | Seek time + latency |
| Interface | **SATA** today; **IDE/PATA** (40-pin ribbon cable) in old PCs |
| Form factor | 3.5-inch (desktop), 2.5-inch (laptop) |

- **Formatting**: low-level (tracks, sectors at the factory) and high-level (file system by the OS).
- **Fragmentation** scatters file parts; **defragmentation** puts them together (for HDDs only; not needed for SSDs).
- The first hard disk was **IBM 350 RAMAC (1956)**, about 5 MB.

## 3. Solid state drive (SSD) and flash
| Type | Fact |
| --- | --- |
| **SATA SSD**<small>Serial ATA Solid State Drive</small> | 2.5-inch, up to about **600 MB/s** |
| **NVMe SSD**<small>Non-Volatile Memory Express Solid State Drive</small> | Uses **PCIe** lanes; several **GB/s** |
| **M.2** | A small **form factor** (slot); can be SATA or NVMe |
| Pen drive | USB flash drive |
| SD, microSD card | Cameras, phones |

**NAND flash cells**
| Cell | Bits per cell | Speed and life |
| --- | --- | --- |
| **SLC**<small>Single-Level Cell</small> | **1** | Fastest, longest life, costliest |
| **MLC**<small>Multi-Level Cell</small> | **2** | |
| **TLC**<small>Triple-Level Cell</small> | **3** | Common in consumer SSDs |
| **QLC**<small>Quad-Level Cell</small> | **4** | Cheapest, slowest, shortest life |

- **TRIM** tells the SSD which blocks are free; **wear levelling** spreads writes evenly.
- SSD advantages: fast start-up, silent, shock-proof, less power. Drawbacks: costlier per GB, limited write cycles.

## 4. Optical discs
| Disc | Capacity | Laser |
| --- | --- | --- |
| **CD**<small>Compact Disc</small> | **700 MB** (80 minutes audio) | Infrared, 780 nm |
| **DVD**<small>Digital Versatile Disc</small> | **4.7 GB** single layer; 8.5 GB dual layer | Red, 650 nm |
| **Blu-ray** | **25 GB** single layer; 50 GB dual layer | **Blue-violet, 405 nm** |

- **ROM** = read only; **-R** = write once; **-RW** / RE = rewritable.
- Shorter laser wavelength → smaller pits → more data.

## 5. Other storage terms
| Term | Meaning |
| --- | --- |
| **RAID**<small>Redundant Array of Independent Disks</small> | Several disks working as one: RAID 0 (striping, speed), RAID 1 (mirroring, safety), RAID 5 (striping with parity) |
| **NAS** | Network Attached Storage: a file server on the network |
| **SAN** | Storage Area Network for data centres |
| Cloud storage | Google Drive, OneDrive, DigiLocker |
| Magnetic tape | Cheap long-term backup; sequential access |
| **File systems** | **FAT32** (max **4 GB per file**), **NTFS** (Windows), **exFAT** (pen drives), ext4 (Linux) |
| **Partition** | A logical part of a disk (C:, D:); MBR (up to 2 TB, 4 primary) or **GPT** (larger disks, with UEFI) |

Try it: name the storage, compare the drives, and put the discs in order of capacity.

{{tool:storage}}

## 6. Asked in past papers
- **TLC** NAND flash stores **three bits** in each cell (SLC 1, MLC 2, TLC 3, QLC 4).

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **HDD vs SSD** | Spinning platters vs flash chips, no moving parts |
| **SATA SSD vs NVMe** | About 600 MB/s vs several GB/s over PCIe |
| **M.2 vs NVMe** | A slot shape vs a protocol |
| **Track vs sector** | Circle vs a slice of the circle |
| **Seek time vs latency** | Moving the head vs waiting for the spin |
| **CD vs DVD vs Blu-ray** | 700 MB vs 4.7 GB vs 25 GB |
| **SLC vs QLC** | 1 bit, fastest, longest life vs 4 bits, cheapest |
| **RAID 0 vs RAID 1** | Speed (no safety) vs a mirror copy |
| **FAT32 vs NTFS** | 4 GB file limit vs large files and permissions |

> **Trap:** Do **not** defragment an SSD. It gives no speed gain and uses up its write life.

## 8. Memory aids
- **"S-M-T-Q = 1-2-3-4"**: Single, Multi, Triple, Quad bits per cell.
- **"CD 7, DVD 4.7, Blu 25"** (700 MB, 4.7 GB, 25 GB).
- **"Blue is short, so Blu-ray holds more."**
- **"RAID 1 = 1 copy more (mirror)."**

## 9. One-minute revision
1. Magnetic (HDD, tape), optical (CD, DVD), solid state (SSD, pen drive).
2. HDD: platters, tracks, sectors, cylinders, heads; 7200 rpm.
3. Access time = seek time + rotational latency.
4. SSD: no moving parts; SATA (600 MB/s) or NVMe (PCIe).
5. SLC 1, MLC 2, TLC 3, QLC 4 bits per cell.
6. CD 700 MB; DVD 4.7 GB; Blu-ray 25 GB (405 nm blue laser).
7. R = write once; RW = rewritable.
8. RAID 0 striping; RAID 1 mirroring.
9. FAT32 max 4 GB file; NTFS for Windows.
10. Tape: sequential, cheap backup.

## 10. Practice questions
**Q1 (Easy).** Which storage device has no moving parts?
- A) HDD  B) SSD  C) DVD drive  D) Tape drive
- **Answer: B.**

**Q2 (Easy).** What is the usual capacity of a single-layer DVD?
- A) 700 MB  B) 4.7 GB  C) 25 GB  D) 1.44 MB
- **Answer: B.**

**Q3 (Easy).** Which storage gives only sequential access?
- A) SSD  B) Hard disk  C) Magnetic tape  D) Pen drive
- **Answer: C.**

**Q4 (Medium).** Which type of NAND flash stores three bits in each cell?
- A) SLC  B) MLC  C) TLC  D) QLC
- **Answer: C.**

**Q5 (Medium).** Concentric circles on a hard disk platter are called:
- A) Sectors  B) Tracks  C) Clusters  D) Cylinders
- **Answer: B.**

**Q6 (Medium).** Which laser colour does Blu-ray use?
- A) Red  B) Infrared  C) Blue-violet  D) Green
- **Answer: C.**

**Q7 (Medium).** What is the largest single file that FAT32 can hold?
- A) 2 GB  B) 4 GB  C) 16 GB  D) No limit
- **Answer: B.**

**Q8 (Medium).** NVMe SSDs connect through:
- A) IDE  B) PCIe  C) VGA  D) PS/2
- **Answer: B.**

**Q9 (Hard).** RAID 1 is also called:
- A) Striping  B) Mirroring  C) Parity  D) Spanning
- **Answer: B.**

**Q10 (Hard).** Access time of a hard disk is:
- A) Seek time + rotational latency  B) Only seek time  C) Spindle speed × tracks  D) Transfer rate ÷ sectors
- **Answer: A.**

## Sources
- SNIA, solid state storage basics: https://www.snia.org/education/what-is-flash-memory
- Blu-ray Disc Association, format specifications: https://blu-raydisc.info/
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
