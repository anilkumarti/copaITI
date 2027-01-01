> **Exam focus:** About **1 of the 100 questions** is on the CPU. The papers asked **which part tells the ALU what to do (control unit)** and **which unit runs instructions (core)**. Also learn **registers**, **clock speed (GHz)**, **cache levels** and **the machine cycle**.

## 1. Understand the topic
The **CPU** (**Central Processing Unit**) is the **brain of the computer**. It carries out the instructions of programs. On a PC it is a single chip called the **microprocessor**, fitted into the **socket** on the motherboard under a **heat sink and fan**.

```
            ┌──────────────── CPU ────────────────┐
 Input ──▶  │  Control Unit  ──directs──▶  ALU     │ ──▶ Output
            │        ▲                    ▲        │
            │        └── Registers, Cache ┘        │
            └──────────────────────────────────────┘
                         ▲ buses ▼
                     Main memory (RAM)
```

## 2. Parts of the CPU
| Part | Job |
| --- | --- |
| **ALU** (Arithmetic Logic Unit) | Does **arithmetic** (+ − × ÷) and **logic** (compare: >, <, =; AND, OR) |
| **CU** (Control Unit) | **Reads and decodes instructions** and **tells the ALU, memory and devices what to do**; it does not calculate |
| **Registers** | The **fastest, smallest** storage, inside the CPU |
| **Cache** | Fast memory between the registers and RAM |
| Clock | Sends timing pulses that keep every step in step |

**Important registers**
| Register | Holds |
| --- | --- |
| **PC** (Program Counter) | Address of the **next instruction** |
| **IR** (Instruction Register) | The instruction being carried out now |
| **MAR** (Memory Address Register) | Address to read or write in memory |
| **MDR / MBR** (Memory Data / Buffer Register) | Data going to or coming from memory |
| **Accumulator (AC)** | Results of ALU work |

## 3. Machine cycle
```
 Fetch ──▶ Decode ──▶ Execute ──▶ Store ──┐
   ▲                                       │
   └───────────────────────────────────────┘
```

- **Fetch**: get the instruction from memory (address in the PC).
- **Decode**: the control unit works out what it means.
- **Execute**: the ALU or other part does it.
- **Store**: write the result back.

Try it: step through one full machine cycle.

{{tool:cycle}}

## 4. Performance terms
| Term | Meaning |
| --- | --- |
| **Clock speed** | Cycles per second, in **GHz** (1 GHz = 1 billion cycles a second) |
| **Core** | A **complete processing unit** that runs instructions; dual-core = 2, **quad-core = 4**, octa-core = 8 |
| **Thread** | A stream of instructions; **Hyper-Threading** (Intel) lets one core run 2 threads |
| **Cache L1, L2, L3** | L1 is smallest and fastest (in each core); L3 is largest and shared |
| **Word size** | 32-bit or **64-bit**: bits handled at once; a 64-bit CPU can use far more RAM |
| **MIPS** | Million instructions per second |
| **TDP**<small>Thermal Design Power</small> | Heat the cooler must remove, in watts |
| Overclocking | Running above the rated speed (more heat) |

**Buses** carry signals: **data bus** (data, two-way), **address bus** (addresses, one-way from the CPU), **control bus** (control signals).

## 5. CISC and RISC; makers
| CISC | RISC |
| --- | --- |
| Complex Instruction Set Computer | Reduced Instruction Set Computer |
| Many complex instructions | Few simple instructions, each in about one cycle |
| **Intel and AMD x86** PCs | **ARM** in phones and tablets; Apple M chips |

| Maker | Processors |
| --- | --- |
| **Intel** | Core i3, i5, i7, i9; Core Ultra; Celeron, Pentium; Xeon (servers) |
| **AMD**<small>Advanced Micro Devices</small> | Ryzen 3, 5, 7, 9; Threadripper; EPYC (servers) |
| ARM-based | Qualcomm Snapdragon, MediaTek, Apple M series |

