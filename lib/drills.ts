// Practice drills for the COPA practical syllabus. Answers are typed, so each item lists every accepted form.

export type TypedItem = { prompt: string; sheet?: string; answers: string[]; note?: string };
export type ChoiceItem = { prompt: string; options: [string, string, string, string]; correct: number };

// Lower-case, strip a leading =, drop spaces, unify quotes. Excel formulas are case-insensitive.
export const normFormula = (s: string) =>
  s.trim().replace(/[“”]/g, '"').replace(/^=/, '').replace(/\s+/g, '').replace(/;/g, ',').toUpperCase();
// DOS commands: case-insensitive, collapse spaces.
export const normDos = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();

export const EXCEL: TypedItem[] = [
  { prompt: 'Add up the marks in cells A1 to A5.', answers: ['SUM(A1:A5)'] },
  { prompt: 'Find the average of the values in B2 to B10.', answers: ['AVERAGE(B2:B10)'] },
  { prompt: 'Find the highest value in C1 to C20.', answers: ['MAX(C1:C20)'] },
  { prompt: 'Find the lowest value in C1 to C20.', answers: ['MIN(C1:C20)'] },
  { prompt: 'Count how many cells in A1 to A30 contain numbers.', answers: ['COUNT(A1:A30)'] },
  { prompt: 'Count how many cells in D1 to D40 are not empty (numbers or text).', answers: ['COUNTA(D1:D40)'] },
  { prompt: 'Add the values in A1 and B1 using the + operator.', answers: ['A1+B1', 'B1+A1'] },
  { prompt: 'Round the value in A1 to 2 decimal places.', answers: ['ROUND(A1,2)'] },
  { prompt: 'Show "Pass" if A1 is 40 or more, otherwise "Fail".', answers: ['IF(A1>=40,"PASS","FAIL")'] },
  { prompt: 'Join the first name in A1 and the last name in B1 with one space between, using &.', answers: ['A1&" "&B1'] },
  { prompt: 'Count the cells in A1 to A20 that are greater than 50.', answers: ['COUNTIF(A1:A20,">50")'] },
  { prompt: 'Add the amounts in B1 to B20 only where the cell in A1 to A20 is "Paid".', answers: ['SUMIF(A1:A20,"PAID",B1:B20)'] },
  { prompt: 'Look up the value in E1 in the first column of A1 to C10 and return the value from column 3 (exact match).', answers: ['VLOOKUP(E1,A1:C10,3,FALSE)', 'VLOOKUP(E1,A1:C10,3,0)'] },
  { prompt: 'Show today’s date (no time).', answers: ['TODAY()'] },
  { prompt: 'Find the remainder when 17 is divided by 5.', answers: ['MOD(17,5)'] },
  { prompt: 'Find how many characters are in the text in A1.', answers: ['LEN(A1)'] },
  { prompt: 'Convert the text in A1 to capital letters.', answers: ['UPPER(A1)'] },
  { prompt: 'Take the first 3 characters of the text in A1.', answers: ['LEFT(A1,3)'] },
  { prompt: 'Find the 3rd largest value in A1 to A10.', answers: ['LARGE(A1:A10,3)'] },
  { prompt: 'Multiply A1 by the value in B1 so that B1 stays fixed when the formula is copied down (absolute reference).', answers: ['A1*$B$1'] },
  { prompt: 'Find the square root of 144 using a function.', answers: ['SQRT(144)'] },
  { prompt: 'Find 2 raised to the power 5 using a function.', answers: ['POWER(2,5)'] },
  { prompt: 'Show the current date and time.', answers: ['NOW()'] },
  { prompt: 'Return "Yes" if both A1 is above 10 and B1 is above 10, otherwise "No".', answers: ['IF(AND(A1>10,B1>10),"YES","NO")'] },
];

