## Concept explanation
**Power Query** imports data, cleans it and loads it, remembering every step so the same work repeats with one **Refresh**. **Power BI** turns data into interactive reports and dashboards.

```
 Connect → Transform → Load → Refresh later
 (source)  (clean)     (sheet or data model)
```

This is often called **ETL**: extract, transform, load.

## Important definitions
- **Query**: saved set of steps that gets and shapes data.
- **Applied steps**: the list of changes, in order.
- **M language**: the formula language of Power Query.
- **DAX**: formula language for calculations in the data model and Power BI.
- **Data model**: related tables used together.
- **Dashboard**: one screen of key charts and figures.

## Important facts for the exam
- In Excel, find Power Query under **Data → Get & Transform Data**.
- Sources include Excel files, CSV, text, folders, databases and web pages.
- The source file is **not changed** by the transformations.

| Operation | Meaning |
| --- | --- |
| Append | Stack rows of two tables |
| Merge | Join columns using a matching key |
| Unpivot | Turn columns into rows |
| Group By | Summarise rows |
| Split Column | Break one column into several |

## Comparisons and differences
| Append | Merge |
| --- | --- |
| Adds rows | Adds columns |
| Like SQL UNION | Like SQL JOIN |

| Power Query | Power Pivot |
| --- | --- |
| Gets and cleans data | Models and calculates |
| M | DAX |

## Practical example
Each month a new CSV of sales arrives in one folder. Create one query on the **folder**, remove blank rows and set data types. Next month, copy the file in and press **Refresh**.

## Important exam points
- Set the correct **data type** for each column.
- Steps can be renamed, deleted or reordered.
- **Power BI Desktop** builds reports; the Power BI service shares them online.
- A **slicer** is a clickable filter.
- Relationships link tables on a common field.

## Commonly confused
- **Refresh vs re-enter**: refresh re-runs the steps on the current source.
- **Query vs formula**: a query shapes whole tables; a formula works in cells.
- **Report vs dashboard**: a report can have many pages; a Power BI dashboard is a single page.

## Quick revision
1. Power Query does ETL.
2. Its language is M.
3. DAX is for the data model.
4. Append adds rows.
5. Merge joins columns.
6. Refresh repeats the steps.
7. Slicers filter visually.

## Practice questions
**Q1 (Easy).** The formula language behind Power Query is:
- A) DAX  B) M  C) VBA  D) SQL only
- **Answer: B.**

**Q2 (Medium).** January and February sales have the same columns. To make one long table:
- A) Merge  B) Split  C) Append  D) Unpivot
- **Answer: C.**

**Q3 (Medium).** To add customer city to an orders table using CustomerID:
- A) Merge  B) Append  C) Group By  D) Freeze Panes
- **Answer: A.**

**Q4 (Medium).** Columns Jan, Feb, Mar should become rows under a Month column. Use:
- A) Pivot chart  B) Sort  C) Append  D) Unpivot
- **Answer: D.**

**Q5 (Easy).** After the source file changes, you:
- A) rebuild the query  B) press Refresh  C) retype the data  D) delete the steps
- **Answer: B.**

**Q6 (Hard).** Measures in a Power BI data model are written in:
- A) DAX  B) HTML  C) M only  D) CSS
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, page 28: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Power Query documentation: https://learn.microsoft.com/power-query/
- DAX reference: https://learn.microsoft.com/dax/
