## Concept explanation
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
- MDN CSS reference: https://developer.mozilla.org/docs/Web/CSS
