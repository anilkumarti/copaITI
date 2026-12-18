# Expected question weightage: research report (for review)

Prepared 19 Dec 2026. Nothing in the app or the database has been changed yet.

## Summary
- **Official:** only the split of 75 trade marks and 25 general marks. The rulebooks give no split by subject or topic.
- **Printed in the board's answer files (2022 and 2024):** each question carries a section label. From these labels, the general part of every 2024 paper had exactly 6 GK, 6 general computer, 6 reasoning, 4 maths and 3 science questions.
- **Estimated:** the split of the 75 trade questions by subject. The board does not label these. I sorted all 675 trade questions from the 9 official papers of 2022 and 2024 into the app's subjects, then counted them.
- **Not available:** a reliable split inside a few subjects (MySQL, JavaScript, Python, Java) and for most of the 18 hardware topics. Too few questions, or too hard to separate. These should say "Weightage not officially available".

## Sources
| Source | Year | What it gives | Trust |
| --- | --- | --- | --- |
| MPESB rulebook 2026, chapter 4 (board PDF; archived copy at web.archive.org, 15 Jan 2026) | 2026 | 75 trade + 25 general, 1 mark each, no negative marking, 13-item COPA syllabus | Official |
| MPESB rulebook 2024, page 48 | 2024 | The same 13-item COPA syllabus, word for word | Official |
| MPESB question bank file `QB_2024/ITITO_2024.pdf`, pages 1, 38, 112, 717, 755 | 2024 | 5 COPA papers (30 Sep S1 and S2, 1 Oct S1 and S2, 3 Oct S1), the right answers and a section label on every question | Official |
| MPESB question bank file `QB_2022/ITITO_2022_QB.pdf`, pages 872, 934, 996, 1057 | 2022 | 4 COPA papers (23 and 24 Dec, two shifts each), with section labels | Official |
| MPESB 2016 final answer keys (3 shifts, 6 Nov 2016) | 2016 | 3 COPA papers | Official, but an older syllabus (Tally and VBA questions appear). Used for reference only |
| DGT COPA CTS 3.0 curriculum hours | 2025 | Training hours | Not used. Teaching hours are not exam weightage |

No official COPA paper from the 2026 exam has been published, so 2026 is not in the counts.

## Method
1. **Extract.** I took the English text of every COPA question from the board's own files. That gives 900 trade questions: 2016 (225), 2022 (300) and 2024 (375).
2. **Sort.** Keyword rules sorted each question into one app subject and topic. I then read every one of the 899 placements and corrected the wrong ones, about 300 of them. Questions with no clear home went to "Other". The label for each question, without the question text, is in `docs/weightage-labels.csv`.
3. **Leave out cancelled questions** (12 in all).
4. **Estimate.** The estimate pools 2022 and 2024: 658 questions after removing cancelled and "Other". Each subject's share is scaled to 75 marks and rounded so the total is exactly 75. 2016 is left out because the syllabus has changed since then.
5. **Rate the confidence of each estimate:**
   - **High:** 60 or more questions, and the 2022 and 2024 rates per paper are within about 30% of each other.
   - **Medium:** at least 20 questions, but the rate moved more than that between years.
   - **Low:** fewer than 20 questions, or the rate changed a lot.

**Limits.** I did the sorting, not the board, and some questions fit two subjects. Examples: "Ctrl + C" (Word or Windows), and spam (internet or security). About 2.4% of questions were "Other": 8 banking questions in 2022, plus 8 that were unclear. The 2016 parse caught 213 of 225 trade questions. None of this predicts a future paper.

## Trade part (75 marks): subject estimates
"Per paper" is the average number of questions in one paper that year.

| Subject (syllabus item) | 2022 per paper | 2024 per paper | Estimate, of 75 | % of 100 | Confidence | App today |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| Word processing + presentations (2, 4) | 13.8 | 11.2 | **13** | 13% | High | 11 |
| Networks and Internet (6) | 8.2 | 15.4 | **13** | 13% | Medium (rose sharply in 2024) | 12 |
| Operating systems: Windows, Linux, DOS (1) | 7.8 | 9.4 | **9** | 9% | High | 11 |
| Spreadsheets, basic + advanced (3, 9) | 8.2 | 8.8 | **9** | 9% | High | 8 |
| Computer hardware and fundamentals (1) | 9.5 | 7.0 | **8** | 8% | Medium | 7 |
| Cyber security + IT Act (11) | 4.2 | 9.2 | **7** | 7% | Medium (doubled in 2024) | 8 |
| Python / Java and general programming (13) | 6.5 | 2.0 | **4** | 4% | Low (fell sharply in 2024) | 3 |
| MySQL / database (5) | 3.8 | 3.6 | **4** | 4% | Medium | 4 |
| HTML and CSS (7) | 2.5 | 3.6 | **3** | 3% | Medium | 4 |
| Cloud and SDLC (12) | 4.2 | 1.0 | **2** | 2% | Low | 2 |
| JavaScript (8) | 2.2 | 2.4 | **2** | 2% | Medium | 3 |
| E-commerce (10) | 1.2 | 0.2 | **1** | 1% | Low | 2 |
| AI tools (not in syllabus) | 0 | 0 | **0** | 0% | Not in syllabus | 0 |

