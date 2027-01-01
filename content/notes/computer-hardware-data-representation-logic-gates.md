> **Exam focus:** About **1 to 2 of the 100 questions** are on number systems, data units, codes and logic gates. The papers asked **decimal 73 to octal (111)**, **binary addition (1 + 1 = 10; 110 + 1011 = 10001)**, **nibbles in a byte (2)**, **bytes in a gigabyte (about a billion)** and **Unicode**. Practise conversions until they take under a minute.

## 1. Understand the topic
A computer stores everything as **bits**: **0 and 1** (off and on). Number systems, codes and logic gates all describe how those bits are grouped and used.

| System | Base | Digits | Example |
| --- | --- | --- | --- |
| **Binary** | 2 | 0, 1 | 1011₂ |
| **Octal** | 8 | 0-7 | 17₈ |
| **Decimal** | 10 | 0-9 | 25₁₀ |
| **Hexadecimal** | 16 | 0-9, **A=10, B=11, C=12, D=13, E=14, F=15** | 2F₁₆ |

## 2. Data units
| Unit | Size |
| --- | --- |
| **Bit** | 0 or 1 (binary digit) |
| **Nibble** | **4 bits** |
| **Byte** | **8 bits** = **2 nibbles** (one character) |
| Word | Bits the CPU handles at once (32 or 64) |
| **KB**<small>Kilobyte</small> | 1024 bytes (about a thousand) |
| **MB**<small>Megabyte</small> | 1024 KB (about a **million** bytes) |
| **GB**<small>Gigabyte</small> | 1024 MB (about a **billion** bytes) |
| **TB**<small>Terabyte</small> | 1024 GB (about a **trillion** bytes) |
| PB, EB, ZB, YB | Each 1024 times the one before |

- Order: **bit < nibble < byte < KB < MB < GB < TB < PB < EB < ZB < YB**.
- Network speeds use bits (Mbps); file sizes use bytes (MB). 1 byte = 8 bits.

## 3. Conversions
**Decimal to any base: divide repeatedly, read remainders from the bottom up.**
```
 73 ÷ 8 = 9  r 1
  9 ÷ 8 = 1  r 1
  1 ÷ 8 = 0  r 1      → 73₁₀ = 111₈

 25 ÷ 2 = 12 r 1
 12 ÷ 2 = 6  r 0
  6 ÷ 2 = 3  r 0
  3 ÷ 2 = 1  r 1
  1 ÷ 2 = 0  r 1      → 25₁₀ = 11001₂
```

**Any base to decimal: multiply each digit by its place value and add.**
- 1011₂ = 8 + 0 + 2 + 1 = **11**
- 111₈ = 64 + 8 + 1 = **73**
- 2F₁₆ = 2 × 16 + 15 = **47**

**Binary place values:** 128, 64, 32, 16, 8, 4, 2, 1.

**Binary ↔ octal: groups of 3 bits. Binary ↔ hex: groups of 4 bits.**
```
 1001001₂ → 001 001 001 → 1 1 1  → 111₈   (= 73)
 10101111₂ → 1010 1111  → A F    → AF₁₆   (= 175)
```

Try it: type any number to see it in all four bases, with the working.

{{tool:numconv}}

## 4. Binary arithmetic
| Sum | Result |
| --- | --- |
| 0 + 0 | 0 |
| 0 + 1 | 1 |
| **1 + 1** | **10** (0, carry 1) |
| 1 + 1 + 1 | 11 (1, carry 1) |

```
   0110   (6)
 + 1011   (11)
 ------
  10001   (17)
```

- Subtraction: 1010 − 0011 = **0111** (10 − 3 = 7).
- **1's complement**: flip every bit (1010 → 0101).
- **2's complement**: 1's complement + 1 (1010 → 0110). Computers use 2's complement for negative numbers.
- Largest number in n bits = 2ⁿ − 1 (8 bits: 255). n bits give **2ⁿ** different values.

## 5. Character codes
| Code | Bits | Characters | Note |
| --- | --- | --- | --- |
| **ASCII** | 7 | **128** | American Standard Code for Information Interchange; **A = 65, a = 97, 0 = 48** |
| Extended ASCII | 8 | 256 | |
| **EBCDIC** | 8 | 256 | Extended Binary Coded Decimal Interchange Code; **IBM mainframes** |
| **Unicode** | 8 to 32 (UTF-8, UTF-16) | Over 1 lakh | **Almost all languages**, including **Hindi** and emoji |
| **BCD** | 4 per decimal digit | 0-9 | Binary Coded Decimal: 25 = 0010 0101 |