- **Intel 4004** (1971) was the first microprocessor; 8086 (1978) began the **x86** family.
- India's own processors: **SHAKTI** (IIT Madras) and **AJIT** (IIT Bombay).
- **GPU** (Graphics Processing Unit) handles graphics and AI work with thousands of small cores.

Try it: read the job and tap the part that does it.

{{tool:parts}}

## 6. Asked in past papers
- The **control unit** tells the ALU what to do.
- A **core** is the unit that performs calculations and runs instructions; a quad-core CPU has four.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **ALU vs CU** | Calculates and compares vs directs and decodes |
| **Register vs cache** | Inside the CPU, fastest, tiny vs between CPU and RAM |
| **L1 vs L3 cache** | Smallest and fastest vs largest and shared |
| **Core vs thread** | Physical unit vs a stream of work |
| **PC vs IR** | Next instruction's address vs current instruction |
| **CISC vs RISC** | x86 PCs vs ARM phones |
| **CPU vs GPU** | Few strong cores vs thousands of small cores |
| **Data bus vs address bus** | Two-way data vs one-way addresses |

> **Trap:** The control unit does **no calculation**. If the question asks which part adds or compares, the answer is the **ALU**.

## 8. Memory aids
- **"CU is the Conductor, ALU is the orchestra."**
- **"Fetch, Decode, Execute, Store: FDES."**
- **"PC Points to the next instruction."**
- **"L1 is Little and Lightning-fast."**

## 9. One-minute revision
1. CPU = brain; ALU + CU + registers.
2. ALU: arithmetic and logic; CU: reads, decodes, directs.
3. Registers are the fastest memory; PC holds the next address.
4. Machine cycle: fetch, decode, execute, store.
5. Clock speed in GHz.
6. Cores: dual 2, quad 4, octa 8.
7. Cache L1 < L2 < L3 in size; L1 fastest.
8. CISC = x86 (Intel, AMD); RISC = ARM.
9. Intel 4004 (1971) first microprocessor.
10. Buses: data, address, control.

## 10. Practice questions
**Q1 (Easy).** Which part of the CPU tells the ALU what to do?
- A) Register  B) Control unit  C) Cache  D) Clock
- **Answer: B.**

**Q2 (Easy).** Which part of the CPU does addition and comparison?
- A) CU  B) ALU  C) MAR  D) Bus
- **Answer: B.**

**Q3 (Easy).** How many cores does a quad-core processor have?
- A) 2  B) 4  C) 6  D) 8
- **Answer: B.**

**Q4 (Medium).** Which is the fastest memory in a computer?
- A) RAM  B) Cache  C) Registers  D) SSD
- **Answer: C.**

**Q5 (Medium).** Which register holds the address of the next instruction?
- A) Accumulator  B) Program Counter  C) MDR  D) IR
- **Answer: B.**

**Q6 (Medium).** In which unit is processor clock speed measured today?
- A) MB  B) GHz  C) dpi  D) rpm
- **Answer: B.**

**Q7 (Medium).** What is the correct order of the machine cycle?
- A) Decode, fetch, execute  B) Fetch, decode, execute  C) Execute, fetch, decode  D) Fetch, execute, decode
- **Answer: B.**

**Q8 (Medium).** Which unit of a processor performs the calculations and runs instructions?
- A) Core  B) Socket  C) Heat sink  D) Chipset
- **Answer: A.**

**Q9 (Hard).** ARM processors in mobile phones follow which design?
- A) CISC  B) RISC  C) EPIC  D) VLIW
- **Answer: B.**

**Q10 (Hard).** Which bus carries signals in one direction only, from the CPU?
- A) Data bus  B) Address bus  C) USB  D) PCIe
- **Answer: B.**

## Sources
- Intel processor specifications: https://www.intel.com/content/www/us/en/products/details/processors.html
- NCERT Computer Science Class 11, Computer System chapter: https://ncert.nic.in/textbook.php
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
