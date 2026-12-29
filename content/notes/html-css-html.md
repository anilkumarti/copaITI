> **Exam focus:** About **2 to 3 of the 100 questions** come from HTML and web pages. The 2022 and 2024 papers asked **which tag does a job** (`<a>`, `<br>`, `<dl>`), **heading levels (6)**, **closing tags**, **what the H in HTML stands for**, and also **XML** and **PHP** basics (the `$` sign, `<?php`, `echo`, where PHP runs).

## 1. Understand the topic
A web page is built from three layers:

```
 HTML  → structure   (headings, paragraphs, lists, links, tables, forms)
 CSS   → look        (colours, fonts, spacing, layout)
 JavaScript → behaviour (clicks, checks, changing the page)
```

- **HTML** = **HyperText Markup Language**. It is a **markup** language, not a programming language.
- **HTTP** = **HyperText Transfer Protocol**: the rule set that carries pages from a **web server** to the **browser**. The H in both is **Hyper**.
- HTML was created by **Tim Berners-Lee** (1991). The current version is **HTML5**.
- HTML files are saved as **.html** or **.htm**. They are plain text, so Notepad can write them.
- A **web server** (Apache, Nginx, IIS) receives requests from browsers and sends pages back.

## 2. Tags, elements and attributes
```
 <p class="note">Hello</p>
 └┬┘ └────┬─────┘ └─┬─┘└─┬┘
 start  attribute  content  end tag
```

- A **tag** is written in angle brackets: `<p>`.
- A **closing tag** has a **forward slash**: `</p>`.
- **Element** = start tag + content + end tag.
- An **attribute** gives extra information and sits inside the **start tag**: `name="value"`.
- **Empty (void) tags** have no closing tag: `<br>`, `<hr>`, `<img>`, `<input>`, `<meta>`, `<link>`.
- HTML tags are **not case sensitive** (`<P>` works), but lowercase is the convention.
- A **comment** is written `<!-- comment -->` and is not shown on the page.

## 3. Structure of a page
```
<!DOCTYPE html>
<html>
  <head>
    <title>My page</title>     ← shown on the browser tab
    <meta charset="UTF-8">
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    ...everything you see on the page...
  </body>
</html>
```

| Tag | Job |
| --- | --- |
| `<!DOCTYPE html>` | Tells the browser this is HTML5 (it is not a tag that closes) |
| `<html>` | The root element of the page |
| `<head>` | Information about the page: title, meta, styles, scripts |
| `<title>` | Text on the browser tab and in bookmarks |
| `<body>` | Everything visible on the page |

## 4. Text tags
| Tag | Job |
| --- | --- |
| `<h1>` to `<h6>` | **6 heading levels**; `<h1>` is the largest, `<h6>` the smallest |
| `<p>` | Paragraph |
| `<br>` | **Line break**: moves to the next line without a new paragraph |
| `<hr>` | Horizontal rule (a line across the page) |
| `<b>` / `<strong>` | Bold / important (bold) |
| `<i>` / `<em>` | Italic / emphasis (italic) |
| `<u>` | Underline |
| `<sup>` / `<sub>` | Superscript (x²) / subscript (H₂O) |
| `<pre>` | Preformatted text: keeps spaces and line breaks |
| `<marquee>` | Scrolling text (old, not in HTML5) |
| `&nbsp;` | A non-breaking space (extra spaces are otherwise squeezed into one) |

## 5. Lists
| List | Outer tag | Item tag | Looks like |
| --- | --- | --- | --- |
| **Ordered** | `<ol>` | `<li>` | 1, 2, 3 (or A, a, I, i with `type`) |
| **Unordered** | `<ul>` | `<li>` | Bullets |
| **Definition (description)** | `<dl>` | `<dt>` term, `<dd>` description | Term, then indented meaning |

- `<ol type="A" start="3">` starts at C.

