> **Exam focus:** About **2 of the 100 questions** test queries and database software. Expect **SELECT clauses** (WHERE, ORDER BY, GROUP BY, HAVING), **aggregate functions**, **LIKE patterns** and **joins**. The papers also asked **MS Access forms** (single item, split form), the **label** control, and **which software is a DBMS (Oracle)**.

## 1. Understand the topic
A **query** asks the database a question. In SQL every query starts with `SELECT`. The clauses always come in this order:

```
SELECT   columns          ← what to show
FROM     table            ← where from
WHERE    condition        ← filter rows (before grouping)
GROUP BY column           ← make groups
HAVING   condition        ← filter groups (after grouping)
ORDER BY column ASC/DESC  ← sort
LIMIT    n;               ← only the first n rows (MySQL)
```

All examples below use this table:

| id | name | city | marks |
| --- | --- | --- | --- |
| 1 | Asha | Indore | 82 |
| 2 | Ravi | Bhopal | 75 |
| 3 | Meena | Indore | 91 |
| 4 | Imran | Gwalior | NULL |

## 2. SELECT and WHERE
```
SELECT * FROM students;                       -- all columns, all rows
SELECT name, marks FROM students;             -- two columns
SELECT DISTINCT city FROM students;           -- Indore, Bhopal, Gwalior (no repeats)
SELECT name FROM students WHERE marks > 80;   -- Asha, Meena
SELECT name AS student FROM students;         -- AS renames a column in the result
```

| Operator | Example | Meaning |
| --- | --- | --- |
| `=`, `<>` or `!=` | `city = 'Indore'` | Equal, not equal |
| `>`, `<`, `>=`, `<=` | `marks >= 75` | Comparison |
| `AND`, `OR`, `NOT` | `city = 'Indore' AND marks > 85` | Combine conditions (Meena) |
| **`BETWEEN`** | `marks BETWEEN 75 AND 85` | **Includes both ends** (Asha, Ravi) |
| **`IN`** | `city IN ('Bhopal', 'Gwalior')` | Any value in the list |
| **`LIKE`** | `name LIKE 'M%'` | Pattern match (Meena) |
| **`IS NULL`** | `marks IS NULL` | Imran; `= NULL` never works |

**LIKE wildcards**
| Pattern | Matches |
| --- | --- |
| `%` | Any number of characters (zero or more) |
| `_` | Exactly **one** character |
| `'A%'` | Starts with A |
| `'%a'` | Ends with a |
| `'%ee%'` | Contains ee |
| `'_a%'` | Second letter is a (Ravi) |

## 3. Sorting and limiting
```
SELECT name, marks FROM students ORDER BY marks DESC;   -- highest first
SELECT name FROM students ORDER BY city, name;          -- by city, then name
SELECT name FROM students ORDER BY marks DESC LIMIT 1;  -- the topper
```

- **ASC** (ascending) is the **default**.

## 4. Aggregate functions
| Function | Result on the table |
| --- | --- |
| `COUNT(*)` | 4 (counts every row) |
| `COUNT(marks)` | **3** (NULL is not counted) |
| `SUM(marks)` | 248 |
| `AVG(marks)` | 82.67 (248 ÷ 3; NULL is ignored) |
| `MAX(marks)` | 91 |
| `MIN(marks)` | 75 |

## 5. GROUP BY and HAVING
```
SELECT city, COUNT(*) FROM students GROUP BY city;
-- Indore 2, Bhopal 1, Gwalior 1

SELECT city, AVG(marks) FROM students GROUP BY city HAVING AVG(marks) > 80;
-- Indore 86.5
```

- **WHERE** filters **rows** before grouping and **cannot** use aggregate functions.
- **HAVING** filters **groups** after grouping and **can** use them.

## 6. Joins
Two tables are joined on a matching column, usually a foreign key.

| Join | Returns |
| --- | --- |
| **INNER JOIN** | Only rows that match in **both** tables |
| **LEFT JOIN** | **All rows of the left** table, plus matches (NULL where none) |
| **RIGHT JOIN** | All rows of the right table, plus matches |
| **CROSS JOIN** | Every row with every row (**Cartesian product**: 3 rows × 4 rows = 12) |
| Self join | A table joined to itself |

```
SELECT s.name, c.teacher
FROM students s INNER JOIN classes c ON s.class_id = c.id;
```

- MySQL has **no FULL OUTER JOIN**; it is made by joining a LEFT and a RIGHT join with `UNION`.
- **UNION** joins the results of two SELECTs and removes repeats; **UNION ALL** keeps them.
- A **subquery** is a SELECT inside another: `WHERE marks > (SELECT AVG(marks) FROM students)` gives Meena.

## 7. Useful functions
| Function | Result |
| --- | --- |
| `UPPER('abc')`, `LOWER('ABC')` | ABC, abc |
| `LENGTH('Asha')` | 4 |
| `CONCAT('MP', '-', 'ITI')` | MP-ITI |
| `SUBSTRING('COMPUTER', 1, 3)` | COM |
| `ROUND(82.666, 1)` | 82.7 |
| `NOW()`, `CURDATE()` | Current date and time, current date |

