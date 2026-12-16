# MP ITI Training Officer (COPA): syllabus checklist for notes

Prepared 16 Dec 2026. Status key: [ ] note not written, [~] draft, [x] published.

## Sources and how far to trust them
| Source | What it gives | Trust |
| --- | --- | --- |
| [MPESB 2026 rulebook, chapter 4, dated 16/01/2026, pages 63-72](https://www.resultbharat.com/NOTICE/MPESB-ITI-Training-Officer-2026-Exam_Pattern-Syllabus.pdf) | Exam scheme and the recruitment syllabus (COPA is paper code 06, page 68) | Carries the MPESB footer, but it is a copy on a third-party site. Compare with the board's own copy. |
| [DGT COPA CTS 3.0, NSQF 3.5, revised Aug 2025](https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf), pages 13-36 | Trade theory topics (training curriculum) | Government institute. Use for depth only, not as the exam syllabus. |

## Exam scheme (rulebook page 63)
- One paper, 100 marks, objective.
- 75 marks: trade syllabus.
- 25 marks: Class 10 level science and maths, general knowledge, reasoning, basic computer.
- 2 hours, 1 mark for each right answer, no negative marking, Hindi and English (2024 exam).

## Limitations
- Three COPA papers of 2024 (30 Sep shift 2, 1 Oct shifts 1 and 2) were read. `lib/examWeights.ts` holds how often each topic was asked, and notes list the facts under "Asked in past papers".
- The general section has only four headings. Its topic split below comes from the app, not from the board.
- The board lists "Python / Java" but CTS 3.0 has Python only, so Java depth must come from Java documentation.

## Recruitment syllabus (13 items, page 68) mapped to app topics
| # | Official item | App subject / topic (published questions) | Theory points to cover (CTS 3.0 page) |
| --- | --- | --- | --- |
| 1 | Install and set up operating system and software, with safety | os-hardware: windows (55), dos (49), powershell (24), linux (66), hardware (147); computer-hardware: 18 topics; basic-computer: fundamentals | Safety, extinguishers, motherboard, processors, I/O, Windows, shortcuts, booting, memory, DOS internal and external commands, open source, Linux, PowerShell cmdlets (14-15) |
| 2 | Word processing | word-ppt: word (39) | MS Office, formatting, printing, objects, macro, mail merge, templates, digital signature (16) |
| 3 | Spreadsheet | spreadsheets: basic-formulas (44) | Data types, referencing, functions, sort, filter, validation, charts, pivot, goal seek, scenarios (24) |
| 4 | Presentation slides | word-ppt: presentations (31) | OpenOffice, image editing and formats, PowerPoint, slide shows (20) |
| 5 | MySQL database | mysql: queries (46), ddl-dml (45) | DBMS, RDBMS, data models, schema, normalisation, data types, DDL, DML, DCL, keys, indexes, transactions, ACID, joins, subqueries, functions (28-29) |
| 6 | Networks and Internet | networking: osi-tcpip (83), devices (45), internet (40) | LAN, MAN, WAN, protocols, Ethernet, routing, Wi-Fi, devices, WWW, browsers, DNS, email, video chat, social networking (29-30) |
| 7 | HTML and CSS | html-css: html (55), css (37) | Static and dynamic pages, tags, controls, CSS, CMS, web authoring tools (30-31) |
| 8 | JavaScript | javascript: basics (74), dom (36) | Data types, operators, control, arrays, strings, Math, Date, functions, pop-ups, DOM, animation, web servers, GitHub and CMS (32-33) |
| 9 | Advanced spreadsheets and Power tools | spreadsheets: advanced (33), power-query (30) | Lookup, references, linking, protection, pivot, conditional formatting, Power Query, data modelling (28) |
| 10 | E-commerce | ecommerce: basics (62) | Advantages, payment and order processing, authorisation, chargeback, security, payment gateways (33) |
| 11 | Cyber security | cyber-security: security (73), it-act (37) | SSL, HTTPS, malware, phishing, social engineering, risk, directory services, access control, IT Act, penalties (34) |
| 12 | Cloud concepts and services | cloud-sdlc: cloud (42), sdlc (43) | Benefits, categories (IaaS, PaaS, SaaS), resources, OpenStack. SDLC is in CTS but not named in the board's item (33) |
| 13 | Programs in Python / Java | python: basics (59), control-flow (32); java: basics, oop | Python syntax, types, operators, control, strings, lists, tuples, sets, dictionaries, arrays, iterators, modules, dates, math, I/O, files (34-35) |

## Outside the board's list
- ai-tools (50 questions): AI is in CTS 3.0 (page 34) but not in the board's 13 items. Keep it, mark it low priority.

## Note checklist (app topics)
- [x] os-hardware: windows, dos, powershell, linux, hardware
- [x] computer-hardware: all 18 topics
- [x] word-ppt: word, presentations
- [x] spreadsheets: basic-formulas, advanced, power-query
- [x] mysql: queries, ddl-dml
- [x] networking: osi-tcpip, devices, internet
- [x] html-css: html, css
- [x] javascript: basics, dom
- [x] ecommerce: basics
- [x] cloud-sdlc: cloud, sdlc
- [x] cyber-security: security, it-act
- [x] python: basics, control-flow
- [x] java: basics, oop
- [x] ai-tools: basics
- [x] general-knowledge: mp-history, india
- [x] reasoning: series, logic
- [x] maths-science: arithmetic, science
- [x] basic-computer: fundamentals, networks-web