## 6. Links and images
| Tag | Example | Notes |
| --- | --- | --- |
| **`<a>`** (anchor) | `<a href="page.html">Open</a>` | Makes a **hyperlink**; `href` holds the address |
| `target="_blank"` | inside `<a>` | Opens the link in a new tab |
| `<a href="mailto:x@y.com">` | | Opens an email to that address |
| `<a href="#top">` | | Jumps to the element with `id="top"` on the same page |
| **`<img>`** | `<img src="cat.jpg" alt="A cat" width="200">` | `src` = file; **`alt`** = text shown if the image cannot load |
| `<link>` | in `<head>` | Connects a **style sheet**, not a clickable link |

## 7. Tables
| Tag or attribute | Job |
| --- | --- |
| `<table>` | The table |
| `<tr>` | Table **row** |
| `<th>` | Header cell (bold and centred) |
| `<td>` | Data cell |
| `<caption>` | Title of the table |
| `colspan="2"` | A cell spreads across 2 **columns** |
| `rowspan="2"` | A cell spreads down 2 **rows** |
| `border`, `cellpadding`, `cellspacing` | Old attributes for borders and spacing |

## 8. Forms
| Tag | Job |
| --- | --- |
| `<form action="save.php" method="post">` | Holds the inputs; `action` is where data goes |
| `<input type="text">` | One-line text box |
| `type="password"` | Text shown as dots |
| `type="radio"` | Choose **one** option from a group |
| `type="checkbox"` | Choose **many** options |
| `type="submit"` / `type="reset"` | Send / clear the form |
| `<textarea>` | Multi-line text box |
| `<select>` with `<option>` | Drop-down list |
| `<label>` | Text that names an input |

- **GET** puts the data in the URL (visible, short). **POST** sends it inside the request (hidden, for passwords and long data).

## 9. HTML5, XML and PHP
**Static vs dynamic pages:** a **static** page is the same for every visitor (plain HTML files); a **dynamic** page is built by the server each time (PHP, a database), so it can change per user.

**Ways to build a site:**
- **WYSIWYG editors** ("What You See Is What You Get"): design on screen and the code is written for you, e.g. **Adobe Dreamweaver**, **KompoZer**.
- **CMS** (Content Management System): add and edit pages from a browser without coding, e.g. **WordPress** (most used), **Joomla**, **Drupal**.

**New in HTML5:** `<audio>`, `<video>`, `<canvas>`, `<header>`, `<footer>`, `<nav>`, `<section>`, `<article>`, input types `email`, `date`, `number`.

**XML** = **eXtensible Markup Language**
- Stores and **carries data**; HTML **displays** data.
- You **make your own tags**; there are no fixed tags.
- **Tags are case sensitive**; every tag must close; attribute values need quotes.
- An XML document has **exactly one root element**.

**PHP** = **PHP: Hypertext Preprocessor** (first "Personal Home Page")
- A **server-side** scripting language: it **runs on the web server**, which sends plain HTML to the browser.
- Code starts with **`<?php`** and ends with **`?>`**.
- Every variable begins with **`$`**: `$marks = 75;`
- **`echo`** (or `print`) shows text: `echo "Hello";`
- Statements end with a semicolon.

## 10. Asked in past papers
- The structure of a web page is written in **HTML**.
- HTML has **6** heading levels.
- The **`/`** marks a closing tag.
- **`<a>`** makes a hyperlink; **`<br>`** breaks a line; **`<dl>`** makes a definition list.
- The H in HTML and HTTP stands for **Hyper**.
- **Web server** software sends pages to browsers.
- XML = **eXtensible Markup Language**; its tags are **case sensitive**; it has exactly **one root**.
- PHP runs **on the server**, starts with **`<?php`**, its variables begin with **`$`** and **`echo`** prints text.

