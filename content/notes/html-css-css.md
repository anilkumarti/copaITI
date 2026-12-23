> **Exam focus:** About **1 of the 100 questions** is on CSS. The papers asked **the parts of a rule** (selector, property, value), **which style sheet type styles a whole site (external)**, **the id selector (#)** and **the semicolon between declarations**.

## 1. Understand the topic
**CSS** = **Cascading Style Sheets**. HTML gives the structure; CSS sets the **look**: colours, fonts, sizes, spacing and layout. One CSS file can style hundreds of pages.

- "Cascading" means that when several rules apply to one element, a fixed order decides which one wins.
- CSS files are saved as **.css**. The current standard is often called **CSS3**.

## 2. Parts of a CSS rule
```
 p   { color : blue ; font-size : 16px ; }
 │       │       │   │
 selector property value  semicolon ends a declaration
        └──── declaration ────┘
        └───────── declaration block (inside { }) ─────────┘
```

| Part | Meaning |
| --- | --- |
| **Selector** | Picks the elements to style (`p`, `.box`, `#menu`) |
| **Property** | What to change (`color`, `margin`) |
| **Value** | The setting (`blue`, `10px`) |
| **Colon (:)** | Joins a property to its value |
| **Semicolon (;)** | Separates one declaration from the next |
| **Curly brackets { }** | Hold the declaration block |
| Comment | `/* like this */` |

## 3. Three ways to add CSS
| Type | Where | Example | Best for |
| --- | --- | --- | --- |
| **Inline** | `style` attribute on one tag | `<p style="color:red">` | One element only |
| **Internal (embedded)** | `<style>` tag in `<head>` | `<style> p {color:red} </style>` | One page |
| **External** | A separate **.css** file linked with `<link>` | `<link rel="stylesheet" href="site.css">` | **A whole website**: one change updates every page |

**Which wins (priority):** inline > internal and external (whichever comes later) > browser default. `!important` beats all normal rules.

## 4. Selectors
| Selector | Picks | Example |
| --- | --- | --- |
| Element (type) | All tags of that name | `p { }` |
| **Class** | Elements with that class; written with a **dot** | `.note { }` → `class="note"` |
| **Id** | The **one** element with that id; written with a **hash** | `#menu { }` → `id="menu"` |
| Universal | Every element | `* { }` |
| Group | Several selectors at once | `h1, h2, p { }` |
| Descendant | Elements inside another | `div p { }` |
| Pseudo-class | A state | `a:hover { }`, `a:visited { }` |

- An **id** should be used once per page; a **class** can be used on many elements.
- **Specificity**: id is stronger than class, and class is stronger than element.

## 5. Common properties
| Property | Job | Example |
| --- | --- | --- |
| `color` | Text colour | `color: #ff0000;` |
| `background-color` | Background colour | `background-color: yellow;` |
| `font-family` | Typeface | `font-family: Arial, sans-serif;` |
| `font-size` | Text size | `font-size: 16px;` |
| `font-weight` | Bold | `font-weight: bold;` |
| `text-align` | left, right, center, justify | `text-align: center;` |
| `text-decoration` | underline, none | `text-decoration: none;` (removes link underline) |
| `border` | Width, style, colour | `border: 1px solid black;` |
| `margin` | Space **outside** the border | `margin: 10px;` |
| `padding` | Space **inside** the border | `padding: 10px;` |
| `width`, `height` | Size | `width: 50%;` |
| `display` | block, inline, none, flex, grid | `display: none;` hides it |

**Colours** can be written as a name (`red`), hex (`#FF0000`), `rgb(255, 0, 0)` or `rgba()` with transparency. Hex `#000000` is black and `#FFFFFF` is white.

**Units:** `px` (pixels), `%` (of the parent), `em` (of the parent font size), `rem` (of the root font size).

## 6. The box model
```
 ┌──────────── margin ────────────┐
 │ ┌────────── border ──────────┐ │
 │ │ ┌──────── padding ───────┐ │ │
 │ │ │        content         │ │ │
 │ │ └────────────────────────┘ │ │
 │ └────────────────────────────┘ │
 └────────────────────────────────┘
```

- Order from inside: **content → padding → border → margin**.
- `margin: 10px 20px 30px 40px;` sets **top, right, bottom, left** (clockwise).

## 7. Asked in past papers
- In `p { color: blue; }`, **p is the selector**, color is the property and blue is the value.
- One CSS file that styles all pages of a site is an **external** style sheet.
- **`#menu`** selects an element by its **id**.
- A **semicolon** separates two declarations.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **# vs .** | Id vs class |
| **Margin vs padding** | Outside the border vs inside the border |
| **Inline vs internal vs external** | One tag vs `<style>` in one page vs a .css file for the whole site |
| **Colon vs semicolon** | Property to value vs between declarations |
| **`color` vs `background-color`** | Text vs behind the text |
| **`display: none` vs `visibility: hidden`** | Removed with its space vs invisible but keeps its space |

> **Trap:** The tag that links a CSS file is `<link>`, not `<a>` and not `<style>`. `<style>` holds CSS written inside the page.

## 9. Memory aids
- **"Hash for ID, Dot for class"**: `#` is like a number tag on one person; `.` is a group.
- **"SPV"**: Selector, Property, Value.
- **"TRouBLe"**: Top, Right, Bottom, Left for margin and padding.
- **"Margin = Moat outside the wall, Padding = Pillow inside."**

## 10. One-minute revision
1. CSS = Cascading Style Sheets; files end in .css.
2. Rule: selector { property: value; }.
3. Inline (style attribute), internal (`<style>`), external (.css file with `<link>`).
4. External styles a whole site.
5. `.class`, `#id`, `*` all, `h1, h2` group.
6. Inline beats internal and external; `!important` beats all.
7. Box model: content, padding, border, margin.
8. Margin order: top, right, bottom, left.
9. `display: none` hides an element.
10. Comments: `/* */`.

## 11. Practice questions
**Q1 (Easy).** What does CSS stand for?
- A) Computer Style Sheets  B) Cascading Style Sheets  C) Creative Style System  D) Colourful Style Sheets
- **Answer: B.**

