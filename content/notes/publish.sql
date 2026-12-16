-- Official notes. Notes can only be created by a signed-in user, so this acts as the first admin account
-- for this one transaction; the notes appear under that admin's name.
do $q$
declare
  v_admin uuid := (select p.id from profiles p join auth.users u on u.id = p.id where p.role = 'admin' order by u.created_at limit 1);
  r record; v_topic uuid; v_new int := 0; v_upd int := 0;
begin
  if v_admin is null then raise exception 'no admin account'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v_admin, 'role', 'authenticated')::text, true);
  for r in select * from (values
    ('html-css', 'css', 'CSS: exam notes', $n$## Concept explanation
**CSS** (Cascading Style Sheets) controls how HTML **looks**: colours, fonts, spacing and layout.

```
 selector { property: value; }
 p        { color: blue; font-size: 16px; }
```

## Important definitions
- **Selector**: chooses elements to style.
- **Declaration**: a property and value pair.
- **Cascade**: rules deciding which style wins.
- **Box model**: every element is a box.

```
 ┌ margin ─────────────────┐
 │ ┌ border ─────────────┐ │
 │ │ ┌ padding ────────┐ │ │
 │ │ │     content     │ │ │
 │ │ └─────────────────┘ │ │
 │ └─────────────────────┘ │
 └─────────────────────────┘
```

## Important facts for the exam
| Way to add CSS | Where |
| --- | --- |
| Inline | `style` attribute on one element |
| Internal | `<style>` inside the page |
| External | separate `.css` file linked with `<link>` |

| Selector | Example |
| --- | --- |
| Element | `p` |
| Class | `.note` |
| ID | `#top` |
| All | `*` |

- Specificity, strongest first: **inline, ID, class, element**.
- With equal specificity, the **later rule** wins.
- **Bootstrap** is a popular CSS framework.

## Comparisons and differences
| margin | padding |
| --- | --- |
| Space outside the border | Space inside the border |

| display: none | visibility: hidden |
| --- | --- |
| Takes no space | Hidden but keeps its space |

## Practical example
```
<link rel="stylesheet" href="style.css">

/* style.css */
.menu li { display: inline-block; padding: 8px; }
.menu li:hover { background-color: yellow; }
```
This turns a list into a horizontal navigation bar.

## Important exam points
- `color` sets text colour; `background-color` sets the background.
- `text-align`, `text-transform`, `font-family`, `font-weight`.
- Units: `px` fixed; `%`, `em`, `rem` relative.
- `position`: static (default), relative, absolute, fixed, sticky.
- A **media query** adapts the page to screen size.
- Comments are written `/* like this */`.

## Commonly confused
- **class vs id**: reusable versus unique on a page.
- **inline vs block**: flows in a line versus starts a new line.
- **absolute vs relative**: placed against a positioned ancestor versus offset from its own place.

## Quick revision
1. CSS styles HTML.
2. `.` for class, `#` for ID.
3. Inline beats ID beats class beats element.
4. Content, padding, border, margin.
5. External sheets serve many pages.
6. `display:none` removes from layout.
7. Media queries make pages responsive.

## Practice questions
**Q1 (Easy).** Which selects elements with class "box"?
- A) #box  B) box  C) .box  D) *box
- **Answer: C.**

**Q2 (Medium).** Space between content and border is:
- A) padding  B) margin  C) outline  D) gap
- **Answer: A.**

**Q3 (Medium).** A paragraph matches `p {color:red}` and `.a {color:blue}`. Its colour is:
- A) red  B) blue  C) black  D) purple
- **Answer: B.** A class is more specific than an element.

**Q4 (Easy).** The best way to style 20 pages the same way is:
- A) inline styles  B) internal style in each page  C) font tags  D) one external stylesheet
- **Answer: D.**

**Q5 (Medium).** A box has width 100px, padding 10px and border 5px, with default box-sizing. Its visible width is:
- A) 100px  B) 130px  C) 115px  D) 150px
- **Answer: B.** 100 + 20 + 10.

**Q6 (Hard).** Which keeps an element in place while the page scrolls?
- A) position: relative  B) float: left  C) position: fixed  D) display: block
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 30-32: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- MDN CSS reference: https://developer.mozilla.org/docs/Web/CSS$n$),
    ('html-css', 'html', 'HTML: exam notes', $n$## Concept explanation
**HTML** (HyperText Markup Language) describes the **structure** of a web page with **tags**. It is a markup language, not a programming language.

```
<!DOCTYPE html>
<html>
  <head><title>My page</title></head>
  <body>
    <h1>Hello</h1>
    <p>First paragraph.</p>
  </body>
</html>
```

## Important definitions
- **Element**: start tag, content and end tag.
- **Attribute**: extra information inside the start tag, such as `href`.
- **Void element**: has no end tag, such as `<br>`, `<img>`, `<input>`, `<hr>`.
- **Static page**: same content for everyone. **Dynamic page**: built or changed by programs.
- **CMS**: system to manage site content, such as WordPress or Joomla.

## Important facts for the exam
| Tag | Use |
| --- | --- |
| h1 to h6 | Headings, h1 largest |
| p, br, hr | Paragraph, line break, horizontal line |
| a | Link (`href`) |
| img | Image (`src`, `alt`) |
| ul, ol, li | Bulleted list, numbered list, item |
| table, tr, th, td | Table, row, header cell, data cell |
| form, input, select, textarea | Forms and controls |
| iframe | Page inside a page |

- Input types: text, password, checkbox, radio, submit, reset, email, number, date, file.
- `mailto:` in a link opens the mail program.

## Comparisons and differences
| GET | POST |
| --- | --- |
| Data visible in the URL | Data sent in the request body |
| Can be bookmarked | Not bookmarked |

| Checkbox | Radio button |
| --- | --- |
| Many choices | One from a group (same `name`) |

## Practical example
```
<a href="https://example.com" target="_blank">Open site</a>
<form action="/save" method="post">
  <input type="text" name="student">
  <input type="password" name="pin">
  <input type="submit" value="Send">
</form>
```

## Important exam points
- `colspan` merges cells across columns; `rowspan` across rows.
- `alt` describes an image if it cannot be seen.
- `target="_blank"` opens a new tab.
- `<marquee>` and `<frameset>` are **obsolete** in HTML5, though older syllabi mention them.
- HTML5 added `header`, `nav`, `section`, `article`, `footer`, `audio`, `video`.

## Commonly confused
- **head vs header**: page information versus visible top section.
- **title tag vs heading**: browser tab text versus on-page heading.
- **ol vs ul**: ordered versus unordered.

## Quick revision
1. HTML gives structure.
2. `<a href>` makes links.
3. `<img src alt>` shows images.
4. `tr` row, `td` cell.
5. Radio buttons share a name.
6. POST keeps data out of the URL.
7. `<br>` has no end tag.

## Practice questions
**Q1 (Easy).** Which tag creates a table row?
- A) td  B) th  C) tr  D) table
- **Answer: C.**

**Q2 (Easy).** Which attribute gives an image's file location?
- A) src  B) href  C) alt  D) link
- **Answer: A.**

**Q3 (Medium).** A numbered list uses:
- A) ul  B) ol  C) li only  D) dl
- **Answer: B.**

**Q4 (Medium).** To let users pick exactly one of three options, use:
- A) checkboxes  B) text boxes  C) password fields  D) radio buttons with one name
- **Answer: D.**

**Q5 (Medium).** A cell spanning two columns needs:
- A) rowspan="2"  B) colspan="2"  C) width="2"  D) span="col"
- **Answer: B.**