export const DOS: TypedItem[] = [
  { prompt: 'List the files and folders in the current directory.', answers: ['dir'] },
  { prompt: 'Create a new directory named DATA.', answers: ['md data', 'mkdir data'] },
  { prompt: 'Remove the empty directory named DATA.', answers: ['rd data', 'rmdir data'] },
  { prompt: 'Move up to the parent directory.', answers: ['cd ..', 'cd..'] },
  { prompt: 'Go to the root directory of the current drive.', answers: ['cd \\', 'cd\\'] },
  { prompt: 'Clear the screen.', answers: ['cls'] },
  { prompt: 'Show the current system date.', answers: ['date', 'date /t'] },
  { prompt: 'Show the current system time.', answers: ['time', 'time /t'] },
  { prompt: 'Copy the file a.txt to a new file b.txt.', answers: ['copy a.txt b.txt'] },
  { prompt: 'Delete the file a.txt.', answers: ['del a.txt', 'erase a.txt'] },
  { prompt: 'Rename the file a.txt to b.txt.', answers: ['ren a.txt b.txt', 'rename a.txt b.txt'] },
  { prompt: 'Display the contents of the text file a.txt on the screen.', answers: ['type a.txt'] },
  { prompt: 'Show the version of the operating system.', answers: ['ver'] },
  { prompt: 'Format drive D:.', answers: ['format d:'] },
  { prompt: 'List files one screen at a time (pause after each page).', answers: ['dir /p'] },
  { prompt: 'Show the folder structure of the current drive as a tree.', answers: ['tree'] },
  { prompt: 'Make the file a.txt read-only using attrib.', answers: ['attrib +r a.txt'] },
  { prompt: 'Which one-word command copies files together with their subdirectories?', answers: ['xcopy'] },
  { prompt: 'Show the IP configuration of the computer.', answers: ['ipconfig'] },
  { prompt: 'Test the connection to the address 8.8.8.8.', answers: ['ping 8.8.8.8'] },
  { prompt: 'Close the Command Prompt window.', answers: ['exit'] },
  { prompt: 'Check the disk of drive C: for errors.', answers: ['chkdsk c:'] },
];

