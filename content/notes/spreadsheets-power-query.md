> **Exam focus:** Power Query and Power BI give **under 1 of the 100 questions**; they are new in the CTS 3.0 syllabus. Learn **what Power Query does (get and clean data)**, **where it is in Excel (Data → Get & Transform Data)**, **common transformations**, **the M language**, and **Power BI's parts and file type**.

## 1. Understand the topic
**Power Query** is a tool built into **Excel** (2016 and later) and **Power BI** that **gets data from many sources, cleans and reshapes it, and loads it** for analysis. This process is **ETL**: **Extract, Transform, Load**.

```
 Sources (Excel, CSV, web, database, folder)
        │  Get Data (Extract)
        ▼
 Power Query Editor: clean and reshape (Transform) → Applied Steps recorded
        │  Close & Load (Load)
        ▼
 Excel table / Data Model / Power BI report   ← Refresh repeats all steps on new data
```

- In Excel: **Data tab → Get & Transform Data → Get Data** (From File, From Database, From Web...). In older Excel 2010-2013 it was a free **add-in**.
- Every action is saved as a step in **Applied Steps**, so the cleaning can be **repeated with one Refresh**: no need to redo it each month.
- Behind the scenes, steps are written in the **M language** (Power Query Formula Language); view it in the **Advanced Editor**.

## 2. Common transformations
| Task | Power Query feature |
| --- | --- |
| Remove unwanted columns | Remove Columns / Choose Columns |
| Remove blank or repeated rows | Remove Rows → Remove Blank Rows / **Remove Duplicates** |
| Use the first row as headings | **Use First Row as Headers** |
| Fix data types | Change **Data Type** (text, whole number, date) |
| Split "Asha Sharma" into two columns | **Split Column** (by delimiter) |
| Join two columns | Merge Columns |
| Clean text | Trim, Clean, UPPERCASE, lowercase, Capitalize Each Word |
| Replace wrong values | **Replace Values** |
| Fill empty cells from above | **Fill Down** |
| Turn columns into rows | **Unpivot Columns** (and Pivot Column for the reverse) |
| Add a calculated column | **Add Column → Custom Column** / Column From Examples |
| Summarise | **Group By** |
| Join two tables side by side (like VLOOKUP) | **Merge Queries** |
| Stack tables one below another | **Append Queries** |
| Combine all files in a folder | Get Data → From **Folder** → Combine |

- **Merge vs Append**: Merge adds **columns** by matching a key (a join); Append adds **rows**.
- **Close & Load To...** chooses: table in a sheet, PivotTable, **Only Create Connection**, or the **Data Model**.

## 3. Power Pivot and the Data Model
- **Power Pivot** is an Excel add-in that builds a **Data Model**: several tables linked by **relationships**, holding millions of rows.
- Calculations in Power Pivot and Power BI use **DAX** (**Data Analysis Expressions**): `Total Sales = SUM(Sales[Amount])`.
- A **measure** is a calculation done on the fly (sum, average); a **calculated column** is stored row by row.

## 4. Power BI
**Power BI** is Microsoft's **business intelligence** tool for interactive **reports and dashboards**.

| Part | Job |
| --- | --- |
| **Power BI Desktop** | Free Windows app to build reports; files are **.pbix** |
| **Power BI Service** | Online (app.powerbi.com) to publish, share and make **dashboards** |
| Power BI Mobile | View reports on phones |

- Inside Desktop: **Power Query** (get and clean data) → **model** (relationships, DAX) → **report** (visuals).
- Three views: **Report**, **Data (Table)**, **Model**.
- **Visuals**: bar, column, line, pie, card (one number), table, matrix, map, **slicer** (filter buttons).
- A **report** has many pages; a **dashboard** (in the Service) is one page of pinned tiles.
- **Scheduled refresh** updates data automatically in the Service.

## 5. Asked in past papers
- No Power Query or Power BI question has been asked yet; they joined the syllabus with CTS 3.0.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **Power Query vs Power Pivot** | Gets and cleans data vs models and calculates |
| **M vs DAX** | Power Query steps vs calculations in models |
| **Merge vs Append** | Adds columns (join) vs adds rows (stack) |
| **Pivot vs Unpivot** | Rows into columns vs columns into rows |
| **Report vs dashboard** | Many pages, built in Desktop vs one page of tiles in the Service |
| **.pbix vs .xlsx** | Power BI file vs Excel workbook |
| **Refresh vs redo** | Repeats saved steps on new data vs doing it all again by hand |

> **Trap:** Power Query does **not** change the original source file. It cleans a **copy** of the data and loads the result.

## 7. Memory aids
- **"ETL: Extract, Transform, Load."**
- **"Merge marries tables side by side; Append adds below."**
- **"M for Mashup (Power Query), DAX for Data Analysis."**
- **".pbix = Power BI file; .xlsx = Excel file."**

## 8. One-minute revision
1. Power Query: get, clean, reshape and load data (ETL).
2. Excel: Data → Get & Transform Data → Get Data.
3. Applied Steps record every action; Refresh repeats them.
4. Language: M (Advanced Editor).
5. Transformations: remove duplicates, split column, fill down, unpivot, group by.
6. Merge = join columns; Append = stack rows.
7. Power Pivot builds a Data Model; DAX calculations.
8. Power BI Desktop (.pbix) builds reports; Service shares them.
9. Views: Report, Data, Model.
10. Slicers filter visuals; dashboards are one page of tiles.

## 9. Practice questions
**Q1 (Easy).** Which tool in Excel gets and cleans data from many sources?
- A) Goal Seek  B) Power Query  C) Macro Recorder  D) Format Painter
- **Answer: B.**

**Q2 (Easy).** In which Excel tab is Get & Transform Data found?
- A) Home  B) Insert  C) Data  D) Review
- **Answer: C.**

**Q3 (Easy).** What is the file extension of a Power BI Desktop file?
- A) .xlsx  B) .pbix  C) .pptx  D) .csv
- **Answer: B.**

**Q4 (Medium).** In ETL, what does T stand for?
- A) Table  B) Transform  C) Transfer  D) Test
- **Answer: B.**

**Q5 (Medium).** Which language records Power Query steps?
- A) DAX  B) M  C) SQL  D) VBA
- **Answer: B.**

**Q6 (Medium).** Which feature stacks one table below another?
- A) Merge Queries  B) Append Queries  C) Group By  D) Pivot Column
- **Answer: B.**

**Q7 (Medium).** Which feature turns month columns into rows?
- A) Pivot Column  B) Unpivot Columns  C) Transpose only  D) Fill Down
- **Answer: B.**

**Q8 (Medium).** Which language is used for measures in Power BI and Power Pivot?
- A) M  B) DAX  C) Python only  D) HTML
- **Answer: B.**

**Q9 (Hard).** Where are a query's recorded actions listed?
- A) Name Box  B) Applied Steps  C) Formula Auditing  D) Status bar
- **Answer: B.**

**Q10 (Hard).** Which Power BI visual adds filter buttons to a report?
- A) Card  B) Slicer  C) Matrix  D) Gauge
- **Answer: B.**

## Sources
- Microsoft, About Power Query in Excel: https://support.microsoft.com/office/about-power-query-in-excel-7104fbee-9e62-4cb9-a02e-5bfb1a6c536a
- Microsoft Learn, What is Power BI?: https://learn.microsoft.com/power-bi/fundamentals/power-bi-overview
- DGT COPA CTS 3.0 (spreadsheet module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