**Q6 (Hard).** Which tag is obsolete in HTML5?
- A) section  B) video  C) marquee  D) nav
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 30-31: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- HTML Living Standard: https://html.spec.whatwg.org/
- MDN HTML reference: https://developer.mozilla.org/docs/Web/HTML$n$),
    ('javascript', 'basics', 'JavaScript basics: exam notes', $n$## Concept explanation
**JavaScript** is a scripting language that makes web pages interactive. It runs in the browser and also on servers (Node.js). It was created by **Brendan Eich in 1995**. It is **not** Java.

```
<script>
  let name = "Asha";
  console.log("Hello " + name);
</script>
```

## Important definitions
- **Variable**: named storage, declared with `var`, `let` or `const`.
- **Function**: reusable block of code.
- **Array**: ordered list, index starts at **0**.
- **Object**: collection of key and value pairs.
- **Dynamic typing**: a variable's type can change.

## Important facts for the exam
| Declaration | Scope | Reassign |
| --- | --- | --- |
| var | function | yes |
| let | block | yes |
| const | block | no |

- Primitive types: number, string, boolean, undefined, null, bigint, symbol.
- `typeof null` returns `"object"`; `typeof []` returns `"object"`.
- **Pop-ups**: `alert()` shows a message, `confirm()` returns true or false, `prompt()` returns typed text or null.
- Array methods: `push` / `pop` (end), `unshift` / `shift` (start), `length`.

## Comparisons and differences
| `==` | `===` |
| --- | --- |
| Converts types first | Type and value must match |
| `5 == "5"` is true | `5 === "5"` is false |

## Practical example
```
let marks = [40, 75, 28];
for (let i = 0; i < marks.length; i++) {
  if (marks[i] >= 33) console.log("Pass");
  else console.log("Fail");
}
```
Output: Pass, Pass, Fail.

## Important exam points
- `"5" + 2` is `"52"`, but `"5" - 2` is `3`.
- `NaN` means "not a number" and is not equal to itself.
- `parseInt("42px")` gives 42.
- Errors are handled with `try`, `catch`, `finally`.
- `Math.floor`, `Math.ceil`, `Math.round`, `Math.random`.
- `new Date().getMonth()` counts from **0**.

## Commonly confused
- **undefined vs null**: not yet assigned versus deliberately empty.
- **= vs ==**: assignment versus comparison.
- **while vs do...while**: the second runs at least once.

## Quick revision
1. JavaScript is not Java.
2. const cannot be reassigned.
3. Arrays start at index 0.
4. Use === for strict comparison.
5. + joins strings.
6. confirm() returns a boolean.
7. try and catch handle errors.

## Practice questions
**Q1 (Easy).** Which declares a value that cannot be reassigned?
- A) var  B) let  C) const  D) static
- **Answer: C.**

**Q2 (Medium).** `"10" + 5` evaluates to:
- A) "105"  B) 15  C) "15"  D) an error
- **Answer: A.**

**Q3 (Medium).** For `let a = [1,2,3]; a.push(4); a.shift();` the array is:
- A) [1,2,3]  B) [2,3,4]  C) [1,2,4]  D) [4,1,2,3]
- **Answer: B.**

**Q4 (Easy).** Which box returns what the user types?
- A) alert  B) confirm  C) console  D) prompt
- **Answer: D.**

**Q5 (Medium).** `typeof undefined` returns:
- A) "null"  B) "object"  C) "undefined"  D) "empty"
- **Answer: C.**

**Q6 (Hard).** `for (let i=0;i<3;i++){} console.log(typeof i);` prints:
- A) "number"  B) "undefined"  C) "3"  D) "object"
- **Answer: B.** `i` exists only inside the loop.

## Sources
- DGT COPA CTS 3.0, pages 32-33: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- MDN JavaScript guide: https://developer.mozilla.org/docs/Web/JavaScript/Guide$n$),
    ('javascript', 'dom', 'DOM and events: exam notes', $n$## Concept explanation
The **DOM** (Document Object Model) is the browser's tree of the page. JavaScript reads and changes this tree, so the page updates without reloading.

```
 document
   └── html
        ├── head ── title
        └── body
             ├── h1
             └── button
```

## Important definitions
- **Node**: any item in the tree. **Element**: a node made from a tag.
- **Event**: something that happens, such as a click or key press.
- **Event handler / listener**: code run when the event happens.
- **Bubbling**: an event travels from the target up to its parents.

## Important facts for the exam
| Method | Returns |
| --- | --- |
| getElementById | One element |
| getElementsByClassName | Live collection |
| getElementsByTagName | Live collection |
| querySelector | First match of a CSS selector |
| querySelectorAll | All matches (static list) |

| Task | Code |
| --- | --- |
| Change text | `el.textContent = "Hi"` |
| Change HTML | `el.innerHTML = "<b>Hi</b>"` |
| Change style | `el.style.color = "red"` |
| Add class | `el.classList.add("on")` |
| Create and add | `createElement`, `appendChild` |
| Remove | `el.remove()` |

- Common events: `onclick`, `onchange`, `onmouseover`, `onkeydown`, `onsubmit`, `onload`.
- `setTimeout` runs once after a delay; `setInterval` repeats.

## Comparisons and differences
| textContent | innerHTML |
| --- | --- |
| Plain text | Parses HTML |
| Safe with user input | Risk of script injection (XSS) |

## Practical example
```
<p id="msg">Not clicked</p>
<button id="btn">Click</button>
<script>
  document.getElementById("btn").addEventListener("click", function () {
    document.getElementById("msg").textContent = "Clicked";
  });
</script>
```

## Important exam points
- `event.preventDefault()` stops the default action, such as form submission.
- `event.target` is the element where the event started.
- Times are in **milliseconds**.
- The script must run after the element exists.

## Commonly confused
- **window vs document**: the browser window versus the page in it.
- **getElementById**: no `#` in the argument. `querySelector` needs `#`.
- **id vs class lookup**: one element versus many.

## Quick revision
1. DOM is a tree of the page.
2. getElementById returns one element.
3. querySelector takes CSS selectors.
4. addEventListener attaches handlers.
5. textContent is safer than innerHTML.
6. preventDefault stops default behaviour.
7. 1000 ms is one second.

## Practice questions
**Q1 (Easy).** Which gets the element with id "total"?
- A) getElementById("#total")  B) getElementById("total")  C) getId("total")  D) querySelector("total")
- **Answer: B.**

**Q2 (Medium).** `querySelector(".item")` returns:
- A) every item  B) a number  C) the first matching element  D) the last match
- **Answer: C.**

**Q3 (Medium).** Which runs code every 2 seconds?
- A) setInterval(f, 2000)  B) setTimeout(f, 2000)  C) setInterval(f, 2)  D) wait(2)
- **Answer: A.**

**Q4 (Medium).** To show text typed by a user safely, set:
- A) innerHTML  B) outerHTML  C) document.write  D) textContent
- **Answer: D.**

**Q5 (Easy).** Which event fires when a button is pressed with the mouse?
- A) onload  B) onclick  C) onchange  D) onsubmit
- **Answer: B.**