## 11. Easily confused
| These | The deciding difference |
| --- | --- |
| **`<a>` vs `<link>`** | Clickable hyperlink vs connects a CSS file |
| **`<br>` vs `<p>` vs `<hr>`** | Line break vs new paragraph vs horizontal line |
| **`<th>` vs `<td>` vs `<tr>`** | Header cell vs data cell vs row |
| **colspan vs rowspan** | Across columns vs down rows |
| **`<ol>` vs `<ul>` vs `<dl>`** | Numbered vs bullets vs term and description |
| **radio vs checkbox** | One choice vs many |
| **GET vs POST** | Data in the URL vs hidden in the request |
| **`<head>` vs `<header>`** | Page information (invisible) vs a visible top section |
| **HTML vs XML** | Fixed tags, shows data vs own tags, carries data |
| **`src` vs `href`** | Image or script file vs link address |

> **Trap:** `<title>` appears on the **browser tab**, not on the page itself. The big heading on the page is `<h1>`.

## 12. Memory aids
- **"HTML builds, CSS decorates, JS acts."**
- **"Six heads: h1 big, h6 small."**
- **"O for Order (numbers), U for Unorder (bullets), D for Definition."**
- **"Dollar PHP"**: every PHP variable starts with $.
- **"Table → Row → Data"**: `<table>` → `<tr>` → `<td>`.

## 13. One-minute revision
1. HTML = HyperText Markup Language; HTML5 is current; Tim Berners-Lee.
2. Closing tag has /; `<br>`, `<hr>`, `<img>` have no closing tag.
3. `<title>` is in `<head>`; visible content in `<body>`.
4. h1 to h6: six headings.
5. `<a href>` link; `<img src alt>` image; `<link>` for CSS.
6. `<ol>`, `<ul>`, `<dl>` with `<li>`, `<dt>`, `<dd>`.
7. `<table>`, `<tr>`, `<th>`, `<td>`; colspan and rowspan.
8. Radio = one, checkbox = many; GET shows data in the URL.
9. XML: own tags, case sensitive, one root.
10. PHP: server side, `<?php`, `$` variables, `echo`.

## 14. Practice questions
**Q1 (Easy).** Which tag makes a hyperlink?
- A) `<link>`  B) `<a>`  C) `<href>`  D) `<url>`
- **Answer: B.** `<link>` connects a style sheet.

**Q2 (Easy).** How many heading levels does HTML have?
- A) 3  B) 4  C) 6  D) 8
- **Answer: C.**

**Q3 (Easy).** Which character marks a closing tag?
- A) Backslash  B) Forward slash (/)  C) !  D) #
- **Answer: B.** For example `</p>`.

**Q4 (Medium).** Which tag moves text to the next line without starting a new paragraph?
- A) `<p>`  B) `<hr>`  C) `<br>`  D) `<lb>`
- **Answer: C.**

**Q5 (Medium).** In a definition list, which tag holds the term?
- A) `<dd>`  B) `<dt>`  C) `<li>`  D) `<dl>`
- **Answer: B.** `<dd>` holds the description.

**Q6 (Medium).** Which attribute makes a table cell spread across three columns?
- A) rowspan="3"  B) colspan="3"  C) cols="3"  D) span="3"
- **Answer: B.**

**Q7 (Medium).** Which input type lets the user choose only one option from a group?
- A) checkbox  B) radio  C) select  D) text
- **Answer: B.**

**Q8 (Medium).** Which statement about XML is true?
- A) It has fixed tags  B) Tags are case sensitive  C) Closing tags are optional  D) It can have many root elements
- **Answer: B.**

**Q9 (Hard).** Where does PHP code run?
- A) In the browser  B) On the web server  C) In the database only  D) In the router
- **Answer: B.** The browser receives only the HTML that PHP produces.

**Q10 (Hard).** With which character does every PHP variable begin?
- A) @  B) #  C) $  D) &
- **Answer: C.** For example `$marks = 75;`

## Sources
- MDN HTML reference: https://developer.mozilla.org/en-US/docs/Web/HTML/Element
- PHP manual, basic syntax: https://www.php.net/manual/en/language.basic-syntax.php
- DGT COPA CTS 3.0 (web design module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
