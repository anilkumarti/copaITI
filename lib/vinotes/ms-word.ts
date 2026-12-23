// VInotes chapter: MS Word (syllabus points 34–52: manage, format, tables and lists, references, graphics,
// collaboration, mailings and digital signatures). Notes come from the user's own ChatGPT notes (shared
// 2026-12-24), checked and corrected before adding. Based on Word 2016/2019/2021 and Microsoft 365.
import type { VIQuestion } from './connected-world';

export const MS_WORD = {
  slug: 'ms-word',
  title: 'MS Word',
  addedOn: '2026-12-24',
  topics: ['word-ppt/word'],
  syllabus: [
    '34. Navigate within documents: search, links, Go To, formatting marks and hidden text',
    '35. Format documents: page setup, style sets, headers and footers, page background, watermark',
    '36. Save and share: file formats, document properties, print settings, sharing',
    '37. Inspect documents: hidden and personal info, accessibility, spelling and grammar, compatibility',
    '38. Insert text: find and replace, symbols, special characters, rupee symbol',
    '39. Format text and paragraphs: text effects, Format Painter, spacing, indents, styles, clear formatting',
    '40. Sections: columns; page, section and column breaks; page setup per section',
    '41. Create tables: text to table, table to text, rows and columns',
    '42. Modify tables: sort, cell margins, merge and split, resize, split table, repeat header row',
    '43. Lists: bullets and numbering, custom formats, list levels, restart and continue, start value',
    '44. References: footnotes and endnotes, citation sources, citations',
    '45. Reference tables: table of contents, custom TOC, bibliography',
    '46. Insert illustrations: shapes, pictures, 3D models, SmartArt, screenshots, text boxes',
    '47. Format illustrations: artistic effects, picture styles, remove background, SmartArt, 3D models',
    '48. Text in graphics: text boxes, shapes, SmartArt',
    '49. Modify graphics: position, text wrapping, alt text',
    '50. Comments: add, reply, resolve, delete',
    '51. Track changes: track, review, accept and reject, lock tracking',
    '52. Mailings: envelopes, labels, mailing lists, mail merge; digital signatures',
  ],
  notes: `> **Exam focus:** MS Word carries about **9 marks**. Most asked: **shortcut keys**, **which tab holds which command**, **file extensions (.docx, .docm, .dotx)**, **page / section / column / line breaks**, **footnote vs endnote**, **TOC from Heading styles**, **text wrapping styles**, **Track Changes**, and the **three parts of Mail Merge**.

## 1. Word tabs at a glance
| Tab | Main commands |
| --- | --- |
| **File** (Backstage view) | New, Open, Save, Save As, Print, Share, Export, **Info** (Inspect Document, Check Accessibility, Check Compatibility, Protect Document, Properties), Options |
| **Home** | Clipboard (Cut, Copy, Paste, **Format Painter**), Font, Paragraph, **Styles**, Editing (Find, Replace, Select) |
| **Insert** | Pages (Cover Page, Blank Page, **Page Break**), **Table**, Pictures, Shapes, Icons, **3D Models**, **SmartArt**, Chart, **Screenshot**, Links (**Link**, **Bookmark**, Cross-reference), Comment, **Header, Footer, Page Number**, **Text Box**, WordArt, Drop Cap, **Signature Line**, Date & Time, Object, Equation, **Symbol** |
| **Design** | Themes, **Style Sets**, Colors, Fonts, Paragraph Spacing, Effects, **Watermark, Page Color, Page Borders** |
| **Layout** | **Margins, Orientation, Size, Columns, Breaks**, Line Numbers, Hyphenation, Indent, Spacing, Position, **Wrap Text**, Bring Forward, Send Backward, Align, Group, Rotate |
| **References** | **Table of Contents**, **Footnotes** (Insert Footnote, Insert Endnote), **Citations & Bibliography**, Captions, Index, Table of Authorities |
| **Mailings** | Envelopes, Labels, **Start Mail Merge**, Select Recipients, Insert Merge Field, Preview Results, **Finish & Merge** |
| **Review** | **Spelling & Grammar (Editor)**, Thesaurus, Word Count, **Check Accessibility**, Translate, **New Comment**, **Track Changes**, Accept, Reject, Compare, Protect (Restrict Editing) |
| **View** | Read Mode, **Print Layout** (default), Web Layout, Outline, Draft, **Navigation Pane**, Ruler, Gridlines, Zoom, Split, Macros |

- Contextual tabs appear only when an object is selected: **Table Design** and **Table Layout** (tables), **Picture Format**, **Shape Format**, **SmartArt Design**, **Header & Footer**.
- In older Word (2007–2010) Watermark and Page Color were on the **Page Layout** tab; from Word 2013 they are on **Design**.
- Default font: **Calibri 11** (Word 2007–2021); Microsoft 365 now uses **Aptos 11**.

## 2. Search and navigation (34)
| Command | Shortcut | Does |
| --- | --- | --- |
| **Find** | **Ctrl + F** | Searches and lists results in the **Navigation Pane** |
| Advanced Find | Ctrl + H, then the Find tab | Search with options |
| **Replace** | **Ctrl + H** | Find and replace |
| **Go To** | **Ctrl + G** or **F5** | Jump to a page, line, bookmark… |
| Previous edit location | Shift + F5 | Back to where you last edited |

**Find options (Advanced Find / More >>):**
- **Match case**: same capital and small letters.
- **Find whole words only**: not inside other words.
- **Use wildcards**: patterns such as ? and *.
- **Sounds like**: similar sounding words.
- **Find all word forms**: e.g. run, ran, running.
- **Match prefix / Match suffix**: words starting / ending with the text.
- Ignore punctuation characters; ignore white-space characters.

> **Trap:** Ctrl + F = Find; **Ctrl + H = Replace**; Ctrl + G and F5 = Go To. Find never changes the text.

**Go To can jump to:** page, section, line, bookmark, comment, footnote, endnote, field, table, graphic, equation, object, heading. Example: Ctrl + G, type 10, Enter = page 10.

| Shortcut | Moves to |
| --- | --- |
| **Ctrl + Home / Ctrl + End** | **Start / end of the document** |
| Home / End | Start / end of the line |
| Ctrl + ← / → | Previous / next word |
| Ctrl + ↑ / ↓ | Previous / next paragraph |
| Page Up / Page Down | Up / down one screen |
| Ctrl + Page Up / Page Down | Previous / next page (or browse object) |

## 3. Links, bookmarks and cross-references (34)
A **hyperlink** can go to a web page, an email address, another file or **a place in the same document** (a **bookmark** or a **heading**).

**Bookmark** (Insert → Links → **Bookmark**): select text or place the cursor, type a name, click **Add**.
- Name must **start with a letter**; **no spaces** (use an underscore); up to 40 characters.

**Hyperlink** (Insert → **Link**, or **Ctrl + K**): select text, choose the destination; for an internal link pick **Place in This Document** and then the bookmark or heading.

| Feature | Purpose |
| --- | --- |
| Bookmark | **Marks** a location (the destination) |
| Hyperlink | **Connects** to a location or resource |
| Cross-reference | Refers to a heading, figure, table or bookmark elsewhere in the document, and updates |

> **Remember:** Bookmark = destination; hyperlink = connection.

## 4. Formatting marks and hidden text (34)
**Formatting marks** are non-printing symbols that show the layout. **Show/Hide ¶**: **Ctrl + Shift + 8** (Ctrl + *), or Home → Paragraph → ¶.

| Mark | Means |
| --- | --- |
| **¶** | End of a paragraph (Enter) |
| **·** (raised dot) | Space |
| **→** | Tab |
| **↵** | Manual line break (Shift + Enter) |
| ---- Page Break ---- | Manual page break |
| ==== Section Break ==== | Section break, with its type |
| ° | Non-breaking space |

**Hidden text:** select text → **Ctrl + D** (Font dialog) → tick **Hidden** (shortcut **Ctrl + Shift + H**).
- To see it: File → Options → **Display** → Hidden text, or turn on Show/Hide ¶ (it shows with a dotted underline).
- Hidden text is **not deleted** and **not printed** unless "Print hidden text" is on.

> **Trap:** Formatting marks show spaces, tabs and paragraph marks; hidden text is real text that has been hidden.

## 5. Page setup (35)
**Layout → Page Setup** (dialog launcher opens the Page Setup box with Margins, Paper and Layout tabs).

- **Margins**: blank space at top, bottom, left and right. Presets: **Normal (1 inch all round)**, Narrow (0.5"), Moderate, Wide, **Mirrored** (inside/outside, for books), Custom Margins. **Gutter** = extra space for binding.
- **Orientation**: **Portrait = vertical (tall)**, **Landscape = horizontal (wide)**.
- **Size (paper)**:

| Paper | Size |
| --- | --- |
| **A4** | **210 × 297 mm** (most used in India) |
| A3 | 297 × 420 mm (**twice A4**) |
| A5 | 148 × 210 mm (half of A4) |
| **Letter** | **8.5 × 11 inches** (US default) |
| **Legal** | **8.5 × 14 inches** |

- **Columns**, **Breaks**, **Line Numbers** (numbers beside each line), **Hyphenation** (splits words at line ends: None, Automatic, Manual).
- **Vertical alignment** of text on a page (Top, Center, Justified, Bottom) is in Page Setup → Layout tab.

## 6. Styles and style sets (35)
A **style** is a saved set of formatting with a name: Normal, No Spacing, Title, Subtitle, **Heading 1, Heading 2, Heading 3**, Quote, Intense Quote, Emphasis, Strong.

**Why use styles:** consistent look, saves time, change everything at once, **automatic Table of Contents**, headings appear in the **Navigation Pane**.

| Style type | Applies to |
| --- | --- |
| **Paragraph** | The whole paragraph |
| **Character** | Selected characters only |
| Linked | Works as either |
| Table | Tables |
| List | Lists |

- A **Style Set** (Design tab → Document Formatting gallery) changes the look of all the styles together (fonts, spacing).
- A **Theme** (Design → Themes) changes the colours, fonts and effects of the whole document.

| Shortcut | Style |
| --- | --- |
| **Ctrl + Alt + 1 / 2 / 3** | **Heading 1 / 2 / 3** |
| **Ctrl + Shift + N** | **Normal** |
| Ctrl + Shift + S | Apply Styles pane |

## 7. Headers, footers and page numbers (35)
- **Header** = top margin; **footer** = bottom margin. Used for company name, title, page number, date, author, logo.
- Insert → **Header** / **Footer** → choose a design. Double-click the top or bottom margin to edit; **Close Header and Footer** (or Esc / double-click the body) to leave.
- Insert → **Page Number**: Top of Page, Bottom of Page, Page Margins, Current Position, **Format Page Numbers** (1, 2, 3 / i, ii, iii / start at).

| Option (Header & Footer tab) | Does |
| --- | --- |
| **Different First Page** | Separate header/footer for page 1 (e.g. no number on the cover) |
| **Different Odd & Even Pages** | Separate ones for odd and even pages |
| **Link to Previous** | Same header as the previous section; switch off to make it different |

> **Trap:** Different sections can have different headers only when **Link to Previous is turned off**.

## 8. Page background and watermark (35)
**Design → Page Background**: **Watermark**, **Page Color**, **Page Borders**.

- **Page Color**: background colour of the page (not printed unless the print option for background colours is on).
- **Page Borders** (Borders and Shading box): Setting (None, Box, Shadow, 3-D, Custom), Style, Color, Width, **Art** (picture borders), Apply to (whole document / this section / first page).
- **Watermark**: faint text or picture **behind** the text, e.g. **CONFIDENTIAL, DRAFT, SAMPLE, DO NOT COPY**, a logo.

**Insert a watermark:** Design → Watermark → pick a ready one, or **Custom Watermark**:
- **Text watermark**: language, text, font, size, colour, layout **Diagonal or Horizontal**, **Semitransparent**.
- **Picture watermark**: Select Picture, Scale, **Washout**.
- Remove: Design → Watermark → **Remove Watermark**.
- A watermark actually sits in the header layer, so it shows on every page of the section.

> **Remember:** Design = the overall look. Page Background = Watermark + Page Color + Page Borders.

## 9. File formats and saving (36)
| Extension | Format | Notes |
| --- | --- | --- |
| **.docx** | **Word Document** | **Default since Word 2007**; XML-based, zipped; **no macros** |
| **.doc** | Word 97–2003 Document | Old binary format |
| **.docm** | **Macro-Enabled Document** | Holds **VBA macros** |
| **.dotx** | **Word Template** | Template without macros |
| **.dotm** | Macro-Enabled Template | Template with macros |
| .dot | Word 97–2003 Template | Old template |
| **.rtf** | Rich Text Format | Basic formatting; opens in most word processors |
| **.txt** | Plain Text | No formatting |
| **.pdf** | Portable Document Format | Fixed layout for sharing and printing |
| .xps | XML Paper Specification | Microsoft's fixed-layout format |
| **.odt** | OpenDocument Text | LibreOffice / OpenOffice format |
| .htm / .html | Web Page | Opens in browsers |
| .mht / .mhtml | Single File Web Page | Page and pictures in one file |
| .xml | Word XML Document | Structured data |

**Save As:** File → Save As → Browse → file name → **Save as type** → Save.

| Shortcut | Does |
| --- | --- |
| **Ctrl + S** | Save (first time opens Save As) |
| **F12** | **Save As** |
| Ctrl + N / Ctrl + O / Ctrl + W | New / Open / Close document |
| Ctrl + P (or Ctrl + F2) | Print / Print Preview |

> **Trap:** In Word, **Ctrl + Shift + S** opens the **Apply Styles** pane, not Save As. Use **F12** for Save As.

## 10. Document properties (36)
**Properties** are **metadata**: information **about** the document, not its content.
- Examples: Title, Subject, **Author**, Manager, Company, Category, **Keywords (Tags)**, Comments, Status, created date, modified date, size, word count.
- Where: **File → Info** → Properties (right side) → **Advanced Properties** (Summary, Statistics, Custom tabs).

| Type | Examples |
| --- | --- |
| Standard | Title, author, subject, keywords |
| Automatically updated | File size, created, modified, pages, words |
| Custom | Your own fields (e.g. Department) |
| Document library | Properties from SharePoint |

## 11. Print settings (36)
**File → Print** (**Ctrl + P**) shows settings and a **print preview** together.

| Setting | Does |
| --- | --- |
| Print All Pages / Current Page / Selection | What to print |
| **Custom Print** | Pages such as **1,3,5–8** |
| Print One Sided / **Print on Both Sides** (duplex) | Single or double-sided |
| **Collated / Uncollated** | Order of copies |
| Portrait / Landscape | Orientation |
| Paper size / margins | Page settings |
| **Pages per Sheet** | Several pages on one sheet |
| Print Markup | Include tracked changes and comments |
| Copies | Number of copies |

**Collated vs uncollated** (3 copies of a 3-page document):
- **Collated: 1,2,3 / 1,2,3 / 1,2,3** (complete sets).
- **Uncollated: 1,1,1 / 2,2,2 / 3,3,3**.

## 12. Sharing documents (36)
- Ways: **email attachment**, **OneDrive / SharePoint** sharing link, PDF, other cloud storage. File → **Share**.
- Permissions: **Can view** (read only) or **Can edit**; **specific people** or **anyone with the link**.

| Attachment | Sharing link |
| --- | --- |
| Sends a **separate copy** | Gives access to the **one stored file** |
| Changes stay in the copy | Everyone works on the same file (co-authoring) |

## 13. Inspect the document (37)
| Tool | Finds | Where |
| --- | --- | --- |
| **Document Inspector** | **Hidden data and personal information** | File → Info → **Check for Issues → Inspect Document** |
| **Accessibility Checker** | Problems for people with disabilities | **Review → Check Accessibility** (also Check for Issues) |
| **Spelling & Grammar** | Language errors | Review → Editor / Spelling & Grammar (**F7**) |
| **Compatibility Checker** | Features older Word versions cannot use | File → Info → **Check for Issues → Check Compatibility** |

**Document Inspector finds:** comments, revisions (tracked changes), versions, **document properties and personal information**, custom XML data, headers/footers/watermarks, invisible content, **hidden text**, embedded documents.
- Steps: File → Info → Check for Issues → Inspect Document → tick categories → **Inspect** → **Remove All** where needed. Save a copy first: removed data may not be recoverable.

**Common accessibility problems and fixes:**
- Missing **alt text** on pictures: add alt text.
- Low colour contrast: use stronger contrast.
- Headings made with bold text: use built-in **Heading styles**.
- Tables without a header row: set a header row.
- Blank cells used for layout.
- Unclear link text ("click here"): use meaningful link text.
- Wrong document language: set the language.

**Spelling & Grammar (F7):**

| Option | Does |
| --- | --- |
| **Ignore Once** | Skip this one occurrence |
| **Ignore All** | Skip every occurrence in the document |
| **Add to Dictionary** | Never flag this word again |
| Change / Change All | Replace this / every occurrence |
| **AutoCorrect** | Fix a mistake automatically as you type (e.g. teh → the) |

- Spelling mistakes: **red wavy underline**; grammar: **blue double underline** (older Word: green wavy). These marks do not print.

**Compatibility:** a .docx opened in old Word, or a .doc opened in new Word, may lose features. Old files open in **Compatibility Mode** (shown in the title bar). **File → Info → Convert** upgrades to the new format.

> **Trap:** Document Inspector = hidden info; Accessibility Checker = accessibility; Compatibility Checker = older versions.

## 14. Find and replace (38)
**Ctrl + H** → Find what / Replace with → **Find Next**, **Replace** (one), **Replace All** (every match).
- Example: replace "Computer" with "Information Technology" 50 times at once with Replace All.
- **More >>** gives Match case, Find whole words only, Use wildcards, Sounds like, Find all word forms, and **Format** (find and replace formatting, e.g. bold) and **Special** (paragraph mark ^p, tab ^t, manual line break ^l, page break ^m).

## 15. Symbols, special characters and ₹ (38)
**Insert → Symbol → More Symbols** → pick → Insert. Two tabs: **Symbols** and **Special Characters**.

| Symbol | Name | Shortcut |
| --- | --- | --- |
| © | Copyright | **Ctrl + Alt + C** |
| ® | Registered | **Ctrl + Alt + R** |
| ™ | Trademark | **Ctrl + Alt + T** |
| € | Euro | Ctrl + Alt + E, or **20AC then Alt + X** |
| **₹** | **Indian Rupee** | Type **20B9 then press Alt + X** |
| £ ¥ | Pound, Yen | From Insert → Symbol |
| ± × ÷ ° | Plus-minus, multiply, divide, degree | From Insert → Symbol |
| § ¶ ∞ | Section, paragraph, infinity | From Insert → Symbol |
| ≤ ≥ ≠ | Less or equal, greater or equal, not equal | From Insert → Symbol |

- **Alt + X** turns a Unicode code into its character (and back).
- The rupee sign ₹ (code **U+20B9**) was adopted in **2010**; with an Indian keyboard layout it is also **Ctrl + Alt + 4** (AltGr + 4).
- **Special characters:** em dash (—, Ctrl + Alt + Num minus), en dash (–, Ctrl + Num minus), **non-breaking space (Ctrl + Shift + Space)**, non-breaking hyphen (Ctrl + Shift + -), optional hyphen (Ctrl + -), ellipsis (…, Ctrl + Alt + .).

> **Trap:** A **non-breaking space** keeps two words together on the same line (e.g. "Rs 500").

## 16. Font formatting and text effects (39)
**Text Effects and Typography** (Home → Font → the "A" with glow): Outline, **Shadow, Reflection, Glow**, number styles, ligatures, stylistic sets. Under Format Shape: **Bevel, 3-D Rotation**. **Transform** (bending text) belongs to WordArt.

| Shortcut | Does |
| --- | --- |
| **Ctrl + B / I / U** | **Bold / Italic / Underline** |
| Ctrl + Shift + D | Double underline |
| Ctrl + Shift + W | Underline words only (not spaces) |
| Ctrl + Shift + K | Small caps |
| Ctrl + Shift + A | ALL CAPS |
| **Ctrl + Shift + > / <** | **Bigger / smaller font** (next size in the list) |
| **Ctrl + ] / [** | Font size **up / down by 1 point** |
| **Ctrl + D** | **Font dialog box** |
| **Shift + F3** | **Change case** (cycles lower, UPPER, Capitalize) |
| Ctrl + = | Subscript (H₂O) |
| Ctrl + Shift + = | Superscript (x²) |
| Ctrl + Shift + F / P | Font box / font size box |

**Change Case** (Home → Font → Aa): **Sentence case.**, **lowercase**, **UPPERCASE**, **Capitalize Each Word**, **tOGGLE cASE**.

- Font size range in Word: **1 to 1638 points**. Highlight colour: Text Highlight Color (default yellow).

## 17. Format Painter and clearing formatting (39)
**Format Painter** (Home → Clipboard, paintbrush icon) **copies formatting only, not text**.
- Select formatted text → click Format Painter → select the target text.
- **Single-click** = use once; **double-click** = keep using it on many places; **Esc** to stop.
- Keyboard: **Ctrl + Shift + C** copy formatting, **Ctrl + Shift + V** paste formatting.

**Clear formatting:**

| Command | Removes |
| --- | --- |
| **Clear All Formatting** (Home → Font, eraser "A") | All direct formatting, back to Normal style |
| **Ctrl + Spacebar** | **Character** formatting (bold, font, colour) |
| **Ctrl + Q** | **Paragraph** formatting (alignment, indents, spacing) |

> **Trap:** Format Painter is not copy-paste, and clearing formatting never deletes the text.

## 18. Alignment, spacing and indents (39)
| Shortcut | Does |
| --- | --- |
| **Ctrl + L** | Align left |
| **Ctrl + E** | **Center** |
| **Ctrl + R** | Align right |
| **Ctrl + J** | **Justify** (both edges straight) |
| **Ctrl + 1 / 2 / 5** | **Single / double / 1.5 line spacing** |
| Ctrl + 0 (zero) | Add or remove 12 pt space before a paragraph |
| **Ctrl + M / Ctrl + Shift + M** | Increase / decrease left indent |
| **Ctrl + T / Ctrl + Shift + T** | **Hanging indent** / reduce hanging indent |

- **Line spacing** = gap between lines (Single, 1.15 default in older Word, 1.5, Double, **At least, Exactly, Multiple**). Home → Paragraph → Line and Paragraph Spacing.
- **Paragraph spacing** = space **Before** and **After** a paragraph (in points).

| Indent | Effect |
| --- | --- |
| Left | Whole paragraph moves in from the left |
| Right | Whole paragraph moves in from the right |
| **First line** | **Only the first line** moves in |
| **Hanging** | First line stays out; **the other lines move in** (used in bibliographies) |

- Indents can be set on the **ruler** (View → Ruler) using the triangle markers, or in the Paragraph dialog.
- Default tab stops are every **0.5 inch**. Tab types: left, center, right, decimal, bar.

> **Remember:** First line = the first line moves; hanging = the rest hang in.

## 19. Columns and breaks (40)
**Columns** (Layout → Columns): One, Two, Three, Left, Right, **More Columns** (number, width, spacing, equal width, **Line between**, apply to). Used in newspapers, newsletters and magazines.

| Break | Shortcut | Does |
| --- | --- | --- |
| **Page break** | **Ctrl + Enter** | Next text starts on a new page |
| **Column break** | **Ctrl + Shift + Enter** | Next text moves to the next column |
| **Line break** (text wrapping) | **Shift + Enter** | New line, same paragraph |
| Paragraph | Enter | New paragraph (¶) |
| Section break | (Layout → Breaks) | New section with its own layout |

| Section break | Starts the new section |
| --- | --- |
| **Next Page** | On the next page |
| **Continuous** | **On the same page** |
| Even Page | On the next even page |
| Odd Page | On the next odd page |

**What can differ between sections:** orientation, margins, paper size, columns, headers/footers, page numbering, line numbers.
- Example: page 1 portrait, page 2 landscape, page 3 portrait = put Next Page section breaks around page 2, click inside it, change orientation, **Apply to: This section**.

> **Trap:** A page break does **not** create a new section. Ctrl + Enter = page, Shift + Enter = line, Ctrl + Shift + Enter = column.

## 20. Creating tables (41)
A **table** has **rows (across)** and **columns (down)**; a **cell** is where a row and column meet.

**Ways to insert (Insert → Table):**
- Drag over the **grid** (up to 10 columns × 8 rows).
- **Insert Table** dialog: number of columns and rows, AutoFit behaviour.
- **Draw Table** with the pencil.
- **Quick Tables** (ready designs such as calendars).
- **Excel Spreadsheet** (an embedded worksheet).
- **Convert Text to Table**.

**Convert Text to Table:** select text → Insert → Table → **Convert Text to Table** → separator (**paragraphs, tabs, commas, other**) → number of columns → OK.
- Example: "Name,Age,City / Amit,25,Sidhi / Ravi,27,Rewa" with comma separator becomes a 3-column, 3-row table.

**Convert Table to Text:** select the table → **Table Layout → Convert to Text** → separator (paragraph marks, tabs, commas, other) → OK.

- Tab key moves to the next cell; **Tab in the last cell adds a new row**.

## 21. Modifying tables (42)
**Sort** (Table Layout → Sort): Sort by, Then by (up to 3 levels), type **Text / Number / Date**, **Ascending / Descending**, My list has **Header row / No header row**.
- Ascending: A to Z, smallest to largest, oldest to newest. Descending: the reverse.

| Command | Does |
| --- | --- |
| **Merge Cells** | Joins selected cells into **one** |
| **Split Cells** | Divides one cell into several rows/columns |
| **Split Table** | Divides **one table into two** at the cursor row (Ctrl + Shift + Enter) |
| **Cell Margins** | **Space inside** a cell (top, bottom, left, right) |
| Cell spacing | **Space between** cells |
| AutoFit Contents | Columns fit their text |
| AutoFit Window | Table fills the page width |
| Fixed Column Width | Widths stay as set |
| **Distribute Rows / Columns** | Make rows / columns equal |
| **Repeat Header Rows** | The **top row repeats on every page** of a long table |
| Insert Above / Below / Left / Right | Add rows or columns |
| Delete | Cells, rows, columns or the table |

- Resize by dragging borders, with **Table Layout → Cell Size** (height, width), or AutoFit.
- Repeat Header Rows works only when the table runs on across pages by itself (not after a manual page break).

> **Trap:** Split Table = one table becomes two; Split Cells = one cell becomes many. Cell margin = inside the cell; cell spacing = between cells.

## 22. Lists (43)
| List | Use when |
| --- | --- |
| **Bulleted** | Order does **not** matter |
| **Numbered** | Order **matters** (steps) |
| **Multilevel** | There is a **hierarchy** (1, 1.1, 1.1.1) |

- Home → Paragraph → **Bullets**, **Numbering**, **Multilevel List**. **Ctrl + Shift + L** applies the List Bullet style.
- AutoFormat: type **1.** or an asterisk (*) then **Space** to start a list automatically.
- Bullets: filled circle, hollow circle, square, arrow, tick, any **symbol** or **picture**.
- Number formats: **1, 2, 3 / A, B, C / a, b, c / I, II, III / i, ii, iii**.
- **Define New Bullet**: choose Symbol, Picture or Font. **Define New Number Format**: number style, format, alignment.

**List levels:**

| Key | Does |
| --- | --- |
| **Tab** | Move the item **down a level** (indent) |
| **Shift + Tab** | Move it **up a level** |
| Alt + Shift + → / ← | Demote / promote |

**Numbering control (right-click a numbered item):**
- **Restart at 1**: start the list again from the first number.
- **Continue Numbering**: carry on from the previous list.
- **Set Numbering Value**: start from any number (e.g. 5, 10, 100).

> **Remember:** Bullets = no order; numbering = order; multilevel = hierarchy; restart = start again; continue = carry on.

## 23. Footnotes and endnotes (44)
| Footnote | Endnote |
| --- | --- |
| At the **bottom of the same page** | At the **end of the document** (or section) |
| Default numbers **1, 2, 3** | Default numbers **i, ii, iii** |
| References → **Insert Footnote** (**Ctrl + Alt + F**) | References → **Insert Endnote** (**Ctrl + Alt + D**) |

- Word numbers them automatically and renumbers when you add or delete one.
- **Footnote and Endnote dialog** (References → Footnotes launcher): **Location**, **Number format**, **Custom mark** (e.g. *), **Start at**, **Numbering: Continuous / Restart each section / Restart each page**, **Apply changes to** this section or the whole document, and **Convert** (footnotes to endnotes and back).

## 24. Citations and sources (44)
- A **citation** names a source **inside the text**; a **bibliography** **lists all sources** at the end.
- **Add a source:** References → **Insert Citation → Add New Source** → choose **Type of Source** (Book, Journal Article, Web site, Newspaper Article, Report, Conference Proceedings, Film, Interview, Miscellaneous) → fill Author, Title, Year, City, Publisher, URL, pages… → OK.
- **Manage Sources (Source Manager)**: add, edit, delete, copy and search sources. **Master List** = sources saved for all your documents; **Current List** = sources in this document.
- **Insert a citation:** choose a **Style** first, then Insert Citation → pick the source. Use **Placeholder** to add the details later.

| Style | Used in | Looks like |
| --- | --- | --- |
| **APA** | Social sciences | (Sharma, 2024) |
| **MLA** | Humanities, literature | (Sharma 45) |
| Chicago | History, publishing | (Sharma 2024) |
| **IEEE** | **Engineering and technical** | **[1]** |
| Harvard, ISO 690, GB7714 and others | Various | Varies |

> **Trap:** Insert Citation adds one reference in the text; **Bibliography** inserts the full list.

## 25. Table of contents and bibliography (45)
A **Table of Contents (TOC)** lists headings with page numbers; used in books, reports, projects and manuals.

**Steps:** apply **Heading 1, Heading 2, Heading 3** styles to headings → place the cursor → References → **Table of Contents** → **Automatic Table 1 or 2**. (Manual Table = you type entries yourself.)
- Entries are **hyperlinks**: **Ctrl + Click** jumps to the heading.
- **Update Table** (or **F9**): **Update page numbers only** or **Update entire table** (new headings).
- **Custom Table of Contents**: Show page numbers, Right align page numbers, **Tab leader** (none, dots ....., dashes ----, solid line), Formats, **Show levels** (1 = Heading 1 only; 3 = Headings 1–3, the default), use hyperlinks.
- **Add Text** (References) marks a paragraph as a TOC level without using a Heading style.

**Bibliography:** add sources → insert citations → place the cursor → References → **Bibliography** → choose Bibliography / References / Works Cited. **Update Citations and Bibliography** refreshes it.

| Item | Is |
| --- | --- |
| Citation | Reference inside the text |
| Bibliography | List of sources |
| **Table of contents** | List of headings and page numbers (front) |
| **Index** | Alphabetical list of terms with page numbers (back) |
| Table of figures | List of captions |

## 26. Inserting illustrations and text boxes (46)
**Shapes** (Insert → Shapes): Lines, Rectangles, Basic Shapes, Block Arrows, **Equation Shapes**, **Flowchart**, Stars and Banners, **Callouts**, Action Buttons. Flowchart: **oval = start/end**, **rectangle = process**, **diamond = decision**, parallelogram = input/output. Hold **Shift** while drawing for a perfect square or circle.

**Pictures** (Insert → Pictures): **This Device**, **Stock Images**, **Online Pictures**.

| Format | Type |
| --- | --- |
| .jpg / .jpeg (JPEG) | Raster, photos |
| .png (Portable Network Graphics) | Raster, supports transparency |
| .gif (Graphics Interchange Format) | Raster, animation |
| .bmp (Bitmap) | Raster, uncompressed |
| .tif / .tiff (Tagged Image File Format) | Raster, high quality |
| **.svg** (Scalable Vector Graphics) | **Vector**, sharp at any size |
| .emf / .wmf (Enhanced / Windows Metafile) | Vector |

- **Raster** = made of pixels (blurry when enlarged); **vector** = made of paths (stays sharp).

**3D Models** (Insert → 3D Models): from a file (.glb, .fbx, .obj, .stl, .3mf, .ply) or stock; rotate in any direction.

**SmartArt** (Insert → SmartArt): diagrams of information.

| Category | Shows | Example |
| --- | --- | --- |
| List | Non-ordered items | Features list |
| **Process** | **Steps in order** | Admission process |
| **Cycle** | A **repeating** process | Water cycle |
| **Hierarchy** | **Organisation chart** | Company structure |
| Relationship | Connections | Venn diagram |
| Matrix | Parts of a whole | Four quadrants |
| Pyramid | Proportions or levels | Food pyramid |
| Picture | Pictures with text | Photo list |

> **Trap:** **SmartArt** = diagrams of information; **WordArt** = decorative text.

**Screenshot** (Insert → Screenshot): **Available Windows** (a whole open window) or **Screen Clipping** (drag to select part of the screen). It is inserted as a picture.

**Text Box** (Insert → Text Box): a movable box of text outside the normal flow; used for pull quotes, posters, newsletters; can be resized, moved, filled and bordered, and text can wrap around it. **Drop Cap** (Insert → Drop Cap) makes a large first letter.

## 27. Formatting pictures and graphics (47)
**Picture Format tab:**

| Command | Does |
| --- | --- |
| **Remove Background** | Removes the background behind the subject |
| **Corrections** | Sharpness, brightness, contrast |
| **Color** | Saturation, tone, **Recolor**, Set Transparent Color |
| **Artistic Effects** | Pencil Sketch, Blur, Glass, Glow Diffused, Paint Strokes, Watercolor Sponge, Film Grain, Photocopy… |
| Transparency | See-through level |
| **Compress Pictures** | **Reduces file size** |
| Change Picture | Swap the image, keeping its size and format |
| **Reset Picture** | Undo all picture formatting |
| **Picture Styles** | Ready frames, shapes, shadows |
| Picture Border / **Picture Effects** | Outline / Shadow, Reflection, Glow, Soft Edges, Bevel, 3-D Rotation |
| **Crop** | **Cut off the outer edges**; Crop to Shape; Aspect Ratio |

**Remove Background steps:** select picture → Remove Background (removed area turns **magenta**) → **Mark Areas to Keep** / **Mark Areas to Remove** → **Keep Changes** (or Discard All Changes).

> **Trap:** Crop cuts off the outer edges; Remove Background separates the subject from its background. Artistic effects work on **pictures**, not on text.

**Shape Format:** **Shape Fill** (inside colour), **Shape Outline** (border), **Shape Effects** (shadow, reflection, glow), Shape Styles, Position, Wrap Text, **Bring Forward / Send Backward**, Align, **Group / Ungroup** (move several objects as one), Rotate, Size.

**SmartArt Design tab:** Add Shape, Add Bullet, **Promote / Demote**, Move Up / Down, Right to Left, Layouts, **Change Colors**, SmartArt Styles, Reset Graphic, **Convert to Text or Shapes**. The **Format tab** styles single shapes (fill, outline, effects, text, size).

**3D Model tab:** 3D Model Views, **Pan & Zoom**, rotate, Reset 3D Model, size, position, wrap text.

## 28. Text in graphics (48)
- **Text box:** click inside and type; format font, size, colour, alignment, spacing, **Text Direction** (rotate 90° or 270°), internal margins.
- **Shape:** select the shape and type, or right-click → **Add Text / Edit Text**. Text formatting is separate from the shape's fill and outline.
- **SmartArt:** use the **Text Pane** (SmartArt Design → Text Pane, or the arrow on the left edge). **Enter** adds an item at the same level; **Tab / Shift + Tab** (or Demote / Promote) change the level.

## 29. Position, wrapping and alt text (49)
**Position** (Layout or Picture Format → Position): Top Left, Top Center, Top Right, Middle Left, Middle Center, Middle Right, Bottom Left, Bottom Center, Bottom Right, More Layout Options.
- **In line with text**: the object acts like one large character in the line.
- **Floating**: the object can be placed anywhere (all other wrap styles).
- An **anchor** symbol shows the paragraph a floating object is tied to.

| Wrap Text | Text flows |
| --- | --- |
| **In Line with Text** (default for pictures) | Object sits in the line like a character |
| **Square** | Around the **rectangular** box |
| **Tight** | Close to the **object's actual shape** |
| **Through** | Into open areas inside the shape too |
| **Top and Bottom** | Only above and below |
| **Behind Text** | Object **behind** the text (like a watermark) |
| **In Front of Text** | Object **on top of** the text |

**Alt text** (alternative text): a description of a picture or object for **screen readers** (blind users).
- Right-click → **View Alt Text / Edit Alt Text** → type a meaningful description, e.g. "Desktop computer connected to a printer". Decorative images can be marked **Mark as decorative**.

| Alt text | Caption |
| --- | --- |
| For screen readers (accessibility) | For every reader |
| Usually **not visible** on the page | **Visible** under or above the object |
| Edit Alt Text | References → **Insert Caption** ("Figure 1") |

## 30. Comments (50)
Comments give feedback **without changing the text**.

| Action | How |
| --- | --- |
| **New comment** | Review → New Comment, or **Ctrl + Alt + M** |
| **Reply** | Reply box in the comment (keeps a thread) |
| **@mention** | Type @ and a name to notify someone (Microsoft 365) |
| **Resolve** | Marks it as **done**; it stays in the document |
| **Delete** | **Removes** it: Delete, **Delete All Comments in Document**, Delete All Resolved Comments |
| Previous / Next | Move between comments |
| Show Comments | Show or hide the comments pane |

> **Trap:** **Resolving a comment does not delete it.**

## 31. Track changes (51)
**Track Changes** records every insertion, deletion and formatting change, with the reviewer's name and time. Review → **Track Changes** or **Ctrl + Shift + E**.

**Display for Review:**

| View | Shows |
| --- | --- |
| **Simple Markup** | Clean text with a red line in the margin where changes are |
| **All Markup** | Every change: insertions underlined, deletions struck through, in colour |
| **No Markup** | How it looks with all changes accepted; **changes are only hidden, not accepted** |
| **Original** | The document before any changes |

- **Show Markup**: choose comments, insertions and deletions, formatting, specific people, balloons.
- **Reviewing Pane**: a list of all changes and comments (vertical or horizontal).
- **Accept** = keep the change; **Reject** = undo it. Also Accept/Reject and Move to Next, **Accept All Changes**, **Reject All Changes**, Previous / Next.
- **Lock Tracking**: Track Changes drop-down → Lock Tracking → enter and confirm a **password**. Others cannot turn tracking off without it. Unlock with the same password.
- **Compare** (Review → Compare) shows the differences between two documents; **Combine** merges reviewers' copies.
- **Restrict Editing** (Review → Protect): allow only tracked changes, comments, filling forms, or no changes (read only).

> **Trap:** Hiding markup (No Markup) is **not** accepting or rejecting. The changes are still there.

## 32. Mail Merge (52)
**Mail Merge** joins **one main document** with a **data source** to make **many personalised documents** (letters, envelopes, labels, emails). Example: 500 appointment letters with the same text but different name, address, employee ID and salary.

| Part | Is |
| --- | --- |
| **Main document** | The common letter with **merge fields** |
| **Data source** | The list of recipients (Excel, Access, Outlook contacts, Word table, typed list) |
| **Merge fields** | **Placeholders** such as «Name», «EmployeeID» replaced by real data |

**Example:** "Dear «Name», your employee ID is «EmployeeID»." with a list of 3 people gives **3 personalised letters**.

**Main steps (Mailings tab):**
- 1. **Start Mail Merge** → Letters, E-mail Messages, **Envelopes**, **Labels**, Directory, Normal Word Document, or the **Step-by-Step Mail Merge Wizard** (6 steps).
- 2. **Select Recipients** → **Type a New List**, **Use an Existing List**, or Choose from Outlook Contacts.
- 3. **Edit Recipient List** (sort, filter, tick who gets one).
- 4. **Insert fields**: **Address Block**, **Greeting Line**, **Insert Merge Field**.
- 5. **Preview Results** (check each record).
- 6. **Finish & Merge** → **Edit Individual Documents** (a new file with every letter), **Print Documents**, or **Send Email Messages**.

| Command | Does |
| --- | --- |
| Start Mail Merge | Choose the document type |
| Select Recipients | Choose the data source |
| Edit Recipient List | Filter, sort, choose records |
| Address Block | Whole formatted address |
| Greeting Line | "Dear Mr Sharma," |
| Insert Merge Field | One field |
| **Rules** | Conditions such as **If…Then…Else**, Skip Record If |
| Match Fields | Link your column names to Word's standard fields |
| **Update Labels** | Copy the first label's layout to all labels |
| Preview Results | See real data |
| Finish & Merge | Create the final documents |

**Envelopes:** Mailings → Envelopes (one envelope: delivery and **return address**, envelope size, font, feed) or Start Mail Merge → Envelopes for many.

**Labels:** Start Mail Merge → **Labels** → **Label vendor** (e.g. Avery) and **Product number** → Select Recipients → insert fields in the first label → **Update Labels** → Preview → Finish & Merge.

**New list:** Select Recipients → **Type a New List** → fill fields (First Name, Last Name, Company, Address, City, State, Postal Code, Country, Email) → **New Entry / Delete Entry / Find / Customize Columns** → save (saved as an Access **.mdb** file).

> **Trap:** Mail merge does **not** send the identical letter to all: each copy is **personalised**.

## 33. Digital signatures
A **digital signature** uses a **digital certificate** (cryptography) to prove **who signed** and that the document **was not changed** after signing.

| Digital signature | Electronic signature |
| --- | --- |
| Uses a **certificate (digital ID)** | Any electronic sign (typed name, drawn or image signature) |
| Proves identity and integrity | Shows approval only |

**Signature line:** Insert → **Signature Line → Microsoft Office Signature Line** → Signature Setup: suggested signer, title, email, instructions to the signer, allow comments, **show sign date**.

**Sign:** double-click the signature line → type a name or choose an image → choose a **certificate** → **Sign**. Or File → Info → **Protect Document → Add a Digital Signature** (an invisible signature).
- A signed document becomes **read-only (Marked as Final)**; **editing it makes the signature invalid**.
- **Digital ID** = electronic credential holding the certificate; **Certificate Authority (CA)** = trusted body that issues certificates. In India digital signature certificates are governed by the **IT Act 2000**.

> **Trap:** A **picture of a handwritten signature** or a typed name is **not** a digital signature.

## 34. Shortcut revision sheet
| Shortcut | Does |
| --- | --- |
| Ctrl + N / O / S / W | New / Open / Save / Close |
| **F12** | Save As |
| Ctrl + P | Print |
| Ctrl + Z / Ctrl + Y | Undo / Redo (or repeat) |
| Ctrl + X / C / V | Cut / Copy / Paste |
| Ctrl + A | Select all |
| **Ctrl + F / H / G** | Find / Replace / Go To |
| **F5** | Go To |
| **Ctrl + K** | Insert hyperlink |
| Ctrl + Home / End | Start / end of document |
| Ctrl + B / I / U | Bold / Italic / Underline |
| Ctrl + D | Font dialog |
| Shift + F3 | Change case |
| Ctrl + Shift + C / V | Copy / paste formatting |
| Ctrl + Spacebar / Ctrl + Q | Clear character / paragraph formatting |
| Ctrl + L / E / R / J | Left / Center / Right / Justify |
| Ctrl + 1 / 2 / 5 | Single / Double / 1.5 spacing |
| Ctrl + M / Ctrl + T | Indent / hanging indent |
| **Ctrl + Enter** | **Page break** |
| **Shift + Enter** | **Line break** |
| **Ctrl + Shift + Enter** | **Column break** (split table inside a table) |
| **Ctrl + Shift + 8** | Show/Hide ¶ |
| **F7** | Spelling & Grammar |
| Shift + F7 | Thesaurus |
| **F9** | Update fields (TOC) |
| F4 | Repeat last action |
| Ctrl + Alt + 1 / 2 / 3 | Heading 1 / 2 / 3 |
| Ctrl + Shift + N | Normal style |
| **Ctrl + Shift + E** | **Track Changes** on/off |
| **Ctrl + Alt + M** | **New comment** |
| Ctrl + Alt + F / D | Footnote / endnote |
| Ctrl + Shift + L | Bullet list style |
| Ctrl + Alt + C / R / T | © / ® / ™ |
| 20B9 then Alt + X | ₹ |
| Ctrl + F1 | Show or hide the ribbon |
| Alt + Ctrl + P / O / N | Print Layout / Outline / Draft view |

## 35. Quick differences
| This | vs that |
| --- | --- |
| Header: top of every page | Footer: bottom of every page |
| **Footnote: bottom of the page** | **Endnote: end of the document** |
| Bookmark: marks a place | Hyperlink: goes to a place |
| Page break: new page | Section break: new layout section |
| Column break: next column | Line break: new line, same paragraph |
| Find: only searches | Replace: changes text |
| .docx: normal document | .docm: with macros |
| .dotx: template | .dotm: template with macros |
| Alt text: for screen readers | Caption: visible label |
| SmartArt: diagrams | WordArt: decorative text |
| Format Painter: copies formatting | Copy/Paste: copies content |
| Merge cells: many into one | Split cells: one into many |
| Split table: one table into two | Split cells: one cell into many |
| Cell margin: inside a cell | Cell spacing: between cells |
| Resolve comment: marked done | Delete comment: removed |
| Accept: keep the change | Reject: undo the change |
| No Markup: changes hidden | Accept All: changes applied |
| Document Inspector: hidden info | Accessibility Checker: accessibility |
| Collated: complete sets | Uncollated: same pages together |
| Square wrap: rectangle | Tight wrap: follows the shape |
| Crop: cut edges | Remove Background: remove backdrop |
| Digital signature: certificate | Picture signature: just an image |
| TOC: headings at the front | Index: terms at the back |
| Citation: in the text | Bibliography: list at the end |
`,
} as const;