**Q6 (Hard).** Clicking a button inside a div also runs the div's click listener because of:
- A) hoisting  B) closure  C) bubbling  D) casting
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 32-33: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- MDN DOM reference: https://developer.mozilla.org/docs/Web/API/Document_Object_Model$n$),
    ('mysql', 'ddl-dml', 'DDL, DML and database concepts: exam notes', $n$## Concept explanation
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
- MySQL Reference Manual, SQL statements: https://dev.mysql.com/doc/refman/8.4/en/sql-statements.html$n$),
    ('mysql', 'queries', 'SELECT and joins: exam notes', $n$## Concept explanation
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
- MySQL Reference Manual, SELECT: https://dev.mysql.com/doc/refman/8.4/en/select.html$n$),
    ('networking', 'devices', 'Network devices and cabling: exam notes', $n$## Concept explanation
Network devices join computers and move data between them. To remember what a device does, ask **which address it reads**. A hub reads none, a switch reads MAC addresses and a router reads IP addresses.

```
 PC ─┐
 PC ─┼─ SWITCH ── ROUTER ── MODEM ── Internet
 PC ─┘   (LAN)    (between networks)
```

## Important definitions
- **LAN**: network in a small area such as a room or building.
- **MAN**: network covering a city. **WAN**: network covering countries. The Internet is the largest WAN.
- **NIC**: network interface card. It carries the MAC address.
- **Topology**: the layout of a network (bus, star, ring, mesh, tree).
- **Bandwidth**: data a link can carry per second, measured in bps.

## Important facts for the exam
| Device | OSI layer | What it does |
| --- | --- | --- |
| Repeater | 1 | Regenerates a weak signal |
| Hub | 1 | Sends incoming data to every port |
| Switch | 2 | Sends a frame only to the port of the destination MAC |
| Bridge | 2 | Joins two LAN segments |
| Access point | 2 | Lets wireless devices join a wired LAN |
| Router | 3 | Moves packets between networks using IP |
| Gateway | Up to 7 | Joins networks that use different protocols |
| Modem | 1 | Converts digital signals for the line and back |

- A UTP cable uses an **RJ-45** connector. A telephone line uses RJ-11.
- UTP copper Ethernet segments are limited to **100 metres**.
- **Optical fibre** carries light, is fast and is not affected by electrical interference.
- Wi-Fi is the **IEEE 802.11** family. Ethernet is **IEEE 802.3**.

## Comparisons and differences
| Straight-through cable | Crossover cable |
| --- | --- |
| Same wiring on both ends (T568B to T568B) | T568A on one end, T568B on the other |
| Unlike devices: PC to switch | Like devices: PC to PC |

| Topology | Strength | Weakness |
| --- | --- | --- |
| Bus | Little cable | A break in the backbone stops the network |
| Star | One cable failure affects one PC | Central device failure stops all |
| Ring | Orderly access | One break can stop the ring |
| Mesh | Many paths, very reliable | Costly cabling |

## Practical example
In a lab, three PCs connect to one switch with straight cables. The switch connects to a router, which connects to the Internet. Test a PC with `ping` to the router's address: a reply shows the cable, switch and IP settings work.

## Important exam points
- A full mesh of **n** devices needs **n(n−1)/2** links. For 5 devices that is 10.
- A switch splits collision domains. A router splits broadcast domains.
- Patch panels terminate fixed cabling. A punch-down tool fits the wires.
- Modern switch ports often detect cable type automatically (auto MDI-X).

## Commonly confused
- **Hub vs switch**: the hub repeats to all, the switch chooses one port.
- **Modem vs router**: the modem connects you to the provider, the router shares that connection among devices.
- **Bandwidth vs speed felt**: bandwidth is the capacity; delay (latency) is separate.
- **bps vs Bps**: small b is bits, capital B is bytes. 8 bits make 1 byte.

## Quick revision
1. Hub and repeater: layer 1.
2. Switch and bridge: layer 2.
3. Router: layer 3.
4. RJ-45 for LAN, 100 m limit on UTP.
5. 802.3 Ethernet, 802.11 Wi-Fi.
6. Star is the usual LAN topology.
7. Full mesh links are n(n−1)/2.

## Practice questions
**Q1 (Easy).** Which device sends incoming data out of all its other ports?
- A) Switch  B) Hub  C) Router  D) Modem
- **Answer: B.** A hub does not read addresses.

**Q2 (Medium).** How many links does a full mesh of 6 computers need?
- A) 6  B) 12  C) 15  D) 30
- **Answer: C.** 6 × 5 / 2 = 15.

**Q3 (Easy).** Which cable is least affected by electromagnetic interference?
- A) Optical fibre  B) UTP  C) Coaxial  D) Telephone wire
- **Answer: A.** It carries light.

**Q4 (Medium).** Which cable directly joins two PCs that lack auto MDI-X?
- A) Straight-through  B) Rollover  C) Telephone  D) Crossover
- **Answer: D.**

**Q5 (Medium).** A device that joins two networks using completely different protocols is a:
- A) Repeater  B) Hub  C) Gateway  D) Patch panel
- **Answer: C.**

**Q6 (Hard).** An 8 Mbps link transfers at most how much data per second?
- A) 8 MB  B) 1 MB  C) 64 MB  D) 800 KB
- **Answer: B.** 8 megabits ÷ 8 = 1 megabyte.

## Sources
- DGT COPA CTS 3.0, pages 29-30: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE 802.3 (Ethernet) and IEEE 802.11 (Wi-Fi) standards: https://standards.ieee.org/
- Device layer mapping is standard textbook usage.$n$),
    ('networking', 'internet', 'Internet services and protocols: exam notes', $n$## Concept explanation
The **Internet** is a worldwide network of networks using TCP/IP. The **World Wide Web** is one service on it: linked pages viewed in a browser. Email, file transfer and video calls are other services.

```
 You type a URL
   → DNS finds the IP address
   → Browser connects to the web server
   → Server sends the page (HTTP/HTTPS)
   → Browser displays it
```

## Important definitions
- **URL**: full address of a resource, for example `https://example.com/about`.
- **Domain name**: human-readable name such as example.com.
- **IP address**: number identifying a host.
- **ISP**: Internet service provider.
- **Web browser**: Chrome, Firefox, Edge, Safari.
- **Web server**: computer and software that send web pages, for example Apache or IIS.
- **Search engine**: finds pages, for example Google or Bing. It is not a browser.

## Important facts for the exam
| Protocol | Use | Port |
| --- | --- | --- |
| HTTP | Web pages | 80 |
| HTTPS | Encrypted web pages | 443 |
| FTP | File transfer | 21 (control), 20 (data) |
| SMTP | Sending email | 25 |
| POP3 | Downloading email | 110 |
| IMAP | Reading email kept on the server | 143 |
| DNS | Name to IP address | 53 |
| DHCP | Automatic IP configuration | 67 and 68 |

- **WWW** was proposed by **Tim Berners-Lee** at CERN in 1989.
- **ARPANET** was the forerunner of the Internet.
- Top-level domains: `.com` commercial, `.org` organisation, `.edu` education, `.gov` government, `.in` India.
- A **cookie** is a small piece of data a site stores in your browser.

## Comparisons and differences
| POP3 | IMAP |
| --- | --- |
| Usually downloads mail to one device | Keeps mail on the server |
| Poor for many devices | Syncs across devices |

| HTTP | HTTPS |
| --- | --- |
| Plain text | Encrypted with TLS |
| Port 80 | Port 443 |

## Practical example
Email from ravi@example.com to sita@example.org: Ravi's program sends it with **SMTP**; Sita reads it with **IMAP** or **POP3**.

```
ravi ──SMTP──> mail server ──SMTP──> mail server ──IMAP/POP3──> sita
```

## Important exam points
- In an email address, the part after `@` is the domain.
- **CC** recipients are visible to all. **BCC** recipients are hidden.
- Spam is unwanted bulk email. Phishing is a fake message that steals details.
- `ping` tests reachability. `ipconfig` shows the Windows IP configuration. `nslookup` queries DNS.
- A padlock in the browser means the connection is encrypted. It does not prove the site is honest.

## Commonly confused
- **Internet vs WWW**: the network versus one service on it.
- **Browser vs search engine**: software versus website service.
- **Download vs upload**: to your device versus from your device.
- **DNS vs DHCP**: DNS looks up names; DHCP hands out addresses.

## Quick revision
1. Internet is the network; WWW is a service.
2. HTTP 80, HTTPS 443, DNS 53.
3. SMTP sends; POP3 and IMAP receive.
4. Tim Berners-Lee created the WWW.
5. URL contains protocol, domain and path.
6. BCC is hidden from other recipients.
7. A search engine is not a browser.

## Practice questions
**Q1 (Easy).** Which is a web browser?
- A) Google Search  B) Firefox  C) Gmail  D) Apache
- **Answer: B.**

