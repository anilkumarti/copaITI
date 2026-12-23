> **Exam focus:** About **7 of the 100 questions** come from spreadsheet basics and formulas. The papers ask the **result of a formula**, **which function** does a job, **error values**, **cell references**, **shortcut keys** and **where a command is**.

## 1. Understand the topic
A **spreadsheet** program (MS Excel, LibreOffice Calc, Google Sheets, Apple Numbers) stores data in a grid and recalculates results automatically when data changes. Early spreadsheets were **VisiCalc** (1979) and **Lotus 1-2-3**.

- A file is a **workbook** (.xlsx). It contains **worksheets** (sheets), shown as **sheet tabs** at the bottom.
- **Columns** are named by letters (A, B … Z, AA … XFD). **Rows** are numbered (1, 2, 3 …).
- A **cell** is where a row and column meet. Its **address (cell reference)** joins column letter and row number: **B4**. The selected cell is the **active cell**; its address shows in the **Name Box**, its content in the **Formula Bar**.
- A **range** is a rectangular block of cells written with a colon: **A1:B10**. A1:B1 is one row and two columns.
- A **formula** always starts with **=** and calculates a value: `=A1+B1`. A **function** is a built-in formula with a name and arguments: `=SUM(A1:A10)`.

```
      A        B       C
 1  Name     Marks   Result
 2  Asha       72    =IF(B2>=33,"Pass","Fail")
 3  Ravi       28    =IF(B3>=33,"Pass","Fail")
```

**Worksheet size (Excel 2007 onwards):** 1,048,576 rows × 16,384 columns; the last cell is **XFD1048576**. Older Excel (.xls) had 65,536 rows × 256 columns (last column IV). A new workbook has **1 sheet** in Excel 2013 and later (3 in Excel 2010).

## 2. Operators and their order
| Operator | Meaning | Example |
| --- | --- | --- |
| + − * / | Add, subtract, multiply, divide | =A1*B1 |
| **^** | Power | =2^3 gives 8 |
| **%** | Percent | =50% gives 0.5 |
| **&** | Joins text | =A1&" "&B1 |
| = > < >= <= **<>** | Compare (TRUE/FALSE); <> means not equal | =A1<>0 |
| : (colon) | Range | A1:A10 |
| , (comma) | Union of ranges / separates arguments | =SUM(A1:A3,C1) |

**Order of calculation (BODMAS in Excel):** brackets → negation → % → **^** → * and / (left to right) → + and − (left to right) → & → comparisons.
- `=2+3*4` gives **14**; `=(2+3)*4` gives **20**; `=10-2^2` gives **6**; `=8/2*2` gives **8** (left to right).

## 3. Cell references
| Type | Written | When the formula is copied |
| --- | --- | --- |
| **Relative** | A1 | Both column and row change |
| **Absolute** | **$A$1** | Nothing changes |
| **Mixed** | $A1 | Column fixed, row changes |
| **Mixed** | A$1 | Row fixed, column changes |

- Press **F4** while editing to cycle A1 → $A$1 → A$1 → $A1.
- Another sheet: `=Sheet2!B3`. Another workbook: `=[Book2.xlsx]Sheet1!A1`.
- Example: price in B2:B5, tax rate in E1. In C2 type `=B2*$E$1` and drag down; B2 becomes B3, B4, B5 while $E$1 stays fixed.

