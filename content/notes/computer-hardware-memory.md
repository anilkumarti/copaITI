> **Exam focus:** About **1 of the 100 questions** is on memory. Expect **RAM vs ROM**, **SRAM vs DRAM**, **types of ROM**, **cache**, **the memory hierarchy** and **DDR**. (The general science paper also asked that **DDR = Double Data Rate**.)

## 1. Understand the topic
**Memory** holds data and instructions. The CPU can work directly only with **primary memory**; **secondary storage** keeps data for the long term.

```
        Registers      fastest, smallest, costliest per byte
          Cache
       RAM (main)
     SSD / Hard disk
 Optical, tape, cloud  slowest, largest, cheapest per byte
```

| Primary memory | Secondary storage |
| --- | --- |
| RAM, ROM, cache | HDD, SSD, pen drive, DVD |
| CPU reaches it directly | Data must be loaded into RAM first |
| Fast, smaller, costlier | Slower, larger, cheaper |
| RAM is volatile | Non-volatile |

- **Volatile** = loses its data when power goes off (RAM). **Non-volatile** = keeps data (ROM, SSD).

## 2. RAM
**RAM** = **Random Access Memory**: the main working memory. Programs and open files sit here while you use them. More RAM lets more programs run smoothly.

| SRAM (Static RAM) | DRAM (Dynamic RAM) |
| --- | --- |
| Made of flip-flops (about 6 transistors per bit) | One transistor and one **capacitor** per bit |
| **No refresh** needed | Must be **refreshed** thousands of times a second |
| **Faster**, costlier, less dense | Slower, cheaper, more dense |
| Used for **cache** | Used for **main memory** |

**SDRAM and DDR**
| Type | Fact |
| --- | --- |
| SDRAM<small>Synchronous Dynamic RAM</small> | Synchronous DRAM: works in step with the system clock |
| **DDR** | **Double Data Rate**: transfers data **twice per clock cycle** (on the rising and falling edges) |
| DDR2, DDR3, DDR4, **DDR5** | Each generation is faster and uses less voltage; slots are keyed so they do not mix |
| SO-DIMM<small>Small Outline Dual In-line Memory Module</small> | Smaller memory module for **laptops** |
| DIMM<small>Dual In-line Memory Module</small> | Memory module for **desktops** (older: SIMM) |
| GDDR<small>Graphics Double Data Rate</small> | Graphics memory on graphics cards |
| LPDDR<small>Low Power Double Data Rate</small> | Low-power DDR for phones and laptops |

## 3. ROM
**ROM** = **Read Only Memory**: **non-volatile**; holds **firmware** such as the **BIOS/UEFI** start-up program.

| Type | Full form | Can it be changed? |
| --- | --- | --- |
| **ROM / MROM** | Mask ROM | Written at the factory, never changed |
| **PROM** | Programmable ROM | Written **once** by the user (one-time programmable) |
| **EPROM** | Erasable PROM | Erased with **ultraviolet (UV) light**, then rewritten |
| **EEPROM** | Electrically Erasable PROM | Erased **electrically**, byte by byte |
| **Flash** | A fast kind of EEPROM | Erased in blocks; used for **BIOS chips**, pen drives, SSDs |

## 4. Cache and other memory terms
- **Cache** is small, very fast SRAM between the CPU and RAM. It keeps data the CPU used recently. Levels **L1, L2, L3**.
- **Cache hit** = data found in cache; **cache miss** = it must come from RAM.
- **Virtual memory** uses part of the disk (Windows **page file**, Linux **swap**) as extra RAM when RAM is full. It is much slower.
- **Buffer** holds data briefly while it moves between devices (printer buffer).
- **Access time** is measured in **nanoseconds (ns)**; lower is faster.
- **CMOS** memory keeps BIOS settings, powered by a small **coin battery** (CR2032).

Try it: sort memory into volatile and non-volatile, then put it in order of speed.

{{tool:memory}}