**Q2 (Easy).** Which protocol is used to send email between servers?
- A) POP3  B) IMAP  C) SMTP  D) FTP
- **Answer: C.**

**Q3 (Medium).** In `https://shop.example.in/cart`, which part is the path?
- A) https  B) shop.example.in  C) .in  D) /cart
- **Answer: D.**

**Q4 (Medium).** Which service gives a new laptop its IP address automatically?
- A) DHCP  B) DNS  C) SMTP  D) HTTP
- **Answer: A.**

**Q5 (Medium).** You read the same mailbox on a phone and a PC and want read status to match. Use:
- A) POP3  B) IMAP  C) Telnet  D) FTP
- **Answer: B.**

**Q6 (Hard).** Which statement about a padlock on a website is correct?
- A) The site cannot be a scam  B) The site is government approved  C) The data in transit is encrypted  D) The site has no cookies
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, page 30: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- HTTP, RFC 9110: https://www.rfc-editor.org/rfc/rfc9110
- SMTP, RFC 5321: https://www.rfc-editor.org/rfc/rfc5321
- IMAP, RFC 9051: https://www.rfc-editor.org/rfc/rfc9051
- Port numbers: https://www.iana.org/assignments/service-names-port-numbers$n$),
    ('networking', 'osi-tcpip', 'OSI and TCP/IP: exam notes', $n$## Concept explanation
A network needs many jobs done to move a message: making signals, finding the right computer, checking errors and showing the result. The **OSI model** splits these jobs into 7 layers. It is a reference model for understanding and troubleshooting. Real networks, including the Internet, run on the **TCP/IP model**.

Memory trick (layer 1 to 7): **Please Do Not Throw Sausage Pizza Away**.

```
 SENDER                              RECEIVER
 7 Application    data                   ^
 6 Presentation   data                   |
 5 Session        data                   |
 4 Transport      segment                |
 3 Network        packet                 |
 2 Data Link      frame                  |
 1 Physical       bits  ------------->  bits
```
Going down, each layer adds its own header (**encapsulation**). Going up, headers are removed (**decapsulation**).

## Important definitions
- **Protocol**: an agreed set of rules for communication.
- **ISO**: the organisation that published the OSI model. OSI means Open Systems Interconnection.
- **PDU**: protocol data unit, the name of the data at a layer (segment, packet, frame, bits).
- **MAC address**: 48-bit hardware address, used at the Data Link layer.
- **IP address**: logical address used at the Network layer. IPv4 is 32-bit, IPv6 is 128-bit.
- **Port number**: identifies an application at the Transport layer.

## Important facts for the exam
| Layer | Name | Main job | Examples | PDU |
| --- | --- | --- | --- | --- |
| 7 | Application | Services to user programs | HTTP, FTP, SMTP, DNS | Data |
| 6 | Presentation | Format, encryption, compression | JPEG, ASCII | Data |
| 5 | Session | Start, manage, end sessions | RPC, NetBIOS | Data |
| 4 | Transport | End-to-end delivery, ports | TCP, UDP | Segment |
| 3 | Network | Logical addressing, routing | IP, ICMP, router | Packet |
| 2 | Data Link | Framing, MAC address, error detection | Ethernet, switch, bridge | Frame |
| 1 | Physical | Bits over the medium | cable, hub, repeater | Bits |

- Common ports: HTTP 80, HTTPS 443, FTP 21, SSH 22, Telnet 23, SMTP 25, DNS 53, POP3 110, IMAP 143.

## Comparisons and differences
| OSI | TCP/IP |
| --- | --- |
| 7 layers | 4 layers |
| Application, Presentation, Session | Application |
| Transport | Transport |
| Network | Internet |
| Data Link, Physical | Network Access (Link) |
| Reference model | Used on the Internet |

| TCP | UDP |
| --- | --- |
| Connection-oriented | Connectionless |
| Reliable, ordered, retransmits | No delivery guarantee |
| Slower, more overhead | Faster, less overhead |
| Web, email, file transfer | Live video, voice, DNS queries |

## Practical example
You open a web page. The browser makes an HTTP request (layer 7), HTTPS encrypts it, TCP cuts it into segments with port 443 (layer 4), IP adds source and destination addresses (layer 3), Ethernet or Wi-Fi adds MAC addresses (layer 2), and signals carry the bits (layer 1).

## Important exam points
- Router works at layer 3. Switch and bridge at layer 2. Hub and repeater at layer 1.
- Encryption and compression are linked with the Presentation layer.
- Error detection with a frame check sequence is done at layer 2.
- Flow control and reliable delivery between hosts are Transport layer jobs.
- TCP sets up a connection with a three-way handshake: SYN, SYN-ACK, ACK.

## Commonly confused
- **MAC vs IP**: MAC identifies the network card on the local link. IP identifies the host across networks.
- **Switch vs router**: a switch forwards frames inside a network using MAC. A router moves packets between networks using IP.
- **Session vs Transport**: Session manages the dialogue. Transport delivers the data.
- **ARP**: finds the MAC address for a known IPv4 address.
- **DNS**: turns a name into an IP address. DHCP gives a device its IP address.

## Quick revision
1. OSI has 7 layers, TCP/IP has 4.
2. Bottom to top: Physical, Data Link, Network, Transport, Session, Presentation, Application.
3. Segment, packet, frame, bits.
4. TCP is reliable, UDP is fast.
5. Router layer 3, switch layer 2, hub layer 1.
6. IPv4 32-bit, IPv6 128-bit, MAC 48-bit.
7. HTTPS uses port 443.

## Practice questions
**Q1 (Easy).** A router decides where to send a packet by looking at its:
- A) MAC address  B) IP address  C) Port number  D) File name
- **Answer: B.** Routing uses logical addresses at the Network layer.

**Q2 (Easy).** The PDU at the Data Link layer is called a:
- A) Segment  B) Packet  C) Frame  D) Bit
- **Answer: C.**

**Q3 (Medium).** Which pair of OSI layers has no separate layer of its own in TCP/IP, being merged into Application?
- A) Session and Presentation  B) Network and Transport  C) Physical and Network  D) Transport and Session
- **Answer: A.**

**Q4 (Medium).** Which protocol finds a MAC address from a known IPv4 address?
- A) DNS  B) DHCP  C) ARP  D) ICMP
- **Answer: C.**

**Q5 (Medium).** Which is the correct order of the TCP handshake?
- A) ACK, SYN, SYN-ACK  B) SYN, ACK, SYN-ACK  C) SYN-ACK, SYN, ACK  D) SYN, SYN-ACK, ACK
- **Answer: D.**

**Q6 (Hard).** A live video call drops a few frames but never pauses to resend them. It most likely uses:
- A) UDP  B) TCP  C) FTP  D) SMTP
- **Answer: A.** UDP does not retransmit.

