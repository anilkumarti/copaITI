# Source for gap-set-2.json / .sql. Run: python3 supabase/question-banks/gap-set-2.src.py
# "Syllabus gap practice set 2 (December 2026 audit)": original questions on CTS 3.0 / MPESB syllabus points that the
# December 2026 question audit found with few or no questions (normalisation, joins, subqueries, ER and data models,
# LibreOffice and image formats, CMS and web authoring, JavaScript Date and Math, Git, social engineering, directory
# services, OpenStack and cloud models, Python files, modules, strings and iterators, Java basics, chargebacks and
# payment flow, Scenario Manager, sheet links and protection, Power Pivot). See docs/question-audit-2026-12.md.
#
# Each item: (subject, topic, difficulty 1-4, stem, right answer, [three wrong answers], explanation).
import json, os, random

Q = [
# ---- mysql / ddl-dml
('mysql', 'ddl-dml', 2, 'Splitting a table to remove repeated data and update problems, step by step through 1NF, 2NF and 3NF, is called:', 'Normalisation', ['Indexing', 'Encryption', 'Replication'], 'Normalisation organises columns and tables so each fact is stored once. 1NF, 2NF and 3NF are its usual stages.'),
('mysql', 'ddl-dml', 2, 'A table is in First Normal Form (1NF) when:', 'Every column holds a single (atomic) value and there are no repeating groups', ['Every table has at least two foreign keys', 'No column allows NULL values', 'All columns are indexed'], '1NF needs atomic values in each cell, for example one phone number per cell instead of a list.'),
('mysql', 'ddl-dml', 3, 'A table is in 2NF but a non-key column depends on another non-key column (for example Pincode decides City). Which normal form does this break?', '3NF', ['1NF', '2NF', 'It breaks no normal form'], '3NF removes transitive dependency: non-key columns must depend only on the key. City should move to a separate table keyed by Pincode.'),
# ---- mysql / queries
('mysql', 'queries', 2, 'Which join returns only the rows that have matching values in both tables?', 'INNER JOIN', ['LEFT JOIN', 'RIGHT JOIN', 'CROSS JOIN'], 'INNER JOIN keeps matching rows only. LEFT JOIN also keeps unmatched rows of the left table, filling NULLs on the right.'),
('mysql', 'queries', 3, "students LEFT JOIN fees ON students.roll = fees.roll is run. A student has no row in fees. What appears for that student's fee columns?", 'NULL', ['The student is left out', 'An error is raised', 'Zero'], 'A LEFT JOIN keeps every row of the left table. Where the right table has no match, its columns are NULL.'),
('mysql', 'queries', 2, 'Which join keeps all rows of the second (right) table, even those with no match in the first table?', 'RIGHT JOIN', ['INNER JOIN', 'SELF JOIN', 'NATURAL JOIN'], 'RIGHT JOIN is the mirror of LEFT JOIN: every row of the right table appears, with NULLs where the left table has no match.'),
('mysql', 'queries', 3, 'What does this query return? SELECT name FROM students WHERE marks > (SELECT AVG(marks) FROM students);', 'Students whose marks are above the class average', ['Students with the highest mark only', 'The average mark', 'Students with marks below average'], 'The inner query (a subquery) works out the average first; the outer query then keeps students above it.'),
('mysql', 'queries', 2, 'A SELECT statement written inside another SQL statement, in brackets, is called a:', 'Subquery', ['View', 'Trigger', 'Cursor'], 'A subquery (inner query) gives a value or list that the outer query then uses, often in WHERE or FROM.'),
# ---- mysql / ddl-dml
('mysql', 'ddl-dml', 2, 'In an E-R diagram, what does a rectangle stand for?', 'An entity', ['An attribute', 'A relationship', 'A primary key'], 'Chen notation: rectangle = entity, ellipse = attribute, diamond = relationship. A key attribute is underlined.'),
('mysql', 'ddl-dml', 2, 'Which data model stores data in tables of rows and columns linked by keys?', 'Relational model', ['Hierarchical model', 'Network model', 'Object file model'], 'MySQL is a relational DBMS. The hierarchical model uses a tree; the network model uses records joined by links.'),
('mysql', 'ddl-dml', 2, 'Why is an index created on a column such as roll_no?', 'To speed up searching and sorting on that column', ['To encrypt the column', 'To stop NULL values', 'To make the table read-only'], 'CREATE INDEX builds a lookup structure, so WHERE and ORDER BY on that column run faster. It slows inserts slightly.'),
# ---- word-ppt / presentations
('word-ppt', 'presentations', 1, 'In LibreOffice (and OpenOffice), which program is used to make presentations?', 'Impress', ['Writer', 'Calc', 'Base'], 'Writer is the word processor, Calc the spreadsheet, Impress the presentation program and Base the database.'),
('word-ppt', 'presentations', 1, 'LibreOffice Calc does the same job as which Microsoft Office program?', 'Excel', ['Word', 'PowerPoint', 'Access'], 'Calc is a free, open-source spreadsheet that can open and save .xlsx files. Its own format is .ods.'),
('word-ppt', 'presentations', 2, 'What is the default file format of a LibreOffice Impress presentation?', '.odp', ['.pptx', '.ods', '.odt'], 'OpenDocument formats: .odt text (Writer), .ods spreadsheet (Calc), .odp presentation (Impress).'),
('word-ppt', 'presentations', 2, 'Which image format supports a transparent background and lossless compression, so it suits logos on slides?', 'PNG', ['JPEG', 'BMP', 'MP4'], 'PNG is lossless and supports transparency. JPEG is lossy and has no transparency; it suits photographs.'),
('word-ppt', 'presentations', 2, 'Which image format uses lossy compression and is best for photographs?', 'JPEG', ['GIF', 'PNG', 'SVG'], 'JPEG throws away detail the eye hardly notices, giving small photo files. GIF supports only 256 colours.'),
('word-ppt', 'presentations', 1, 'Cutting away the unwanted outer parts of a picture on a slide is called:', 'Cropping', ['Compressing', 'Grouping', 'Rotating'], 'Crop is on the Picture Format tab. Compress Pictures reduces the file size instead.'),
# ---- word-ppt / word
('word-ppt', 'word', 2, 'A ready-made document file used as the starting point for new documents with the same layout is a:', 'Template', ['Macro', 'Style', 'Section'], "Word templates use .dotx (.dotm with macros). A new document based on it keeps the template's text, styles and layout."),
# ---- html-css / html
('html-css', 'html', 1, 'WordPress and Joomla are examples of:', 'Content management systems (CMS)', ['Web browsers', 'Programming languages', 'Web servers'], 'A CMS lets users create and update website content through a dashboard without writing HTML for every page.'),
('html-css', 'html', 2, 'What is the main advantage of a CMS for an institute website?', 'Staff can add and edit pages without coding', ['It needs no web server', 'It works without the internet', 'It makes the site static'], 'Content is stored in a database and shown through themes, so non-programmers can publish notices and pages.'),
('html-css', 'html', 2, 'A web authoring tool that lets you design pages visually while it writes the HTML is called a:', 'WYSIWYG editor', ['Compiler', 'Debugger', 'FTP client'], "WYSIWYG means 'what you see is what you get'. Adobe Dreamweaver and KompoZer are examples."),
('html-css', 'html', 2, 'Which HTML element makes a drop-down list in a form?', '<select> with <option> items', ['<input type="list">', '<datalist> only', '<dropdown>'], '<select> holds <option> elements. There is no <dropdown> tag in HTML.'),
# ---- javascript / basics
('javascript', 'basics', 2, 'Which JavaScript statement creates an object holding the current date and time?', 'new Date()', ['Date.now', 'Date.today()', 'getDate()'], 'new Date() makes a Date object. Date.now() returns only a number of milliseconds since 1 January 1970.'),
('javascript', 'basics', 3, 'For a Date object d, what does d.getMonth() return in January?', '0', ['1', '"Jan"', '"January"'], 'getMonth() counts months from 0 (January) to 11 (December). getDate() returns the day of the month, 1 to 31.'),
('javascript', 'basics', 2, 'What does Math.round(4.5) return in JavaScript?', '5', ['4', '4.5', 'NaN'], 'Math.round rounds .5 up for positive numbers. Math.floor(4.5) gives 4 and Math.ceil(4.1) gives 5.'),
('javascript', 'basics', 2, 'Which expression gives a random whole number from 1 to 6, like a dice?', 'Math.floor(Math.random() * 6) + 1', ['Math.random(6)', 'Math.round(6)', 'Math.random() * 6'], 'Math.random() gives 0 up to (not including) 1. Times 6, floored, gives 0 to 5; adding 1 gives 1 to 6.'),
# ---- javascript / dom
('javascript', 'dom', 2, 'Which pop-up box asks the user to type a value and returns it?', 'prompt()', ['alert()', 'confirm()', 'console.log()'], 'alert() only shows a message; confirm() returns true or false for OK or Cancel; prompt() returns the typed text, or null.'),
# ---- javascript / basics
('javascript', 'basics', 1, 'GitHub is mainly used to:', 'Host code in Git repositories and work on it together', ['Design logos', 'Send bulk SMS', 'Run antivirus scans'], 'GitHub stores Git repositories online with history, issues and pull requests. It can also host static sites (GitHub Pages).'),
('javascript', 'basics', 2, 'Which Git command saves the staged changes into the local repository history?', 'git commit', ['git push', 'git clone', 'git status'], 'git add stages changes, git commit records them locally, and git push sends the commits to a remote such as GitHub.'),
# ---- cyber-security / security
('cyber-security', 'security', 1, 'A caller pretends to be from the bank and asks for an OTP. This kind of attack is called:', 'Social engineering', ['Denial of service', 'Brute force', 'SQL injection'], 'Social engineering tricks people rather than machines. Phishing (email), vishing (voice) and smishing (SMS) are common forms.'),
('cyber-security', 'security', 2, 'Following an employee through a locked door without swiping a card is called:', 'Tailgating', ['Spoofing', 'Sniffing', 'Pharming'], 'Tailgating (piggybacking) is physical social engineering. Pharming sends users to fake sites by poisoning DNS.'),
('cyber-security', 'security', 2, 'Which service stores user accounts and lets administrators control logins and permissions across a Windows network?', 'Active Directory', ['Task Scheduler', 'Disk Management', 'Event Viewer'], "Active Directory is Microsoft's directory service, run on domain controllers. LDAP is the protocol used to query directories."),
# ---- cloud-sdlc / cloud
('cloud-sdlc', 'cloud', 2, 'OpenStack is:', 'Open-source software for building private and public clouds', ['A Microsoft spreadsheet', 'A paid antivirus', 'A mobile operating system'], 'OpenStack controls pools of compute, storage and networking, mainly as Infrastructure as a Service (IaaS).'),
('cloud-sdlc', 'cloud', 3, 'In OpenStack, which component manages virtual machines (compute)?', 'Nova', ['Swift', 'Keystone', 'Horizon'], 'Nova = compute, Swift = object storage, Keystone = identity, Horizon = web dashboard, Neutron = networking, Cinder = block storage.'),
('cloud-sdlc', 'cloud', 2, 'A cloud used by several organisations with shared concerns, such as government departments, is a:', 'Community cloud', ['Public cloud', 'Private cloud', 'Personal cloud'], 'Deployment models: public (anyone), private (one organisation), community (a group with common needs) and hybrid (a mix).'),
('cloud-sdlc', 'cloud', 2, 'Running several virtual machines on one physical server is made possible by:', 'A hypervisor', ['A router', 'A compiler', 'A UPS'], "The hypervisor (for example VMware ESXi, Hyper-V or KVM) shares the server's CPU, memory and disk among the VMs."),
# ---- python / basics
('python', 'basics', 2, 'Which statement opens notes.txt for reading in Python?', 'open("notes.txt", "r")', ['read("notes.txt")', 'file.open("notes.txt")', 'open("notes.txt", "w")'], 'Mode "r" reads (the default). "w" creates or overwrites the file, and "a" adds to the end.'),
('python', 'basics', 3, 'What happens to existing content when a file is opened with mode "w"?', 'It is erased before writing', ['It is kept and new text is added at the end', 'The file opens read-only', 'An error is raised'], '"w" truncates the file. Use "a" (append) to keep the old content and write at the end.'),
('python', 'basics', 2, 'Why is with open("data.txt") as f: preferred?', 'It closes the file automatically when the block ends', ['It makes the file read faster', 'It encrypts the file', 'It creates a backup'], 'The with statement closes the file even if an error occurs, so you do not need f.close().'),
('python', 'basics', 2, 'Which statement correctly gets the square root of 16 using a module?', 'import math then math.sqrt(16)', ['sqrt(16) with no import', 'math(16).sqrt', 'import sqrt'], 'The math module must be imported. from math import sqrt also works and lets you call sqrt(16) directly.'),
('python', 'basics', 2, 'Which module is used to work with dates and times in Python?', 'datetime', ['time only', 'calendar only', 'date'], "datetime provides date, time and datetime classes; datetime.date.today() gives today's date."),
('python', 'basics', 2, 'What does "a,b,c".split(",") return?', "['a', 'b', 'c']", ['"abc"', "('a', 'b', 'c')", "['a,b,c']"], 'split breaks a string at the given separator and returns a list. "-".join(list) does the reverse.'),
('python', 'basics', 2, 'What does "  copa  ".strip() return?', '"copa"', ['"  copa"', '"copa  "', '"COPA"'], 'strip() removes spaces at both ends; lstrip() and rstrip() remove them from one end only.'),
# ---- python / control-flow
('python', 'control-flow', 3, 'After it = iter([10, 20]), what does next(it) return the first time?', '10', ['20', '[10, 20]', 'An error'], 'iter() makes an iterator; each next() gives the next item. After the last item, next() raises StopIteration.'),
# ---- python / basics
('python', 'basics', 3, "Which module gives a compact array that holds items of one numeric type, such as array('i', [1, 2, 3])?", 'array', ['list', 'numbers', 'collections'], "The array module stores values of one type code ('i' for int, 'f' for float). A list can mix types."),
('python', 'basics', 1, 'What does print("COPA".lower()) display?', 'copa', ['COPA', 'Copa', 'cOPA'], 'lower() returns the text in small letters; upper() returns capitals.'),
# ---- java / basics
('java', 'basics', 1, 'Java source code is compiled into what, which the JVM then runs?', 'Bytecode (.class files)', ['Machine code for one CPU only', 'HTML', 'Python scripts'], 'javac turns .java files into platform-independent bytecode; the Java Virtual Machine runs it on any system.'),
('java', 'basics', 2, 'Which method is the starting point of a Java application?', 'public static void main(String[] args)', ['void start()', 'public void run()', 'static int begin()'], 'The JVM looks for main with exactly this signature to begin running the program.'),
# ---- java / oop
('java', 'oop', 2, 'Which Java keyword lets a class take over the fields and methods of another class?', 'extends', ['implements', 'import', 'inherits'], 'class Dog extends Animal is inheritance. A class uses implements for interfaces.'),
# ---- ecommerce / basics
('ecommerce', 'basics', 2, 'A customer disputes a card payment and the bank takes the money back from the seller. This is called a:', 'Chargeback', ['Refund', 'Cashback', 'Settlement'], 'A chargeback is started by the card issuer after a customer dispute. A refund is given by the seller on their own.'),
('ecommerce', 'basics', 2, 'Which service sits between an online shop and the banks, securely passing card or UPI payment details for approval?', 'Payment gateway', ['Web host', 'Search engine', 'Domain registrar'], 'Razorpay, PayU and CCAvenue are payment gateways in India. They encrypt details and return approval or decline.'),
('ecommerce', 'basics', 2, 'In card payment processing, checking that the card is valid and has enough funds before the order is accepted is called:', 'Authorisation', ['Settlement', 'Shipping', 'Invoicing'], "Authorisation approves and blocks the amount; settlement later moves the money to the seller's account."),
('ecommerce', 'basics', 1, 'Which is the correct usual order of online order processing?', 'Order placed, payment confirmed, packed and shipped, delivered', ['Ship, pay, order', 'Delivered, packed, ordered', 'Payment after the return period'], 'Order processing runs from order and payment to picking, packing, shipping and delivery, with tracking at each step.'),
# ---- spreadsheets / advanced
('spreadsheets', 'advanced', 2, 'Which Excel tool saves several sets of input values (for example best, likely and worst case) and switches between them?', 'Scenario Manager', ['Goal Seek', 'Flash Fill', 'Freeze Panes'], 'Scenario Manager is under Data, What-If Analysis. Goal Seek finds one input for a target result.'),
('spreadsheets', 'advanced', 2, 'Which formula picks up cell B2 from a sheet named Marks in the same workbook?', '=Marks!B2', ['=Marks.B2', '=B2@Marks', '=[Marks]B2'], "Sheet name, exclamation mark, cell. If the sheet name has spaces, use quotes: ='Term 1'!B2."),
('spreadsheets', 'advanced', 2, 'Cells are unlocked and then Protect Sheet is turned on. What can a user now do?', 'Edit only the unlocked cells', ['Edit every cell', 'Edit nothing, not even unlocked cells', 'Delete the sheet'], 'All cells are locked by default, but locking works only after Review, Protect Sheet. Unlock the input cells first.'),
# ---- spreadsheets / power-query
('spreadsheets', 'power-query', 3, 'In Excel, which feature builds a data model from several related tables so a PivotTable can use them together?', 'Power Pivot', ['Text to Columns', 'Conditional Formatting', 'Format Painter'], 'Power Pivot holds a data model with relationships between tables; measures in it are written in DAX.'),
]

