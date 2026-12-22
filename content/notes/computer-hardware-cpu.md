## Concept explanation
The **CPU** (processor) runs instructions in a cycle: **fetch, decode, execute, store**.

```
 [Control Unit] -> directs
 [ALU]          -> calculates
 [Registers]    -> hold current values
 [Cache]        -> keeps frequent data close
```

## Important definitions
- **Clock speed**: cycles per second, in GHz.
- **Core**: an independent processing unit inside one chip.
- **Thread**: a stream of instructions; some cores run two.
- **Bus**: wires carrying data, address and control signals.

## Important facts for the exam
| Register | Holds |
| --- | --- |
| Program Counter | Address of the next instruction |
| Instruction Register | Current instruction |
| Accumulator | Results of ALU work |

- Cache levels: **L1** smallest and fastest, then L2, then L3.
- **Intel 4004** (1971) is known as the first commercial microprocessor.

## Comparisons and differences
| RISC | CISC |
| --- | --- |
| Few, simple instructions | Many, complex instructions |
| ARM | x86 |

| Data bus | Address bus |
| --- | --- |
| Two-way | One-way from CPU |

## Practical example
A CPU runs hot and slows down. Clean the dust from the fan, apply fresh thermal paste and check the fan speed.

## Important exam points
- A wider data bus moves more bits at once.
- n address lines can address 2 to the power n locations.
- A **GPU** specialises in graphics and parallel work.
- Sockets: **LGA** has pins on the board, **PGA** on the processor.

## Commonly confused
- **Core vs clock**: number of workers versus speed of each.
- **32-bit vs 64-bit**: 64-bit can address far more memory.

## Quick revision
1. CPU = ALU + CU + registers.
2. Fetch, decode, execute.
3. L1 is the fastest cache.
4. x86 is CISC, ARM is RISC.
5. Speed is measured in GHz.

## More exam facts
| Register | Holds |
| --- | --- |
| Program Counter (PC) | address of the next instruction |
| Instruction Register (IR) | the current instruction |
| MAR | address to read or write |
| MDR | data being read or written |
| Accumulator | results of the ALU |

- **Cache**: L1 (smallest, fastest, per core) < L2 < L3 (largest, shared).
- **CISC** (x86: Intel, AMD) has many complex instructions; **RISC** (ARM in phones) has fewer simple ones.
- **Hyper-Threading / SMT**: one core runs two threads.
- **Overclocking** raises clock speed and heat; **throttling** slows a hot CPU.
- Clock speed is in **GHz**; 1 GHz = 1000 million cycles per second.

## Practice questions
**Q1 (Easy).** Which register holds the address of the next instruction?
- A) Status flag  B) Program Counter  C) Accumulator  D) Instruction Register
- **Answer: B.**

**Q2 (Easy).** Which cache level is usually the smallest and fastest?
- A) L4  B) L3  C) L1  D) L2
- **Answer: C.**

**Q3 (Medium).** Which processor family is a RISC design?
- A) ARM  B) x86  C) Neither has instructions  D) Both are CISC
- **Answer: A.**

**Q4 (Medium).** Which bus carries signals only from the CPU outward?
- A) SATA  B) Address bus  C) USB  D) Data bus
- **Answer: B.**

**Q5 (Medium).** In an LGA socket, the pins are on the:
- A) processor  B) RAM module  C) motherboard socket  D) heat sink
- **Answer: C.**

**Q6 (Hard).** With 16 address lines, the number of addressable locations is:
- A) 16  B) 32000  C) 1024  D) 65536
- **Answer: D.** 2 to the power 16.

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