**Q2 (Easy).** In `h1 { color: green; }`, what is h1 called?
- A) Property  B) Value  C) Selector  D) Declaration
- **Answer: C.**

**Q3 (Easy).** Which selector picks an element with `id="menu"`?
- A) .menu  B) #menu  C) *menu  D) menu
- **Answer: B.**

**Q4 (Medium).** Which character separates two declarations in a CSS block?
- A) Colon  B) Comma  C) Semicolon  D) Full stop
- **Answer: C.**

**Q5 (Medium).** One CSS file sets the look of all 40 pages of a site. It is a:
- A) Inline style  B) Internal style sheet  C) External style sheet  D) Embedded script
- **Answer: C.**

**Q6 (Medium).** Which property adds space inside an element's border?
- A) margin  B) padding  C) spacing  D) border-width
- **Answer: B.**

**Q7 (Medium).** Which HTML tag links an external CSS file?
- A) `<style>`  B) `<css>`  C) `<link>`  D) `<a>`
- **Answer: C.**

**Q8 (Medium).** How is a comment written in CSS?
- A) `<!-- -->`  B) `//`  C) `/* */`  D) `#`
- **Answer: C.**

**Q9 (Hard).** An element has an inline style and an external rule that set different colours. Which wins?
- A) The external rule  B) The inline style  C) The browser default  D) Neither
- **Answer: B.** Inline styles are the most specific, unless `!important` is used.

**Q10 (Hard).** `margin: 5px 10px 15px 20px;` sets the left margin to:
- A) 5px  B) 10px  C) 15px  D) 20px
- **Answer: D.** The order is top, right, bottom, left.

## Sources
- MDN CSS reference: https://developer.mozilla.org/en-US/docs/Web/CSS
- DGT COPA CTS 3.0 (web design module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