export const SHORTCUTS: ChoiceItem[] = [
  { prompt: 'Copy the selected item', options: ['Ctrl + C', 'Ctrl + X', 'Ctrl + V', 'Ctrl + Z'], correct: 0 },
  { prompt: 'Paste from the clipboard', options: ['Ctrl + P', 'Ctrl + V', 'Ctrl + B', 'Ctrl + K'], correct: 1 },
  { prompt: 'Cut the selected item', options: ['Ctrl + C', 'Ctrl + V', 'Ctrl + X', 'Ctrl + D'], correct: 2 },
  { prompt: 'Undo the last action', options: ['Ctrl + Y', 'Ctrl + Z', 'Ctrl + U', 'Ctrl + R'], correct: 1 },
  { prompt: 'Redo (repeat) the last action', options: ['Ctrl + Y', 'Ctrl + Z', 'Ctrl + X', 'Ctrl + W'], correct: 0 },
  { prompt: 'Select everything in the document', options: ['Ctrl + E', 'Ctrl + A', 'Ctrl + S', 'Ctrl + L'], correct: 1 },
  { prompt: 'Save the file', options: ['Ctrl + P', 'Ctrl + N', 'Ctrl + S', 'Ctrl + O'], correct: 2 },
  { prompt: 'Open the Find box', options: ['Ctrl + F', 'Ctrl + H', 'Ctrl + G', 'Ctrl + J'], correct: 0 },
  { prompt: 'Open the Find and Replace box in Word', options: ['Ctrl + F', 'Ctrl + H', 'Ctrl + R', 'Ctrl + T'], correct: 1 },
  { prompt: 'Print the document', options: ['Ctrl + P', 'Ctrl + O', 'Ctrl + N', 'Ctrl + Q'], correct: 0 },
  { prompt: 'Make selected text bold', options: ['Ctrl + I', 'Ctrl + U', 'Ctrl + B', 'Ctrl + D'], correct: 2 },
  { prompt: 'Make selected text italic', options: ['Ctrl + I', 'Ctrl + B', 'Ctrl + U', 'Ctrl + E'], correct: 0 },
  { prompt: 'Underline selected text', options: ['Ctrl + B', 'Ctrl + I', 'Ctrl + U', 'Ctrl + J'], correct: 2 },
  { prompt: 'Centre-align a paragraph in Word', options: ['Ctrl + L', 'Ctrl + R', 'Ctrl + E', 'Ctrl + J'], correct: 2 },
  { prompt: 'Justify a paragraph in Word', options: ['Ctrl + J', 'Ctrl + E', 'Ctrl + R', 'Ctrl + L'], correct: 0 },
  { prompt: 'Open Task Manager directly in Windows', options: ['Ctrl + Alt + Tab', 'Ctrl + Shift + Esc', 'Alt + F4', 'Windows + T'], correct: 1 },
  { prompt: 'Lock the Windows computer', options: ['Windows + D', 'Windows + L', 'Windows + E', 'Windows + R'], correct: 1 },
  { prompt: 'Switch between open windows', options: ['Alt + Tab', 'Alt + Esc + F', 'Ctrl + Tab + Alt', 'Shift + Tab'], correct: 0 },
  { prompt: 'Close the active window or program', options: ['Alt + F4', 'Ctrl + F4 + Alt', 'Windows + C', 'Shift + F4'], correct: 0 },
  { prompt: 'Show the desktop (minimise all windows)', options: ['Windows + L', 'Windows + D', 'Windows + M + Alt', 'Windows + X'], correct: 1 },
  { prompt: 'Open File Explorer', options: ['Windows + E', 'Windows + F', 'Windows + X', 'Windows + P'], correct: 0 },
  { prompt: 'Open the Run box', options: ['Windows + R', 'Windows + U', 'Windows + B', 'Windows + Y'], correct: 0 },
  { prompt: 'Rename the selected file or folder', options: ['F1', 'F2', 'F3', 'F5'], correct: 1 },
  { prompt: 'Edit the active cell in Excel', options: ['F2', 'F4', 'F7', 'F9'], correct: 0 },
  { prompt: 'Insert the current date in an Excel cell', options: ['Ctrl + ;', 'Ctrl + :', 'Ctrl + D + T', 'Ctrl + Shift + 3 + 4'], correct: 0 },
  { prompt: 'Jump to cell A1 in Excel', options: ['Ctrl + Home', 'Ctrl + End', 'Ctrl + Page Up', 'Alt + Home + A'], correct: 0 },
  { prompt: 'Start a PowerPoint slide show from the first slide', options: ['F5', 'F7', 'F10', 'F12'], correct: 0 },
  { prompt: 'Refresh a web page', options: ['F5', 'F3', 'F8', 'F11'], correct: 0 },
  { prompt: 'Open a new tab in a browser', options: ['Ctrl + T', 'Ctrl + N + T', 'Alt + T', 'Shift + T'], correct: 0 },
  { prompt: 'Capture the whole screen to the clipboard', options: ['Print Screen', 'Scroll Lock', 'Pause/Break', 'Num Lock'], correct: 0 },
];

export const PASSAGES: string[] = [
  'A computer is an electronic machine that accepts data, processes it according to instructions and gives the result as information. The brain of the computer is the central processing unit, which carries out every instruction one by one.',
  'Typing with correct posture helps you work faster and avoids pain in the wrists. Keep your back straight, rest your fingers on the home row keys and look at the screen instead of the keyboard while you type.',
  'The internet connects millions of computers across the world. When you open a website, your browser sends a request to a server, and the server sends the page back. This takes only a fraction of a second on a good connection.',
  'A spreadsheet stores numbers in rows and columns. By using formulas, you can add, average or count values in a single step, and the result updates by itself whenever any number in the range changes.',
  'It is important to keep a backup of your files. A hard disk can fail without warning, so copy your work to a pen drive or to cloud storage regularly, and never keep the only copy of an important file in one place.',
  'A database keeps related information together in tables. Each row is a record and each column is a field. With a query, you can ask the database to find exactly the records that match your condition within a moment.',
  'Government offices now use computers for letters, records and online services. A trained operator who can type quickly and accurately, use a word processor and manage files saves a great deal of time for the office.',
  'Strong passwords use a mix of letters, numbers and symbols, and are never shared with anyone. Always log out of a public computer, and be careful of emails that ask you to click a link and enter your details.',
];