## Sources
- DGT COPA CTS 3.0, pages 29-30 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- TCP, RFC 9293: https://www.rfc-editor.org/rfc/rfc9293
- UDP, RFC 768: https://www.rfc-editor.org/rfc/rfc768
- ARP, RFC 826: https://www.rfc-editor.org/rfc/rfc826
- Port numbers, IANA registry: https://www.iana.org/assignments/service-names-port-numbers
- OSI model, ISO/IEC 7498-1. The layer examples are standard textbook mappings, not checked against the ISO text.$n$),
    ('os-hardware', 'dos', 'DOS commands: exam notes', $n$## Concept explanation
**MS-DOS** is an older text-based operating system: you type a command and press Enter. Windows still offers many DOS-style commands in the **Command Prompt** (`cmd`).

A DOS command is either **internal** or **external**. Internal commands are built into the command interpreter (`COMMAND.COM` in DOS). External commands are separate program files on the disk.

```
 C:\>  dir  /p
 ───   ───  ──
 prompt command switch
```

## Important definitions
- **Prompt**: text showing that DOS is waiting, for example `C:\>`.
- **Switch**: option after a command, starting with `/`.
- **Path**: location of a file, for example `C:\Data\a.txt`.
- **Wildcard**: `*` matches any number of characters, `?` matches one.

## Important facts for the exam
| Internal commands | External commands |
| --- | --- |
| DIR, CD, MD, RD, COPY, DEL, REN, TYPE, CLS, DATE, TIME, VER, VOL | FORMAT, CHKDSK, XCOPY, TREE, ATTRIB, LABEL, DISKCOPY |

- Executable file types: `.COM`, `.EXE`, `.BAT`.
- A batch file has the extension `.BAT` and runs commands in order. DOS runs `AUTOEXEC.BAT` at start-up.
- Classic DOS names follow **8.3**: up to 8 characters, a dot, up to 3 for the extension.
- Reserved characters in names include `\ / : * ? " < > |`.

## Comparisons and differences
| COPY | XCOPY |
| --- | --- |
| Copies files | Copies files and folder trees |
| Internal | External |

| DEL | RD |
| --- | --- |
| Deletes files | Removes an empty folder |

## Practical example
```
C:\>md school
C:\>cd school
C:\school>copy con note.txt
Hello class
^Z
        1 file(s) copied.
C:\school>type note.txt
Hello class
```
`copy con` creates a file from the keyboard. Press **Ctrl + Z** or **F6** to finish.

## Important exam points
- `cd ..` goes up one level; `cd \` goes to the root.
- `dir /w` wide list, `dir /p` page by page, `dir /s` includes subfolders.
- `ren old.txt new.txt` renames. `del *.tmp` deletes all files ending in .tmp.
- `>` writes output to a file, `>>` appends, `|` sends output to another command.
- `help` or `command /?` shows usage.

## Commonly confused
- **md / mkdir** create; **rd / rmdir** remove; **cd / chdir** change folder.
- `*.*` means all files with any name and extension.
- `?at.txt` matches `cat.txt` and `bat.txt`, but not `flat.txt`.
- **VER** shows the OS version; **VOL** shows the disk label.
- **FORMAT** erases a drive. **CHKDSK** checks it.

## Quick revision
1. DOS is a command line, single-user system.
2. DIR, CD, COPY, DEL, CLS are internal.
3. FORMAT, CHKDSK, XCOPY, ATTRIB are external.
4. `*` many characters, `?` one character.
5. 8.3 file naming.
6. Batch files end in .BAT.
7. `copy con` creates a small text file.

## Practice questions
**Q1 (Easy).** Which is an internal DOS command?
- A) FORMAT  B) CHKDSK  C) CLS  D) XCOPY
- **Answer: C.**

**Q2 (Easy).** In a batch file, which command prints a message on the screen?
- A) ECHO  B) TREE  C) VOL  D) VER
- **Answer: A.**

**Q3 (Medium).** `del ?a*.txt` deletes text files whose:
- A) name starts with a  B) second character is a  C) name ends with a  D) name contains no a
- **Answer: B.**

**Q4 (Medium).** Which appends the folder listing to an existing file?
- A) `dir > list.txt`  B) `dir | list.txt`  C) `dir < list.txt`  D) `dir >> list.txt`
- **Answer: D.**

**Q5 (Medium).** You are in `C:\A\B` and type `cd ..`. You are now in:
- A) `C:\`  B) `C:\A`  C) `C:\A\B`  D) `C:\B`
- **Answer: B.**

**Q6 (Hard).** Which name is valid under the 8.3 rule?
- A) result2026a.txt  B) my:file.doc  C) marks25.dat  D) a.html
- **Answer: C.** `.html` has four characters.

## Sources
- DGT COPA CTS 3.0, page 15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Windows commands reference (Microsoft Learn): https://learn.microsoft.com/windows-server/administration/windows-commands/windows-commands
- Internal/external grouping and 8.3 naming refer to classic MS-DOS.$n$),
    ('os-hardware', 'hardware', 'Computer hardware basics: exam notes', $n$## Concept explanation
**Hardware** is the physical part of a computer; **software** is the instructions it runs. Data goes in, is processed, is stored and comes out: the **IPO cycle**.

```
 Input → CPU (ALU + Control unit + Registers) → Output
                     ↕
          RAM (working)  ↔  Storage (permanent)
```

## Important definitions
- **CPU**: central processing unit, carries out instructions.
- **Motherboard**: main circuit board joining all parts.
- **RAM**: working memory, lost when power is off.
- **ROM**: non-volatile memory holding firmware.
- **SMPS**: switched mode power supply, converts mains AC to low DC voltages.
- **BIOS/UEFI**: firmware that starts the computer.

## Important facts for the exam
| Unit | Size |
| --- | --- |
| Nibble | 4 bits |
| Byte | 8 bits |
| KB | 1024 bytes |
| MB | 1024 KB |
| GB | 1024 MB |
| TB | 1024 GB |

- Speed order, fastest first: **registers, cache, RAM, SSD, hard disk**.
- **Input**: keyboard, mouse, scanner, microphone, OMR, MICR, barcode reader.
- **Output**: monitor, printer, speaker, plotter, projector.
- **POST** (power on self test) checks hardware at start-up.
- The **CMOS battery** keeps the clock and settings.

## Comparisons and differences
| RAM | ROM |
| --- | --- |
| Volatile | Non-volatile |
| Read and write | Mainly read |
| Holds running programs | Holds start-up firmware |

| HDD | SSD |
| --- | --- |
| Spinning platters | Flash memory |
| Slower, cheaper per GB | Faster, no moving parts |

| Impact printer | Non-impact printer |
| --- | --- |
| Dot matrix | Inkjet, laser |

## Practical example
A PC shows the wrong date after every power cut. The CMOS battery is weak. Replace it and set the date again in BIOS setup.

## Important exam points
- The **ALU** does arithmetic and logic; the **control unit** directs operations.
- **Primary memory**: RAM and ROM. **Secondary**: HDD, SSD, optical disc, pen drive.
- Electrical fire: use a **CO2** extinguisher, never water.
- **PASS**: pull, aim, squeeze, sweep.
- Wear an anti-static wrist strap when handling components.

## Commonly confused
- **Memory vs storage**: RAM is temporary; disk is permanent.
- **Cache vs virtual memory**: fast memory near the CPU versus disk space used as extra RAM.
- **Firmware vs software**: firmware is stored in the device itself.
- **Plotter vs printer**: a plotter draws large line drawings.
- **Touch screen**: both input and output.

## Quick revision
1. Input, process, output, storage.
2. ALU plus control unit plus registers make the CPU.
3. RAM volatile, ROM non-volatile.
4. 1 byte is 8 bits; 1 KB is 1024 bytes.
5. Registers are the fastest storage.
6. POST runs at start-up.
7. CO2 for electrical fires.

## Practice questions
**Q1 (Easy).** How many nibbles are in 2 bytes?
- A) 2  B) 8  C) 4  D) 16
- **Answer: C.**

**Q2 (Medium).** Which lists memory from fastest to slowest?
- A) Cache, registers, RAM, HDD  B) Registers, cache, RAM, HDD  C) RAM, cache, registers, HDD  D) Registers, RAM, cache, HDD
- **Answer: B.**

**Q3 (Easy).** Which is a secondary storage device?
- A) RAM  B) Cache  C) Register  D) SSD
- **Answer: D.**

**Q4 (Medium).** How many MB are in 3 GB?
- A) 3072  B) 3000  C) 1024  D) 3024
- **Answer: A.** 3 × 1024.

**Q5 (Medium).** A bank reads the special numbers printed on cheques using:
- A) OMR  B) MICR  C) Barcode reader  D) Plotter
- **Answer: B.**

**Q6 (Hard).** Which part of the CPU decides which operation happens next?
- A) ALU  B) Cache  C) Control unit  D) SMPS
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 14-15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Units use the binary convention common in exams (1 KB = 1024 bytes).$n$),
    ('os-hardware', 'linux', 'Linux: exam notes', $n$## Concept explanation
**Linux** is a free, open-source, Unix-like operating system kernel, first released by **Linus Torvalds in 1991**. A **distribution** packages the kernel with tools, for example Ubuntu, Debian and Fedora. You work through a desktop or a **shell** such as bash.

```
 /                 root of the file system
 ├── home          users' folders
 ├── etc           configuration files
 ├── bin           essential programs
 ├── var           logs and changing data
 ├── tmp           temporary files
 └── root          home of the administrator
```

## Important definitions
- **Open source**: source code may be read, changed and shared under its licence.
- **Root**: the administrator account. `sudo` runs one command with higher rights.
- **Process**: a running program, identified by a **PID**.
- **Permissions**: read (r = 4), write (w = 2), execute (x = 1) for **owner, group, others**.

## Important facts for the exam
| Command | Purpose |
| --- | --- |
| `ls -la` | List all files in detail |
| `pwd` | Current folder |
| `cd`, `mkdir`, `rmdir` | Change, create, remove folder |
| `cp`, `mv`, `rm` | Copy, move or rename, delete |
| `cat`, `less`, `head`, `tail` | View files |
| `grep` | Search text |
| `find` | Search for files |
| `chmod`, `chown` | Change permissions, owner |
| `ps`, `top`, `kill` | Processes |
| `passwd` | Change password |
| `man` | Manual page |
| `sudo apt install` | Install software (Debian, Ubuntu) |

## Comparisons and differences
| Linux | Windows |
| --- | --- |
| Open source | Proprietary |
| Paths use `/` | Paths use `\` |
| File names are case-sensitive | Usually not case-sensitive |
| One tree from `/` | Drive letters such as C: |

## Practical example
Reading `-rwxr-xr--`:
```
 -     rwx      r-x      r--
 file  owner    group    others
       4+2+1=7  4+1=5    4
```
This is `chmod 754 file`.

## Important exam points
- Hidden files start with a dot, for example `.bashrc`.
- `.` is the current folder, `..` the parent, `~` your home.
- `rm -r` removes a folder and its contents. There is no Recycle Bin on the command line.
- `>` overwrites, `>>` appends, `|` pipes.
- `d` at the start of a permission string means directory.

## Commonly confused
- **`/` vs `/root`**: top of the tree versus the administrator's home.
- **`cd` alone**: goes to your home folder.
- **`mv`**: also renames.
- **`chmod` vs `chown`**: permissions versus owner.
- **Kernel vs shell**: controls hardware versus reads your commands.

## Quick revision
1. Linus Torvalds, 1991.
2. `/` is the root directory.
3. r = 4, w = 2, x = 1.
4. Names are case-sensitive.
5. `man` for help, `grep` to search text.
6. `ps` and `top` show processes.
7. `sudo` gives higher rights for a command.

## Practice questions
**Q1 (Easy).** Which command prints the current folder?
- A) cd  B) pwd  C) ls  D) man
- **Answer: B.**

**Q2 (Medium).** `chmod 640 notes.txt` gives the group:
- A) read and write  B) no access  C) read only  D) execute only
- **Answer: C.** The middle digit 4 is read.

**Q3 (Medium).** Which shows lines containing "error" in log.txt?
- A) `grep error log.txt`  B) `find error log.txt`  C) `cat -error log.txt`  D) `ps error log.txt`
- **Answer: A.**

**Q4 (Medium).** `Data.txt` and `data.txt` in one Linux folder are:
- A) the same file  B) not allowed  C) both hidden  D) two different files
- **Answer: D.**

**Q5 (Easy).** To read the built-in help for the `ls` command, type:
- A) ls man  B) man ls  C) help-ls  D) cat ls
- **Answer: B.**

**Q6 (Hard).** The numeric form of `rwxr-x---` is:
- A) 754  B) 640  C) 750  D) 705
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, page 15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Linux manual pages: https://man7.org/linux/man-pages/
- Filesystem Hierarchy Standard: https://refspecs.linuxfoundation.org/fhs.shtml$n$),
    ('os-hardware', 'powershell', 'PowerShell: exam notes', $n$## Concept explanation
**PowerShell** is Microsoft's command line shell and scripting language. Unlike Command Prompt, which passes plain text, PowerShell passes **objects** with properties from one command to the next.

Its commands are called **cmdlets** and are named **Verb-Noun**.

```
 Get-Process | Sort-Object CPU -Descending | Select-Object -First 5
 ──────────    ─────────────────────────    ─────────────────────
 get objects        sort them                  keep five
```

## Important definitions
- **Cmdlet**: a built-in PowerShell command such as `Get-Date`.
- **Pipeline** (`|`): sends output objects to the next command.
- **Alias**: a short name for a cmdlet.
- **Variable**: starts with `$`, for example `$name = "Ravi"`.
- **Script file**: extension **.ps1**.
- **Execution policy**: a setting that controls whether scripts may run.

## Important facts for the exam
| Cmdlet | Purpose | Alias |
| --- | --- | --- |
| Get-ChildItem | List files and folders | dir, ls, gci |
| Set-Location | Change folder | cd, sl |
| Get-Location | Show current folder | pwd, gl |
| Get-Content | Show file contents | type, cat, gc |
| Copy-Item | Copy | copy, cp |
| Move-Item | Move | move, mv |
| Remove-Item | Delete | del, rm |
| New-Item | Create file or folder | ni |
| Clear-Host | Clear screen | cls, clear |
| Get-Help | Help for a command | help |

- `ls`, `cat`, `cp`, `mv`, `rm` are aliases in **Windows** PowerShell; on Linux and macOS these names run the system's own programs.

## Comparisons and differences
| Command Prompt | PowerShell |
| --- | --- |
| Text output | Object output |
| Batch files .bat | Scripts .ps1 |
| Few built-in commands | Cmdlets, .NET access |

## Practical example
```
PS C:\> New-Item -ItemType Directory -Name lab
PS C:\> Set-Location lab
PS C:\lab> Set-Content a.txt "Hello"
PS C:\lab> Get-Content a.txt
Hello
```

## Important exam points
- `Get-Command` lists available commands. `Get-Member` shows an object's properties and methods.
- `Get-Process` lists processes; `Stop-Process` ends one. `Get-Service` lists services.
- Comparison operators: `-eq`, `-ne`, `-gt`, `-lt`, `-ge`, `-le`. PowerShell does not use `==`.
- `#` starts a comment.
- PowerShell is **not case-sensitive** for command names.

## Commonly confused
- **Get-Help vs Get-Command**: explains one command versus finds commands.
- **Set-Content vs Add-Content**: overwrite versus append.
- `>` in PowerShell redirects output; it does not mean "greater than". Use `-gt`.

## Quick revision
1. Cmdlets are Verb-Noun.
2. The pipeline carries objects.
3. Scripts end in .ps1.
4. Get-ChildItem lists; Set-Location changes folder.
5. Get-Help explains; Get-Member inspects.
6. Use -eq and -gt for comparison.
7. Execution policy controls scripts.

## Practice questions
**Q1 (Easy).** PowerShell script files use the extension:
- A) .bat  B) .sh  C) .exe  D) .ps1
- **Answer: D.**