The memory pyramid: fastest and smallest at the top, biggest and cheapest at the bottom.

{{tool:pyramid}}

## 5. Asked in past papers
- **DDR** stands for **Double Data Rate**.
- RAM is volatile; ROM keeps its contents without power.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **RAM vs ROM** | Volatile working memory vs non-volatile firmware |
| **SRAM vs DRAM** | Cache, no refresh, fast vs main memory, refreshed, cheaper |
| **EPROM vs EEPROM** | Erased by UV light vs erased electrically |
| **PROM vs EPROM** | Written once vs erasable and rewritable |
| **Cache vs virtual memory** | Fast SRAM near the CPU vs slow disk space used as RAM |
| **DIMM vs SO-DIMM** | Desktop vs laptop |
| **Primary vs secondary** | CPU reaches directly vs must be loaded first |

> **Trap:** "Random access" does not mean the data is random. It means **any location can be reached in the same time**, unlike tape, which is **sequential access**.

## 7. Memory aids
- **"Static Stays (no refresh), Dynamic Drains (needs refresh)."**
- **"EPROM sees the light (UV); EEPROM gets a shock (electric)."**
- **"RAM Runs, ROM Remains."**
- **"DDR = Double Data Rate: twice per tick."**

## 8. One-minute revision
1. Primary: RAM, ROM, cache; secondary: HDD, SSD, DVD.
2. RAM volatile; ROM non-volatile.
3. SRAM = cache, no refresh; DRAM = main memory, refreshed.
4. DDR = Double Data Rate; DDR5 is the newest desktop type.
5. DIMM for desktops; SO-DIMM for laptops.
6. ROM types: PROM (once), EPROM (UV), EEPROM (electric), flash.
7. BIOS is stored in flash ROM.
8. Hierarchy: registers > cache > RAM > disk in speed.
9. Virtual memory = disk used as RAM (page file, swap).
10. Access time in nanoseconds.

## 9. Practice questions
**Q1 (Easy).** Which memory loses its data when the power goes off?
- A) ROM  B) RAM  C) SSD  D) DVD
- **Answer: B.**

**Q2 (Easy).** What does DDR stand for?
- A) Dual Data RAM  B) Double Data Rate  C) Direct Drive Read  D) Dynamic Data Register
- **Answer: B.**

**Q3 (Easy).** Which type of RAM is used for cache?
- A) DRAM  B) SRAM  C) EPROM  D) Flash
- **Answer: B.**

**Q4 (Medium).** Which memory chip is erased with ultraviolet light?
- A) PROM  B) EPROM  C) EEPROM  D) DRAM
- **Answer: B.**

**Q5 (Medium).** Which memory must be refreshed many times a second?
- A) SRAM  B) DRAM  C) ROM  D) Cache
- **Answer: B.**

**Q6 (Medium).** A laptop uses which kind of memory module?
- A) DIMM  B) SO-DIMM  C) SIMM  D) RIMM
- **Answer: B.**

**Q7 (Medium).** Which is the correct order from fastest to slowest?
- A) RAM, cache, registers  B) Registers, cache, RAM  C) Cache, registers, RAM  D) RAM, registers, cache
- **Answer: B.**

**Q8 (Medium).** Disk space used as extra RAM is called:
- A) Cache  B) Virtual memory  C) Buffer  D) ROM
- **Answer: B.**

**Q9 (Hard).** A ROM that the user can write only once is:
- A) Mask ROM  B) PROM  C) EEPROM  D) Flash
- **Answer: B.**

**Q10 (Hard).** DDR memory moves data how many times per clock cycle?
- A) Once  B) Twice  C) Four times  D) Eight times
- **Answer: B.** On both the rising and falling edges of the clock.

## Sources
- JEDEC memory standards (DDR4, DDR5): https://www.jedec.org/standards-documents
- NCERT Computer Science Class 11, Computer System chapter: https://ncert.nic.in/textbook.php
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
