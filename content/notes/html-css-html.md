## Concept explanation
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
- MDN HTML reference: https://developer.mozilla.org/docs/Web/HTML