N_EXPECTED = 57
assert len(Q) == N_EXPECTED, len(Q)

rng = random.Random(2612)
positions = [i % 4 for i in range(len(Q))]
rng.shuffle(positions)

out = []
for i, (subject, topic, diff, stem, right, wrong, why) in enumerate(Q):
    assert len(wrong) == 3 and right not in wrong and len(set(wrong)) == 3, stem
    assert diff in (1, 2, 3, 4), stem
    pos = positions[i]
    opts = wrong[:pos] + [right] + wrong[pos:]
    out.append({
        'subject': subject, 'topic': topic, 'stem_en': stem,
        'options': [{'key': k, 'en': o} for k, o in zip('ABCD', opts)],
        'correct': 'ABCD'[pos], 'explanation_en': why, 'marks': 1, 'negative_marks': 0, 'difficulty': diff,
    })

HERE = os.path.dirname(os.path.abspath(__file__))
TITLE = 'Syllabus gap practice set 2 (December 2026 audit)'
json.dump({'format': 'copa-iti-questions/v1', 'title': TITLE, 'track': 'trade', 'questions': out},
          open(os.path.join(HERE, 'gap-set-2.json'), 'w'), ensure_ascii=False, indent=1)

# One paper. Skipped if a paper of that title exists; each question is skipped if a published question of the same
# subject has the same stem.
tpl = open(os.path.join(HERE, 'computer-hardware-3.sql')).read()
head, rest = tpl.split('$j$[', 1)
tail = rest.split(']$j$', 1)[1]
old_title = 'Computer Hardware - Practice Set 3 (All Topics) - 130 Questions'
assert tpl.count(old_title) == 2 and '$j$' not in json.dumps(out)
block = head + '$j$' + json.dumps(out, ensure_ascii=False) + '$j$' + tail
block = block.replace(old_title, TITLE).replace('computer-hardware-3', 'gap-set-2')
sql = f'-- {TITLE}: {len(out)} questions. Built by gap-set-2.src.py.\n' + (block.split('\n', 1)[1] if block.startswith('--') else block)
open(os.path.join(HERE, 'gap-set-2.sql'), 'w').write(sql)
print(len(out), TITLE)
