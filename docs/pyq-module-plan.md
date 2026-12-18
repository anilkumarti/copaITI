# PYQ & Question Bank module: Phase 1 audit and plan (for approval)

Prepared 19 Dec 2026. No code has been written for this module yet.

## 1. What is available

| Resource | Status |
| --- | --- |
| `ITITO_2024.pdf` (your upload) | Read. It is byte-for-byte the board's own 2024 question-bank file (791 pages, every trade). COPA papers start on pages 1, 38, 112, 717 and 755. Each page has a text layer, so OCR is not needed. Every question carries its question number, an official question id, English and Hindi text, 4 options, the correct answer and a section label. |
| MPESB 2022 question bank (`QB_2022/ITITO_2022_QB.pdf`) | Read earlier from the board's site. It has 4 COPA papers (pages 872 to 1057), in the same layout as 2024. |
| MPESB 2016 answer keys (3 COPA shifts) | Read earlier. English text is clean. The Hindi uses an old font that extracts as garbled characters, so it needs OCR or manual entry. This syllabus was older (it had Tally and VBA). |
| Coaching-site copies (Adda247) | Some are scanned images (the 2026 March papers and 23 Dec 2022 shift 2), so they would need OCR. They are not official sources. |
| Google Drive folder "Question bank IT COPA" | I can open the folder, but it lists no files. It is empty, or the uploads are not indexed yet. Add the PDFs, or share them directly, and I will look again. |
| MPESB rulebooks 2022, 2024 and 2026 | Read. They confirm 75 trade + 25 general questions, and the COPA syllabus of 13 items (the 2024 and 2026 lists are identical). |
| DGT COPA CTS 3.0 (Aug 2025) | Public PDF found earlier. Use it for topic and learning-outcome mapping. |
| Subject labels for the 675 trade questions of 2022 and 2024 | Made in this session (`docs/weightage-labels.csv`). They can check how accurate the AI mapping is. |

## 2. What the app already has (read from the code)

- **Question format** `copa-iti-questions/v1` (`lib/questionPaper.ts`):
  - Paper fields: format, title, track, subject, topic, questions[].
  - Question fields: track, subject, topic, stem_en, stem_hi, options[{key, en, hi}], correct, explanation_en, explanation_hi, marks, negative_marks, difficulty (1 to 4), source_year.
  - Note: the field is `correct`, not `correct_answer`.
- **Spreadsheet import** (`lib/sheetImport.ts`, Admin > Sheets): CSV, or tab-separated text pasted from Excel or Google Sheets, with fixed columns.
- **An existing PYQ feature** (migration 0036, `/practice/pyq`, Admin > PYQ):
  - The 12 official papers and their keys are on record in `exam_papers` and `exam_paper_keys`.
  - Question text is pasted in by an admin and checked against the official key, then stored in the shared `questions` table with `exam_ref`, `pyq_no`, `official_id`, `answer_status` and `cancelled`.
  - Students can practise by year, shift, subject or topic, or a mix.
  - Your brief asks for an independent module, so the new one would not use these tables. Section 4 asks what to do with the old one.
- **AI:** Groq, already set up on the server (`lib/groq.ts`), with a free-tier key and a model fallback chain. The key never reaches the browser.
- **Admin access:** `is_admin()` in the database and the admin panel layout. Both can be reused.
- **Dependencies:** only Next, React and Supabase. There is no PDF, Excel or OCR library yet.

## 3. Architecture I propose

**Isolation.** Everything new is prefixed `qb_`, so the module can be removed by dropping those tables, the storage bucket, the `/qb` and `/admin/qb` routes and one navigation item. Nothing existing is changed.

**Tables (Supabase):**
- **Sources:** `qb_sources` (each PDF: file hash, name, size, status, progress, errors).
- **Papers:** `qb_papers` (exam, year, date, shift, paper id, source pages).
- **Review workspace:** `qb_items`, one row per extracted question. Columns:
  - Original text, exactly as extracted.
  - The admin's edited text.
  - Answer and answer-verification status.
  - Extraction confidence.
  - AI analysis (subject, topic, learning outcome, importance, score, reasons, difficulty, type) and the admin's overrides.
  - Duplicate group and status.
  - Source PDF and page.
- **Audit:** `qb_audit` (who changed what, and when).
- **Settings:** `qb_settings` (categorisation criteria, on or off).
- **Student data:** `qb_attempts`, `qb_answers` and `qb_bookmarks`.
- Statistics are computed from these tables only, so existing practice statistics never change.

**Where question text lives:**
- Approved questions are published as JSON files in a **private** Supabase Storage bucket, one file per paper and one per subject (free tier, 1 GB).
- Students' browsers fetch one file at a time through a server route that checks they are signed in, with caching.
- Why not files in the repository: the repository is public. Files there would publish the board's full paper text openly, and permission to republish MPESB text is still open (section 4).
- The review copy stays in `qb_items` because editing, filtering and the audit trail need rows. Only admins can read it.

**PDF extraction (Phase 2):**
- The PDF is read **in the admin's browser** with pdf.js (one new dependency, `pdfjs-dist`), 20 pages at a time, with a progress bar. Vercel limits uploads to about 4.5 MB and caps server time, and the 2024 file is 8 MB.
- Only the parsed questions go to the server, in batches.
- The parser follows the board's layout: Q.No, the official id, English and Hindi text, options A to D, "Correct Ans" and "Subject". It flags anything that does not fit.
- The file's hash stops it being processed twice. Reprocessing is possible and never overwrites approved questions without your confirmation.
- **OCR** (scanned PDFs, 2016 Hindi): not in the first version, because a browser OCR library with Hindi data is a heavy download. Those pages are flagged "Needs OCR" for now, and OCR can be added as a later step.

