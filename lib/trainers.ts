// Recall trainers: menu locations, real key presses, full forms and pairs that are easy to mix up.
// Menu locations follow Office 2016 and later on Windows.

export type MenuItem = { app: 'Word' | 'Excel' | 'PowerPoint'; what: string; tab: string; group: string };
const m = (app: MenuItem['app'], rows: [string, string, string][]): MenuItem[] => rows.map(([what, tab, group]) => ({ app, what, tab, group }));

export const MENUS: MenuItem[] = [
  ...m('Word', [
    ['Margins, page size and orientation', 'Layout', 'Page Setup'],
    ['Columns', 'Layout', 'Page Setup'],
    ['Page break and section break (Breaks)', 'Layout', 'Page Setup'],
    ['Watermark, page colour and page borders', 'Design', 'Page Background'],
    ['Header, footer and page number', 'Insert', 'Header & Footer'],
    ['Table', 'Insert', 'Tables'],
    ['WordArt, text box and drop cap', 'Insert', 'Text'],
    ['Equation and symbol', 'Insert', 'Symbols'],
    ['Bookmark and hyperlink', 'Insert', 'Links'],
    ['Start Mail Merge', 'Mailings', 'Start Mail Merge'],
    ['Envelopes and labels', 'Mailings', 'Create'],
    ['Table of contents', 'References', 'Table of Contents'],
    ['Footnote and endnote', 'References', 'Footnotes'],
    ['Citation and bibliography', 'References', 'Citations & Bibliography'],
    ['Spelling and grammar, thesaurus', 'Review', 'Proofing'],
    ['Track Changes', 'Review', 'Tracking'],
    ['New comment', 'Review', 'Comments'],
    ['Macros', 'View', 'Macros'],
    ['Ruler, gridlines and navigation pane', 'View', 'Show'],
    ['Format Painter', 'Home', 'Clipboard'],
    ['Find and Replace', 'Home', 'Editing'],
    ['Bullets, numbering and line spacing', 'Home', 'Paragraph'],
  ]),
  ...m('Excel', [
    ['Sort and filter', 'Data', 'Sort & Filter'],
    ['Data validation', 'Data', 'Data Tools'],
    ['Text to Columns and Remove Duplicates', 'Data', 'Data Tools'],
    ['Goal Seek and Scenario Manager (What-If Analysis)', 'Data', 'Forecast'],
    ['Subtotal and Group', 'Data', 'Outline'],
    ['PivotTable', 'Insert', 'Tables'],
    ['Column, bar, line and pie charts', 'Insert', 'Charts'],
    ['Sparklines', 'Insert', 'Sparklines'],
    ['Conditional formatting', 'Home', 'Styles'],
    ['Merge & Center and Wrap Text', 'Home', 'Alignment'],
    ['AutoFit column width (Format)', 'Home', 'Cells'],
    ['Freeze Panes', 'View', 'Window'],
    ['Name Manager', 'Formulas', 'Defined Names'],
    ['Trace Precedents and Show Formulas', 'Formulas', 'Formula Auditing'],
    ['Insert Function', 'Formulas', 'Function Library'],
    ['Print area and print titles', 'Page Layout', 'Page Setup'],
    ['Protect Sheet and Protect Workbook', 'Review', 'Protect'],
  ]),
  ...m('PowerPoint', [
    ['Effects that move objects on a slide', 'Animations', 'Animation'],
    ['Effects between two slides', 'Transitions', 'Transition to This Slide'],
    ['Themes and variants', 'Design', 'Themes'],
    ['Slide size and format background', 'Design', 'Customize'],
    ['Slide Master', 'View', 'Master Views'],
    ['Slide Sorter and Notes Page', 'View', 'Presentation Views'],
    ['Start the show from the beginning', 'Slide Show', 'Start Slide Show'],
    ['Custom Slide Show', 'Slide Show', 'Start Slide Show'],
    ['Rehearse Timings and Hide Slide', 'Slide Show', 'Set Up'],
    ['New Slide, Layout and Section', 'Home', 'Slides'],
    ['Hyperlink and Action button settings', 'Insert', 'Links'],
    ['Video, audio and screen recording', 'Insert', 'Media'],
  ]),
];
export const TABS_OF: Record<MenuItem['app'], string[]> = {
  Word: ['Home', 'Insert', 'Design', 'Layout', 'References', 'Mailings', 'Review', 'View'],
  Excel: ['Home', 'Insert', 'Page Layout', 'Formulas', 'Data', 'Review', 'View'],
  PowerPoint: ['Home', 'Insert', 'Design', 'Transitions', 'Animations', 'Slide Show', 'Review', 'View'],
};