## 4. Functions you must know
| Function | What it gives | Example and result |
| --- | --- | --- |
| **SUM** | Total | =SUM(2,3,5) → 10 |
| **AVERAGE** | Arithmetic mean | =AVERAGE(4,6,8) → 6 |
| **MAX / MIN** | Largest / smallest | =MAX(3,9,4) → 9 |
| **COUNT** | Cells containing **numbers** | Text and blanks are ignored |
| **COUNTA** | **Non-empty** cells (any content) | |
| **COUNTBLANK** | Empty cells | |
| **COUNTIF** | Cells meeting one condition | =COUNTIF(B2:B50,">=33") |
| **SUMIF** | Adds cells meeting a condition | =SUMIF(A1:A10,">50") |
| **AVERAGEIF** | Average of cells meeting a condition | |
| **IF** | One of two results | =IF(B2>=33,"Pass","Fail") |
| **AND / OR / NOT** | TRUE only if all / any / reverses | =AND(A1>5,B1>5) |
| **ROUND** | Rounds to given decimals | =ROUND(27.456,1) → 27.5 |
| ROUNDUP / ROUNDDOWN | Always up / always down | =ROUNDUP(2.11,1) → 2.2 |
| **INT** | Whole number part (rounds down) | =INT(7.9) → 7; =INT(−7.9) → −8 |
| **MOD** | Remainder | =MOD(17,5) → 2 |
| **ABS** | Value without sign | =ABS(−4) → 4 |
| **SQRT / POWER** | Square root / power | =SQRT(81) → 9; =POWER(2,5) → 32 |
| PRODUCT | Multiplies all | =PRODUCT(2,3,4) → 24 |
| **RANK** | Position of a number in a list | |
| **LEN** | Number of characters (spaces count) | =LEN("COPA ITI") → 8 |
| **LEFT / RIGHT** | Characters from start / end | =LEFT("COPA2024",4) → COPA |
| **MID** | Characters from the middle | =MID("COMPUTER",4,3) → PUT |
| **UPPER / LOWER / PROPER** | CAPITALS / small / First Letter Capital | =PROPER("mp iti copa") → Mp Iti Copa |
| **TRIM** | Removes extra spaces (keeps one between words) | |
| **CONCATENATE / CONCAT / &** | Joins text | =CONCATENATE(A1," ",B1) |
| **EXACT** | TRUE only if two texts match including case | =EXACT("Copa","copa") → FALSE |
| FIND / SEARCH | Position of text (FIND is case-sensitive) | |
| **TODAY / NOW** | Today's date / date and time (update automatically) | |
| **DATEDIF** | Gap between two dates | =DATEDIF(A1,B1,"Y") → full years |
| **VLOOKUP** | Finds a value in the **first column** and returns a value from a column to its right | =VLOOKUP(101,A2:D50,3,FALSE) |
| **HLOOKUP** | Finds a value in the **top row** and returns from a row below | =HLOOKUP(B1,A1:F4,3,FALSE) |

- In VLOOKUP, **V = Vertical**; the third argument is the **column number** of the table; **FALSE (0) = exact match**, TRUE = approximate match. In HLOOKUP, **H = Horizontal** and the third argument is the **row number**.
- **Nested IF**: `=IF(B2>=60,"First",IF(B2>=45,"Second",IF(B2>=33,"Third","Fail")))`.
- **AutoSum** (Alt + =) inserts SUM for the cells above or to the left.

## 5. Error values
| Error | Meaning | Typical cause |
| --- | --- | --- |
| **#DIV/0!** | Division by zero | =A1/B1 when B1 is 0 or empty |
| **#NAME?** | Excel does not know a name | =SUMM(A1:A5), or text without quotes |
| **#REF!** | Invalid cell reference | A referenced row or column was deleted |
| **#VALUE!** | Wrong type of value | ="abc"+5 |
| **#N/A** | Value not available | VLOOKUP could not find the value |
| **#NUM!** | Invalid number | =SQRT(−4) |
| **#NULL!** | Ranges do not intersect | A space between two ranges that do not meet |
| **#####** | Column too narrow (or negative date) | Widen the column |

A **circular reference** is a formula that refers to its own cell, directly or indirectly, such as `=A1+1` typed in A1.

