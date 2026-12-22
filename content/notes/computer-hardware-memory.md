## Concept explanation
Memory holds data the computer is using or must keep. Faster memory is smaller and costlier.

```
 Registers  (fastest, smallest)
 Cache
 RAM
 SSD / HDD  (slowest, largest)
```

## Important definitions
- **Volatile**: loses data without power.
- **Virtual memory**: disk space used as extra RAM.
- **Refresh**: recharging DRAM cells.
- **DIMM**: desktop memory module. **SO-DIMM**: laptop module.

## Important facts for the exam
| Type | Feature |
| --- | --- |
| SRAM | Fast, costly, used for cache |
| DRAM | Needs refreshing, main memory |
| PROM | Written once |
| EPROM | Erased with ultraviolet light |
| EEPROM | Erased electrically |
| Flash | Block-erasable EEPROM |

| DDR | Desktop DIMM pins |
| --- | --- |
| DDR3 | 240 |
| DDR4 | 288 |
| DDR5 | 288 (different notch) |

## Comparisons and differences
| RAM | ROM |
| --- | --- |
| Volatile | Non-volatile |
| Read and write | Mainly read |

| SRAM | DRAM |
| --- | --- |
| No refresh | Refresh needed |

## Practical example
A PC is slow with many browser tabs and the disk light stays on. The system is swapping to virtual memory. Adding RAM helps.

## Important exam points
- DDR generations are **not** interchangeable.
- Using two matched modules enables **dual channel**.
- A 32-bit Windows can use only about 4 GB of RAM.

## Commonly confused
- **Memory vs storage**: RAM versus disk.
- **EPROM vs EEPROM**: UV light versus electricity.

## Quick revision
1. RAM is volatile.
2. Cache uses SRAM.
3. Main memory uses DRAM.
4. EPROM: UV erase.
5. DDR4 desktop modules have 288 pins.

## More exam facts
| Type | Erased by | Writable |
| --- | --- | --- |
| ROM (mask) | cannot be erased | no |
| PROM | cannot be erased | once |
| EPROM | ultraviolet light | many times |
| EEPROM / Flash | electricity | many times |

- BIOS/UEFI firmware lives in a **flash** chip.
- Desktops use **DIMM**; laptops use **SO-DIMM**.
- **Dual channel**: two matching modules in matching slots double the bandwidth.
- **SRAM** (cache) is fast and costly; **DRAM** (main RAM) needs refreshing.
- DDR generations: DDR3 1.5 V, DDR4 1.2 V, DDR5 1.1 V. Notches differ, so they do not fit each other's slots.
- **Access time** is the delay to get data; lower is better.

## Practice questions
**Q1 (Easy).** Which memory needs periodic refreshing?
- A) SRAM  B) Flash  C) ROM  D) DRAM
- **Answer: D.**

**Q2 (Easy).** Which memory can be rewritten electrically without removing it?
- A) EPROM  B) EEPROM  C) Mask ROM  D) PROM
- **Answer: B.**

**Q3 (Medium).** Laptop RAM modules are usually:
- A) SIMM  B) PGA  C) full-size DIMM  D) SO-DIMM
- **Answer: D.**

**Q4 (Medium).** Which lists memory from fastest to slowest?
- A) Cache, SSD, RAM  B) RAM, cache, SSD  C) Cache, RAM, SSD  D) SSD, RAM, cache
- **Answer: C.**

**Q5 (Medium).** A DDR4 module in a DDR3 slot will:
- A) not fit, because the notch differs  B) run at half speed  C) run normally  D) fit after a BIOS update
- **Answer: A.**

**Q6 (Hard).** Using disk space as an extension of RAM is called:
- A) cache memory  B) virtual memory  C) register memory  D) flash memory
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
