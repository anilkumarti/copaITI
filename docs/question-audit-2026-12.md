# Question audit, December 2026

Every published question in the bank (3,091 on 29 December 2026) was read one by one: stem, options, key and
explanation. Each got exactly one verdict. The full list, one row per question, is
[question-audit-2026-12.csv](question-audit-2026-12.csv). Migration `0072_question_audit.sql` applies the changes and
keeps the same list in `public.question_audit` (admins only), with every question's state before the audit.

## Scale used

| Verdict | Meaning | What happens |
|---|---|---|
| A, highly relevant | Core CTS 3.0 / MPESB syllabus point, or asked in a 2024 paper | Kept |
| B, relevant | In the syllabus, less often asked | Kept |
| C, low priority | Detail at the edge of the syllabus; fine for practice, not for revision | Kept |
| D, irrelevant | Beyond COPA (protocol internals, CPU architecture, connector and spec trivia, AI research terms) | Withdrawn |
| E, needs correction | Text, explanation or filing wrong; the key is right in every case | New version |
| F, duplicate | Same fact and same answer as a question that stays | Withdrawn; row names the copy kept |

Withdrawn means the app's own withdraw (`withdrawn = true`, `status = 'retired'`): reversible, students keep the
question in tests they already took. Nothing is deleted.

**Syllabus used.** No 2027 MPESB syllabus or notice is out yet. The audit used the DGT COPA CTS 3.0 trade theory and
the MPESB Training Officer 2024 pattern (75 trade + 25 general), as recorded in `syllabus-checklist.md` and
`weightage-research.md`, and calibrated against the three 2024 papers in the app. Those papers asked MS Access, PHP,
RFC numbers, 10GBASE-LR and Linux history, so such questions were rated by that evidence rather than removed.

## Totals

| A | B | C | D | E | F | Total |
|---|---|---|---|---|---|---|
| 1,585 | 601 | 322 | 78 | 15 | 490 | 3,091 |

- **Wrong answer keys: none found.** All 15 E items are explanation, wording, broken characters or filing.
- **Withdrawn: 568** (78 D + 490 F). **Kept: 2,523.** **Added: 57** new questions (gap set 2). Bank after: 2,580.
- **Questions from the 2024 papers (225):** A 137, B 83, E 5. None is withdrawn. Where a 2024 question had a
  copy elsewhere, the 2024 one is kept and the copy withdrawn.
- **Difficulty:** 25 levels corrected, mostly level 4 on recall questions (for example NAND/NOR identification
  4 → 2) and a few level 1 that need a calculation.

## By subject

| Subject | A | B | C | D | E | F | Total | Kept |
|---|---|---|---|---|---|---|---|---|
| Computer hardware | 296 | 170 | 126 | 25 | 2 | 40 | 659 | 594 |
| Networking | 313 | 108 | 73 | 17 | 0 | 75 | 586 | 494 |
| OS and hardware | 220 | 65 | 38 | 23 | 4 | 68 | 418 | 327 |
| Spreadsheets | 85 | 21 | 9 | 1 | 3 | 36 | 155 | 118 |
| Cyber security | 76 | 34 | 8 | 2 | 1 | 30 | 151 | 119 |
| Word and PowerPoint | 88 | 16 | 1 | 0 | 1 | 32 | 138 | 106 |
| JavaScript | 38 | 52 | 13 | 1 | 0 | 19 | 123 | 103 |
| HTML and CSS | 60 | 26 | 2 | 0 | 0 | 29 | 117 | 88 |
| MySQL | 67 | 10 | 4 | 0 | 0 | 25 | 106 | 81 |
| Python | 65 | 9 | 3 | 0 | 0 | 18 | 95 | 77 |
| Cloud and SDLC | 26 | 31 | 5 | 0 | 0 | 28 | 90 | 62 |
| General knowledge | 62 | 7 | 0 | 0 | 0 | 14 | 83 | 69 |
| Maths and science | 58 | 6 | 1 | 0 | 1 | 16 | 82 | 66 |
| Basic computer | 57 | 6 | 0 | 0 | 0 | 12 | 75 | 63 |
| Reasoning | 52 | 3 | 2 | 0 | 3 | 14 | 74 | 60 |
| E-commerce | 13 | 25 | 6 | 0 | 0 | 21 | 65 | 44 |
| AI tools | 0 | 0 | 29 | 9 | 0 | 12 | 50 | 29 |
| Java | 9 | 12 | 2 | 0 | 0 | 1 | 24 | 23 |

The per-topic table is in the CSV (filter by subject and topic).

## What was wrong

**Duplicates were the biggest problem.** The same fact appeared up to five times across banks, for example "which
OSI layer does routing", "where is the BIOS stored", "what does $A$1 mean", "Alt + Tab", Presenter View, mail merge.
Practice and mocks drew the same question again and again.