**Q2 (Easy).** Which follows the cmdlet naming style?
- A) Get-Service  B) ServiceGet  C) get_service  D) ListService.exe
- **Answer: A.**

**Q3 (Medium).** Which cmdlet shows the properties of objects in the pipeline?
- A) Get-Help  B) Get-Member  C) Get-Content  D) Get-Location
- **Answer: B.**

**Q4 (Medium).** Which tests whether `$x` equals 5?
- A) `$x == 5`  B) `$x = 5`  C) `$x -eq 5`  D) `$x equals 5`
- **Answer: C.** `=` assigns a value.

**Q5 (Medium).** To add a line to a file without erasing it, use:
- A) Set-Content  B) New-Item  C) Clear-Content  D) Add-Content
- **Answer: D.**

**Q6 (Hard).** What passes through the PowerShell pipeline?
- A) Objects  B) Only plain text  C) Only file names  D) Only numbers
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, page 15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- PowerShell documentation (Microsoft Learn): https://learn.microsoft.com/powershell/scripting/overview
- About aliases: https://learn.microsoft.com/powershell/module/microsoft.powershell.core/about/about_aliases$n$),
    ('os-hardware', 'windows', 'Windows operating system: exam notes', $n$## Concept explanation
An **operating system (OS)** is the software that manages hardware and lets programs run. Without it you cannot open files or applications. **Windows** is Microsoft's OS with a graphical interface: windows, icons, menus and pointer.

```
 User → Applications → Operating system → Hardware
```

## Important definitions
- **Kernel**: the core of an OS that controls CPU, memory and devices.
- **GUI**: graphical user interface. **CLI**: command line interface.
- **File system**: the way files are stored on a disk. Windows uses **NTFS**; **FAT32** and **exFAT** are common on removable drives.
- **Driver**: software that lets the OS use a device.
- **Booting**: starting the computer and loading the OS.

## Important facts for the exam
- Main jobs of an OS: process, memory, file, device and security management.
- Parts of the screen: Desktop, Taskbar, Start button, icons, notification area.
- Deleted files from the hard disk go to the **Recycle Bin**. **Shift + Delete** skips it.
- FAT32 cannot store a single file of **4 GB** or more.
- **Task Manager** shows running programs. **Control Panel** and **Settings** change configuration.
- **Cold boot**: starting from power off. **Warm boot**: restarting.

```
 Power on → POST → BIOS/UEFI → boot loader → Windows kernel → sign in
```

## Comparisons and differences
| System software | Application software |
| --- | --- |
| Runs the computer (OS, drivers) | Does a user task (Word, browser) |

| Shut down | Restart | Sleep | Hibernate |
| --- | --- | --- | --- |
| Powers off | Off then on | State kept in RAM, low power | State saved to disk, then off |

## Practical example
A program stops responding. Press **Ctrl + Shift + Esc**, select the program in Task Manager and choose **End task**. Other programs keep running.

## Important exam points
| Shortcut | Action |
| --- | --- |
| Windows + E | File Explorer |
| Windows + D | Show desktop |
| Windows + L | Lock the computer |
| Windows + R | Run box |
| Alt + Tab | Switch windows |
| Alt + F4 | Close the active window |
| F2 | Rename |
| Ctrl + Shift + N | New folder in File Explorer |

## Commonly confused
- **File vs folder**: a file holds data; a folder holds files and folders.
- **Copy vs cut**: copy keeps the original; cut moves it.
- **Sleep vs hibernate**: RAM versus disk.
- **Delete from a USB drive**: it normally bypasses the Recycle Bin.
- **Open source**: Linux is open source; Windows is proprietary.

## Quick revision
1. OS manages hardware and runs programs.
2. Windows is a GUI operating system.
3. NTFS is the default for Windows system drives.
4. FAT32 file limit is just under 4 GB.
5. Shift + Delete skips the Recycle Bin.
6. Windows + L locks; Windows + E opens File Explorer.
7. Cold boot from off; warm boot is restart.

## Practice questions
**Q1 (Easy).** Which is system software?
- A) Spreadsheet  B) Web browser  C) Operating system  D) Game
- **Answer: C.**

