# Source for exam-pattern-web.json / .sql. Run: python3 supabase/question-banks/exam-pattern-web.src.py
# Web design, programming, databases, Linux and DOS, written in the style of the official MPESB COPA papers: what a
# line of JavaScript, Python or Java prints, HTML tags and CSS rules, SQL commands and clauses, Linux folders and
# commands, DOS commands and e-commerce terms. Checked against every published question so no fact is asked again
# with the same answer. No past-paper text is copied.
from _bank import build

JS = ('javascript', 'basics')
HT = ('html-css', 'html')
CS = ('html-css', 'css')
DD = ('mysql', 'ddl-dml')
QU = ('mysql', 'queries')
JV = ('java', 'basics')
PY = ('python', 'basics')
LX = ('os-hardware', 'linux')
DS = ('os-hardware', 'dos')
EC = ('ecommerce', 'basics')


def q(t, d, stem, right, wrong, why):
    return (t[0], t[1], d, stem, right, wrong, why)


Q = [
# ======================================================================== JavaScript
q(JS, 2, 'In JavaScript, what is the value of +"5" + 1, where the first + is a unary plus?', '6', ['"51"', '"6"', 'NaN'], 'The unary plus turns the string "5" into the number 5, so the + that follows adds 5 + 1 = 6.'),
q(JS, 1, 'In JavaScript, adding a string and a number as "5" + 1 gives:', '"51"', ['6', '"6"', 'NaN'], 'When one side of + is a string, JavaScript joins the two as text.'),
q(JS, 2, 'In JavaScript, subtracting a number from a string as "5" - 1 gives:', '4', ['"51"', '"4"', 'NaN'], 'Minus only works on numbers, so the string "5" is converted to 5 and 5 − 1 = 4.'),
q(JS, 2, 'What does Math.floor(-2.5) return?', '-3', ['-2', '-2.5', '2'], 'Math.floor goes down to the next lower integer, and below −2.5 is −3.'),
q(JS, 2, 'In JavaScript, Math.cos(x) expects the angle x in:', 'Radians', ['Degrees', 'Gradians', 'Percent'], 'Math.cos(0) is 1 and Math.cos(Math.PI) is −1. To use degrees, multiply by Math.PI/180 first.'),
q(JS, 3, 'What is printed by: console.log("A"); setTimeout(() => console.log("B"), 0); console.log("C");', 'A C B', ['A B C', 'B A C', 'C B A'], 'Even with 0 ms, setTimeout puts its callback in a queue that runs only after the current code finishes.'),
q(JS, 1, 'Which of these is not a JavaScript framework or library?', 'Django', ['React', 'Angular', 'Vue'], 'Django is a web framework for Python. React, Angular and Vue are all used to build JavaScript front ends.'),
q(JS, 1, 'What does 5 === "5" return in JavaScript?', 'false', ['true', 'undefined', 'NaN'], '=== checks both value and type; a number is not a string. 5 == "5" would return true after conversion.'),
q(JS, 2, 'What does [1, 2, 3].push(4) return?', '4', ['[1, 2, 3, 4]', 'undefined', '3'], 'push adds the item to the array and returns the new length of the array.'),
q(JS, 3, 'What does this return: function f(...args) { return typeof args; } f(1, 2)', '"object"', ['"array"', '"number"', '"arguments"'], 'A rest parameter collects the values into a real array, and typeof an array is "object".'),
q(JS, 2, 'What does ["a", "b", "c"].join("-") return?', '"a-b-c"', ['["a-b-c"]', '"abc"', '"a,b,c"'], 'join puts the given separator between the items. Without an argument it uses a comma.'),
q(JS, 2, 'What does parseFloat("3.5kg") return?', '3.5', ['NaN', '3', '"3.5"'], 'parseFloat reads digits from the start and stops at the first character that cannot be part of a number.'),
q(JS, 2, 'What does Boolean("") return?', 'false', ['true', 'undefined', '""'], 'An empty string is falsy. Any non-empty string, even "0" or "false", is truthy.'),
q(JS, 1, 'What does 2 ** 3 evaluate to in JavaScript?', '8', ['6', '9', '23'], '** is the power operator: 2 × 2 × 2 = 8.'),

# ======================================================================== HTML
q(HT, 1, 'An HTML closing tag begins with which characters?', '</', ['<!', '<\\', '<#'], 'For example <p> opens a paragraph and </p> closes it.'),
q(HT, 1, 'Which tag creates a drop-down list in a form?', '<select>', ['<input type="list">', '<dropdown>', '<option-list>'], 'Each choice inside <select> is written with an <option> tag.'),
q(HT, 2, 'What does <!DOCTYPE html> at the top of a page tell the browser?', 'The page is written in HTML5', ['The page has no images', 'The page is a PDF', 'The page must be printed'], 'Without it, browsers may fall back to old "quirks mode" rendering.'),
q(HT, 2, 'Which HTML entity shows the < sign on a web page?', '&lt;', ['&gt;', '&amp;', '&nbsp;'], '&lt; is less-than, &gt; greater-than, &amp; the ampersand and &nbsp; a non-breaking space.'),
q(HT, 2, 'Which tag is an inline container, used to style part of a line of text?', '<span>', ['<div>', '<section>', '<p>'], '<div> is a block container that starts on a new line; <span> stays inside the line.'),
q(HT, 2, 'KompoZer is a:', 'WYSIWYG web page editor', ['Web browser', 'Programming language', 'Database server'], 'WYSIWYG means What You See Is What You Get: pages are designed visually and the HTML is written for you.'),
q(HT, 2, 'Which tag adds a video with play and pause buttons?', '<video controls>', ['<movie>', '<media play>', '<embed video>'], 'The controls attribute shows the player buttons. <audio controls> works the same way for sound.'),

# ======================================================================== CSS
q(CS, 1, 'Which tag links an external CSS file to an HTML page?', '<link rel="stylesheet" href="style.css">', ['<style src="style.css">', '<css href="style.css">', '<script src="style.css">'], 'The <link> tag goes in the <head>. One stylesheet can then style every page of the site.'),
q(CS, 2, 'Which CSS property decides which overlapping element appears on top?', 'z-index', ['float', 'order', 'position-top'], 'A higher z-index sits above a lower one. It works on positioned elements.'),
q(CS, 3, 'Which rule makes styles apply only on screens 600 pixels wide or less?', '@media (max-width: 600px) { … }', ['@screen 600px { … }', '@width < 600 { … }', '@responsive (600) { … }'], 'Media queries are the basis of responsive design for phones and tablets.'),
q(CS, 2, 'Which type of style wins when an inline style, an id rule and a class rule all set the same property?', 'The inline style', ['The class rule', 'The id rule', 'Whichever comes first in the file'], 'Specificity order: inline style > id > class > element. !important can override all of these.'),

# ======================================================================== MySQL: DDL and DML
q(DD, 2, 'What is the official pronunciation of MySQL?', '"My Ess Que Ell"', ['"My Sequel"', '"Mice Quill"', '"My Squeal"'], 'The makers ask for "My S-Q-L", though "My Sequel" is widely heard.'),
q(DD, 2, 'In which year was MySQL first released?', '1995', ['1985', '2000', '2008'], 'It was created by Michael Widenius, David Axmark and Allan Larsson in Sweden.'),
q(DD, 3, 'The "My" in MySQL comes from:', 'The name of co-founder Michael Widenius\'s daughter', ['The word "mystery"', 'Microsoft\'s "My Documents"', 'The Malay word for database'], 'His other daughters gave names to MaxDB and MariaDB.'),
q(DD, 2, 'Which company owns MySQL today?', 'Oracle', ['Microsoft', 'IBM', 'Google'], 'Sun Microsystems bought MySQL AB in 2008, and Oracle bought Sun in 2010.'),
q(DD, 2, 'Which free database was created as a fork of MySQL by its original developer?', 'MariaDB', ['PostgreSQL', 'SQLite', 'MongoDB'], 'Michael Widenius started MariaDB in 2009 over concerns about Oracle owning MySQL.'),
q(DD, 2, 'How is TRUNCATE TABLE different from DELETE without WHERE?', 'TRUNCATE quickly removes all rows and resets AUTO_INCREMENT', ['TRUNCATE deletes the table structure too', 'DELETE is faster than TRUNCATE', 'There is no difference'], 'DELETE removes rows one by one and can use WHERE. DROP TABLE removes the table itself.'),
q(DD, 2, 'Which command adds a new column to an existing table?', 'ALTER TABLE … ADD', ['UPDATE TABLE … ADD', 'INSERT COLUMN', 'MODIFY TABLE … NEW'], 'For example ALTER TABLE students ADD phone VARCHAR(15);'),
q(DD, 2, 'Which column option makes MySQL fill in 1, 2, 3 … automatically for new rows?', 'AUTO_INCREMENT', ['DEFAULT NEXT', 'SERIAL ON', 'IDENTITY KEY'], 'It is used for id columns that are also the primary key.'),
q(DD, 3, 'In MySQL, the BOOLEAN type is actually stored as:', 'TINYINT(1)', ['BIT(8)', 'CHAR(5)', 'VARCHAR(1)'], 'TRUE is stored as 1 and FALSE as 0.'),
q(DD, 1, 'Which of these is not a database management system?', 'Photoshop', ['Oracle', 'MySQL', 'PostgreSQL'], 'Photoshop is an image editor. The others store and manage data.'),
q(DD, 2, 'Which MySQL command selects a database to work in?', 'USE college;', ['OPEN college;', 'SELECT college;', 'LOAD college;'], 'After USE, table names refer to tables in that database.'),

# ======================================================================== MySQL: queries
q(QU, 1, 'Which clause shows only the first 5 rows of a result in MySQL?', 'LIMIT 5', ['TOP 5', 'FIRST 5', 'ROWS 5'], 'SQL Server uses TOP, but MySQL uses LIMIT at the end of the query.'),
q(QU, 2, 'Which condition matches names starting with "A"?', "name LIKE 'A%'", ["name = 'A*'", "name LIKE '%A'", "name IN ('A')"], '% matches any number of characters and _ matches exactly one.'),
q(QU, 2, 'Is the BETWEEN operator inclusive, as in marks BETWEEN 40 AND 60?', 'Yes, 40 and 60 are both included', ['No, both are excluded', 'Only 40 is included', 'Only 60 is included'], 'It is the same as marks >= 40 AND marks <= 60.'),
q(QU, 2, 'How do you find rows where the phone column is empty (NULL)?', 'WHERE phone IS NULL', ['WHERE phone = NULL', 'WHERE phone == NULL', 'WHERE NULL(phone)'], 'Nothing equals NULL, not even NULL, so = NULL never matches. Use IS NULL or IS NOT NULL.'),
q(QU, 2, 'In MS Access, which query shows a summary with row and column headings, like a spreadsheet?', 'Crosstab query', ['Append query', 'Delete query', 'Update query'], 'A crosstab query might show trades down the side, years across the top and counts in the cells.'),
q(QU, 3, 'How is COUNT(*) different from COUNT(phone)?', 'COUNT(*) counts all rows; COUNT(phone) skips rows where phone is NULL', ['They always give the same answer', 'COUNT(phone) adds the phone numbers', 'COUNT(*) skips NULL rows'], 'Aggregate functions on a column ignore NULL values.'),
q(QU, 2, 'Which keyword gives a column a different heading in the result, as in SELECT name ___ student_name?', 'AS', ['TO', 'IS', 'RENAME'], 'An alias changes only the heading shown, not the table.'),

# ======================================================================== Java
q(JV, 1, 'Which of these Java variable declarations is invalid?', 'int 2marks = 50;', ['int marks2 = 50;', 'int _marks = 50;', 'int $marks = 50;'], 'A Java identifier cannot start with a digit. It may start with a letter, _ or $.'),
q(JV, 3, 'What is printed? List<Object> a = new ArrayList<>(); a.add(1); a.add("x"); a.add(true); System.out.println(a);', '[1, x, true]', ['[1, "x", true]', '1 x true', '{1, x, true}'], 'ArrayList\'s toString lists items in square brackets separated by ", ". Strings are printed without quotes.'),
q(JV, 1, 'When a Java file Hello.java is compiled, which file is produced?', 'Hello.class', ['Hello.exe', 'Hello.jar', 'Hello.obj'], 'javac produces bytecode in .class files, which the JVM then runs.'),
q(JV, 2, 'What does "Hello".length() return in Java?', '5', ['4', '6', '"5"'], 'length() counts the characters in the string. For arrays it is the length field, without brackets.'),
q(JV, 2, 'Java String objects are immutable. This means:', 'Their content cannot be changed after creation', ['They cannot be printed', 'They can hold only numbers', 'They are deleted after use'], 'Methods like toUpperCase() return a new string and leave the original as it was.'),

# ======================================================================== Python
q(PY, 1, 'Why does this Python line give a syntax error? for i in range(5) print(i)', 'The colon after range(5) is missing', ['range cannot take 5', 'print needs square brackets', 'i is a reserved word'], 'A for loop header must end with a colon, and its body is indented on the next line.'),
q(PY, 1, 'What does 2 ** 10 return in Python?', '1024', ['20', '100', '1000'], '** is the power operator: 2 to the power 10 is 1024.'),
q(PY, 2, 'What does [10, 20, 30, 40][1:3] return?', '[20, 30]', ['[10, 20, 30]', '[20, 30, 40]', '[10, 20]'], 'A slice starts at the first index and stops before the second: items at 1 and 2.'),

# ======================================================================== Linux
q(LX, 2, 'Which Linux directory holds variable data such as log files and mail queues?', '/var', ['/etc', '/bin', '/boot'], 'System logs are kept in /var/log. Its contents grow and change while the system runs.'),
q(LX, 2, 'What is the user ID (UID) of the root user in Linux?', '0', ['1', '100', '1000'], 'Normal users on most systems start at UID 1000.'),
q(LX, 2, 'Which command installs a package on Ubuntu or Debian?', 'sudo apt install package', ['sudo yum get package', 'sudo install package', 'sudo rpm add package'], 'apt is used on Debian-family systems; dnf (or yum) is used on Red Hat-family systems.'),
q(LX, 2, 'Which command creates a gzip-compressed archive named backup.tar.gz of the folder docs?', 'tar -czvf backup.tar.gz docs', ['tar -xzvf backup.tar.gz docs', 'zip docs backup.tar.gz', 'gzip -r docs backup'], 'c = create, z = gzip, v = verbose, f = file name. Use -x to extract.'),
q(LX, 2, 'LDAP, supported by Linux through OpenLDAP, is a protocol for accessing:', 'Directory services such as user accounts and address books', ['Printers only', 'Web pages', 'Sound cards'], 'LDAP (Lightweight Directory Access Protocol) is also used by Microsoft Active Directory.'),
q(LX, 2, 'Ubuntu Linux is developed by which company?', 'Canonical', ['Red Hat', 'SUSE', 'Microsoft'], 'Canonical was founded by Mark Shuttleworth. Ubuntu is based on Debian.'),
q(LX, 2, 'Which symbol sends the output of one command as the input of the next, as in ls | sort?', '| (pipe)', ['> (redirect)', '& (background)', '; (separator)'], 'Pipes let small commands work together, for example ps aux | grep firefox.'),
q(LX, 2, 'What does >> do in the command echo "done" >> log.txt?', 'Adds the text at the end of log.txt', ['Replaces the whole file', 'Deletes log.txt', 'Prints log.txt'], '> overwrites the file and >> appends to it.'),
q(LX, 2, 'Which Linux directory is meant for temporary files and is often emptied at reboot?', '/tmp', ['/var', '/root', '/srv'], 'Every user can write to /tmp, but the sticky bit stops users deleting each other\'s files.'),

# ======================================================================== DOS
q(DS, 2, 'Which DOS command copies folders together with their sub-folders?', 'XCOPY', ['COPY', 'MOVE', 'DISKCOPY'], 'XCOPY /S copies sub-folders. Plain COPY copies files only.'),
q(DS, 2, 'In DOS, what does COPY CON NOTE.TXT do?', 'Creates NOTE.TXT from text typed at the keyboard', ['Copies NOTE.TXT to the printer', 'Deletes NOTE.TXT', 'Shows NOTE.TXT on screen'], 'CON is the console (keyboard). Press Ctrl + Z and then Enter to save and finish.'),
q(DS, 2, 'MS-DOS file names follow the "8.3" rule. What does this mean?', 'Up to 8 characters for the name and 3 for the extension', ['8 files in 3 folders', '8 MB files on 3 disks', 'Names must be exactly 83 characters'], 'For example LETTER01.TXT. Long file names came with Windows 95.'),
q(DS, 2, 'In a DOS command, which wildcard stands for exactly one character?', '?', ['*', '#', '%'], 'DIR REPORT?.TXT matches REPORT1.TXT but not REPORT10.TXT. * matches any number of characters.'),

# ======================================================================== e-commerce
q(EC, 2, 'Selling to the government, as on the GeM portal, is which e-commerce model?', 'B2G (Business to Government)', ['B2C', 'C2C', 'C2B'], 'GeM (Government e-Marketplace) is used by government offices to buy goods and services.'),
q(EC, 2, 'A brand selling straight to buyers through its own website, without distributors or shops, follows which model?', 'D2C (Direct to Consumer)', ['B2B', 'C2C', 'B2G'], 'D2C removes the middlemen, so the brand keeps more margin and gets direct feedback.'),
# ---------------------------------------------------------------- fresher items (tag, property and command basics are already well covered)
q(HT, 2, 'Which list is produced by <ol type="A">?', 'A list numbered A, B, C …', ['A bulleted list', 'A list numbered 1, 2, 3 …', 'A list numbered i, ii, iii …'], 'type can be 1, A, a, I or i. start="5" makes the list begin from the fifth value.'),
q(HT, 2, 'What happens when a user clicks <a href="mailto:office@iti.in">Write to us</a>?', 'The e-mail program opens with that address filled in', ['The page downloads a file', 'The browser goes to iti.in', 'Nothing happens'], 'mailto: links can also fill in a subject, e.g. mailto:office@iti.in?subject=Admission.'),
q(HT, 2, 'In a form, which input type lets the user tick several choices from a group?', 'checkbox', ['radio', 'select-one', 'submit'], 'Radio buttons with the same name allow only one choice; checkboxes allow many.'),
q(HT, 2, 'Why is method="post" preferred over "get" for a login form?', 'POST sends the data in the request body, not in the address bar', ['POST is the only method that works', 'GET cannot send any data', 'POST encrypts the page automatically'], 'With GET the values appear in the URL and browser history. HTTPS is still needed for real security.'),
q(HT, 2, 'Which tag shows text exactly as typed, keeping spaces and line breaks?', '<pre>', ['<p>', '<code-block>', '<keep>'], '<pre> (preformatted) uses a fixed-width font and is handy for code and poems.'),
q(HT, 2, 'Which of these is an empty (void) element that has no closing tag?', '<img>', ['<p>', '<table>', '<a>'], 'Void elements such as <img>, <br>, <hr>, <input> and <meta> cannot have content inside them.'),
q(HT, 2, 'Which tag groups related form fields inside a box, with <legend> as its heading?', '<fieldset>', ['<group>', '<section-form>', '<formbox>'], 'For example, address fields can be grouped under the legend "Address".'),
q(HT, 2, 'Which tag gives a table its title, shown above the table?', '<caption>', ['<title>', '<thead>', '<th>'], '<caption> must come right after the opening <table> tag.'),
q(CS, 1, 'Which CSS property turns text into capital letters without retyping it?', 'text-transform: uppercase', ['font-style: caps', 'text-case: upper', 'font-variant: big'], 'text-transform can also be lowercase or capitalize (first letter of each word).'),
q(CS, 2, 'Which CSS property changes the mouse pointer to a hand over an element?', 'cursor: pointer', ['mouse: hand', 'pointer: hand', 'hover: pointer'], 'It tells users that the element can be clicked.'),
q(CS, 2, 'Which CSS rule removes the bullets from a list?', 'list-style-type: none', ['bullet: off', 'list-bullet: hidden', 'display: none'], 'Navigation menus are usually lists with their bullets removed.'),
q(CS, 2, 'In font-family: Arial, sans-serif; what is "sans-serif" for?', 'A fallback used if Arial is not available', ['A second font shown beside Arial', 'Bold Arial', 'An error'], 'Browsers try each font in order and use the first one installed.'),
q(PY, 1, 'What does print("Hello"[::-1]) display?', 'olleH', ['Hello', 'H', 'o'], 'A slice step of −1 reads the string backwards.'),
q(PY, 1, 'What does print(10 % 4) display in Python?', '2', ['2.5', '0', '4'], '% gives the remainder: 10 = 4 × 2 + 2.'),
q(PY, 2, 'What does print(int("7") + 3) display?', '10', ['73', '"10"', 'An error'], 'int("7") turns the text into the number 7, so 7 + 3 = 10. Without int it would be an error.'),
q(LX, 2, 'Which command makes the script backup.sh executable?', 'chmod +x backup.sh', ['run backup.sh', 'exec backup.sh', 'chown +x backup.sh'], 'After this it can be run with ./backup.sh from its folder.'),
q(LX, 2, 'Which command searches the whole system for files ending in .pdf?', 'find / -name "*.pdf"', ['grep / *.pdf', 'search pdf', 'ls -pdf /'], 'find walks through folders; grep searches inside files for text.'),
q(DS, 1, 'Which DOS command takes you straight to the root folder of the current drive?', 'CD\\', ['CD..', 'ROOT', 'CD/'], 'CD.. goes up one folder and CD\\ goes all the way to the top of the drive.'),
q(DS, 2, 'Which DOS command changes the name (label) of a disk volume?', 'LABEL', ['VOL', 'NAME', 'REN'], 'VOL shows the label; LABEL changes it.'),
q(EC, 2, 'Earning a commission by promoting another company\'s products through your own links is called:', 'Affiliate marketing', ['Dropshipping', 'Cash on delivery', 'Reverse auction'], 'Bloggers earn when a visitor buys through their tracked link on Amazon or Flipkart.'),
q(EC, 2, 'Handling customer returns and sending goods back to the seller is called:', 'Reverse logistics', ['Last-mile delivery', 'Cross-selling', 'Inventory turnover'], 'Easy returns build trust but add cost, so sellers plan reverse logistics carefully.'),
q(JV, 1, 'What does System.out.println(7 % 3); print in Java?', '1', ['2', '2.33', '0'], '% gives the remainder: 7 = 3 × 2 + 1.'),
q(JV, 2, 'If String s = "COPA";, what does s.charAt(1) return?', "'O'", ["'C'", "'P'", '"CO"'], 'Indexes start at 0, so index 1 is the second character.'),
q(JV, 2, 'What does this print? for (int i = 0; i < 3; i++) System.out.print(i);', '012', ['123', '0123', '3'], 'i takes the values 0, 1 and 2; the loop stops when i becomes 3.'),
q(JS, 2, 'What does "COPA".slice(1, 3) return?', '"OP"', ['"COP"', '"OPA"', '"CO"'], 'slice starts at index 1 and stops before index 3.'),
q(JV, 1, 'What does this print? int a = 10; a += 5; System.out.println(a);', '15', ['105', '10', '5'], 'a += 5 is short for a = a + 5.'),
q(JV, 2, 'What does System.out.println("A" + 1 + 2); print?', 'A12', ['A3', '3A', 'An error'], 'Once a String is on the left, each + joins text, so 1 and 2 are added as characters.'),
q(JV, 2, 'What does this print? char c = \'A\'; System.out.println(c + 1);', '66', ['B', 'A1', '65'], 'A char used in arithmetic becomes its Unicode number: \'A\' is 65, so 65 + 1 = 66. (char)(c + 1) would print B.'),
q(JV, 1, 'What does this print? int[] a = {4, 5, 6}; System.out.println(a.length);', '3', ['6', '2', '15'], 'length is a field of every array (no brackets) and gives the number of elements.'),
q(JV, 2, 'What does this print? int m = (8 > 5) ? 8 : 5; System.out.println(m);', '8', ['5', 'true', '13'], 'The ternary operator gives the value before the colon when the condition is true.'),
q(JV, 3, 'What does this print? int x = 5; System.out.println(x++ + ++x);', '12', ['11', '10', '13'], 'x++ gives 5 and then makes x 6; ++x makes x 7 and gives 7. So 5 + 7 = 12.'),
q(JV, 2, 'What does this print? boolean b = 5 > 3 && 2 > 4; System.out.println(b);', 'false', ['true', '1', 'An error'], '&& needs both sides true; 2 > 4 is false, so the result is false.'),
q(EC, 2, 'Apps that deliver groceries from nearby dark stores in 10–20 minutes follow which model?', 'Quick commerce (q-commerce)', ['Dropshipping', 'B2G', 'Cash on delivery'], 'Blinkit, Zepto and Swiggy Instamart keep small local warehouses close to customers.'),
q(EC, 1, 'On a shopping site, the list where a buyer saves products to buy later is the:', 'Wishlist', ['Cart', 'Invoice', 'Catalogue'], 'Items in the cart are meant for the current purchase; the wishlist keeps them for later.'),
]

build('exam-pattern-web', 'Exam Pattern - Web, Programming, Linux and DOS (100 Questions)', Q, seed=6105, expected=100)
