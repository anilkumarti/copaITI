> **Exam focus:** About **2 of the 100 questions** test Excel's tools beyond formulas. The papers asked **which chart fits** (pie, column, scatter), **Goal Seek and What-If Analysis**, **refreshing a PivotTable**, **Data Validation**, **Conditional Formatting** and **Freeze Panes**. Learn which **tab** each tool sits on.

## 1. Understand the topic
Formulas calculate; the **advanced tools** help you **see, check, summarise and protect** data. Most questions are "which tool does this job?", so learn the job and the tab together.

| Tab | Tools |
| --- | --- |
| **Home** | **Conditional Formatting**, Format as Table, Sort & Filter, Find & Select |
| **Insert** | **Charts**, **PivotTable**, Sparklines, Table, Slicer |
| **Data** | **Sort, Filter, Advanced filter**, **Data Validation**, **Remove Duplicates**, **Text to Columns**, Flash Fill, **What-If Analysis**, **Subtotal**, Group, **Consolidate**, Get Data (Power Query) |
| **Review** | Spelling, Comments, **Protect Sheet**, Protect Workbook |
| **View** | **Freeze Panes**, Split, Zoom, Page Break Preview, **Macros** |
| **Formulas** | Name Manager, Trace Precedents, Show Formulas |
| **Page Layout** | Print Area, **Print Titles**, Orientation, Margins |

## 2. Charts
Select the data, then **Insert → Charts**, or press **F11** (chart on a new sheet) or **Alt + F1** (chart on the same sheet).

| Chart | Best for |
| --- | --- |
| **Column** | Comparing separate items with **upright (vertical) bars** |
| **Bar** | The same with **horizontal** bars; good for long names |
| **Line** | **Change over time** (trends) |
| **Pie** | **Share of each part in a whole** (one data series, slices of 100%) |
| Doughnut | Like pie, but can show more than one series |
| **Scatter (XY)** | **Relation between two sets of numbers** plotted as points |
| Area | Size of change over time |
| Histogram | How values are spread across ranges |
| Combo | Two chart types together (column + line) |

**Parts of a chart:** chart title, **axes** (X = horizontal category axis, Y = vertical value axis), **legend** (explains colours), **data labels**, gridlines, plot area, data series.

- A **sparkline** is a tiny chart inside **one cell** (line, column, win/loss).
- A chart updates by itself when its data changes.

## 3. PivotTable
A **PivotTable** **summarises large data** quickly: totals, counts and averages by group, without formulas. **Insert → PivotTable**.

| Area | Put here |
| --- | --- |
| **Rows** | Items listed down the side (e.g. City) |
| **Columns** | Items across the top (e.g. Year) |
| **Values** | Numbers to summarise (Sum of Sales, Count of ID) |
| **Filters** | A field that filters the whole report |

- A PivotTable **does not update by itself**. When the source data changes, **Refresh** it (right-click → Refresh, or PivotTable Analyze → Refresh; **Alt + F5**).
- A **PivotChart** is a chart made from a PivotTable. A **slicer** is a set of buttons that filters it.

## 4. What-If Analysis
**Data → What-If Analysis** has three tools:

| Tool | Job |
| --- | --- |
| **Goal Seek** | Finds the **one input value** needed to reach a **wanted result** |
| **Data Table** | Shows results for **many input values** at once (one or two variables) |
| **Scenario Manager** | Saves and switches between **sets of inputs** (best, worst, likely) |

- Goal Seek needs three things: **Set cell** (the formula), **To value** (the target) and **By changing cell** (the input).
- Example: marks needed in the last paper to average 60. Set cell = the average, To value = 60, By changing = the last paper's cell.
- **Solver** (an add-in) handles many inputs with limits.

## 5. Checking and cleaning data
| Tool | Job |
| --- | --- |
| **Data Validation** | Allows **only certain values** in a cell (whole numbers 0-100, a date range, a **drop-down list**); shows an input message and an error alert |
| **Conditional Formatting** | **Colours cells by itself** when values meet a rule (marks below 33 in red); also data bars, colour scales and icon sets |
| **Remove Duplicates** | Deletes repeated rows |
| **Text to Columns** | Splits one column into many (at commas or spaces) |
| **Flash Fill** (**Ctrl + E**) | Fills a pattern after you type one or two examples |
| **Advanced Filter** | Filters with a criteria range, can copy results elsewhere |
| **Subtotal** | Adds totals at each change in a **sorted** column |
| **Consolidate** | Combines data from **several sheets or ranges** into one summary |
| **Group / Outline** | Collapses rows or columns with + and − buttons |

## 6. Viewing and printing
- **Freeze Panes** (View → Freeze Panes) keeps the **heading row or first column in view** while you scroll. Options: Freeze Panes, **Freeze Top Row**, Freeze First Column.
- **Split** divides the window into scrollable parts.
- **Print Titles** (Page Layout) repeats the heading row on every printed page.
- **Page Break Preview** shows where pages end.

## 7. Protection, names and macros
- **Protect Sheet** (Review) stops changes to locked cells; all cells are **locked by default**, but locking works only after the sheet is protected.
- **Protect Workbook** stops adding, deleting or renaming sheets. A file can also need a password to open (File → Info → Protect Workbook → Encrypt with Password).
- A **named range** gives cells a name (`Marks`) for use in formulas: `=SUM(Marks)`. Define it in the Name Box or Formulas → Name Manager.
- A **macro** records steps to repeat them; it is written in **VBA** (Visual Basic for Applications). Files with macros are saved as **.xlsm**. **Alt + F8** lists macros; **Alt + F11** opens the VBA editor.
- **Ctrl + T** turns a range into a **Table** with banded rows and filter buttons.
- **XLOOKUP** (newer Excel) searches in any direction; **INDEX with MATCH** does the same in older versions.