## 6. Entering, editing and formatting data
- By default **text is left aligned** and **numbers and dates are right aligned**.
- **F2** edits the active cell; **Esc** cancels; **Enter** moves down; **Tab** moves right.
- Type an apostrophe first (**'0123**) to keep a number as text with its leading zero.
- **Fill handle**: the small square at the bottom-right corner of the selection. Dragging copies a formula or continues a series (1, 2, 3 …; Mon, Tue …; Jan, Feb …). **Flash Fill** (Ctrl + E) fills a pattern it detects.
- **Wrap Text** shows long text on several lines in one cell. **Merge & Center** joins cells and centres the text.
- **Number formats** (Home, Number; Ctrl + 1 opens Format Cells): General, Number, Currency, Accounting, Date, Time, Percentage, Fraction, Scientific, Text, Custom.
- **Cell Styles** (Home tab) apply a saved set of formats; **New Cell Style** saves your own.
- **Conditional Formatting** (Home) colours cells that meet a rule, for example marks below 33 in red.
- **Freeze Panes** (View tab) keeps heading rows or columns visible while scrolling.
- **Sheet tab**: right-click for Insert, Delete, Rename, Move or Copy, **Tab Color**, Hide, Protect Sheet.
- **Delete key** clears only the content; **Delete cells** (Ctrl + −) removes the cells and shifts others up or left.

## 7. Sort and filter (basic)
- **Sort** (Data tab or Home, Sort & Filter) arranges rows A to Z, Z to A, smallest to largest or by several columns.
- **Filter** (Data, Filter; Ctrl + Shift + L) shows only the rows that match a condition. The other rows are **hidden, not deleted**.

## 8. Shortcut keys
| Keys | Action |
| --- | --- |
| **Ctrl + Home** | Go to cell A1 |
| Ctrl + End | Go to the last used cell |
| Ctrl + arrow | Jump to the edge of the data |
| **Ctrl + ;** | Insert today's date (fixed) |
| **Ctrl + Shift + ;** | Insert the current time |
| **Ctrl + X / C / V** | Cut / copy / paste |
| **Ctrl + D** | Fill down (copy the cell above) |
| Ctrl + R | Fill right |
| **F2** | Edit the active cell |
| **F4** | Toggle absolute/relative reference (or repeat last action) |
| **Alt + =** | AutoSum |
| Ctrl + 1 | Format Cells box |
| Ctrl + ` (grave) | Show formulas instead of results |
| Ctrl + Shift + L | Filter on or off |
| Shift + F11 | Insert a new worksheet |
| Ctrl + Page Down / Up | Next / previous sheet |
| Ctrl + Space / Shift + Space | Select column / row |
| Alt + Enter | New line inside a cell |
| **F11** | Create a chart on a new sheet |
| F9 | Recalculate |
| **Ctrl + F9** | Minimise the workbook window |
| Ctrl + F10 | Maximise or restore the workbook window |
| Ctrl + F4 | Close the workbook window |

## 9. Asked in past papers
- Data is arranged in **rows and columns**; the box where they meet is a **cell**.
- A formula must start with **=**.
- **COUNT** counts cells with numbers; COUNTA counts non-empty cells; COUNTBLANK counts blanks.
- **Filter** shows only matching rows; others are hidden.
- **PROPER** turns "mp iti copa" into "Mp Iti Copa".
- **Ctrl + X** cuts; **Ctrl + D** fills the cell above downwards; **Ctrl + Home** goes to A1.
- In `=A1&" "&B1` the quotes add a **space**.
- **TRIM** removes extra spaces; **V** in VLOOKUP means **Vertical**.
- **#DIV/0!** means division by zero; a wrong function name gives **#NAME?**.
- The **fill handle** copies or continues a series.
- `=ROUND(27.456,1)` gives **27.5**.
- **AND** is TRUE only when every test is true; OR when at least one is.
- **New Cell Style** is under **Home, Cell Styles**.
- **SUMIF** adds only cells that meet a condition.
- **CONCATENATE** (or &) joins text.
- **Ctrl + ;** enters today's date; Ctrl + Shift + ; the time.
- **MOD** returns a remainder; there is no MODULUS function.
- **A1:B1** covers one row and two columns.
- **$A$1** stays the same when copied.
- Sheet tab colour: right-click the tab, **Tab Color**.
- In HLOOKUP, the 3 means **take the value from row 3** of the table.
- `=DATEDIF(A1,B1,"Y")` gives **complete years** between two dates.
- `=LEFT("COPA2024",4)` gives **COPA**.
- **EXACT** compares two texts including capital letters.
- **Ctrl + F9** minimises the workbook window.

## 10. Easily confused
| These | The deciding difference |
| --- | --- |
| **COUNT vs COUNTA** | Numbers only vs any non-empty cell |
| **COUNTIF vs SUMIF** | Counts matching cells vs adds them |
| **Formula vs function** | Any calculation starting with = vs a named built-in formula |
| **VLOOKUP vs HLOOKUP** | Searches the first column (returns a column number) vs the top row (returns a row number) |
| **ROUND vs INT** | Nearest value at given decimals vs always down to a whole number |
| **TODAY() vs Ctrl + ;** | Updates every day vs a fixed date typed into the cell |
| **FIND vs SEARCH** | Case-sensitive vs not case-sensitive |
| **Sort vs Filter** | Rearranges rows vs hides rows that do not match |
| **Workbook vs worksheet** | The file vs one sheet inside it |
| **Clear vs Delete** | Empties the cell vs removes it and shifts neighbours |
| **#N/A vs #NAME?** | Value not found vs unknown function name |

> **Trap:** `=COUNT(A1:A10)` ignores cells with text. If the question says "cells that are not empty", the answer is **COUNTA**.

## 11. Memory aids
- **"Dollar locks"**: the $ sign locks whatever comes right after it ($A locks the column, $1 locks the row).
- **V looks down, H looks across.**
- **"Divide by Zero = DIV/0"**, **"NAME = spelling"**, **"REF = deleted reference"**, **"N/A = not found"**.
- **PEMDAS order**: brackets, power, multiply/divide, add/subtract.

## 12. One-minute revision
1. Every formula starts with =.
2. Cell address = column letter + row number (B4).
3. $A$1 absolute, A1 relative, $A1/A$1 mixed; F4 toggles.
4. COUNT numbers, COUNTA non-empty, COUNTBLANK empty.
5. IF(test, true-value, false-value); AND needs all, OR needs one.
6. VLOOKUP: vertical, column number, FALSE = exact.
7. #DIV/0! divide by zero; #NAME? wrong name; #REF! deleted cell; ##### narrow column.
8. Text aligns left, numbers right.
9. Ctrl + ; date, Ctrl + Home to A1, Alt + = AutoSum.
10. Excel has 1,048,576 rows and 16,384 columns (last column XFD).

## 13. Practice questions
**Q1 (Easy).** Which function counts only the cells that contain numbers?
- A) COUNTA  B) COUNT  C) COUNTBLANK  D) SUM
- **Answer: B.** COUNTA counts every non-empty cell.

**Q2 (Easy).** What does #DIV/0! mean?
- A) Column too narrow  B) Unknown name  C) Division by zero  D) Value not found
- **Answer: C.** A narrow column shows #####.

**Q3 (Easy).** What is the result of =2+3*4?
- A) 20  B) 14  C) 24  D) 9
- **Answer: B.** Multiplication is done before addition.

**Q4 (Medium).** Which reference stays the same when the formula is copied anywhere?
- A) A1  B) $A1  C) A$1  D) $A$1
- **Answer: D.** $A1 and A$1 are mixed references.

**Q5 (Medium).** What does =MID("COMPUTER",4,3) return?
- A) COM  B) PUT  C) UTE  D) MPU
- **Answer: B.** It starts at the 4th character (P) and takes 3.

**Q6 (Medium).** In =VLOOKUP(101,A2:D50,3,FALSE), what does FALSE mean?
- A) Approximate match  B) Exact match  C) Sort descending  D) Ignore case
- **Answer: B.** TRUE (or leaving it out) gives an approximate match.

**Q7 (Medium).** Which keys insert the current date as a fixed value?
- A) Ctrl + ;  B) Ctrl + Shift + ;  C) Ctrl + D  D) Alt + =
- **Answer: A.** Ctrl + Shift + ; inserts the time.

**Q8 (Medium).** What does =ROUND(27.456,1) return?
- A) 27  B) 27.4  C) 27.5  D) 27.46
- **Answer: C.** One decimal place; the next digit is 5, so it rounds up.

**Q9 (Hard).** What does =INT(−7.9) return?
- A) −7  B) −8  C) 7  D) −7.9
- **Answer: B.** INT always rounds down to the next lower whole number.

**Q10 (Hard).** A formula in C5 refers to C5 itself. Excel reports a:
- A) #REF! error  B) Circular reference  C) #VALUE! error  D) #NULL! error
- **Answer: B.** A formula that depends on its own cell is a circular reference.

## Sources
- DGT COPA CTS 3.0, pages 20-22 (spreadsheet scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Microsoft Excel functions (by category): https://support.microsoft.com/office/excel-functions-by-category-5f91f4e9-7b42-46d2-9bd1-63f26a86c0eb
- Facts asked in the MPESB COPA papers of 2022 and 2024, checked against Microsoft's help pages.
