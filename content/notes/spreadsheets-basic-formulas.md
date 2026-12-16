## Concept explanation
A **spreadsheet** stores data in a grid of **rows** (numbers) and **columns** (letters). A box where they meet is a **cell**, named like **B3**. Every formula starts with `=`.

```
      A        B       C
 1  Name     Marks   Result
 2  Asha       72    =IF(B2>=33,"Pass","Fail")
```

## Important definitions
- **Workbook**: the file. **Worksheet**: one sheet inside it.
- **Range**: a block of cells, for example `A1:B10`.
- **Function**: built-in calculation such as SUM.
- **AutoFill**: drag the fill handle to continue a series or copy a formula.

## Important facts for the exam
- An Excel worksheet has **1,048,576 rows** and **16,384 columns** (last column **XFD**).
- Default file type is `.xlsx`; macro-enabled is `.xlsm`.

| Function | Gives |
| --- | --- |
| SUM | Total |
| AVERAGE | Mean |
| MAX / MIN | Largest / smallest |
| COUNT | Cells with numbers |
| COUNTA | Non-empty cells |
| COUNTBLANK | Empty cells |
| COUNTIF | Cells meeting a condition |
| IF | One of two results |
| LEN, LEFT, RIGHT, MID | Text length and parts |

| Error | Meaning |
| --- | --- |
| #DIV/0! | Divided by zero or a blank cell |
| #NAME? | Unknown function or name |
| #REF! | Reference no longer valid |
| #VALUE! | Wrong type of value |
| #N/A | Value not found |
| ##### | Column too narrow |

## Comparisons and differences
| Reference | Example | When copied |
| --- | --- | --- |
| Relative | A1 | Row and column change |
| Absolute | $A$1 | Nothing changes |
| Mixed | $A1 or A$1 | Only the free part changes |

## Practical example
Prices are in `B2:B5` and the tax rate in `E1`. In `C2` type `=B2*$E$1` and drag down. B2 moves to B3, B4, B5 while `$E$1` stays fixed.

## Important exam points
- Order of operations: brackets, `^`, then `*` `/`, then `+` `-`.
- `&` joins text. `<>` means not equal.
- **F4** cycles through reference types. **F2** edits a cell.
- Text is left-aligned and numbers right-aligned by default.
- **Ctrl + ;** enters today's date.

## Commonly confused
- **COUNT vs COUNTA**: numbers only versus anything typed.
- **Delete key vs Delete cells**: clears content versus removes cells and shifts others.
- **Worksheet vs workbook**: page versus file.

## Quick revision
1. Formulas start with =.
2. $ locks a row or column.
3. COUNT counts numbers only.
4. #DIV/0! means division by zero.
5. ##### means the column is narrow.
6. XFD is the last column.
7. Fill handle copies formulas.

## Asked in past papers
- **DATEDIF**: `=DATEDIF(start,end,"Y")` gives full years between two dates; "M" gives months and "D" days.
- **EXACT** compares two texts with capital letters and returns TRUE or FALSE. **CONCATENATE** or `&` joins texts.
- **TRIM** removes extra spaces. **PROPER** makes the first letter of each word a capital.
- **HLOOKUP** searches the top row; **VLOOKUP** searches the first column.
- **MOD** returns the remainder. MODULUS is not an Excel function.
- **Ctrl + Home** goes to A1. **Ctrl + F9** minimises the workbook window.

## Practice questions
**Q1 (Easy).** `=2+3*4` returns:
- A) 20  B) 24  C) 14  D) 9
- **Answer: C.**

**Q2 (Medium).** A1:A4 hold 10, "Ram", 20 and nothing. `=COUNT(A1:A4)` returns:
- A) 2  B) 3  C) 4  D) 30
- **Answer: A.**

**Q3 (Medium).** `=A1+$B$1` in C1 is copied to C2. It becomes:
- A) =A1+$B$1  B) =A2+$B$2  C) =A2+B1  D) =A2+$B$1
- **Answer: D.**

**Q4 (Easy).** A misspelt function name such as `=SUMM(A1:A3)` shows:
- A) #REF!  B) #NAME?  C) #DIV/0!  D) #N/A
- **Answer: B.**

**Q5 (Medium).** `="COPA" & 2026` gives:
- A) An error  B) 2026  C) COPA2026  D) COPA + 2026
- **Answer: C.**

**Q6 (Hard).** `=MID("COMPUTER",4,3)` returns:
- A) PUT  B) MPU  C) UTE  D) COM
- **Answer: A.** It starts at the 4th letter, P.

## Sources
- DGT COPA CTS 3.0, pages 24-28: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Excel functions (Microsoft Support): https://support.microsoft.com/excel