// Only keys a browser lets a page read. Ctrl + N, Ctrl + T, Ctrl + W, Alt + F4 and the Windows key never reach a web page.
export type KeyItem = { what: string; keys: string };
export const KEYS: KeyItem[] = [
  { what: 'Copy', keys: 'Ctrl+C' }, { what: 'Cut', keys: 'Ctrl+X' }, { what: 'Paste', keys: 'Ctrl+V' }, { what: 'Undo', keys: 'Ctrl+Z' },
  { what: 'Redo', keys: 'Ctrl+Y' }, { what: 'Select all', keys: 'Ctrl+A' }, { what: 'Save', keys: 'Ctrl+S' }, { what: 'Print', keys: 'Ctrl+P' },
  { what: 'Find', keys: 'Ctrl+F' }, { what: 'Replace (Word and Excel)', keys: 'Ctrl+H' }, { what: 'Bold', keys: 'Ctrl+B' }, { what: 'Italic', keys: 'Ctrl+I' },
  { what: 'Underline', keys: 'Ctrl+U' }, { what: 'Insert a hyperlink', keys: 'Ctrl+K' }, { what: 'Centre a paragraph in Word', keys: 'Ctrl+E' },
  { what: 'Left-align a paragraph in Word', keys: 'Ctrl+L' }, { what: 'Justify a paragraph in Word', keys: 'Ctrl+J' }, { what: 'Single line spacing in Word', keys: 'Ctrl+1' },
  { what: 'Double line spacing in Word', keys: 'Ctrl+2' }, { what: 'Insert a page break in Word', keys: 'Ctrl+Enter' }, { what: 'Go to the start of the document', keys: 'Ctrl+Home' },
  { what: 'Go to the end of the document', keys: 'Ctrl+End' }, { what: 'Change case in Word', keys: 'Shift+F3' }, { what: 'Spelling and grammar check', keys: 'F7' },
  { what: 'Save As', keys: 'F12' }, { what: 'Rename a file in Windows, or edit a cell in Excel', keys: 'F2' }, { what: 'Switch between $A$1, A$1 and A1 in an Excel formula', keys: 'F4' },
  { what: 'Start a slide show from the first slide', keys: 'F5' }, { what: 'Start a slide show from the current slide', keys: 'Shift+F5' },
  { what: "Put today's date in an Excel cell", keys: 'Ctrl+;' }, { what: 'Start a new line inside an Excel cell', keys: 'Alt+Enter' }, { what: 'AutoSum in Excel', keys: 'Alt+=' },
  { what: 'Help', keys: 'F1' },
];

