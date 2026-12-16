## Concept explanation
Advanced spreadsheet tools **look up**, **summarise**, **check** and **test** data without retyping it.

```
 Raw list → Sort / Filter → PivotTable → Chart
```

## Important definitions
- **PivotTable**: summarises a large list by dragging fields.
- **Data validation**: rules limiting what may be typed in a cell.
- **Conditional formatting**: formatting applied when a condition is true.
- **Named range**: a name for cells, for example `Marks`.
- **Macro**: recorded actions written in **VBA**.

## Important facts for the exam
| Lookup | Use |
| --- | --- |
| VLOOKUP | Searches the first column, returns a value to the right |
| HLOOKUP | Searches the first row |
| INDEX + MATCH | Looks in any direction |
| XLOOKUP | Newer lookup in Microsoft 365 and Excel 2021 |

- `=VLOOKUP(value, table, column_number, FALSE)` gives an **exact** match.
- PivotTable areas: **Rows, Columns, Values, Filters**.
- **What-If Analysis**: Goal Seek, Scenario Manager, Data Table.

## Comparisons and differences
| Sort | Filter |
| --- | --- |
| Rearranges rows | Hides rows that do not match |

| Goal Seek | Scenario Manager |
| --- | --- |
| Finds one input for a target result | Compares saved sets of inputs |

## Practical example
Item codes are in `A2:A50` and prices in `B2:B50`. To find the price of the code typed in `E1`:
```
=VLOOKUP(E1, $A$2:$B$50, 2, FALSE)
```

## Important exam points
- Refresh a PivotTable after the source data changes.
- **Freeze Panes** keeps headings visible while scrolling.
- **Protect Sheet** stops changes to locked cells.
- `TODAY()` gives the date; `NOW()` gives date and time.
- `IFERROR(x, "Not found")` replaces an error with your text.
- **Sparklines** are tiny charts inside a cell.

## Commonly confused
- **VLOOKUP's last argument**: FALSE means exact; TRUE or blank means approximate and needs sorted data.
- **PivotTable vs PivotChart**: summary table versus its chart.
- **Data validation vs conditional formatting**: controls entry versus changes appearance.
- **Linking sheets**: `=Sheet2!A1` reads a cell from another sheet.

## Quick revision
1. VLOOKUP searches the first column only.
2. Use FALSE for exact match.
3. Pivot areas: rows, columns, values, filters.
4. Goal Seek works backwards from a result.
5. Validation restricts entry.
6. Freeze Panes keeps headings.
7. `Sheet2!A1` links sheets.

## Practice questions
**Q1 (Easy).** Which tool limits a cell to numbers from 1 to 100?
- A) Filter  B) Data validation  C) Goal Seek  D) Freeze Panes
- **Answer: B.**

**Q2 (Medium).** You need the loan amount that gives a monthly payment of exactly 5000. Use:
- A) Sort  B) Sparklines  C) PivotTable  D) Goal Seek
- **Answer: D.**

**Q3 (Medium).** In `=VLOOKUP(E1,A2:C9,3,FALSE)`, the result comes from column:
- A) C  B) A  C) B  D) E
- **Answer: A.**

**Q4 (Medium).** To total sales by city from 5000 rows without formulas, use a:
- A) Macro only  B) Comment  C) PivotTable  D) Watermark
- **Answer: C.**

**Q5 (Easy).** Excel macros are written in:
- A) SQL  B) VBA  C) HTML  D) CSS
- **Answer: B.**

**Q6 (Hard).** VLOOKUP cannot directly:
- A) do an exact match  B) use another sheet  C) return a column to the left of the search column  D) return text
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, page 28: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Excel help (Microsoft Support): https://support.microsoft.com/excel
