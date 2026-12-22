## Concept explanation
Computers work with two states, so they use **binary** (base 2). Logic gates are tiny circuits that take binary inputs and give one output.

```
 Place values:  8  4  2  1
 Binary 1011 =  8 +0 +2 +1 = 11
```

## Important definitions
- **Bit**: 0 or 1. **Byte**: 8 bits.
- **ASCII**: 7-bit character code (128 characters).
- **Unicode**: code covering the world's scripts.
- **Truth table**: all inputs with their outputs.

## Important facts for the exam
| System | Base | Digits |
| --- | --- | --- |
| Binary | 2 | 0, 1 |
| Octal | 8 | 0-7 |
| Decimal | 10 | 0-9 |
| Hexadecimal | 16 | 0-9, A-F |

- ASCII codes: A = 65, a = 97, 0 = 48.
- **1's complement** flips every bit. **2's complement** is 1's complement plus 1.

## Comparisons and differences
| Gate | Output is 1 when |
| --- | --- |
| AND | all inputs are 1 |
| OR | any input is 1 |
| NOT | input is 0 |
| NAND | not all inputs are 1 |
| NOR | all inputs are 0 |
| XOR | inputs differ |

## Practical example
Decimal 25 to binary: divide by 2 and read remainders upward.
```
25/2=12 r1, 12/2=6 r0, 6/2=3 r0, 3/2=1 r1, 1/2=0 r1
Answer: 11001
```

## Important exam points
- **NAND and NOR are universal gates**: any circuit can be built from either.
- One hex digit equals 4 bits; one octal digit equals 3 bits.
- n inputs give 2 to the power n rows in a truth table.

## Commonly confused
- **OR vs XOR**: XOR gives 0 when both inputs are 1.
- **ASCII vs Unicode**: small English set versus all scripts.

## Quick revision
1. Binary base 2, hex base 16.
2. A=65, a=97.
3. NAND and NOR are universal.
4. 2's complement = flip bits, add 1.
5. 1 hex digit = 4 bits.

## More exam facts
| Gate | Output is 1 when |
| --- | --- |
| AND | all inputs are 1 |
| OR | any input is 1 |
| NOT | input is 0 (inverter) |
| NAND | not all inputs are 1 |
| NOR | all inputs are 0 |
| XOR | inputs differ |
| XNOR | inputs are the same |

- **NAND** and **NOR** are universal gates: any circuit can be built from either one.
- Conversions: decimal to binary by repeated division by 2; binary to hex by groups of 4 bits; binary to octal by groups of 3.
- 8 bits give 2^8 = 256 values (0 to 255). n bits give 2^n values.
- **BCD** uses 4 bits per decimal digit: 59 = 0101 1001.
- **1's complement**: flip every bit. **2's complement**: 1's complement + 1 (used for negative numbers).

## Practice questions
**Q1 (Easy).** Binary 1101 equals which decimal number?
- A) 14  B) 12  C) 11  D) 13
- **Answer: D.** 8 + 4 + 0 + 1.

**Q2 (Easy).** Which is a universal gate?
- A) XOR  B) OR  C) NAND  D) AND
- **Answer: C.**

**Q3 (Medium).** Hexadecimal 2F equals decimal:
- A) 47  B) 32  C) 29  D) 215
- **Answer: A.** 2 x 16 + 15.

**Q4 (Medium).** An XOR gate gets inputs 1 and 1. The output is:
- A) 0  B) 1  C) undefined  D) 2
- **Answer: A.**

**Q5 (Medium).** The 2's complement of the 4-bit number 0101 is:
- A) 0110  B) 1010  C) 1011  D) 1101
- **Answer: C.**

**Q6 (Hard).** How many rows does a truth table with 4 inputs have?
- A) 4  B) 16  C) 8  D) 32
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
