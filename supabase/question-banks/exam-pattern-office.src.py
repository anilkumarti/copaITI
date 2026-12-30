# Source for exam-pattern-office.json / .sql. Run: python3 supabase/question-banks/exam-pattern-office.src.py
# MS Word, PowerPoint, Excel and Windows, written in the style of the official MPESB COPA papers: shortcut keys, which
# ribbon tab holds a command, Excel functions and their results, file formats and Windows tools. These four topics
# are the biggest share of the trade questions in the 2016-2024 papers. Checked against every published question
# so no fact is asked again with the same answer. No past-paper text is copied.
from _bank import build

WD = ('word-ppt', 'word')
PP = ('word-ppt', 'presentations')
XL = ('spreadsheets', 'basic-formulas')
WN = ('os-hardware', 'windows')
BC = ('basic-computer', 'fundamentals')


def q(t, d, stem, right, wrong, why):
    return (t[0], t[1], d, stem, right, wrong, why)


Q = [
# ======================================================================== MS Word
q(WD, 1, 'Which shortcut increases the font size of the selected text by one point in Word?', 'Ctrl + ]', ['Ctrl + [', 'Ctrl + Shift + +', 'Ctrl + Up arrow'], 'Ctrl + ] grows the text by 1 point and Ctrl + [ shrinks it. Ctrl + Shift + > jumps to the next size in the list.'),
q(WD, 1, 'Which shortcut right-aligns the selected paragraph in Word?', 'Ctrl + R', ['Ctrl + L', 'Ctrl + J', 'Ctrl + T'], 'Ctrl + L aligns left, Ctrl + E centres, Ctrl + R aligns right and Ctrl + J justifies.'),
q(WD, 2, 'Which shortcut sets 1.5 line spacing for the selected paragraph in Word?', 'Ctrl + 5', ['Ctrl + 1', 'Ctrl + 2', 'Ctrl + 0'], 'Ctrl + 1 gives single, Ctrl + 5 gives 1.5 and Ctrl + 2 gives double spacing. Ctrl + 0 adds or removes 12 pt space before.'),
q(WD, 2, 'Which shortcut makes the selected text subscript, as the 2 in H₂O?', 'Ctrl + =', ['Ctrl + Shift + =', 'Ctrl + -', 'Alt + ='], 'Ctrl + = gives subscript. Adding Shift (Ctrl + Shift + =) gives superscript.'),
q(WD, 1, 'Which function key repeats the last action in Word, such as applying the same formatting again?', 'F4', ['F2', 'F7', 'F12'], 'F4 (or Ctrl + Y) repeats the last command. F7 checks spelling and F12 opens Save As.'),
q(WD, 1, 'Which shortcut deletes the whole word to the left of the cursor in Word?', 'Ctrl + Backspace', ['Ctrl + Delete', 'Shift + Backspace', 'Alt + Backspace'], 'Ctrl + Backspace removes the word on the left; Ctrl + Delete removes the word on the right.'),
q(WD, 1, 'Which shortcut moves the cursor to the end of the document in Word?', 'Ctrl + End', ['End', 'Ctrl + Page Down', 'Alt + End'], 'End alone moves to the end of the line. Ctrl + End goes to the very end of the document and Ctrl + Home to the start.'),
q(WD, 1, 'Which function key opens the Save As dialog in Word?', 'F12', ['F10', 'F5', 'F3'], 'F12 opens Save As, Ctrl + S saves under the same name and Ctrl + F12 opens a file.'),
q(WD, 2, 'Which shortcut opens the Thesaurus in Word to find words with similar meaning?', 'Shift + F7', ['F7', 'Alt + F7', 'Ctrl + F7'], 'F7 runs Spelling & Grammar. Shift + F7 opens the Thesaurus pane for the selected word.'),
q(WD, 3, 'In the Font dialog\'s Advanced tab, which option stretches or squeezes characters by a percentage of their normal width?', 'Scale', ['Kerning', 'Position', 'Ligatures'], 'Scale at 150% makes letters wider and at 80% narrower, without changing the font size.'),
q(WD, 3, 'Which Font dialog option widens the gap between all the selected letters by the same amount?', 'Spacing: Expanded', ['Scale: 200%', 'Position: Raised', 'Line spacing: Double'], 'Character spacing can be Expanded or Condensed by a number of points. Line spacing is the gap between lines, not letters.'),
q(WD, 2, 'Ribbon tabs such as Table Design and Layout appear only when a table is selected. What are such tabs called?', 'Contextual tabs', ['Hidden tabs', 'Backstage tabs', 'Floating tabs'], 'Contextual tabs show the tools for the object you are working on, such as a table, picture or chart.'),
q(WD, 1, 'The small toolbar above the ribbon that holds Save, Undo and Redo, and can be customised, is the:', 'Quick Access Toolbar', ['Status bar', 'Mini toolbar', 'Title bar'], 'You can add any command to the Quick Access Toolbar, which stays visible whichever tab is open.'),
q(WD, 1, 'In which tab of Word is Word Count found?', 'Review', ['Home', 'View', 'References'], 'Review > Word Count shows pages, words, characters and lines. The status bar also shows a running word count.'),
q(WD, 2, 'Which tab of Word has the Columns command for newspaper-style text?', 'Layout', ['Insert', 'Home', 'View'], 'Layout (Page Layout in older versions) holds Margins, Orientation, Size, Columns and Breaks.'),
q(WD, 2, 'In Word, Insert Caption, Cross-reference and Insert Table of Figures are on which tab?', 'References', ['Insert', 'Review', 'Mailings'], 'The References tab also holds Footnotes, Citations & Bibliography and the Index.'),
q(WD, 2, 'In Word, Envelopes and Labels are on which tab?', 'Mailings', ['Insert', 'File', 'References'], 'The Mailings tab prints single envelopes and labels and runs Mail Merge.'),
q(WD, 2, 'A Bookmark, used to jump to a place in a long Word document, is inserted from which tab?', 'Insert', ['References', 'Review', 'View'], 'Insert > Links > Bookmark names a spot; Go To (Ctrl + G) or a hyperlink can then jump to it.'),
q(WD, 2, 'In Word, the Macros button is found on the Developer tab and also on which tab?', 'View', ['Home', 'Insert', 'Review'], 'View > Macros lets you record and run macros even when the Developer tab is hidden.'),
q(WD, 2, 'What is the default line spacing in a new document in Word 2013 and later?', '1.08', ['1.0', '1.5', '2.0'], 'Modern Word uses 1.08 lines with 8 pt after each paragraph. Older Word 2007 used 1.15.'),
q(WD, 2, 'What are the default margins of a new A4 or Letter document in modern Word (the "Normal" setting)?', '1 inch on every side', ['0.5 inch on every side', '1.5 inches on every side', '1 inch top and bottom, 2 inches left and right'], 'Normal margins are 1 inch (2.54 cm). Narrow is 0.5 inch, and Moderate and Wide are other presets.'),
q(WD, 3, 'What is the largest font size that can be set in MS Word?', '1638 points', ['72 points', '400 points', '999 points'], 'The drop-down list stops at 72, but any size from 1 to 1638 can be typed into the box.'),
q(WD, 2, 'Which type of section break starts a new section on the same page?', 'Continuous', ['Next Page', 'Even Page', 'Odd Page'], 'A Continuous break is used, for example, to put two columns in the middle of a single-column page.'),
q(WD, 2, 'In Word, what does Ctrl + D open?', 'The Font dialog box', ['A duplicate of the document', 'The Paragraph dialog box', 'The Print dialog box'], 'In Word, Ctrl + D opens Font. (In PowerPoint the same keys duplicate a slide.)'),
q(WD, 1, 'WordPerfect, an early word processor that was once the most popular, is now owned by:', 'Corel', ['Microsoft', 'Adobe', 'IBM'], 'WordPerfect led the DOS era. Corel bought it in 1996 and still sells it in WordPerfect Office.'),
q(WD, 1, 'What does the file extension .rtf stand for?', 'Rich Text Format', ['Readable Text File', 'Raw Text Format', 'Rapid Type File'], 'RTF keeps basic formatting such as bold and fonts and can be opened by almost every word processor.'),

# ======================================================================== PowerPoint
q(PP, 1, 'During a slide show, which key turns the screen white?', 'W', ['B', 'H', 'S'], 'W (or comma) shows a white screen and B (or full stop) a black one. Press the key again to return.'),
q(PP, 1, 'During a slide show, which key jumps to the last slide?', 'End', ['Home', 'Page Down', 'Esc'], 'Home goes to the first slide and End to the last. Typing a number and pressing Enter goes to that slide.'),
q(PP, 2, 'During a slide show, how do you jump straight to slide 7?', 'Type 7 and press Enter', ['Press F7', 'Press Ctrl + 7', 'Press Alt + 7'], 'Typing a slide number and pressing Enter works in any running slide show.'),
q(PP, 2, 'During a slide show, which key erases all the ink drawn on the current slide?', 'E', ['Delete', 'C', 'Backspace'], 'Ctrl + P turns the pointer into a pen, and E wipes every drawing off the slide.'),
q(PP, 2, 'Which PowerPoint view shows only the text of the slides, as headings and bullet points?', 'Outline view', ['Slide Sorter', 'Reading view', 'Notes Page'], 'Outline view is handy for writing and reordering text quickly without seeing the design.'),
q(PP, 2, 'Which PowerPoint view plays the presentation inside the program window, not full screen?', 'Reading view', ['Normal view', 'Outline view', 'Slide Sorter'], 'Reading view lets you watch the show with the taskbar still visible, useful for checking on one screen.'),
q(PP, 2, 'Which PowerPoint feature divides slides into named groups, like chapters?', 'Sections', ['Layouts', 'Custom shows', 'Masters'], 'Home > Section > Add Section. Sections can be collapsed, moved and renamed together in the slide pane.'),
q(PP, 2, 'In PowerPoint, Action Buttons (Next, Back, Home) are inserted from:', 'Insert > Shapes', ['Design > Variants', 'Transitions > Effect Options', 'Slide Show > Set Up'], 'Action buttons are at the bottom of the Shapes gallery. After drawing one, you choose what it links to.'),
q(PP, 1, 'Which slide layout does PowerPoint give the first slide of a new blank presentation?', 'Title Slide', ['Title and Content', 'Blank', 'Section Header'], 'The Title Slide layout has a title and a subtitle placeholder. New slides added later use Title and Content.'),
q(PP, 2, 'What is the File tab view, with Info, New, Open, Save and Print, called in Office 2010 and later?', 'Backstage view', ['Ribbon view', 'Office menu', 'Start screen'], 'Backstage view replaced the Office button of 2007 and the File menu of older versions.'),
q(PP, 2, 'What is the file extension of a PowerPoint template?', '.potx', ['.pptx', '.ppsx', '.dotx'], '.pptx is a presentation, .ppsx opens as a show and .potx is a template. .dotx is a Word template.'),
q(PP, 1, 'Which file extension did PowerPoint 97–2003 use?', '.ppt', ['.pptx', '.pps', '.pwp'], 'The XML-based .pptx came with Office 2007. Old .ppt files still open in compatibility mode.'),
q(PP, 2, 'Which shortcut starts Presenter View directly in PowerPoint 2013 and later?', 'Alt + F5', ['F5', 'Shift + F5', 'Ctrl + F5'], 'F5 starts from the beginning, Shift + F5 from the current slide and Alt + F5 in Presenter View.'),
q(PP, 2, 'Which PowerPoint tool picks up a colour from anywhere on the slide to use for fill or text?', 'Eyedropper', ['Format Painter', 'Colour wheel', 'Paint bucket'], 'The Eyedropper is in the Shape Fill and Font Colour menus and copies an exact colour, for example from a logo.'),
q(PP, 2, 'Slide numbers are added to slides from:', 'Insert > Header & Footer', ['Design > Slide Size', 'View > Slide Master only', 'Home > Numbering'], 'Tick Slide number in the Header and Footer box and choose Apply to All.'),
q(PP, 2, 'Which PowerPoint feature, on the Insert tab, adds a clickable thumbnail that jumps to another slide or section?', 'Zoom', ['Action', 'Morph', 'Screenshot'], 'Summary Zoom, Section Zoom and Slide Zoom let a presenter move around a deck in any order.'),
q(PP, 2, 'In PowerPoint, Screen Recording is found on which tab?', 'Insert', ['Slide Show', 'Review', 'View'], 'Insert > Screen Recording records part of the screen with sound and places the video on the slide.'),
q(PP, 2, 'Which PowerPoint option copies a presentation with its linked files to a folder or CD, to show on another computer?', 'Package Presentation for CD', ['Save as template', 'Reuse Slides', 'Compress Media'], 'It is under File > Export and gathers linked videos and fonts so nothing goes missing.'),
q(PP, 2, 'Under which tab are the Duration and "Advance Slide After" settings found?', 'Transitions', ['Animations', 'Slide Show', 'Design'], 'Duration sets how long the transition takes. "After" moves to the next slide automatically.'),
q(PP, 2, 'Which pane lists every animation on the slide in order, so they can be reordered or timed?', 'Animation Pane', ['Selection Pane', 'Notes Pane', 'Thumbnail Pane'], 'Animations > Animation Pane shows each effect with its trigger, start and duration.'),
q(PP, 2, 'Which PowerPoint feature, on the Design tab, changes the colours of a theme without changing its layout?', 'Variants', ['Transitions', 'Slide Size', 'Layouts'], 'Each theme comes with variants that swap colour sets, fonts and background styles.'),
q(PP, 2, 'Which option on the Slide Show tab records narration and ink with the slide timings?', 'Record Slide Show', ['Rehearse Timings', 'Custom Slide Show', 'Hide Slide'], 'Record saves voice, video and pen marks with each slide. Rehearse Timings only records how long each slide stays up.'),

# ======================================================================== Excel functions and shortcuts
q(XL, 1, 'What does =SQRT(81) return?', '9', ['81', '40.5', '3'], 'SQRT returns the square root. 9 × 9 = 81.'),
q(XL, 1, 'What does =UPPER("copa iti") return?', 'COPA ITI', ['Copa Iti', 'copa iti', 'Copa iti'], 'UPPER changes every letter to a capital. LOWER makes them small and PROPER capitalises each word.'),
q(XL, 1, 'Which function counts the empty cells in a range?', 'COUNTBLANK', ['COUNTA', 'COUNT', 'ISBLANK'], 'COUNTBLANK counts empty cells, COUNTA counts non-empty cells and COUNT counts cells with numbers.'),
q(XL, 1, 'Which function returns the current date and time together?', 'NOW()', ['TODAY()', 'DATE()', 'TIME()'], 'NOW() gives date and time and TODAY() only the date. Both update whenever the sheet recalculates.'),
q(XL, 2, 'What does =SUBSTITUTE("2024-25", "-", "/") return?', '2024/25', ['2024-25', '202425', '2024/-25'], 'SUBSTITUTE replaces every match of the old text with the new text.'),
q(XL, 2, 'What does =FIND("a", "Data") return?', '2', ['1', '4', '#VALUE!'], 'FIND gives the position of the first match and is case-sensitive: in "Data" the first small a is the 2nd letter.'),
q(XL, 2, 'When does =OR(A1>50, B1>50) return TRUE?', 'When at least one of the two tests is true', ['Only when both tests are true', 'Only when both tests are false', 'Never, OR needs three tests'], 'OR is TRUE if any test is true. AND needs every test to be true.'),
q(XL, 1, 'Which shortcut opens the Format Cells dialog in Excel?', 'Ctrl + 1', ['Ctrl + F', 'Ctrl + Shift + F', 'Alt + F1'], 'Format Cells has tabs for Number, Alignment, Font, Border, Fill and Protection.'),
q(XL, 1, 'Which shortcut inserts AutoSum (=SUM) in Excel?', 'Alt + =', ['Ctrl + =', 'Ctrl + S', 'Alt + S'], 'Alt + = guesses the range above or to the left and writes =SUM( ) for you.'),
q(XL, 1, 'Which key lets you edit the contents of the active cell in Excel?', 'F2', ['F4', 'F7', 'F9'], 'F2 puts the cursor at the end of the cell\'s content. F4 toggles $ references and F9 recalculates.'),
q(XL, 2, 'Which shortcut turns the Filter drop-downs on or off in Excel?', 'Ctrl + Shift + L', ['Ctrl + L', 'Alt + F', 'Ctrl + Shift + F'], 'Ctrl + Shift + L adds or removes the filter arrows in the header row.'),
q(XL, 2, 'Which shortcut opens the Delete dialog to remove the selected cells, rows or columns in Excel?', 'Ctrl + - (minus)', ['Ctrl + Delete', 'Shift + Delete', 'Alt + D'], 'Ctrl + minus deletes; Ctrl + Shift + plus inserts cells, rows or columns.'),
q(XL, 2, 'Which shortcut applies the percentage format to the selected cells in Excel?', 'Ctrl + Shift + %', ['Ctrl + %', 'Alt + %', 'Ctrl + Shift + $'], 'Ctrl + Shift + % shows 0.25 as 25%. Ctrl + Shift + $ applies the currency format.'),
q(XL, 1, 'Which shortcut inserts a new worksheet in Excel?', 'Shift + F11', ['F11', 'Ctrl + N', 'Ctrl + F11'], 'Shift + F11 adds a sheet. F11 alone makes a chart on a new chart sheet, and Ctrl + N makes a new workbook.'),
q(XL, 2, 'Which shortcut starts a new line inside the same Excel cell?', 'Alt + Enter', ['Enter', 'Shift + Enter', 'Ctrl + Enter'], 'Enter moves to the next cell. Alt + Enter adds a line break inside the cell.'),
q(XL, 2, 'How many rows does a worksheet have in Excel 2007 and later?', '1,048,576', ['65,536', '16,384', '10,00,000'], 'Since Excel 2007 a sheet has 1,048,576 rows and 16,384 columns. Excel 2003 had 65,536 rows and 256 columns.'),
q(XL, 1, 'A cell shows ##### instead of a number. What is the usual cause?', 'The column is too narrow for the value', ['The formula has an error', 'The number is negative', 'The cell is protected'], 'Widen the column (double-click its right border) and the value appears. ##### is not an error value.'),
q(XL, 2, 'Which error does Excel show when a lookup value is not found, for example in VLOOKUP?', '#N/A', ['#NAME?', '#REF!', '#NULL!'], '#N/A means "not available". IFNA or IFERROR can show a friendly message instead.'),
q(XL, 2, 'Which error appears when text is used where a number is needed, as in ="abc"*2?', '#VALUE!', ['#N/A', '#DIV/0!', '#NUM!'], '#VALUE! means a value of the wrong type was used in the formula.'),
q(XL, 2, 'A formula in A1 refers to A1 itself, such as =A1+1. What is this called?', 'Circular reference', ['Absolute reference', 'Mixed reference', 'External reference'], 'Excel warns about a circular reference because the formula depends on its own result.'),
q(XL, 1, 'Which box, at the left of the formula bar, shows the address of the active cell?', 'Name Box', ['Status bar', 'Formula box', 'Address bar'], 'You can also type an address such as Z100 in the Name Box to jump there.'),
q(XL, 1, 'Which Excel option shows long text on several lines inside one cell, making the row taller?', 'Wrap Text', ['Merge & Center', 'Shrink to Fit', 'AutoFit'], 'Wrap Text is on the Home tab in the Alignment group.'),
q(XL, 1, 'How do you quickly AutoFit a column to its longest entry?', 'Double-click the right border of the column heading', ['Press Ctrl + A', 'Right-click the cell and choose Copy', 'Press F11'], 'Double-clicking the border sets the width to fit the content. The same works for row heights.'),
q(XL, 2, 'How many worksheets does a new blank workbook have in Excel 2013 and later?', '1', ['3', '5', '16'], 'Excel 2010 and earlier started with three sheets. More can be added with the + button or Shift + F11.'),
q(XL, 1, 'What does =2+3*4 return in Excel?', '14', ['20', '24', '9'], 'Multiplication is done before addition: 3 × 4 = 12, then 2 + 12 = 14.'),
q(XL, 2, 'Which operator means "not equal to" in an Excel formula?', '<>', ['!=', '=/=', '><'], 'For example =IF(A1<>0, B1/A1, "") divides only when A1 is not zero.'),
q(XL, 2, 'Which shortcut inserts the current time in an Excel cell?', 'Ctrl + Shift + ;', ['Ctrl + ;', 'Ctrl + T', 'Alt + ;'], 'Ctrl + ; inserts the date and Ctrl + Shift + ; the time, both as fixed values.'),
q(XL, 2, 'What does the TEXT function do, as in =TEXT(A1, "dd-mm-yyyy")?', 'Shows a number or date as text in the given format', ['Changes text into a number', 'Counts the letters in a cell', 'Joins two texts'], 'TEXT is useful when joining a date with words, for example ="Date: "&TEXT(A1,"dd-mm-yyyy").'),

# ======================================================================== Windows
q(WN, 1, 'Which shortcut takes a screenshot and saves it straight to the Pictures > Screenshots folder?', 'Windows key + Print Screen', ['Print Screen', 'Alt + Print Screen', 'Ctrl + P'], 'Print Screen alone copies to the clipboard. Alt + Print Screen copies only the active window.'),
q(WN, 2, 'Which shortcut opens the emoji panel in Windows 10 and 11?', 'Windows key + . (full stop)', ['Windows key + E', 'Ctrl + E', 'Alt + .'], 'The emoji panel also has symbols and kaomoji and works in most text boxes.'),
q(WN, 1, 'Which shortcut maximises the active window?', 'Windows key + Up arrow', ['Windows key + Down arrow', 'Alt + Up arrow', 'Ctrl + Up arrow'], 'Win + Up maximises, Win + Down restores or minimises, and Win + Left or Right snaps it to half the screen.'),
q(WN, 2, 'Which shortcut minimises every window except the active one?', 'Windows key + Home', ['Windows key + M', 'Windows key + D', 'Alt + Home'], 'Win + M minimises all windows, and Win + Home leaves only the window you are working in.'),
q(WN, 3, 'On many PCs with Intel graphics, which keys bring a rotated screen back to normal?', 'Ctrl + Alt + Up arrow', ['Ctrl + Alt + Delete', 'Windows key + R', 'Alt + Tab'], 'Ctrl + Alt + an arrow key rotates the display on those systems. Settings > Display > Orientation does it on any PC.'),
q(WN, 1, 'In File Explorer, which shortcut opens the Properties of the selected file?', 'Alt + Enter', ['Ctrl + P', 'Shift + Enter', 'Alt + P'], 'Properties shows size, location, dates and attributes such as Read-only and Hidden.'),
q(WN, 1, 'Which key refreshes the window or web page you are viewing?', 'F5', ['F2', 'F3', 'F1'], 'F5 refreshes File Explorer and browsers. F1 opens Help and F2 renames.'),
q(WN, 2, 'Which command opens the Services window, to start or stop Windows services?', 'services.msc', ['msconfig', 'devmgmt.msc', 'taskmgr'], 'services.msc lists every service with its status and startup type (Automatic, Manual, Disabled).'),
q(WN, 2, 'Which command opens Device Manager from the Run box?', 'devmgmt.msc', ['compmgmt.msc', 'diskmgmt.msc', 'eventvwr'], 'devmgmt.msc shows every device and lets you update, roll back or disable drivers.'),
q(WN, 2, 'Which command opens Remote Desktop Connection, to control another PC over the network?', 'mstsc', ['rdp', 'remote', 'telnet'], 'mstsc stands for Microsoft Terminal Services Client.'),
q(WN, 1, 'Which free tool is widely used to make a bootable USB pen drive from a Windows or Linux ISO file?', 'Rufus', ['WinRAR', 'Notepad++', 'VLC'], 'Microsoft\'s own Media Creation Tool can also make a Windows installer USB.'),
q(WN, 2, 'What is the minimum RAM required to install Windows 11?', '4 GB', ['1 GB', '2 GB', '8 GB'], 'Windows 11 needs at least 4 GB RAM, 64 GB storage, a 64-bit processor and TPM 2.0.'),
q(WN, 2, 'Which shortcut opens Snap Layouts for the active window in Windows 11?', 'Windows key + Z', ['Windows key + S', 'Windows key + L', 'Windows key + Tab'], 'Snap Layouts shows a grid of ways to arrange windows side by side.'),
q(WN, 2, 'In Windows 10 and 11, the old Disk Defragmenter tool is now called:', 'Optimize Drives', ['Disk Cleanup', 'Storage Sense', 'Check Disk'], 'Optimize Drives defragments hard disks and sends TRIM to SSDs on a schedule.'),
q(WN, 2, 'Which Windows feature can delete temporary files and empty the Recycle Bin automatically when space runs low?', 'Storage Sense', ['Disk Management', 'System Restore', 'BitLocker'], 'Storage Sense is in Settings > System > Storage.'),
q(WN, 1, 'In File Explorer, how do you show files that are marked Hidden?', 'View > Show > Hidden items', ['Press F11', 'Right-click > Rename', 'Home > Copy path'], 'Hidden items appear faded. File name extensions are switched on from the same menu.'),
q(WN, 2, 'Microsoft retired which old web browser in June 2022?', 'Internet Explorer', ['Microsoft Edge', 'Google Chrome', 'Mozilla Firefox'], 'Internet Explorer 11 support ended on 15 June 2022. Microsoft Edge is the built-in browser now.'),
q(WN, 2, 'Which command opens Computer Management, which holds Disk Management, Device Manager and Event Viewer?', 'compmgmt.msc', ['control', 'msinfo32', 'regedit'], 'Computer Management gathers several admin tools in one window.'),

# ======================================================================== basic computer
q(BC, 2, 'In the vi editor, which key moves the cursor one line down?', 'j', ['k', 'h', 'l'], 'In command mode h moves left, j down, k up and l right.'),
q(BC, 2, 'FORTRAN, one of the first high-level languages, was developed by a team led by:', 'John Backus', ['Dennis Ritchie', 'Grace Hopper', 'James Gosling'], 'FORTRAN (Formula Translation) came from IBM in 1957 for scientific calculations.'),
q(BC, 2, 'COBOL, a language for business data, is most closely linked with:', 'Grace Hopper', ['John Backus', 'Niklaus Wirth', 'Bjarne Stroustrup'], 'COBOL (1959) was based on Grace Hopper\'s FLOW-MATIC. It is still used in banks.'),
q(BC, 2, 'What is the file extension of an MS Access 2007 (and later) database?', '.accdb', ['.mdb', '.xlsx', '.dbf'], 'Access 2007 introduced .accdb. Earlier versions used .mdb.'),
q(BC, 2, 'Errors such as dividing by zero that happen while a program is running are called:', 'Runtime errors', ['Syntax errors', 'Compile errors', 'Typing errors'], 'Syntax errors are caught before the program runs. Runtime errors, often handled as exceptions, happen during execution.'),
q(BC, 1, 'In MS Access, which object is used to enter and view data one record at a time on a screen?', 'Form', ['Table', 'Report', 'Macro'], 'Tables store data, queries pick data, forms show it for entry and reports format it for printing.'),
]

build('exam-pattern-office', 'Exam Pattern - Office and Windows (100 Questions)', Q, seed=6102, expected=100)
