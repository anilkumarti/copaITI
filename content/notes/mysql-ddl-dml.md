> **Exam focus:** About **2 of the 100 questions** test database concepts and SQL commands. The papers asked **UPDATE vs ALTER**, **referential integrity**, **InnoDB supports foreign keys**, **API** and even **who MySQL is named after**. Learn the command groups (DDL, DML, DCL, TCL) and the keys.

## 1. Understand the topic
- **Data** is raw facts; **information** is processed, useful data.
- A **database** is an organised collection of related data.
- A **DBMS** (Database Management System) is software that stores, finds and protects that data: **MySQL**, **Oracle**, **MS Access**, SQL Server, PostgreSQL.
- An **RDBMS** (relational DBMS) keeps data in **tables** that are linked by keys. The relational model was given by **E. F. Codd** (1970).
- **SQL** = **Structured Query Language**, the language used to talk to an RDBMS.

**MySQL facts**
- Open source RDBMS, first released in **1995** by MySQL AB (Sweden).
- Named after **My**, the daughter of co-founder **Michael "Monty" Widenius**. (MariaDB is named after his other daughter, Maria.)
- Owned by **Oracle** since 2010 (Sun bought it in 2008).
- Default port **3306**. Default storage engine **InnoDB**.

## 2. Table words
```
 Table: students           ← relation
 ┌────┬────────┬───────┐
 │ id │ name   │ marks │   ← attributes (columns, fields)
 ├────┼────────┼───────┤
 │ 1  │ Asha   │ 82    │   ← tuple (row, record)
 │ 2  │ Ravi   │ 75    │
 └────┴────────┴───────┘
```

| Word | Meaning |
| --- | --- |
| **Relation** | A table |
| **Tuple / record / row** | One entry in the table |
| **Attribute / field / column** | One kind of data |
| **Degree** | Number of **columns** (here 3) |
| **Cardinality** | Number of **rows** (here 2) |
| **Domain** | The set of allowed values for a column |
| **Schema** | The structure (design) of the database |

## 3. Keys and constraints
| Key | Meaning |
| --- | --- |
| **Primary key** | Uniquely identifies each row; **cannot be NULL or repeated**; one per table |
| **Candidate key** | Any column that could be the primary key |
| **Alternate key** | A candidate key not chosen as primary |
| **Composite key** | A primary key made of two or more columns |
| **Foreign key** | A column that refers to the primary key of **another (parent) table** |
| **Unique** | No repeats, but NULL is allowed |

| Constraint | Effect |
| --- | --- |
| `NOT NULL` | The column must have a value |
| `UNIQUE` | No two rows may have the same value |
| `DEFAULT` | Value used when none is given |
| `CHECK` | Value must pass a test (`CHECK (marks <= 100)`) |
| `AUTO_INCREMENT` | MySQL numbers new rows by itself |

- **Referential integrity**: every foreign key value must exist in the parent table. It stops an order from pointing to a customer who does not exist.
- **Entity integrity**: the primary key is never NULL.

## 4. SQL command groups
| Group | Full form | Commands | Works on |
| --- | --- | --- | --- |
| **DDL** | Data Definition Language | `CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `RENAME` | **Structure** (tables) |
| **DML** | Data Manipulation Language | `INSERT`, `UPDATE`, `DELETE`, (`SELECT`) | **Data** (rows) |
| **DQL** | Data Query Language | `SELECT` | Reading data |
| **DCL** | Data Control Language | `GRANT`, `REVOKE` | Permissions |
| **TCL** | Transaction Control Language | `COMMIT`, `ROLLBACK`, `SAVEPOINT` | Transactions |

## 5. DDL examples
```
CREATE DATABASE school;
USE school;
CREATE TABLE students (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(40) NOT NULL,
  marks INT,
  class_id INT,
  FOREIGN KEY (class_id) REFERENCES classes(id)
) ENGINE = InnoDB;