## 6. Logic gates
| Gate | Output is 1 when | Expression |
| --- | --- | --- |
| **AND** | **All** inputs are 1 | A·B |
| **OR** | **Any** input is 1 | A + B |
| **NOT** | Input is 0 (it inverts; one input) | A' (A bar) |
| **NAND** | Not all inputs are 1 (AND then NOT) | (A·B)' |
| **NOR** | All inputs are 0 (OR then NOT) | (A + B)' |
| **XOR** | Inputs are **different** | A ⊕ B |
| **XNOR** | Inputs are **the same** | (A ⊕ B)' |

**Truth table (two inputs)**
| A | B | AND | OR | NAND | NOR | XOR | XNOR |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 1 | 1 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 | 0 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 0 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 | 1 |

- **NAND and NOR are universal gates**: any circuit can be built from either alone.
- A gate with n inputs has **2ⁿ rows** in its truth table.
- **Half adder** adds 2 bits (Sum = XOR, Carry = AND); a **full adder** adds 3 bits.
- **De Morgan's laws**: (A·B)' = A' + B' and (A + B)' = A'·B'. Boolean algebra is named after **George Boole**.

## 7. Asked in past papers
- Decimal **73 = 111 in octal**.
- In binary, **1 + 1 = 10**; **110 + 1011 = 10001**.
- **2 nibbles** make a byte.
- A gigabyte is about **one billion** bytes.
- **Unicode** covers the letters of almost all languages.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **Bit vs byte** | One 0/1 vs 8 bits |
| **Nibble vs byte** | 4 bits vs 8 bits |
| **Octal vs hex grouping** | 3 bits vs 4 bits |
| **ASCII vs Unicode** | 128 English characters vs nearly all languages |
| **ASCII vs EBCDIC** | PCs (7-bit) vs IBM mainframes (8-bit) |
| **NAND vs NOR** | 0 only when all are 1 vs 1 only when all are 0 |
| **XOR vs XNOR** | 1 when different vs 1 when same |
| **1's vs 2's complement** | Flip bits vs flip bits and add 1 |

> **Trap:** In binary, **10 means two**, not ten. And **1 + 1 + 1 = 11** (three).

## 9. Memory aids
- **"Nibble is a small bite: half a byte."**
- **"Octal 3, Hex 4"**: bits per group.
- **"AND is strict (all), OR is easy (any)."**
- **"XOR = eXclusive: one or the other, not both."**
- **"NAND and NOR can build everything."**
- **"ASCII A is 65, small a is 97."**

## 10. One-minute revision
1. Bases: binary 2, octal 8, decimal 10, hex 16 (A-F = 10-15).
2. Nibble 4 bits; byte 8 bits; KB, MB, GB, TB each ×1024.
3. Decimal to base: divide, remainders bottom up.
4. Binary to octal: groups of 3; to hex: groups of 4.
5. 1 + 1 = 10; 1 + 1 + 1 = 11.
6. 2's complement = flip + 1.
7. ASCII 7-bit, 128 characters; Unicode for all languages; EBCDIC for IBM.
8. AND all, OR any, NOT inverts.
9. NAND and NOR are universal gates.
10. XOR: 1 when inputs differ.

## 11. Practice questions
**Q1 (Easy).** How many bits make a nibble?
- A) 2  B) 4  C) 8  D) 16
- **Answer: B.**

**Q2 (Easy).** What is 1 + 1 in binary?
- A) 2  B) 11  C) 10  D) 01
- **Answer: C.**

**Q3 (Easy).** Which code covers the letters of almost all languages?
- A) ASCII  B) EBCDIC  C) Unicode  D) BCD
- **Answer: C.**

**Q4 (Medium).** What is decimal 73 in octal?
- A) 111  B) 101  C) 117  D) 91
- **Answer: A.** 73 = 64 + 8 + 1.

**Q5 (Medium).** What is the sum of binary 110 and 1011?
- A) 10001  B) 10101  C) 11001  D) 1111
- **Answer: A.** 6 + 11 = 17 = 10001.

**Q6 (Medium).** What is binary 11001 in decimal?
- A) 19  B) 25  C) 27  D) 21
- **Answer: B.** 16 + 8 + 1.

**Q7 (Medium).** Which gate gives 1 only when both inputs are 1?
- A) OR  B) AND  C) XOR  D) NOR
- **Answer: B.**

**Q8 (Medium).** Which are called universal gates?
- A) AND and OR  B) NAND and NOR  C) XOR and XNOR  D) NOT and AND
- **Answer: B.**

**Q9 (Hard).** What is hexadecimal 2F in decimal?
- A) 32  B) 45  C) 47  D) 215
- **Answer: C.** 2 × 16 + 15.

**Q10 (Hard).** What is the 2's complement of 1010?
- A) 0101  B) 0110  C) 1011  D) 1001
- **Answer: B.** Flip to 0101, then add 1.

## Sources
- The Unicode Standard: https://home.unicode.org/
- NCERT Computer Science Class 11, chapter on encoding and number systems: https://ncert.nic.in/textbook.php
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