## 8. MS Access basics
**MS Access** is Microsoft's desktop DBMS (file type **.accdb**; older **.mdb**). **Oracle**, **MySQL** and **Access** are all DBMS software; Excel is not.

| Access object | Job |
| --- | --- |
| **Table** | Stores the data |
| **Query** | Finds and filters data |
| **Form** | Screen for entering and viewing data |
| **Report** | Formatted output for printing |
| Macro / Module | Automates tasks / VBA code |

| Form type | Shows |
| --- | --- |
| **Single item form** | **One record at a time** |
| **Multiple items form** | Many records, like a list |
| **Split form** | A **datasheet and a single record together**, kept on the same record |
| Datasheet form | Rows and columns like a table |

| Control | Job |
| --- | --- |
| **Label** | **Fixed text** that describes another control |
| **Text box** | Shows or takes data from a field |
| Combo box / list box | Choose from a list |
| Command button | Runs an action |

- Access views: **Datasheet view** (enter data) and **Design view** (change structure).
- The **Primary Key** button in Design view sets the key; AutoNumber numbers new records.

## 9. Asked in past papers
- In Access, a **single item form** shows one record at a time.
- A **split form** shows a datasheet and a single record together.
- A **label** shows fixed text that tells the user what a box is for.
- **Oracle** is a database management system.

## 10. Easily confused
| These | The deciding difference |
| --- | --- |
| **WHERE vs HAVING** | Rows, before grouping, no aggregates vs groups, after grouping |
| **% vs _** | Any number of characters vs exactly one |
| **COUNT(*) vs COUNT(column)** | Every row vs only non-NULL values |
| **INNER vs LEFT JOIN** | Matches only vs all left rows too |
| **UNION vs UNION ALL** | Removes repeats vs keeps them |
| **ORDER BY vs GROUP BY** | Sorts vs makes groups |
| **Single item vs split form** | One record vs datasheet plus one record |
| **Label vs text box** | Fixed text vs data from a field |

> **Trap:** `BETWEEN 75 AND 85` **includes** 75 and 85. And `marks = NULL` returns nothing: always write `IS NULL`.

## 11. Memory aids
- **"Some Friends Will Go Home On Lunch"**: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.
- **"Percent = plenty, underscore = one."**
- **"WHERE for rows, HAVING for heaps (groups)."**
- **"Left join leaves nobody on the left behind."**
- Access objects: **"TQFR"**: Tables, Queries, Forms, Reports.

## 12. One-minute revision
1. Order: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.
2. DISTINCT removes repeats; AS renames.
3. BETWEEN includes both ends; IN takes a list.
4. LIKE: % any, _ one character.
5. IS NULL, never = NULL.
6. ORDER BY is ASC by default; DESC for highest first.
7. COUNT(*) counts all rows; other aggregates skip NULL.
8. WHERE before grouping; HAVING after.
9. INNER = matches only; LEFT = all left rows; CROSS = every pair.
10. Access: single item form = one record; split form = both; label = fixed text.

## 13. Practice questions
**Q1 (Easy).** Which keyword sorts the result of a query?
- A) SORT BY  B) ORDER BY  C) GROUP BY  D) ARRANGE
- **Answer: B.**

**Q2 (Easy).** Which of these is a database management system?
- A) Photoshop  B) Oracle  C) Chrome  D) Notepad
- **Answer: B.**

**Q3 (Easy).** Which keyword removes repeated values from a result?
- A) UNIQUE  B) DISTINCT  C) DIFFERENT  D) SINGLE
- **Answer: B.**

**Q4 (Medium).** `name LIKE '_a%'` matches names whose:
- A) First letter is a  B) Second letter is a  C) Last letter is a  D) Only letter is a
- **Answer: B.**

**Q5 (Medium).** A column has the values 10, 20, NULL and 30. What does `COUNT(column)` return?
- A) 4  B) 3  C) 60  D) NULL
- **Answer: B.** NULL is not counted.

**Q6 (Medium).** Which clause filters groups made by GROUP BY?
- A) WHERE  B) HAVING  C) ORDER BY  D) LIMIT
- **Answer: B.**

**Q7 (Medium).** Which join returns all rows of the left table even when there is no match?
- A) INNER JOIN  B) LEFT JOIN  C) CROSS JOIN  D) SELF JOIN
- **Answer: B.**

**Q8 (Medium).** In MS Access, which form shows one record at a time?
- A) Split form  B) Multiple items form  C) Single item form  D) Datasheet
- **Answer: C.**

**Q9 (Hard).** Which Access form shows a datasheet and a single record together?
- A) Split form  B) Pivot form  C) Navigation form  D) Modal form
- **Answer: A.**

**Q10 (Hard).** A table with 3 rows is cross joined with a table of 5 rows. How many rows result?
- A) 8  B) 5  C) 15  D) 3
- **Answer: C.** A cross join pairs every row with every row: 3 × 5.

## Sources
- MySQL SELECT statement: https://dev.mysql.com/doc/refman/8.0/en/select.html
- Microsoft Access forms: https://support.microsoft.com/office/create-a-form-in-access-5d550a3d-92e1-4f38-9772-7e7e21e80c6b
- DGT COPA CTS 3.0 (database module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
