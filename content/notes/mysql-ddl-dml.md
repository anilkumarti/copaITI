## Concept explanation
A **DBMS** stores and manages data. An **RDBMS** keeps it in related tables, linked by keys. SQL statements are grouped by what they do.

| Group | Full form | Statements |
| --- | --- | --- |
| DDL | Data Definition | CREATE, ALTER, DROP, TRUNCATE, RENAME |
| DML | Data Manipulation | INSERT, UPDATE, DELETE |
| DCL | Data Control | GRANT, REVOKE |
| TCL | Transaction Control | COMMIT, ROLLBACK, SAVEPOINT |

SELECT is often listed separately as **DQL**.

## Important definitions
- **Primary key**: identifies each row; unique and not NULL; one per table.
- **Foreign key**: column referring to a key in another table.
- **Candidate key**: any column set that could be the primary key.
- **Index**: structure that makes searching faster.
- **Schema**: design of the database.
- **DBA**: database administrator.

## Important facts for the exam
- **ACID**: Atomicity, Consistency, Isolation, Durability.
- **1NF**: atomic values, no repeating groups.
- **2NF**: 1NF and no partial dependency on part of a key.
- **3NF**: 2NF and no transitive dependency.
- Data types: `INT`, `DECIMAL`, `CHAR`, `VARCHAR`, `DATE`, `DATETIME`, `TEXT`.

## Comparisons and differences
| DELETE | TRUNCATE | DROP |
| --- | --- | --- |
| Removes chosen rows | Removes all rows | Removes the table |
| WHERE allowed | No WHERE | No WHERE |
| Can be rolled back in a transaction | Cannot be rolled back in MySQL | Cannot be rolled back in MySQL |

| CHAR | VARCHAR |
| --- | --- |
| Fixed length | Variable length |

## Practical example
```
CREATE TABLE student (
  roll INT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  course_id INT,
  FOREIGN KEY (course_id) REFERENCES course(id)
);
INSERT INTO student VALUES (1, 'Asha', 2);
UPDATE student SET course_id = 3 WHERE roll = 1;
```

## Important exam points
- UPDATE or DELETE **without WHERE** affects every row.
- `ALTER TABLE t ADD col INT;` adds a column.
- **Constraints**: PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL, DEFAULT, CHECK.
- MySQL's usual storage engine **InnoDB** supports transactions and foreign keys.

## Commonly confused
- **Primary vs unique key**: UNIQUE allows NULL; a table may have several.
- **ALTER vs UPDATE**: changes structure versus changes data.
- **Entity vs attribute**: a thing versus its property.

## Quick revision
1. DDL defines, DML changes data.
2. GRANT and REVOKE are DCL.
3. COMMIT saves, ROLLBACK undoes.
4. Primary key: unique and not NULL.
5. ACID describes transactions.
6. TRUNCATE empties; DROP removes.
7. 3NF removes transitive dependency.

## Asked in past papers
- **Referential integrity**: every foreign key value must exist in the parent table. In MySQL, **InnoDB** tables enforce it.
- **MySQL** is named after My, the daughter of co-founder Michael Widenius. The official pronunciation is "My Ess Que Ell".
- Programs use a database through an **API** (Application Programming Interface).
- To change stored data use UPDATE. To change the table structure use ALTER.

## Practice questions
**Q1 (Easy).** Which is a DDL statement?
- A) INSERT  B) UPDATE  C) ALTER  D) DELETE
- **Answer: C.**

**Q2 (Easy).** Which gives a user permission to read a table?
- A) GRANT  B) COMMIT  C) REVOKE  D) CREATE
- **Answer: A.**

**Q3 (Medium).** A bank transfer must debit and credit together or not at all. This is:
- A) Durability  B) Atomicity  C) Indexing  D) Normalisation
- **Answer: B.**

**Q4 (Medium).** Which removes the table's structure as well as its data?
- A) DELETE  B) TRUNCATE  C) UPDATE  D) DROP
- **Answer: D.**

**Q5 (Medium).** A column linking `student` to `course.id` is a:
- A) primary key of student  B) index only  C) foreign key  D) default
- **Answer: C.**

**Q6 (Hard).** Table (roll, dept_id, dept_name), where dept_name depends on dept_id, breaks:
- A) 1NF  B) 3NF  C) ACID  D) DCL
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 28-29: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- MySQL Reference Manual, SQL statements: https://dev.mysql.com/doc/refman/8.4/en/sql-statements.html
