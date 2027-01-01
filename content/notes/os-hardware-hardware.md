> **Exam focus:** This topic gives **under 1 of the 100 questions** in the operating-system section. The papers asked that **separate areas of one disk shown as C: and D: are partitions**. Learn **how the OS sees hardware**: partitions, file systems, drivers, Device Manager and Disk Management. The full hardware detail is in the **Computer hardware** subject notes.

## 1. Understand the topic
The **operating system** is the layer that lets programs use the hardware. It sees each device through a **driver**, each disk through **partitions and file systems**, and shows hardware status in tools such as **Device Manager**.

```
 Application → Operating system (kernel + drivers) → Hardware
                    │
                    ├── Disk Management: partitions, drive letters, formats
                    └── Device Manager: devices and drivers
```

## 2. Partitions and drive letters
- A **partition** is a **separate section of a physical disk** that the OS shows as its own drive: one hard disk can appear as **C:** and **D:**.
- Uses: keep the OS (C:) apart from data (D:), install two operating systems (**dual boot**), make recovery partitions.
- A **volume** is a formatted partition with a drive letter.
- Windows tools: **Disk Management** (`diskmgmt.msc`, or Win + X menu) to create, delete, extend, shrink and format; **DiskPart** in the command line.

| Partition style | Limits |
| --- | --- |
| **MBR** (Master Boot Record) | Disks up to **2 TB**; up to **4 primary** partitions (or 3 primary + 1 **extended** with logical drives); used with legacy BIOS |
| **GPT** (GUID Partition Table) | Very large disks; up to **128** partitions in Windows; used with **UEFI** |

- **Primary partition**: can hold a bootable OS. **Active** partition: the one the BIOS boots from (MBR). **Extended** partition: holds **logical drives**.
- **Drive letters**: A: and B: were for floppies, so the first hard disk partition is **C:**.

## 3. Formatting and file systems
**Formatting** prepares a partition by writing a **file system**; it erases the data on it.

| File system | Used by | Note |
| --- | --- | --- |
| FAT32<small>File Allocation Table, 32-bit</small> | Old Windows, pen drives | Max **4 GB per file** |
| **NTFS**<small>New Technology File System</small> | **Windows** | Large files, permissions, encryption, compression |
| exFAT | Pen drives, SD cards | Large files, works on Windows and Mac |
| ext4 | Linux | |
| APFS<small>Apple File System</small> | macOS | |

- **Quick format** only clears the file table; **full format** also checks for bad sectors.
- **Cluster** (allocation unit): the smallest space a file can use.

## 4. Drivers and Device Manager
- A **device driver** is software that lets the OS talk to a device (printer, graphics card, Wi-Fi).
- **Plug and Play (PnP)**: Windows finds new hardware and installs a driver by itself.
- **Device Manager** (`devmgmt.msc`) lists every device:
  - **Yellow exclamation mark**: driver problem or the device is not working.
  - **Down arrow**: the device is **disabled**.
  - Options: **Update driver**, **Roll Back Driver** (go back to the previous driver), Disable, Uninstall, Scan for hardware changes.
- **System Information** (`msinfo32`) shows CPU, RAM, BIOS version; **dxdiag** shows graphics and sound details.
- **Task Manager → Performance** shows CPU, memory, disk and network use live.

## 5. Hardware basics the OS uses
| Part | OS view |
| --- | --- |
| CPU<small>Central Processing Unit</small> | Schedules processes on cores and threads |
| RAM<small>Random Access Memory</small> | Memory management; **virtual memory** (page file) when RAM is full |
| Storage | Partitions, file systems, drive letters |
| Input and output devices | Drivers; settings in Control Panel or Settings |
| BIOS / UEFI<small>Basic Input/Output System / Unified Extensible Firmware Interface</small> | Starts the hardware, then hands over to the OS boot loader |

- Speed order: **registers > cache > RAM > SSD > hard disk**.
- **32-bit** Windows can use only about **4 GB** of RAM; **64-bit** Windows can use far more.