"Python / Java and general programming" includes 18 questions that name no language: loops, operators, compilers and the like. Python questions alone were 8 in 2022 and 1 in 2024, and Java questions were the same.

What changes compared with the app's current guide (which used 3 papers of 2024):
- Word processing and presentations go up by 2.
- Operating systems go down by 2.
- Spreadsheets and hardware each go up by 1.
- Cyber security, HTML/CSS, JavaScript and e-commerce each go down by 1.
- Programming goes up by 1.

## Trade part: topic estimates (only where the data supports it)
| Subject | Topic | Questions (2022 + 2024) | Estimate, of 75 | Confidence |
| --- | --- | ---: | ---: | --- |
| Word processing | Word | 75 | about 8.5 | High |
| Word processing | Presentations | 36 | about 4 | Medium |
| Networking | OSI and TCP/IP | 41 | about 4.5 | Medium |
| Networking | Devices, cables, topology | 35 | about 4 | Medium |
| Networking | Internet, web, e-mail | 34 | about 4 | Medium |
| Operating systems | Windows and general OS | 53 | about 6 | High |
| Operating systems | Linux | 19 | about 2 | Low |
| Operating systems | DOS | 6 | under 1 | Low |
| Operating systems | PowerShell | 0 | Weightage not officially available | — |
| Spreadsheets | Basics and formulas | 59 | about 6.5 | High |
| Spreadsheets | Advanced (charts, pivot, lookup, macros) | 17 | about 2 | Low |
| Spreadsheets | Power Query | 1 | under 1 | Low |
| Cyber security | Security | 60 | about 6.5 | Medium |
| Cyber security | IT Act | 3 | under 1 | Low |
| Hardware | Fundamentals and history | 18 | about 2 | Low |
| Hardware | Number systems and logic gates | 14 | about 1.5 | Low |
| Hardware | Storage devices | 10 | about 1 | Low |
| Hardware | The other 15 topics | 0 to 9 each | under 1 each | Low |
| Cloud and SDLC | Cloud | 20 | about 2 | Low |
| Cloud and SDLC | SDLC | 2 | under 1 | Low |
| HTML and CSS | HTML / CSS | 24 / 4 | about 2.5 / under 1 | Low |
| MySQL, JavaScript, Python, Java | basics / queries / DOM / OOP and so on | — | Weightage not officially available (split not reliable) | — |

## General part (25 marks)
Counts are from the section labels printed in the board's files, so they are not my estimates. They are what the 2022 and 2024 papers contained, not a promise for the next exam.

| Section | 2022 (each of 4 papers) | 2024 (each of 5 papers) | Shown in app | Confidence |
| --- | ---: | ---: | ---: | --- |
| General knowledge | 5 | 6 | 6 | High (board label) |
| General computer | 5 | 6 | 6 | High |
| Reasoning | 5 | 6 | 6 | High |
| Maths | 5 | 4 | 4 | High |
| Science | 5 | 3 | 3 | High |

The 2026 rulebook only says 25 questions from Class 10 level science, maths, general knowledge, reasoning and basic computer. The app's current numbers already match 2024.

## Proposed wording in the app (after your review)
- **Badge beside a subject:** "≈13% · about 13 Qs" (estimated). The total 75/25 split would be marked "Official".
- **Info tip:** "Estimated from the 9 official MPESB COPA papers of 2022 and 2024, sorted by subject by this app. The board does not publish a subject split. Confidence: High. Actual papers can differ."
- **Where there is too little data:** "Weightage not officially available."
- **Where it would show:**
  - Syllabus page
  - Subject cards (Practice and Learn)
  - Topic pages
  - Study notes
  - The Plan page (which already uses these numbers to rank topics)

## Decisions for you
1. **How to weight the years.** I pooled 2022 and 2024 equally per question. The alternative is to use 2024 only, as the syllabus is the same as 2026 and it is more recent. That would give Networks 15, Cyber security 9 and Programming 2.
2. **Mock test.** The full mock uses the same numbers, so changing the weights also changes the mix of subjects in every new full mock.