**Irrelevant depth (D).** Mostly in OS-hardware and networking imports: TCP state machine, slow start and fast
retransmit; MMU, TLB, NUMA, cache mapping; USB 3.2 Gen 2x2, Thunderbolt and HDMI connector letters; PCIe lane
bandwidth, CAS latency, SSD TBW; STRIDE; AI research terms (RAG, temperature, the Transformer paper).

**AI tools** is not in the board's list. The app already keeps it out of practice pools; 21 of its 50 questions are
now withdrawn and the remaining 29 are C.

**Corrections (E, 15):**

| Question | Fix |
|---|---|
| 2024 paper: Ctrl + X in Excel | Explanation did not say what Ctrl + X does |
| 2024 paper: Ctrl + Home | Explanation now says A1, and Ctrl + End the last used cell |
| 2024 paper: Win + Ctrl + D | Explanation says it adds a virtual desktop |
| 2024 paper: Win + I | Explanation says it opens Settings |
| 2024 paper: DDR | Was filed under science; moved to Computer hardware › Memory |
| Ctrl + ; | Explanation says it enters today's date |
| Fire Class E | Stem claimed an IS classification; now "ITI trade-theory books" |
| IT Act Section 43A | Explanation notes the DPDP Act 2023 omits it once in force |
| UPS VA × power factor | Said PSU; a VA rating with power factor is a UPS. Level 4 → 3 |
| Electric shock first steps | Moved to Safety, first aid and e-waste; level 4 → 2 |
| 5 questions | Broken characters (‚Äî, ¬∞, ¬≤, ‚Üí, ¬´ ¬») repaired |

## Syllabus gaps and gap set 2

Keyword counts over the kept questions found these CTS points thin or missing. `question-banks/gap-set-2.sql` adds
57 original questions (1 mark, no negative marking) for them:

| Area | Kept before | Added |
|---|---|---|
| Normalisation, ER model, data models, indexes | 2 to 4 each | 6 |
| SQL joins and subqueries | 3 each | 5 |
| LibreOffice / OpenOffice, image formats, cropping, templates | 0 to 5 | 7 |
| CMS, web authoring, form drop-downs | 1 to 2 | 4 |
| JavaScript Date and Math, pop-up boxes, Git and GitHub | 1 to 4 | 7 |
| Social engineering, directory services | 2 to 4 | 3 |
| OpenStack, community cloud, hypervisor | 0 to 4 | 4 |
| Python files, modules, datetime, strings, iterators, array | 0 to 4 | 10 |
| Java basics | 23 | 3 |
| Chargeback, payment gateway, authorisation, order processing | 0 to 2 | 4 |
| Scenario Manager, sheet links, protection, Power Pivot | 1 to 2 | 4 |

`question-banks/gap-set-3.sql` adds 43 more: 17 on DOS (internal and external commands, FORMAT, TREE, PATH, PROMPT,
redirection, FIND, FC, AUTOEXEC.BAT, CONFIG.SYS, COMMAND.COM) and 26 on Madhya Pradesh beyond history (geography,
rivers and dams, wildlife, tribes and festivals, crafts, legislature, industry and minerals). Facts that change
often, such as the number of districts or scheme amounts, are left out. Still thin: current affairs 2025-26.

## Applying it

1. `supabase/migrations/0072_question_audit.sql`: audit table, withdrawals, new versions, levels, paper counts.
   Safe to run twice. A fix is skipped if the question was edited after 29 December 2026.
2. `supabase/question-banks/gap-set-2.sql`: the new paper. Skipped if a paper with that title exists, and any
   question whose stem matches a published one in the same subject.

## Rolling back

```sql
-- Withdrawals
update public.questions q set withdrawn = a.prior_withdrawn, status = a.prior_status
from public.question_audit a where a.question_id = q.id and a.action = 'withdraw' and a.applied_at is not null;
-- Corrections and levels (the new versions stay in question_versions, unused)
update public.questions q set current_version_id = a.prior_version_id, topic_id = a.prior_topic_id,
  subject_id = a.prior_subject_id, track = a.prior_track, difficulty = a.prior_difficulty
from public.question_audit a where a.question_id = q.id and a.action in ('edit', 'level') and a.applied_at is not null;
update public.question_audit set applied_at = null;
update public.papers p set question_count = (select count(*) from public.questions q where q.paper_id = p.id and not q.withdrawn);
-- Gap set 2: retire its paper from /admin, or
update public.questions set status = 'retired', withdrawn = true
where paper_id = (select id from public.papers where title = 'Syllabus gap practice set 2 (December 2026 audit)');
```

## PYQ Bank

The PYQ Bank (`qb_items`, 800 items from 12 official papers) is kept separate and was not changed. From its own
review fields: 777 approved (484 official, 293 verified), 23 marked needs correction (16 official, 7 unverified).
Those 23 are for the PYQ Bank's own review screen.