**Q2 (Easy).** Which key renames a selected file?
- A) F2  B) F5  C) F1  D) F12
- **Answer: A.**

**Q3 (Medium).** A 6 GB video will not copy to a pen drive with free space. The likely file system is:
- A) NTFS  B) FAT32  C) exFAT  D) ext4
- **Answer: B.**

**Q4 (Medium).** Which saves the session to disk and powers the PC off?
- A) Sleep  B) Lock  C) Restart  D) Hibernate
- **Answer: D.**

**Q5 (Medium).** Which opens Task Manager directly?
- A) Ctrl + Shift + Esc  B) Alt + Tab  C) Windows + D  D) Ctrl + Esc
- **Answer: A.** Ctrl + Esc opens the Start menu.

**Q6 (Hard).** Which is NOT a core job of an operating system?
- A) Memory management  B) Writing your report's content  C) Device management  D) Process scheduling
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 14-15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Keyboard shortcuts in Windows (Microsoft Support): https://support.microsoft.com/windows
- File systems (Microsoft Learn): https://learn.microsoft.com/windows/win32/fileio/filesystem-functionality-comparison$n$),
    ('spreadsheets', 'advanced', 'Advanced spreadsheet tools: exam notes', $n$## Concept explanation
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
- Excel help (Microsoft Support): https://support.microsoft.com/excel$n$),
    ('spreadsheets', 'basic-formulas', 'Spreadsheet basics and formulas: exam notes', $n$## Concept explanation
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
- Excel functions (Microsoft Support): https://support.microsoft.com/excel$n$),
    ('spreadsheets', 'power-query', 'Power Query and Power BI: exam notes', $n$## Concept explanation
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
- DAX reference: https://learn.microsoft.com/dax/$n$),
    ('word-ppt', 'presentations', 'Presentations: exam notes', $n$## Concept explanation
A **presentation program** shows information as **slides**. **Microsoft PowerPoint** and **Impress** (OpenOffice, LibreOffice) are common. A good slide has few words, readable text and pictures that help.

```
 Presentation
   └── Slides
         └── Layout: placeholders for title, text, picture, chart
```

## Important definitions
- **Slide layout**: arrangement of placeholders on a slide.
- **Theme**: matching colours, fonts and effects.
- **Slide master**: controls the design of all slides that use it.
- **Transition**: effect when moving from one slide to the next.
- **Animation**: effect on an object inside a slide.
- **Speaker notes**: text for the presenter, not shown to the audience.

## Important facts for the exam
| Extension | Meaning |
| --- | --- |
| .pptx | Presentation |
| .ppsx | Opens directly as a slide show |
| .potx | Template |
| .odp | OpenDocument presentation |

| Key | Action |
| --- | --- |
| Ctrl + M | New slide |
| F5 | Start show from the first slide |
| Shift + F5 | Start from the current slide |
| Esc | End the show |
| B / W during a show | Black / white screen |

| Image format | Feature |
| --- | --- |
| JPEG | Small photos, lossy |
| PNG | Lossless, supports transparency |
| GIF | 256 colours, simple animation |
| BMP | Uncompressed, large |

## Comparisons and differences
| Transition | Animation |
| --- | --- |
| Between slides | On text or objects |

| Normal view | Slide Sorter view |
| --- | --- |
| Edit one slide | Reorder many thumbnails |

## Practical example
To put a school logo on every slide, open **View → Slide Master**, insert the logo on the top master, then close the master view.

## Important exam points
- **Handouts** print several slides on one page.
- **Presenter View** shows notes and the next slide to the speaker only.
- **Hide Slide** keeps a slide in the file but skips it in the show.
- **SmartArt** turns lists into diagrams.
- A password can protect a presentation.

## Commonly confused
- **Theme vs template**: colours and fonts versus a reusable starting file.
- **Duplicate vs New slide**: copy of the current slide versus an empty layout.
- **Layout vs master**: one slide's arrangement versus the design that controls many.

## Quick revision
1. Ctrl + M adds a slide.
2. F5 starts from the beginning.
3. Shift + F5 starts from the current slide.
4. Slide master changes all slides.
5. Transition between slides; animation within.
6. PNG supports transparency.
7. .ppsx opens as a show.

## Practice questions
**Q1 (Easy).** Which key starts a slide show from the first slide?
- A) F1  B) F12  C) F5  D) F7
- **Answer: C.**