## 8. Asked in past papers
- **Pie** chart: share of each part in a whole. **Column** chart: upright bars comparing items. **Scatter** chart: relation between two sets of numbers.
- **Goal Seek** finds the input needed to reach a wanted result.
- Goal Seek, Data Table and Scenario Manager together are **What-If Analysis**.
- A PivotTable must be **refreshed** to show new source data.
- **Data Validation** allows only certain values in a cell.
- **Conditional Formatting** colours cells that meet a rule.
- **Freeze Panes** keeps the heading row in view.

## 9. Easily confused
| These | The deciding difference |
| --- | --- |
| **Column vs bar chart** | Vertical bars vs horizontal bars |
| **Pie vs line chart** | Parts of a whole vs change over time |
| **Line vs scatter** | Categories or time on X vs numbers on both axes |
| **Goal Seek vs Scenario Manager** | One input for one target vs saved sets of inputs |
| **Goal Seek vs Data Table** | Works backwards to one answer vs many results at once |
| **Data Validation vs Conditional Formatting** | Stops wrong entries vs colours entries |
| **Freeze Panes vs Split** | Locks rows in view vs separate scrolling panes |
| **Filter vs Sort** | Hides rows vs reorders rows |
| **Subtotal vs Consolidate** | Totals within one list vs combines several ranges |
| **Protect Sheet vs Protect Workbook** | Cells vs sheet structure |
| **.xlsx vs .xlsm** | No macros vs macros allowed |

> **Trap:** Goal Seek is under **Data → What-If Analysis**, not under Formulas. And a PivotTable does **not** refresh by itself when the data changes.

## 10. Memory aids
- **"Goal Seek works backwards"**: you know the answer, it finds the input.
- **"Pie = Portions, Line = Lapse of time, Scatter = Spots."**
- **"Validation = Guard at the door; Conditional Formatting = Highlighter."**
- **"Freeze the face (headings)."**
- **"Pivot: Rows, Columns, Values, Filters."**

## 11. One-minute revision
1. Column = vertical bars, bar = horizontal, line = trend, pie = parts of a whole, scatter = two number sets.
2. F11 makes a chart on a new sheet; Alt + F1 on the same sheet.
3. PivotTable summarises; Refresh after data changes (Alt + F5).
4. What-If Analysis: Goal Seek, Data Table, Scenario Manager (Data tab).
5. Goal Seek: Set cell, To value, By changing cell.
6. Data Validation limits entries and makes drop-down lists.
7. Conditional Formatting colours cells by rule (Home tab).
8. Freeze Panes keeps headings in view (View tab).
9. Remove Duplicates, Text to Columns, Flash Fill (Ctrl + E).
10. Macros use VBA; saved as .xlsm.

## 12. Practice questions
**Q1 (Easy).** Which chart best shows the share of each part in a whole?
- A) Line  B) Pie  C) Scatter  D) Area
- **Answer: B.**

**Q2 (Easy).** Which feature keeps the heading row in view while you scroll down?
- A) Split  B) Freeze Panes  C) Zoom  D) Hide
- **Answer: B.**

**Q3 (Easy).** Which feature colours cells by itself when their values meet a rule?
- A) Data Validation  B) Conditional Formatting  C) Format Painter  D) Cell Styles
- **Answer: B.**

**Q4 (Medium).** Which tool finds the input value needed to reach a wanted result?
- A) Scenario Manager  B) Goal Seek  C) Data Table  D) Consolidate
- **Answer: B.**

**Q5 (Medium).** Goal Seek, Data Table and Scenario Manager are together called:
- A) Data Tools  B) What-If Analysis  C) Forecast Sheet  D) Solver
- **Answer: B.**

**Q6 (Medium).** Which feature allows only certain values, such as a drop-down list, in a cell?
- A) Data Validation  B) Conditional Formatting  C) Protect Sheet  D) Filter
- **Answer: A.**

**Q7 (Medium).** The source data of a PivotTable has changed. What must you do?
- A) Nothing; it updates itself  B) Refresh it  C) Delete and remake it  D) Press F9 only
- **Answer: B.**

**Q8 (Medium).** Which chart shows the relation between two sets of numbers as points?
- A) Column  B) Pie  C) Scatter  D) Doughnut
- **Answer: C.**

**Q9 (Hard).** Which chart compares separate items with upright bars?
- A) Bar  B) Column  C) Line  D) Area
- **Answer: B.** A bar chart has horizontal bars.

**Q10 (Hard).** In which file type must a workbook with macros be saved?
- A) .xlsx  B) .xlsm  C) .csv  D) .xltx
- **Answer: B.**

## Sources
- Microsoft, Introduction to What-If Analysis: https://support.microsoft.com/office/introduction-to-what-if-analysis-22bffa5f-e891-4acc-bf7a-e4645c446fb4
- Microsoft, Create a PivotTable: https://support.microsoft.com/office/create-a-pivottable-to-analyze-worksheet-data-a9a84538-bfe9-40a9-a8e9-f99134456576
- DGT COPA CTS 3.0 (spreadsheet module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
