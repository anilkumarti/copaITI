## Concept explanation
**SQL** is the language for working with relational databases. **MySQL** is a popular open-source database server. A **SELECT** query asks a question about data in tables.

```
 Written order:  SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT
 Logical order:  FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
```

## Important definitions
- **Table**: rows (records) and columns (fields).
- **Join**: combines rows from tables using related columns.
- **Subquery**: a query inside another query.
- **Aggregate function**: one result from many rows.
- **NULL**: missing or unknown value.

## Important facts for the exam
| Clause | Purpose |
| --- | --- |
| WHERE | Filters rows |
| GROUP BY | Groups rows |
| HAVING | Filters groups |
| ORDER BY | Sorts (ASC default, DESC) |
| LIMIT | Restricts number of rows |
| DISTINCT | Removes duplicate results |

- Aggregates: `COUNT`, `SUM`, `AVG`, `MAX`, `MIN`.
- `LIKE`: `%` any number of characters, `_` exactly one.
- MySQL's default port is **3306**.

## Comparisons and differences
| Join | Returns |
| --- | --- |
| INNER JOIN | Only matching rows |
| LEFT JOIN | All left rows, matches from right |
| RIGHT JOIN | All right rows, matches from left |
| CROSS JOIN | Every combination |

MySQL has no `FULL OUTER JOIN`; it is commonly written as a LEFT and RIGHT join combined with `UNION`.

## Practical example
```
SELECT city, COUNT(*) AS students
FROM student
WHERE marks >= 33
GROUP BY city
HAVING COUNT(*) > 5
ORDER BY students DESC;
```
This lists cities with more than five passing students, largest first.

## Important exam points
- Test for NULL with `IS NULL`, never `= NULL`.
- `COUNT(*)` counts rows; `COUNT(column)` skips NULLs.
- `BETWEEN 10 AND 20` includes 10 and 20.
- `IN (1,3,5)` matches any value in the list.
- Text values go in quotes.

## Commonly confused
- **WHERE vs HAVING**: before grouping versus after.
- **UNION vs UNION ALL**: removes duplicates versus keeps them.
- **DISTINCT vs GROUP BY**: unique values versus groups for calculation.

## Quick revision
1. SELECT reads data.
2. WHERE filters rows; HAVING filters groups.
3. `%` and `_` are LIKE wildcards.
4. INNER JOIN keeps matches only.
5. NULL needs IS NULL.
6. ORDER BY is ascending by default.
7. Port 3306.

## Asked in past papers
- **MS Access** is a desktop database. A **single item form** shows one record, a **multiple items form** shows many, and a **split form** shows both views.
- In an Access form, a **label** shows fixed text and a **text box** holds data.
- A **macro** is a set of actions saved under one name.

## Practice questions
**Q1 (Easy).** Which clause filters groups?
- A) WHERE  B) ORDER BY  C) HAVING  D) LIMIT
- **Answer: C.**

**Q2 (Medium).** `name LIKE '_a%'` matches names where:
- A) the second letter is a  B) the first letter is a  C) the last letter is a  D) there is no a
- **Answer: A.**

**Q3 (Medium).** A column has 5, NULL, 7. `COUNT(column)` returns:
- A) 3  B) 12  C) 0  D) 2
- **Answer: D.**

**Q4 (Medium).** To show every student, even those with no fee record, use:
- A) INNER JOIN  B) student LEFT JOIN fee  C) CROSS JOIN  D) student RIGHT JOIN fee
- **Answer: B.**

**Q5 (Easy).** To sort marks from highest to lowest:
- A) ORDER BY marks  B) GROUP BY marks  C) ORDER BY marks DESC  D) SORT marks
- **Answer: C.**

**Q6 (Hard).** `SELECT name FROM s WHERE marks = (SELECT MAX(marks) FROM s);` returns:
- A) the names with the highest marks  B) only the highest mark  C) all names  D) an error always
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, pages 28-29: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- MySQL Reference Manual, SELECT: https://dev.mysql.com/doc/refman/8.4/en/select.html