**Q2 (Medium).** To change the title font on all 40 slides at once, use:
- A) Slide Master  B) Slide Sorter  C) Notes Page  D) Hide Slide
- **Answer: A.**

**Q3 (Easy).** An effect applied while one slide replaces another is a:
- A) Animation  B) Theme  C) Layout  D) Transition
- **Answer: D.**

**Q4 (Medium).** Which image format keeps a transparent background without loss?
- A) JPEG  B) PNG  C) BMP only  D) TXT
- **Answer: B.**

**Q5 (Medium).** During a show, pressing B:
- A) Makes text bold  B) Goes back a slide  C) Blackens the screen  D) Ends the show
- **Answer: C.**

**Q6 (Hard).** A file that should open straight into the show is saved as:
- A) .potx  B) .ppsx  C) .pptx  D) .png
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 20-24: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Microsoft PowerPoint help: https://support.microsoft.com/powerpoint$n$),
    ('word-ppt', 'word', 'MS Word: exam notes', $n$## Concept explanation
A **word processor** is used to type, edit, format, save and print documents. **Microsoft Word** is part of MS Office; **LibreOffice Writer** and **OpenOffice Writer** are free alternatives.

```
 Ribbon tabs: Home | Insert | Layout | References | Mailings | Review | View
```

## Important definitions
- **Formatting**: changing how text looks (font, size, colour, alignment).
- **Template**: ready-made layout used to start new documents.
- **Mail merge**: one letter produced for many recipients from a data list.
- **Macro**: recorded steps replayed with one command.
- **Header / footer**: text repeated at the top or bottom of pages.
- **Digital signature**: cryptographic proof of who signed and that the file was not changed.

## Important facts for the exam
| Extension | Meaning |
| --- | --- |
| .docx | Word document |
| .doc | Word 97–2003 document |
| .dotx | Word template |
| .docm | Macro-enabled document |

| Shortcut | Action |
| --- | --- |
| Ctrl + N / O / S | New / open / save |
| F12 | Save As |
| Ctrl + P | Print |
| Ctrl + F / H | Find / replace |
| Ctrl + B / I / U | Bold / italic / underline |
| Ctrl + L / E / R / J | Left / centre / right / justify |
| Ctrl + Enter | Page break |
| Ctrl + K | Hyperlink |
| Shift + F3 | Change case |
| F7 | Spelling and grammar |

## Comparisons and differences
| Footnote | Endnote |
| --- | --- |
| Bottom of the same page | End of the document or section |

| Portrait | Landscape |
| --- | --- |
| Taller than wide | Wider than tall |

## Practical example
Mail merge in four steps:
1. Write the main letter.
2. Choose the recipient list (for example an Excel sheet of names).
3. Insert merge fields such as Name and City.
4. Preview, then finish and print or email.

## Important exam points
- **Format Painter** copies formatting. Double-click it to apply many times.
- **Track Changes** (Review tab) records edits for others to accept or reject.
- **Table of Contents** is built from heading styles.
- A **section break** allows different orientation, margins or headers in one file.
- **Watermark** is faint text or a picture behind the page text.

## Commonly confused
- **Save vs Save As**: same file versus a new name or format.
- **Page break vs section break**: new page only versus new settings.
- **Indent vs margin**: one paragraph versus the whole page.
- **Superscript vs subscript**: x² is superscript; H₂O uses subscript.

## Quick revision
1. .docx is the default format.
2. Ctrl + H replaces.
3. Ctrl + J justifies.
4. Mail merge needs a main document and a data source.
5. Format Painter copies formatting.
6. Styles build the table of contents.
7. F12 opens Save As.

## Practice questions
**Q1 (Easy).** Which extension is a Word template?
- A) .docx  B) .dotx  C) .docm  D) .txt
- **Answer: B.**

**Q2 (Easy).** To send the same invitation with different names to 200 people, use:
- A) Macro  B) Watermark  C) Mail merge  D) Track Changes
- **Answer: C.**

**Q3 (Medium).** One page must be landscape while the rest are portrait. Insert:
- A) Section breaks  B) Page breaks only  C) A footer  D) A column break
- **Answer: A.**

**Q4 (Medium).** Ctrl + E does what?
- A) Opens a file  B) Exits Word  C) Aligns right  D) Centres the paragraph
- **Answer: D.**

**Q5 (Medium).** To reuse one heading's formatting on several others, you can:
- A) Press F7  B) Double-click Format Painter  C) Use Ctrl + K  D) Insert endnotes
- **Answer: B.**

**Q6 (Hard).** Which is produced automatically from heading styles?
- A) Watermark  B) Header  C) Table of contents  D) Mail merge list
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 16-20: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Microsoft Word help: https://support.microsoft.com/word$n$)
  ) as t(subject_slug, topic_slug, title, body) loop
    select t.id into v_topic from topics t join subjects s on s.id = t.subject_id
      where s.slug = r.subject_slug and t.slug = r.topic_slug;
    if v_topic is null then raise exception 'unknown topic % / %', r.subject_slug, r.topic_slug; end if;
    update notes set body = r.body where topic_id = v_topic and title = r.title and official;
    if found then v_upd := v_upd + 1;
    else
      insert into notes (topic_id, title, body, difficulty) values (v_topic, r.title, r.body, 2);
      v_new := v_new + 1;
    end if;
  end loop;
  raise notice 'notes: added %, updated %', v_new, v_upd;
end
$q$;
select s.slug, t.slug as topic, n.title, n.official, n.status, char_length(n.body) as chars
from notes n join topics t on t.id = n.topic_id join subjects s on s.id = t.subject_id
where n.title like '%: exam notes' order by s.slug, t.sort_order;