export const MS_WORD_QUESTIONS: VIQuestion[] = [
  { q: 'Which shortcut shows or hides formatting marks (¶) in MS Word?', o: ['Ctrl + Shift + 8', 'Ctrl + Shift + 9', 'Ctrl + Alt + 8', 'Alt + Shift + 8'], a: 0, why: 'Ctrl + Shift + 8 (Ctrl + *) toggles Show/Hide ¶.', section: 'Formatting marks and hidden text (34)' },
  { q: 'Which file extension is used for a macro-enabled Word document?', o: ['.docx', '.dotx', '.docm', '.rtf'], a: 2, why: '.docm keeps VBA macros. .docx cannot hold macros; .dotx is a template.', section: 'File formats and saving (36)' },
  { q: 'Which section break starts a new section on the same page?', o: ['Next Page', 'Continuous', 'Odd Page', 'Even Page'], a: 1, why: 'A Continuous section break starts the new section on the same page, e.g. to switch to two columns mid-page.', section: 'Columns and breaks (40)' },
  { q: 'Which feature marks a particular location in a Word document so you can link or jump to it?', o: ['Caption', 'Bookmark', 'Footnote', 'Watermark'], a: 1, why: 'A bookmark marks a location; a hyperlink or Go To can then jump to it.', section: 'Links, bookmarks and cross-references (34)' },
  { q: 'Which key opens the Spelling and Grammar check?', o: ['F5', 'F7', 'F9', 'F12'], a: 1, why: 'F7 = Spelling & Grammar. F5 = Go To, F9 = update fields, F12 = Save As.', section: 'Inspect the document (37)' },
  { q: 'Which option makes the first row of a long table appear on every page?', o: ['Split Table', 'Merge Cells', 'Repeat Header Rows', 'AutoFit'], a: 2, why: 'Table Layout → Repeat Header Rows repeats the header row on each page the table runs onto.', section: 'Modifying tables (42)' },
  { q: 'Which command turns comma-separated text into a table?', o: ['Convert Table to Text', 'Convert Text to Table', 'AutoFit', 'Split Cells'], a: 1, why: 'Insert → Table → Convert Text to Table, with commas as the separator.', section: 'Creating tables (41)' },
  { q: 'What must you apply to headings for Word to build an automatic Table of Contents?', o: ['WordArt', 'Heading styles', 'Format Painter', 'Text Effects'], a: 1, why: 'The automatic TOC is built from Heading 1, Heading 2 and Heading 3 styles.', section: 'Table of contents and bibliography (45)' },
  { q: 'Which shortcut inserts a new comment?', o: ['Ctrl + Alt + M', 'Ctrl + Shift + M', 'Ctrl + Alt + C', 'Ctrl + Shift + C'], a: 0, why: 'Ctrl + Alt + M = New Comment. Ctrl + Shift + M reduces the indent; Ctrl + Alt + C types ©.', section: 'Comments (50)' },
  { q: 'Which tool copies formatting (not text) from one place to another?', o: ['AutoCorrect', 'Format Painter', 'WordArt', 'Mail Merge'], a: 1, why: 'Format Painter (Home → Clipboard) copies formatting only. Double-click it to use it many times.', section: 'Format Painter and clearing formatting (39)' },
  { q: 'Which wrapping option places a picture behind the document text?', o: ['In Front of Text', 'Square', 'Behind Text', 'Tight'], a: 2, why: 'Behind Text puts the object under the text, like a watermark.', section: 'Position, wrapping and alt text (49)' },
  { q: 'Which tool finds hidden personal information and metadata in a document?', o: ['Accessibility Checker', 'Document Inspector', 'Grammar Checker', 'Navigation Pane'], a: 1, why: 'File → Info → Check for Issues → Inspect Document runs the Document Inspector.', section: 'Inspect the document (37)' },
  { q: 'Which command joins two or more table cells into one?', o: ['Split Cells', 'Merge Cells', 'Split Table', 'AutoFit'], a: 1, why: 'Merge Cells combines the selected cells into one cell.', section: 'Modifying tables (42)' },
  { q: 'Which citation style is mostly used in engineering and technical papers?', o: ['APA', 'MLA', 'IEEE', 'Chicago'], a: 2, why: 'IEEE uses numbered citations like [1]. APA is for social sciences; MLA for humanities.', section: 'Citations and sources (44)' },
  { q: 'What is the main purpose of Mail Merge?', o: ['Create charts', 'Create personalised documents for many recipients', 'Check grammar', 'Insert page borders'], a: 1, why: 'Mail Merge combines one main document with a data source to make many personalised copies.', section: 'Mail Merge (52)' },
  { q: 'Which option starts a numbered list from a number you choose, such as 5?', o: ['Continue Numbering', 'Set Numbering Value', 'Restart Page', 'Update Labels'], a: 1, why: 'Right-click the list → Set Numbering Value.', section: 'Lists (43)' },
  { q: 'Which shortcut creates a hanging indent?', o: ['Ctrl + M', 'Ctrl + T', 'Ctrl + J', 'Ctrl + L'], a: 1, why: 'Ctrl + T = hanging indent. Ctrl + M indents the whole paragraph; Ctrl + J justifies.', section: 'Alignment, spacing and indents (39)' },
  { q: 'What does "No Markup" do in Track Changes?', o: ['Deletes all changes', 'Accepts all changes', 'Hides the change marks without accepting or rejecting them', 'Locks the document'], a: 2, why: 'No Markup only changes the view; the tracked changes are still in the document.', section: 'Track changes (51)' },
  { q: 'Which feature gives a text description of a picture for screen readers?', o: ['Caption', 'Watermark', 'Alt Text', 'Bookmark'], a: 2, why: 'Alt text is read aloud by screen readers. A caption is visible text for everyone.', section: 'Position, wrapping and alt text (49)' },
  { q: 'Where do you insert a signature line for a digital signature?', o: ['Insert → Signature Line', 'Review → New Comment', 'Design → Watermark', 'References → Bibliography'], a: 0, why: 'Insert → Signature Line → Microsoft Office Signature Line.', section: 'Digital signatures' },
  { q: 'Which shortcut opens the Replace dialog box?', o: ['Ctrl + F', 'Ctrl + H', 'Ctrl + G', 'Ctrl + R'], a: 1, why: 'Ctrl + H = Replace. Ctrl + F = Find, Ctrl + G = Go To, Ctrl + R = align right.', section: 'Search and navigation (34)' },
  { q: 'How do you type the Indian Rupee sign ₹ in Word using its code?', o: ['Type 20AC and press Alt + X', 'Type 20B9 and press Alt + X', 'Press Ctrl + Alt + R', 'Type 0128 and press Alt + X'], a: 1, why: '₹ is Unicode 20B9; Alt + X converts the code. 20AC is the euro; Ctrl + Alt + R gives ®.', section: 'Symbols, special characters and ₹ (38)' },
  { q: 'Which shortcut inserts a manual page break?', o: ['Shift + Enter', 'Ctrl + Enter', 'Ctrl + Shift + Enter', 'Alt + Enter'], a: 1, why: 'Ctrl + Enter = page break; Shift + Enter = line break; Ctrl + Shift + Enter = column break.', section: 'Columns and breaks (40)' },
  { q: 'Shift + Enter inserts a:', o: ['Page break', 'Section break', 'Line break (new line in the same paragraph)', 'Column break'], a: 2, why: 'Shift + Enter starts a new line without starting a new paragraph (shows as ↵).', section: 'Columns and breaks (40)' },
  { q: 'Where does a footnote appear?', o: ['At the end of the document', 'At the bottom of the same page', 'In the header', 'In the margin as a comment'], a: 1, why: 'Footnotes go at the bottom of the page; endnotes go at the end of the document or section.', section: 'Footnotes and endnotes (44)' },
  { q: 'On which tab are Watermark, Page Color and Page Borders found in Word 2013 and later?', o: ['Insert', 'Design', 'Layout', 'Review'], a: 1, why: 'Design → Page Background. (In Word 2007/2010 they were on Page Layout.)', section: 'Page background and watermark (35)' },
  { q: 'Which key opens the Save As dialog box in Word?', o: ['F2', 'F7', 'F12', 'Ctrl + Shift + S'], a: 2, why: 'F12 = Save As. In Word, Ctrl + Shift + S opens the Apply Styles pane.', section: 'File formats and saving (36)' },
  { q: 'What is the size of A4 paper?', o: ['8.5 × 11 inches', '210 × 297 mm', '297 × 420 mm', '8.5 × 14 inches'], a: 1, why: 'A4 = 210 × 297 mm. Letter is 8.5 × 11 in, Legal 8.5 × 14 in, A3 297 × 420 mm.', section: 'Page setup (35)' },
  { q: 'You print 3 copies of a 3-page document as 1,2,3 / 1,2,3 / 1,2,3. This is:', o: ['Uncollated', 'Collated', 'Duplex', 'Pages per sheet'], a: 1, why: 'Collated prints complete sets. Uncollated prints 1,1,1 / 2,2,2 / 3,3,3.', section: 'Print settings (36)' },
  { q: 'Which keyboard shortcut removes character formatting (bold, font, colour) from selected text?', o: ['Ctrl + Q', 'Ctrl + Spacebar', 'Ctrl + Shift + N', 'Ctrl + D'], a: 1, why: 'Ctrl + Spacebar clears character formatting; Ctrl + Q clears paragraph formatting.', section: 'Format Painter and clearing formatting (39)' },
  { q: 'Which shortcut changes the case of selected text (lowercase, UPPERCASE, Capitalize)?', o: ['Shift + F3', 'Ctrl + F3', 'Alt + F3', 'Shift + F5'], a: 0, why: 'Shift + F3 cycles through the cases. Shift + F5 goes to the previous edit location.', section: 'Font formatting and text effects (39)' },
  { q: 'In a list, which key moves an item one level down (more indented)?', o: ['Shift + Tab', 'Tab', 'Enter', 'Ctrl + Tab'], a: 1, why: 'Tab demotes the list item; Shift + Tab promotes it.', section: 'Lists (43)' },
  { q: 'Which statement about resolving a comment is correct?', o: ['It deletes the comment', 'It marks the comment as done but keeps it', 'It accepts all tracked changes', 'It hides all comments permanently'], a: 1, why: 'Resolve marks the discussion as finished; Delete removes it.', section: 'Comments (50)' },
  { q: 'Which shortcut turns Track Changes on or off?', o: ['Ctrl + Shift + T', 'Ctrl + Shift + E', 'Ctrl + Alt + T', 'Ctrl + E'], a: 1, why: 'Ctrl + Shift + E toggles Track Changes. Ctrl + E centres text.', section: 'Track changes (51)' },
  { q: 'Which feature stops other users from switching off Track Changes without a password?', o: ['Restrict Editing', 'Lock Tracking', 'Mark as Final', 'Document Inspector'], a: 1, why: 'Track Changes drop-down → Lock Tracking, protected by a password.', section: 'Track changes (51)' },
  { q: 'Which are the three main parts of a mail merge?', o: ['Header, footer, body', 'Main document, data source, merge fields', 'Template, macro, style', 'Envelope, label, letter'], a: 1, why: 'The main document holds merge fields that are filled from the data source.', section: 'Mail Merge (52)' },
  { q: 'In label mail merge, which command copies the first label\'s layout to all the other labels?', o: ['Preview Results', 'Update Labels', 'Match Fields', 'Greeting Line'], a: 1, why: 'Update Labels copies the fields from the first label to the rest.', section: 'Mail Merge (52)' },
  { q: 'Which SmartArt type is best for an organisation chart?', o: ['Process', 'Cycle', 'Hierarchy', 'Matrix'], a: 2, why: 'Hierarchy shows reporting levels. Process shows steps; Cycle shows repeating stages.', section: 'Inserting illustrations and text boxes (46)' },
  { q: 'What is the difference between SmartArt and WordArt?', o: ['They are the same', 'SmartArt shows information as diagrams; WordArt is decorative text', 'WordArt makes diagrams; SmartArt makes decorative text', 'Both insert pictures'], a: 1, why: 'SmartArt = diagrams of information; WordArt = styled decorative text.', section: 'Inserting illustrations and text boxes (46)' },
  { q: 'Which option captures only a selected part of the screen into Word?', o: ['Available Windows', 'Screen Clipping', 'Snapshot', 'Crop'], a: 1, why: 'Insert → Screenshot → Screen Clipping lets you drag over part of the screen.', section: 'Inserting illustrations and text boxes (46)' },
  { q: 'Which text wrapping option makes text follow the actual outline of a picture?', o: ['Square', 'Tight', 'Top and Bottom', 'In Line with Text'], a: 1, why: 'Tight follows the shape; Square wraps around the rectangular box.', section: 'Position, wrapping and alt text (49)' },
  { q: 'Which command reduces the file size of pictures in a document?', o: ['Crop', 'Compress Pictures', 'Reset Picture', 'Artistic Effects'], a: 1, why: 'Picture Format → Compress Pictures lowers resolution and deletes cropped areas.', section: 'Formatting pictures and graphics (47)' },
  { q: 'Which tool checks for features that will not work in older versions of Word?', o: ['Document Inspector', 'Accessibility Checker', 'Compatibility Checker', 'Spelling & Grammar'], a: 2, why: 'File → Info → Check for Issues → Check Compatibility.', section: 'Inspect the document (37)' },
  { q: 'What is the default file format of a document saved in Word 2007 and later?', o: ['.doc', '.docx', '.rtf', '.odt'], a: 1, why: '.docx has been the default since Word 2007; .doc is the Word 97–2003 format.', section: 'File formats and saving (36)' },
  { q: 'Which statement about digital signatures in Word is correct?', o: ['A scanned signature image is a digital signature', 'A digital signature uses a certificate and becomes invalid if the document is edited', 'Any typed name is a digital signature', 'Digital signatures can be added only to PDF files'], a: 1, why: 'A digital signature is certificate-based and proves the document was not changed after signing.', section: 'Digital signatures' },
  { q: 'In the Spelling & Grammar check, which option skips every occurrence of a word in this document only?', o: ['Ignore Once', 'Ignore All', 'Add to Dictionary', 'AutoCorrect'], a: 1, why: 'Ignore All skips all occurrences here; Add to Dictionary stops flagging the word in every document.', section: 'Inspect the document (37)' },
  { q: 'Which shortcut inserts a hyperlink?', o: ['Ctrl + L', 'Ctrl + K', 'Ctrl + H', 'Ctrl + Shift + K'], a: 1, why: 'Ctrl + K = Insert Link. Ctrl + Shift + K applies small caps.', section: 'Links, bookmarks and cross-references (34)' },
  { q: 'Which of these is a valid bookmark name in Word?', o: ['Chapter 1', '1Chapter', 'Chapter_1', 'Chapter-1 Intro'], a: 2, why: 'Bookmark names must start with a letter and cannot contain spaces; underscores are allowed.', section: 'Links, bookmarks and cross-references (34)' },
  { q: 'Which line spacing does Ctrl + 5 apply?', o: ['Single', '1.5 lines', 'Double', '5 points'], a: 1, why: 'Ctrl + 1 = single, Ctrl + 5 = 1.5 lines, Ctrl + 2 = double.', section: 'Alignment, spacing and indents (39)' },
  { q: 'Where are endnotes placed by default, and what numbering do they use?', o: ['Bottom of each page, 1, 2, 3', 'End of the document, i, ii, iii', 'Top of the page, a, b, c', 'In the header, A, B, C'], a: 1, why: 'Endnotes go at the end of the document and default to i, ii, iii; footnotes default to 1, 2, 3.', section: 'Footnotes and endnotes (44)' },
  { q: 'On which tab are Track Changes, Spelling & Grammar and New Comment found?', o: ['Home', 'Insert', 'Review', 'View'], a: 2, why: 'The Review tab holds proofing, comments, tracking and protection.', section: 'Word tabs at a glance' },
  { q: 'Which shortcut applies the Heading 1 style?', o: ['Ctrl + 1', 'Ctrl + Alt + 1', 'Ctrl + Shift + 1', 'Alt + 1'], a: 1, why: 'Ctrl + Alt + 1/2/3 = Heading 1/2/3. Ctrl + 1 sets single line spacing.', section: 'Styles and style sets (35)' },
  { q: 'Which header/footer option must be switched off to give a new section a different header?', o: ['Different First Page', 'Link to Previous', 'Different Odd & Even Pages', 'Close Header and Footer'], a: 1, why: 'While Link to Previous is on, the section copies the previous section\'s header.', section: 'Headers, footers and page numbers (35)' },
  { q: 'Author, Title and Keywords of a Word file are examples of:', o: ['Body text', 'Document properties (metadata)', 'Styles', 'Merge fields'], a: 1, why: 'Properties are metadata about the file, seen in File → Info → Properties.', section: 'Document properties (36)' },
  { q: 'What happens when you send a Word file as an email attachment instead of a OneDrive sharing link?', o: ['The recipient edits your original file', 'The recipient gets a separate copy', 'The file becomes read-only for you', 'The file is converted to PDF'], a: 1, why: 'An attachment is a copy; a sharing link gives access to the one stored file.', section: 'Sharing documents (36)' },
  { q: 'In Find and Replace, which button changes every match in one go?', o: ['Find Next', 'Replace', 'Replace All', 'Go To'], a: 2, why: 'Replace changes one match; Replace All changes all of them.', section: 'Find and replace (38)' },
  { q: 'In the SmartArt Text Pane, which key moves an item one level lower?', o: ['Enter', 'Tab', 'Shift + Tab', 'Esc'], a: 1, why: 'Enter adds an item at the same level; Tab demotes it and Shift + Tab promotes it.', section: 'Text in graphics (48)' },
  { q: 'Which shortcut inserts a column break?', o: ['Ctrl + Enter', 'Shift + Enter', 'Ctrl + Shift + Enter', 'Alt + Enter'], a: 2, why: 'Ctrl + Shift + Enter = column break (inside a table it splits the table).', section: 'Shortcut revision sheet' },
  { q: 'What is the difference between a table of contents and an index?', o: ['They are the same', 'TOC lists headings at the front; an index lists terms alphabetically at the back', 'An index lists headings; TOC lists terms', 'TOC lists sources; index lists comments'], a: 1, why: 'TOC = headings with pages (front); index = alphabetical terms with pages (back).', section: 'Quick differences' },
];