**AI analysis (Phase 3):**
- Groq, in batches of about 20 questions, suggests a CTS 3.0 topic and learning outcome, difficulty (1 to 4), question type, and a short reason. Mapping confidence comes with each suggestion; below a threshold the question becomes "Uncategorised / Needs Review".
- **Repetition** is counted, not guessed: text similarity across all papers, shown as "Asked in 2022 S1 and 2024 S2". It is kept separate from predicted importance.
- **The relevance score (0 to 100)** combines three things, each shown separately:
  - the syllabus weight (from the weightage research);
  - the counted repetition;
  - the AI's relevance judgement.
- It never says a question will come.
- Duplicates and quality checks (missing options, key mismatch, garbled text, items outside COPA) set statuses. Nothing is ever deleted.

**Admin (Phase 4):**
- A dashboard with the counts you listed.
- A review table with search, filters, pagination, side-by-side English and Hindi, edit, bulk approve or reject, a similar-pair view and Categorisation Settings.
- Excel round trip: **CSV/TSV export and import**, which opens in Excel and Google Sheets with no new library. Native `.xlsx` would need one more dependency; that can be added later if you want it.
- A live Google Sheets link would need a Google service account; I suggest leaving it out.

**Students (Phase 6):**
- New navigation item "PYQ & Question Bank" with these sections:
  - Previous Year Papers (cards by year and shift)
  - Important, Subject-wise, Topic-wise and Exam-wise questions
  - Archive and bookmarks
- Its own test player, with a palette, mark for review, English/Hindi, results and explanations.
- Every question is labelled "Previous year question, MPESB <date> <shift>".
- A separate "PYQ Performance" page.

**Export (Phase 5):** approved questions export as `copa-iti-questions/v1`. An extra `pyq` block per question holds the source, importance and repetition, which the current importer ignores safely.

## 4. Decisions needed before I build

1. **Negative marking.** Your brief says −0.25 per wrong answer. The official MPESB rules say there is **no negative marking**: rulebook 2026 page 50, 2024 page 29 and 2022 page 41. I recommend 0 by default, with −0.25 as an optional practice setting that is clearly labelled as not the exam rule.
2. **The old PYQ section** (`/practice/pyq`). Options: keep it as it is (two PYQ areas), or hide its menu link once the new module has the same papers (no data deleted).
3. **Permission to publish MPESB question text.** This is still open from earlier. Until it is settled, I suggest that only signed-in students can open approved questions, not the public.
4. **Text storage.** Do you agree to a private Storage bucket for published questions, plus review rows in the database?
5. **First version scope.** Text-layer PDFs (the official 2022 and 2024 files) first, with scanned PDFs and OCR later?

## 5. Order of work
1. Tables and the admin upload/extraction for the 2024 file. Check it against the 5 known COPA papers: 500 questions, with keys matching `exam_paper_keys`.
2. AI analysis, repetition and quality checks.
3. Review screens, settings and the CSV round trip.
4. Publishing to Storage and the JSON export.
5. Student pages and PYQ Performance.
6. Tests for each step, including one showing that existing practice statistics are unchanged.

Each step is tested locally, and anything that touches the live database waits for your go-ahead.

## 6. Built (first version): how to use it

**Admin, once per PDF**
1. `npm run qb:extract -- ~/Downloads/ITITO_2024.pdf ~/Downloads/copa-qb`
   - Needs poppler (`brew install poppler`).
   - Reads 40 pages at a time.
   - Writes one `qb-<date>-s<shift>.json` per COPA paper, plus a `report.txt` listing questions with missing answers, low extraction confidence or warnings.
   - On the 2024 file: 5 papers, 500 questions, every answer present, 27 flagged for review (mostly options that are pictures in the PDF).
2. Upload the JSON files to the Drive folder and share each one as "Anyone with the link can view".
3. Admin > **PYQ Bank** > paste each file's link. The questions start as "pending", or as "needs correction" when text is missing.
   - Adding the same file again is refused.
   - A newer file for the same paper waits until you confirm it. Your decisions are kept, and approved questions whose text changed are marked "changed since approval".
4. "Analyse" runs the AI in batches. It only suggests categories, keeps fields you set by hand, and never changes a status or an answer.
5. "Find repeats across papers" counts exact copies and close matches. Questions whose options are pictures are never matched.
6. Review: search, filters, sorting, bulk approve or reject, and a detail page.
   - The detail page has English and Hindi side by side, the source PDF page, the AI's reasons, similar questions and the change history.
   - Approval needs the question text, four options and an official or verified answer.
7. Spreadsheet round trip: "Download all (CSV)", edit it in Excel or Google Sheets, then "Import an edited sheet".
8. Export the approved questions as JSON (`copa-iti-questions/v1`, plus a `pyq` block on each question).

**Students:** **PYQ Bank** in the main menu has these sections:
- Previous year papers
- Important, Subject-wise, Topic-wise and Exam-wise questions
- Archive and Bookmarks
- PYQ performance

The tests have practice and test modes, a question palette, mark for review, and English, Hindi or both. There is no negative marking by default; −0.25 is an option labelled as not the exam rule.

**Separation:** the module has its own tables (`qb_*`, migration 0043), its own routes (`/qb`, `/admin/qb`, `/api/qb/export`) and its own components. To remove it:
- drop those tables and the function `qb_audit_row`
- delete the routes, `lib/qb.ts`, `lib/qbCore.ts` and `scripts/qb-extract.mjs`
- remove the menu items in `components/Nav.tsx` and `components/SiteHeader.tsx`

**Not in this version:**
- OCR for scanned PDFs (the 2016 Hindi papers and the coaching-site scans)
- native `.xlsx` files (CSV opens in Excel)
- a live Google Sheets link
- automatic listing of the Drive folder (each file's link is added once)