/** The pressed combination in the same form as KEYS, or null while only Ctrl, Shift or Alt is down. */
export function comboOf(e: { key: string; code: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }): string | null {
  if (['Control', 'Shift', 'Alt', 'Meta', 'OS', 'CapsLock'].includes(e.key)) return null;
  const code = e.code;
  const key = code.startsWith('Key') ? code.slice(3) : code.startsWith('Digit') ? code.slice(5) : code === 'Semicolon' ? ';' : code === 'Equal' ? '=' : code === 'NumpadEnter' ? 'Enter' : e.key.length === 1 ? e.key.toUpperCase() : e.key;
  return [(e.ctrlKey || e.metaKey) && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift', key].filter(Boolean).join('+');
}

export const FULL_FORMS: [string, string][] = [
  ['ALU', 'Arithmetic Logic Unit'], ['ASCII', 'American Standard Code for Information Interchange'], ['ATM', 'Asynchronous Transfer Mode (in networking)'], ['BIOS', 'Basic Input Output System'],
  ['CMOS', 'Complementary Metal Oxide Semiconductor'], ['CPU', 'Central Processing Unit'], ['CSS', 'Cascading Style Sheets'], ['DBMS', 'Database Management System'],
  ['DDL', 'Data Definition Language'], ['DHCP', 'Dynamic Host Configuration Protocol'], ['DML', 'Data Manipulation Language'], ['DNS', 'Domain Name System'],
  ['DOM', 'Document Object Model'], ['DOS', 'Disk Operating System'], ['EPROM', 'Erasable Programmable Read Only Memory'], ['FTP', 'File Transfer Protocol'],
  ['GUI', 'Graphical User Interface'], ['HTML', 'HyperText Markup Language'], ['HTTP', 'HyperText Transfer Protocol'], ['HTTPS', 'HyperText Transfer Protocol Secure'],
  ['IaaS', 'Infrastructure as a Service'], ['ICANN', 'Internet Corporation for Assigned Names and Numbers'], ['IMAP', 'Internet Message Access Protocol'], ['IP', 'Internet Protocol'],
  ['ISP', 'Internet Service Provider'], ['LAN', 'Local Area Network'], ['LCD', 'Liquid Crystal Display'], ['LED', 'Light Emitting Diode'],
  ['MAC', 'Media Access Control'], ['MAN', 'Metropolitan Area Network'], ['MICR', 'Magnetic Ink Character Recognition'], ['MODEM', 'Modulator Demodulator'],
  ['NIC', 'Network Interface Card'], ['NTFS', 'New Technology File System'], ['OCR', 'Optical Character Recognition'], ['OMR', 'Optical Mark Recognition'],
  ['OSI', 'Open Systems Interconnection'], ['PaaS', 'Platform as a Service'], ['PCI', 'Peripheral Component Interconnect'], ['PDF', 'Portable Document Format'],
  ['PHP', 'PHP: Hypertext Preprocessor'], ['POP', 'Post Office Protocol'], ['POST', 'Power On Self Test'], ['RAM', 'Random Access Memory'],
  ['ROM', 'Read Only Memory'], ['SaaS', 'Software as a Service'], ['SATA', 'Serial Advanced Technology Attachment'], ['SCSI', 'Small Computer System Interface'],
  ['SDLC', 'Software Development Life Cycle'], ['SLIP', 'Serial Line Internet Protocol'], ['SMPS', 'Switched Mode Power Supply'], ['SMTP', 'Simple Mail Transfer Protocol'],
  ['SQL', 'Structured Query Language'], ['SSD', 'Solid State Drive'], ['SSL', 'Secure Sockets Layer'], ['TCP', 'Transmission Control Protocol'],
  ['UDP', 'User Datagram Protocol'], ['UPI', 'Unified Payments Interface'], ['UPS', 'Uninterruptible Power Supply'], ['URL', 'Uniform Resource Locator'],
  ['USB', 'Universal Serial Bus'], ['UTP', 'Unshielded Twisted Pair'], ['VGA', 'Video Graphics Array'], ['VIRUS', 'Vital Information Resources Under Siege'],
  ['VPN', 'Virtual Private Network'], ['WAN', 'Wide Area Network'], ['WWW', 'World Wide Web'], ['XML', 'eXtensible Markup Language'],
];

// Two things that are easy to swap, with one clue for each.
export type Pair = { a: string; b: string; clueA: string; clueB: string };
const p = (a: string, b: string, clueA: string, clueB: string): Pair => ({ a, b, clueA, clueB });
export const PAIRS: Pair[] = [
  p('Hub', 'Switch', 'Sends every frame out of all its ports', 'Sends a frame only to the port of the right device, using MAC addresses'),
  p('RG-58', 'RG-59', 'Coaxial cable with 50 ohm impedance, used in thin Ethernet (10Base2)', 'Coaxial cable with 75 ohm impedance, used for cable TV and CCTV'),
  p('Router', 'Gateway', 'Joins networks and chooses the path for packets by IP address', 'Joins networks that use different protocols, and translates between them'),
  p('TCP', 'UDP', 'Sets up a connection and resends lost data', 'Sends data without a connection and does not check delivery'),
  p('POP3', 'SMTP', 'Receives email from the server', 'Sends email'),
  p('MAC address', 'IP address', 'A 48-bit hardware address, fixed on the network card', 'A logical address that can change when the network changes'),
  p('SRAM', 'DRAM', 'Needs no refreshing and is used for cache memory', 'Must be refreshed and is used for main memory'),
  p('RAM', 'ROM', 'Loses its contents when the power goes off', 'Keeps its contents when the power goes off'),
  p('Impact printer', 'Non-impact printer', 'A dot-matrix printer is this type', 'A laser printer is this type'),
  p('Internal command', 'External command', 'DIR, COPY and CLS are this type in DOS', 'FORMAT, CHKDSK and XCOPY are this type in DOS'),
  p('DELETE', 'TRUNCATE', 'Removes chosen rows and can use WHERE', 'Removes all rows at once and cannot use WHERE'),
  p('DDL', 'DML', 'CREATE, ALTER and DROP belong here', 'INSERT, UPDATE and DELETE belong here'),
  p('WHERE', 'HAVING', 'Filters rows before they are grouped', 'Filters groups after GROUP BY'),
  p('Primary key', 'Foreign key', 'Identifies each row and can never be NULL', 'Refers to a key in another table'),
  p('Virus', 'Worm', 'Attaches to a file and needs someone to run it', 'Copies itself across a network without help'),
  p('Phishing', 'Spoofing', 'Tricks a person into giving passwords or card details', 'Pretends to be another person, website or address'),
  p('Compiler', 'Interpreter', 'Translates the whole program before it runs', 'Translates and runs one line at a time'),
  p('COUNT', 'COUNTA', 'Counts only the cells that hold numbers', 'Counts every cell that is not empty'),
  p('Workbook', 'Worksheet', 'The whole Excel file', 'One page of rows and columns inside an Excel file'),
  p('Footnote', 'Endnote', 'Appears at the bottom of the same page', 'Appears at the end of the document or section'),
  p('Animation', 'Transition', 'A moving effect on text or pictures inside a slide', 'An effect shown while changing from one slide to the next'),
  p('Header', 'Footer', 'Text repeated at the top of every page', 'Text repeated at the bottom of every page'),
  p('List', 'Tuple', 'A Python sequence that can be changed', 'A Python sequence that cannot be changed'),
  p('== in JavaScript', '=== in JavaScript', 'Compares values after converting their types', 'Compares both the value and the type'),
  p('B2B', 'B2C', 'A factory selling to a wholesaler', 'An online shop selling to a customer'),
  p('SaaS', 'IaaS', 'Ready-made software used in a browser, such as Gmail', 'Virtual machines and storage rented in the cloud'),
  p('Static web page', 'Dynamic web page', 'Shows the same content until someone edits the file', 'Content is built by a program when it is requested'),
  p('Class A address', 'Class C address', 'The first number is from 1 to 126', 'The first number is from 192 to 223'),
  p('System software', 'Application software', 'An operating system is this type', 'A word processor is this type'),
  p('Encryption', 'Firewall', 'Changes data so that only a person with the key can read it', 'Allows or blocks network traffic by rules'),
  p('Volatile memory', 'Non-volatile memory', 'Cache memory is this type', 'A pen drive is this type'),
  p('Inline CSS', 'External CSS', 'Written in the style attribute of one tag', 'Written in a separate .css file'),
  p('IDS', 'IPS', 'Watches traffic and raises an alert, but does not stop the attack', 'Sits in the traffic path and blocks the attack as well'),
  p('Symmetric encryption', 'Asymmetric encryption', 'One shared secret key encrypts and decrypts, as in AES', 'Uses a public key and a private key, as in RSA'),
  p('Hashing', 'Encryption', 'One-way: makes a fixed-length digest that cannot be turned back, used to check integrity', 'Two-way: data can be read again by someone with the key'),
  p('Integrity', 'Non-repudiation', 'Proves the data was not changed on the way, using a hash', 'Proves who sent it, so the sender cannot deny it, using a digital signature'),
  p('Phishing', 'Pharming', 'A fake email or SMS tricks you into clicking a link', 'You type the correct address but poisoned DNS sends you to a fake site'),
  p('Switch', 'Router', 'Connects devices inside one LAN using MAC addresses', 'Connects different networks, such as a LAN to the internet, using IP addresses'),
  p('IPv4', 'IPv6', 'A 32-bit address written as four decimal numbers, such as 192.168.1.10', 'A 128-bit address written in hexadecimal with colons, such as 2001:db8::1'),
  p('DNS', 'DHCP', 'Turns a website name into its IP address', 'Gives a computer its IP address, subnet mask and gateway automatically'),
  p('POP3', 'IMAP', 'Downloads mail to one device and usually removes it from the server', 'Keeps mail on the server and syncs it on every device'),
  p('HDD', 'SSD', 'Spinning magnetic platters; its speed is given in RPM', 'Flash memory with no moving parts; much faster'),
  p('MBR', 'GPT', 'Up to 4 primary partitions and disks up to 2 TB, used with legacy BIOS', 'Up to 128 partitions and disks over 2 TB, used with UEFI'),
  p('Sleep', 'Hibernate', 'Keeps your work in RAM on low power and wakes in seconds', 'Saves your work to the disk and switches off completely'),
  p('Cold boot', 'Warm boot', 'Starting the computer from power off', 'Restarting without switching the power off'),
  p('chmod', 'chown', 'Changes a Linux file\'s permissions, such as chmod 755', 'Changes a Linux file\'s owner'),
  p('SUMIF', 'SUMIFS', 'Adds cells that meet one condition', 'Adds cells that meet several conditions; the sum range comes first'),
  p('VLOOKUP', 'HLOOKUP', 'Searches down the first column of a table', 'Searches across the first row of a table'),
  p('Relative reference (A1)', 'Absolute reference ($A$1)', 'Changes when the formula is copied to another cell', 'Stays fixed when the formula is copied; F4 adds the $ signs'),
  p('Ctrl + ;', 'Ctrl + Shift + ;', 'In Excel, enters today\'s date', 'In Excel, enters the current time'),
  p('F5', 'Shift + F5', 'Starts the slide show from the first slide', 'Starts the slide show from the current slide'),
  p('Ctrl + G', 'Ctrl + Shift + G', 'Groups the selected objects in PowerPoint', 'Ungroups the selected objects in PowerPoint'),
  p('Page break', 'Section break', 'Moves the next text to a new page; formatting stays the same', 'Starts a part that can have its own orientation, margins and headers'),
  p('Track Changes', 'Comments', 'Records each insertion and deletion so it can be accepted or rejected', 'Adds a note in the margin without changing the text'),
  p('GET', 'POST', 'Sends form data in the URL, where it can be seen and bookmarked', 'Sends form data in the request body, as for logins and uploads'),
  p('let', 'const', 'A JavaScript variable that can be given a new value', 'A JavaScript name that cannot be reassigned'),
  p('IaaS', 'PaaS', 'You rent virtual machines and manage the operating system yourself', 'You upload your code and the provider runs the platform for you'),
];

export type Choice = { prompt: string; options: string[]; correct: number; why?: string };

// `shuffle` is passed in so the question builders stay easy to test.
type Shuffle = <T>(list: T[]) => T[];
const ask = (prompt: string, right: string, wrong: string[], mix: Shuffle, why?: string): Choice => {
  const options = mix([right, ...wrong]);
  return { prompt, options, correct: options.indexOf(right), why };
};
export const menuQuiz = (mix: Shuffle): Choice[] =>
  mix(MENUS).map((x) => ask(`${x.app}: which tab has “${x.what}”?`, x.tab, mix(TABS_OF[x.app].filter((t) => t !== x.tab)).slice(0, 3), mix, `${x.tab} tab, ${x.group} group`));
export const fullFormQuiz = (mix: Shuffle): Choice[] =>
  mix(FULL_FORMS).map(([s, f]) => ask(s, f, nearest(s, f, mix), mix));
export const pairQuiz = (mix: Shuffle, only?: Pair[]): Choice[] =>
  mix((only?.length ? only : PAIRS).flatMap((x) => [
    { prompt: x.clueA, options: [x.a, x.b], correct: 0, why: `${x.b}: ${x.clueB.charAt(0).toLowerCase()}${x.clueB.slice(1)}` },
    { prompt: x.clueB, options: [x.a, x.b], correct: 1, why: `${x.a}: ${x.clueA.charAt(0).toLowerCase()}${x.clueA.slice(1)}` },
  ]));

// Wrong options that start with the same letter come first, so the first letter alone does not give the answer away.
function nearest(short: string, full: string, mix: Shuffle): string[] {
  const others = mix(FULL_FORMS.filter(([s]) => s !== short));
  return [...others.filter(([s]) => s[0] === short[0]), ...others.filter(([s]) => s[0] !== short[0])].map(([, f]) => f).filter((f) => f !== full).slice(0, 3);
}