ALTER TABLE students ADD city VARCHAR(30);     -- add a column
ALTER TABLE students MODIFY marks DECIMAL(5,2); -- change a column
ALTER TABLE students DROP COLUMN city;          -- remove a column
DESC students;                                  -- show the structure
SHOW TABLES;
TRUNCATE TABLE students;   -- delete all rows, keep the table
DROP TABLE students;       -- delete the table itself
```

## 6. DML examples
```
INSERT INTO students (name, marks) VALUES ('Asha', 82);
UPDATE students SET marks = 85 WHERE id = 1;
DELETE FROM students WHERE marks < 33;
```

- **Without WHERE**, `UPDATE` changes **every** row and `DELETE` removes **every** row.

## 7. Data types
| Type | Holds |
| --- | --- |
| `INT` | Whole numbers |
| `DECIMAL(p, s)` / `FLOAT` | Numbers with decimals; DECIMAL is exact |
| **`CHAR(n)`** | **Fixed** length text (always uses n characters) |
| **`VARCHAR(n)`** | **Variable** length text (uses only what is needed) |
| `TEXT` | Long text |
| `DATE` | Date in **YYYY-MM-DD** form |
| `DATETIME` / `TIMESTAMP` | Date and time |
| `BOOLEAN` | Stored as TINYINT(1): 0 or 1 |

## 8. Transactions and engines
- A **transaction** is a group of steps done as one unit; `COMMIT` saves it and `ROLLBACK` undoes it.
- **ACID**: **A**tomicity (all or nothing), **C**onsistency, **I**solation, **D**urability (saved changes survive a crash).
- **InnoDB** (default engine) supports **foreign keys, transactions and row-level locking**. **MyISAM** (older) does not support foreign keys or transactions.
- **Normalisation** removes repeated data by splitting tables: 1NF (no repeating groups, single values), 2NF, 3NF.
- An **API** (Application Programming Interface) is the set of ready-made functions a program uses to create, read and search data in MySQL (for example, PHP's mysqli or PDO).

## 9. Asked in past papers
- **UPDATE** changes data already in a table; **ALTER** changes the table's structure.
- **Referential integrity** makes sure every foreign key value exists in the parent table.
- **InnoDB** supports foreign keys.
- A set of functions a program uses to work with the database is an **API**.
- MySQL is named after co-founder Michael Widenius's daughter, **My**.

## 10. Easily confused
| These | The deciding difference |
| --- | --- |
| **UPDATE vs ALTER** | Changes rows (DML) vs changes structure (DDL) |
| **DELETE vs TRUNCATE vs DROP** | Chosen rows (can roll back) vs all rows, table stays vs the whole table goes |
| **Primary key vs unique** | No NULL, one per table vs NULL allowed, many per table |
| **Primary key vs foreign key** | Identifies own rows vs points to another table |
| **Degree vs cardinality** | Columns vs rows |
| **CHAR vs VARCHAR** | Fixed vs variable length |
| **COMMIT vs ROLLBACK** | Save vs undo |
| **GRANT vs REVOKE** | Give vs take back permission |
| **InnoDB vs MyISAM** | Foreign keys and transactions vs neither |

> **Trap:** `SELECT` is listed under DML in many Indian textbooks and under DQL in others. If both DML and DQL are options, choose **DQL**; if only DML is offered, it is the answer.

## 11. Memory aids
- **"CAD-TR is DDL"**: Create, Alter, Drop, Truncate, Rename.
- **"IUD is DML"**: Insert, Update, Delete.
- **"GR for DCL"**: Grant, Revoke. **"CRS for TCL"**: Commit, Rollback, Savepoint.
- **"Degree = Down the top (columns), Cardinality = Count of rows."**
- **"My SQL, My daughter."**

## 12. One-minute revision
1. DBMS manages data; RDBMS uses linked tables (E. F. Codd).
2. SQL = Structured Query Language.
3. Row = tuple, column = attribute; degree = columns, cardinality = rows.
4. Primary key: unique and not NULL; foreign key points to a parent table.
5. Referential integrity: every foreign key value exists in the parent.
6. DDL: CREATE, ALTER, DROP, TRUNCATE. DML: INSERT, UPDATE, DELETE.
7. DCL: GRANT, REVOKE. TCL: COMMIT, ROLLBACK, SAVEPOINT.
8. UPDATE/DELETE without WHERE affect every row.
9. InnoDB (default) supports foreign keys and transactions.
10. MySQL: 1995, port 3306, owned by Oracle, named after My.

## 13. Practice questions
**Q1 (Easy).** What does SQL stand for?
- A) Simple Query Language  B) Structured Query Language  C) Sequential Query Logic  D) Standard Question Language
- **Answer: B.**

**Q2 (Easy).** Which command changes data already stored in a table?
- A) ALTER  B) UPDATE  C) MODIFY  D) CHANGE
- **Answer: B.** ALTER changes the structure.

**Q3 (Easy).** Which key uniquely identifies each row and cannot be NULL?
- A) Foreign key  B) Primary key  C) Unique key  D) Alternate key
- **Answer: B.**

**Q4 (Medium).** CREATE, ALTER and DROP belong to:
- A) DML  B) DCL  C) DDL  D) TCL
- **Answer: C.**

**Q5 (Medium).** A table has 5 columns and 40 rows. What is its degree?
- A) 5  B) 40  C) 45  D) 200
- **Answer: A.** Degree counts columns; cardinality (40) counts rows.

**Q6 (Medium).** Which rule makes sure every foreign key value exists in the parent table?
- A) Entity integrity  B) Referential integrity  C) Normalisation  D) Domain integrity
- **Answer: B.**

**Q7 (Medium).** Which MySQL storage engine supports foreign keys?
- A) MyISAM  B) MEMORY  C) InnoDB  D) CSV
- **Answer: C.**

**Q8 (Medium).** Which command removes all rows but keeps the table structure?
- A) DROP  B) TRUNCATE  C) REVOKE  D) ROLLBACK
- **Answer: B.**

**Q9 (Hard).** Which pair belongs to DCL?
- A) COMMIT, ROLLBACK  B) GRANT, REVOKE  C) INSERT, DELETE  D) CREATE, DROP
- **Answer: B.**

**Q10 (Hard).** MySQL was named after:
- A) A Swedish city  B) A founder's daughter  C) The word "my" in "my database"  D) An Oracle product
- **Answer: B.** Michael Widenius named it after his daughter My.

## Sources
- MySQL 8.0 Reference Manual: https://dev.mysql.com/doc/refman/8.0/en/
- InnoDB and foreign keys: https://dev.mysql.com/doc/refman/8.0/en/create-table-foreign-keys.html
- DGT COPA CTS 3.0 (database module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