Try it: follow the computer from the power button to the login screen. Compare UEFI with legacy BIOS.

{{tool:boot}}

## 6. Asked in past papers
- Separate areas of one hard disk shown as C: and D: are **partitions**.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **Partition vs volume** | A section of the disk vs a formatted section with a letter |
| **MBR vs GPT** | 2 TB, 4 primary partitions, BIOS vs huge disks, 128 partitions, UEFI |
| **Primary vs extended partition** | Can boot an OS vs holds logical drives |
| **Quick vs full format** | Clears the file table vs also checks for bad sectors |
| **FAT32 vs NTFS** | 4 GB file limit vs large files and permissions |
| **Disk Management vs Device Manager** | Partitions and formats vs devices and drivers |
| **Update vs roll back driver** | Newer driver vs previous driver |

> **Trap:** Partitioning or formatting **erases data** on that partition. Back up first.

## 8. Memory aids
- **"One disk, many rooms: partitions."**
- **"Yellow ! = driver trouble; down arrow = disabled."**
- **"MBR is the old 2 TB box; GPT is the big new one."**
- **"diskmgmt for disks, devmgmt for devices."**

## 9. One-minute revision
1. A partition is a section of a disk shown as its own drive (C:, D:).
2. Disk Management (diskmgmt.msc) or DiskPart manage partitions.
3. MBR: 2 TB, 4 primary; GPT: large disks, 128 partitions, UEFI.
4. Formatting writes a file system and erases data.
5. NTFS for Windows; FAT32 max 4 GB per file; exFAT for pen drives.
6. Drivers let the OS use devices; Plug and Play installs them.
7. Device Manager: yellow ! problem; down arrow disabled; roll back driver.
8. msinfo32 shows system details.
9. 32-bit Windows uses about 4 GB RAM.
10. The full hardware notes are in the Computer hardware subject.

## 10. Practice questions
**Q1 (Easy).** A hard disk appears as drives C: and D:. What are these separate areas called?
- A) Sectors  B) Partitions  C) Clusters  D) Tracks
- **Answer: B.**

**Q2 (Easy).** Software that lets the OS use a printer is a:
- A) Compiler  B) Driver  C) Browser  D) Codec
- **Answer: B.**

**Q3 (Easy).** Which Windows file system supports permissions and large files?
- A) FAT16  B) NTFS  C) FAT32  D) CDFS
- **Answer: B.**

**Q4 (Medium).** Which tool creates and formats partitions in Windows?
- A) Device Manager  B) Disk Management  C) Task Manager  D) Paint
- **Answer: B.**

**Q5 (Medium).** In Device Manager, a yellow exclamation mark means:
- A) Device disabled  B) Driver problem  C) Device is new  D) Device is fastest
- **Answer: B.**

**Q6 (Medium).** How many primary partitions can an MBR disk have?
- A) 2  B) 4  C) 8  D) 128
- **Answer: B.**

**Q7 (Medium).** What is the largest single file FAT32 can hold?
- A) 2 GB  B) 4 GB  C) 32 GB  D) No limit
- **Answer: B.**

**Q8 (Medium).** Which option returns to the previous driver after a bad update?
- A) Disable  B) Roll Back Driver  C) Uninstall  D) Scan for changes
- **Answer: B.**

**Q9 (Hard).** Which partition style is used with UEFI for very large disks?
- A) MBR  B) GPT  C) FAT  D) NTFS
- **Answer: B.**

**Q10 (Hard).** About how much RAM can 32-bit Windows use?
- A) 2 GB  B) 4 GB  C) 16 GB  D) 128 GB
- **Answer: B.**

## Sources
- Microsoft, Disk Management: https://learn.microsoft.com/windows-server/storage/disk-management/overview-of-disk-management
- Microsoft, Device Manager: https://support.microsoft.com/windows
- DGT COPA CTS 3.0 (operating system module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
