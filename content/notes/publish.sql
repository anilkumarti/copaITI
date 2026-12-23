-- Official notes. Notes can only be created by a signed-in user, so this acts as the first admin account
-- for this one transaction; the notes appear under that admin's name.
do $q$
declare
  v_admin uuid := (select p.id from profiles p join auth.users u on u.id = p.id where p.role = 'admin' order by u.created_at limit 1);
  r record; v_topic uuid; v_new int := 0; v_upd int := 0;
begin
  if v_admin is null then raise exception 'no admin account'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v_admin, 'role', 'authenticated')::text, true);
  for r in select * from (values
    ('ai-tools', 'basics', 'AI tools: exam notes', $n$## Concept explanation
**Artificial intelligence (AI)** is software doing tasks that need human-like judgement. **Generative AI** creates new text, images, audio or code from a **prompt**.

```
 Prompt -> AI model -> Output -> You check it
```

## Important definitions
- **Machine learning**: learning patterns from data.
- **Deep learning**: machine learning with many-layered neural networks.
- **LLM**: large language model.
- **Hallucination**: a confident but false answer.

## Important facts for the exam
| Task | Tool examples |
| --- | --- |
| Chat and writing | ChatGPT, Gemini, Claude, Copilot |
| Images | DALL-E, Midjourney |
| Code help | GitHub Copilot |

- A good prompt states the **role, task, context and format**.
- **NLP** deals with human language.

## Comparisons and differences
| Traditional program | Machine learning |
| --- | --- |
| Follows written rules | Learns rules from data |

| Weak (narrow) AI | General AI |
| --- | --- |
| Good at specific tasks | Human-wide ability; not yet achieved |

## Practical example
Weak prompt: "Write a letter." Better: "Write a short, polite leave application from an ITI student to the principal for two days of fever."

## Important exam points
- Verify facts from reliable sources.
- Do not paste passwords or private data into AI tools.
- AI output can carry **bias** from its training data.
- Say when work was made with AI help.

## Commonly confused
- **AI vs ML**: ML is one part of AI.
- **Search engine vs chatbot**: finds sources versus writes an answer.

## Quick revision
1. Generative AI creates content.
2. LLMs work with language.
3. Hallucinations happen.
4. Clear prompts help.
5. Protect private data.

## Practice questions
**Q1 (Easy).** The instruction you give a generative AI tool is a:
- A) pixel  B) partition  C) prompt  D) protocol
- **Answer: C.**

**Q2 (Easy).** A confident but false AI answer is called:
- A) compilation  B) encryption  C) phishing  D) hallucination
- **Answer: D.**

**Q3 (Medium).** Which is a subset of artificial intelligence?
- A) Machine learning  B) Spreadsheet formatting  C) Disk partitioning  D) Cable crimping
- **Answer: A.**

**Q4 (Medium).** Which prompt is likely to work best?
- A) "Do it"  B) "List 5 OSI exam points in a table"  C) "OSI"  D) "Tell stuff"
- **Answer: B.**

**Q5 (Medium).** Before using an AI answer in your notes, you should:
- A) delete your files  B) accept it as final  C) check it against a reliable source  D) share your password
- **Answer: C.**

**Q6 (Hard).** Bias in AI output mainly comes from:
- A) patterns in the training data  B) the file extension  C) the monitor resolution  D) the keyboard layout
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, page 34 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('basic-computer', 'fundamentals', 'Basic computer fundamentals: exam notes', $n$> **Exam focus:** About **4 of the 100 questions** are basic computer questions in the general section. The 2022 and 2024 papers asked **which keys type a symbol** (Shift + 5 = %), **what kind of software a product is** (Photoshop), **file extensions** (.jpg), and **pioneers and new ideas** (Turing Test, nanotechnology). Full forms, memory units, generations and shortcut keys are asked in every year.

## 1. Understand the topic
A **computer** is an electronic machine that takes **input**, **processes** it by following instructions, **stores** data and gives **output**. This is the **IPO cycle**:

```
 Input (keyboard, mouse, scanner)
   → Processing (CPU: control unit + ALU, with RAM)
   → Output (monitor, printer, speaker)
        ↕
     Storage (hard disk, SSD, pen drive)
```

- **Hardware** is every part you can touch. **Software** is the set of programs that tells the hardware what to do.
- The **CPU** is called the **brain** of the computer. Its **ALU** does arithmetic and logic; its **control unit** directs all parts.
- **Characteristics** of a computer: speed, accuracy, storage, diligence (does not get tired), versatility. It has **no intelligence or feelings** of its own: "garbage in, garbage out" (GIGO).

## 2. Pioneers and history
| Person | Known for |
| --- | --- |
| **Charles Babbage** | Father of the computer; Difference Engine and Analytical Engine |
| Ada Lovelace | First computer programmer (notes on the Analytical Engine) |
| Blaise Pascal | Pascaline, an early adding machine (1642) |
| Herman Hollerith | Punched-card tabulator for the US census (1890); his company became IBM |
| **Alan Turing** | Father of computer science; the **Turing Test** (1950) judges whether a machine can think like a human |
| John von Neumann | Stored-program idea: program and data kept in the same memory |
| **John McCarthy** | Coined the term **Artificial Intelligence** (1956) |
| Richard Feynman | Gave the idea of nanotechnology in a 1959 talk |
| **Norio Taniguchi** | First used the word **nanotechnology** (1974) |
| Tim Berners-Lee | Invented the World Wide Web (1989) |
| Dr Vijay Bhatkar | Led C-DAC's **PARAM 8000** (1991), India's first supercomputer |

- **ENIAC** (1946) was an early general-purpose electronic computer, built with vacuum tubes.
- **TIFRAC** (1960) was the first computer built in India.

**Generations of computers**
| Generation | Main technology | Example |
| --- | --- | --- |
| First (1940s-1956) | Vacuum tubes | ENIAC, UNIVAC |
| Second (1956-1963) | Transistors | IBM 1401 |
| Third (1964-1971) | Integrated circuits (ICs) | IBM 360 |
| Fourth (1971 onwards) | Microprocessors | Personal computers |
| Fifth (now and future) | Artificial intelligence, parallel processing | AI systems |

- The first microprocessor was the **Intel 4004** (1971).

## 3. Types of computers
| By working | Meaning |
| --- | --- |
| Analog | Measures continuous values (speedometer, thermometer) |
| **Digital** | Works with discrete values, 0 and 1 (PCs) |
| Hybrid | Both, e.g. ICU patient monitors |

| By size and power | Use |
| --- | --- |
| **Supercomputer** | Fastest; weather forecasting, research (PARAM, Fugaku) |
| Mainframe | Large organisations, banks, railways reservation |
| Minicomputer | Medium businesses |
| Microcomputer | Personal computers, laptops, phones |

## 4. Memory and units
| Unit | Size |
| --- | --- |
| Bit | 0 or 1, the smallest unit |
| **Nibble** | 4 bits |
| **Byte** | 8 bits (one character) |
| KB | 1,024 bytes |
| MB | 1,024 KB |
| GB | 1,024 MB (about a billion bytes) |
| TB | 1,024 GB |
| PB | 1,024 TB |

| Memory | What it does |
| --- | --- |
| **RAM** | Main working memory; **volatile** (cleared when power goes off) |
| **ROM** | Holds start-up instructions; **non-volatile** |
| Cache | Very fast memory between CPU and RAM |
| Registers | Fastest memory, inside the CPU |
| Secondary storage | Hard disk, SSD, pen drive, CD/DVD: keeps data permanently |

- Speed order: **registers > cache > RAM > SSD > hard disk**.

## 5. Input and output devices
| Input | Output | Both |
| --- | --- | --- |
| Keyboard, mouse, scanner, microphone, webcam, joystick, light pen | Monitor, printer, speaker, projector, plotter | Touch screen, modem, headset with mic |
| **MICR** (bank cheques), **OMR** (answer sheets), **OCR** (printed text), barcode reader | | |

## 6. Software
| Type | What it is | Examples |
| --- | --- | --- |
| **System software** | Runs the computer | Windows, Linux, macOS, Android, device drivers |
| **Application software** | Does a user's task | MS Word, Excel, browsers, Tally |
| Utility software | Maintains the computer | Antivirus, disk cleanup, file compression (WinZip) |
| Programming tools | Turn code into programs | Compiler, interpreter, assembler |

**Which product does what** (asked often)
| Software | Kind |
| --- | --- |
| **Adobe Photoshop** | **Image (photo) editing** |
| Tally | Accounting |
| AutoCAD | Engineering design and drawing |
| MS Word / Google Docs | Word processing |
| MS Excel / Google Sheets | Spreadsheet |
| MS PowerPoint | Presentation |
| MS Access, MySQL | Database |
| Adobe Acrobat Reader | Opening PDF files |
| VLC | Playing audio and video |
| Chrome, Firefox, Edge | Web browsers |
| Notepad | Plain text editor |

- **Freeware** is free to use; **shareware** is free for a trial; **open source** lets you see and change the code (Linux, LibreOffice).

## 7. File extensions
| Extension | File type |
| --- | --- |
| .docx / .doc | Word document |
| .xlsx / .xls | Excel workbook |
| .pptx / .ppt | PowerPoint presentation |
| .pdf | Portable Document Format |
| .txt | Plain text |
| **.jpg / .jpeg** | **Photo with JPEG compression** |
| .png | Image with lossless compression and transparency |
| .gif | Simple image or animation |
| .bmp | Bitmap image, usually uncompressed |
| .mp3 / .wav | Audio |
| .mp4 / .avi | Video |
| .exe | Program file in Windows |
| .zip | Compressed folder |
| .html | Web page |

## 8. Keyboard: symbols and shortcuts
**Shift with the number keys** (on a standard US/Indian keyboard)
| Keys | Symbol |
| --- | --- |
| Shift + 1 | ! |
| Shift + 2 | @ |
| Shift + 3 | # |
| Shift + 4 | $ |
| **Shift + 5** | **%** |
| Shift + 6 | ^ |
| Shift + 7 | & |
| Shift + 8 | * |
| Shift + 9 / 0 | ( / ) |

**Shortcut keys**
| Keys | Action |
| --- | --- |
| Ctrl + C / X / V | Copy / cut / paste |
| Ctrl + Z / Y | Undo / redo |
| Ctrl + A | Select all |
| Ctrl + S | Save |
| Ctrl + P | Print |
| Ctrl + F | Find |
| Ctrl + N / O | New / open |
| Alt + F4 | Close the window |
| Alt + Tab | Switch between open programs |
| Windows + D | Show the desktop |
| Windows + L | Lock the computer |
| Windows + E | Open File Explorer |
| Ctrl + Alt + Delete | Security options and Task Manager |
| F1 / F2 / F5 | Help / rename / refresh |
| PrtSc | Copy a picture of the screen |

**Keyboard groups**: function keys (F1-F12), alphanumeric keys, numeric keypad, cursor (arrow) keys, and modifier keys (Shift, Ctrl, Alt). A standard keyboard has about **104 keys**; the layout is called **QWERTY**.

## 9. Full forms to know
| Short | Full form |
| --- | --- |
| CPU | Central Processing Unit |
| ALU | Arithmetic Logic Unit |
| RAM / ROM | Random Access Memory / Read Only Memory |
| USB | Universal Serial Bus |
| UPS | Uninterruptible Power Supply |
| GUI / CUI | Graphical / Character User Interface |
| OS | Operating System |
| MICR | Magnetic Ink Character Recognition |
| OMR / OCR | Optical Mark / Optical Character Recognition |
| BIOS | Basic Input Output System |
| SSD / HDD | Solid State Drive / Hard Disk Drive |
| IC | Integrated Circuit |
| AI / IoT | Artificial Intelligence / Internet of Things |
| PDF | Portable Document Format |
| GIGO | Garbage In, Garbage Out |

## 10. New technologies in one line each
- **Artificial intelligence**: machines that learn and decide; term by John McCarthy (1956).
- **Nanotechnology**: working with matter at 1 to 100 nanometres.
- **Internet of Things**: everyday objects connected to the internet (smart meters, smart watches).
- **Cloud computing**: using storage and software over the internet (Google Drive, DigiLocker).
- **Blockchain**: a shared record that cannot be changed easily; used by cryptocurrencies such as Bitcoin.
- **Virtual reality (VR)** shows a whole computer-made world; **augmented reality (AR)** adds pictures over the real world.

## 11. Asked in past papers
- **Shift + 5** types the percent sign (%).
- **Adobe Photoshop** is **image editing** software.
- **.jpg** is the extension for photos saved with JPEG compression.
- **Alan Turing** suggested the test of whether a computer can think like a human.
- **Norio Taniguchi** first used the word **nanotechnology** in 1974.

## 12. Easily confused
| These | The deciding difference |
| --- | --- |
| **RAM vs ROM** | Volatile working memory vs permanent start-up instructions |
| **RAM vs hard disk** | Temporary and fast vs permanent and slower |
| **Bit vs byte vs nibble** | 1 vs 8 vs 4 bits |
| **System vs application software** | Runs the computer vs does the user's job |
| **MICR vs OMR vs OCR** | Cheques vs answer sheets vs printed text |
| **Babbage vs Turing** | Father of the computer vs father of computer science |
| **Feynman vs Taniguchi** | Gave the idea (1959) vs coined the word (1974) |
| **.jpg vs .png vs .bmp** | Compressed photo vs lossless with transparency vs usually uncompressed |
| **Ctrl + Z vs Ctrl + Y** | Undo vs redo |
| **Freeware vs open source** | Free to use vs code is open to change |

> **Trap:** The **monitor** is not the computer and the **CPU** is not the cabinet. In questions, "CPU" means the processor chip, the brain.

## 13. Memory aids
- **IPO-S**: Input, Process, Output, Storage.
- **"Very Tiny Integrated Micro AI"**: Vacuum tubes, Transistors, ICs, Microprocessors, AI, for generations 1 to 5.
- **"Bit Nibbles Byte"**: 1, 4, 8.
- **"Speed RCR-SH"**: Registers, Cache, RAM, SSD, Hard disk.
- **"! @ # $ %"** sit on 1 to 5; **"^ & *"** on 6 to 8.

## 14. One-minute revision
1. Computer = input, process, output, storage; CPU is the brain.
2. Babbage: father of the computer; Turing: Turing Test (1950); McCarthy: AI (1956).
3. Generations: vacuum tube, transistor, IC, microprocessor, AI.
4. 1 nibble = 4 bits; 1 byte = 8 bits; 1 KB = 1,024 bytes.
5. RAM is volatile; ROM is not.
6. MICR for cheques, OMR for answer sheets.
7. Photoshop edits images; Tally does accounts; AutoCAD draws designs.
8. .jpg photo, .pdf document, .exe program, .zip compressed.
9. Shift + 5 = %; Shift + 2 = @; Ctrl + Z undo.
10. PARAM 8000 (1991, C-DAC) was India's first supercomputer.

## 15. Practice questions
**Q1 (Easy).** Which keys type the percent sign (%)?
- A) Shift + 2  B) Shift + 4  C) Shift + 5  D) Shift + 7
- **Answer: C.** Shift + 2 gives @, Shift + 4 gives $, Shift + 7 gives &.

**Q2 (Easy).** Adobe Photoshop is mainly used for:
- A) Accounting  B) Image editing  C) Web browsing  D) Database work
- **Answer: B.**

**Q3 (Easy).** Which memory loses its data when the power is switched off?
- A) ROM  B) Hard disk  C) RAM  D) DVD
- **Answer: C.**

**Q4 (Medium).** How many bits make one nibble?
- A) 2  B) 4  C) 8  D) 16
- **Answer: B.**

**Q5 (Medium).** Which file extension is used for a JPEG photo?
- A) .jpg  B) .bmp  C) .docx  D) .wav
- **Answer: A.**

**Q6 (Medium).** Who is known as the father of the computer?
- A) Alan Turing  B) Charles Babbage  C) Blaise Pascal  D) John von Neumann
- **Answer: B.**

**Q7 (Medium).** Third-generation computers used:
- A) Vacuum tubes  B) Transistors  C) Integrated circuits  D) Microprocessors
- **Answer: C.**

**Q8 (Medium).** Banks read cheques with:
- A) OMR  B) OCR  C) MICR  D) Barcode reader
- **Answer: C.**

**Q9 (Hard).** Which scientist suggested a test to judge whether a machine can think like a human?
- A) Alan Turing  B) John McCarthy  C) Bill Gates  D) Charles Babbage
- **Answer: A.** The Turing Test was described in 1950.

**Q10 (Hard).** Who first used the word "nanotechnology", in 1974?
- A) Richard Feynman  B) Norio Taniguchi  C) Tim Berners-Lee  D) Alan Turing
- **Answer: B.** Feynman gave the idea in 1959 but did not use the word.

## Sources
- DGT COPA CTS 3.0 (computer fundamentals scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- C-DAC, PARAM supercomputers: https://www.cdac.in/
- Microsoft keyboard shortcuts in Windows: https://support.microsoft.com/windows/keyboard-shortcuts-in-windows
- Facts asked in the MPESB COPA papers of 2022 and 2024. Exam scope: MPESB 2026 rulebook, general section (Class 10 level).$n$),
    ('basic-computer', 'networks-web', 'Basic networks and web: exam notes', $n$> **Exam focus:** About **2 of the 100 questions** in the general section are on networks, the internet, email and online services. These are Class 10 level: **full forms** (LAN, WWW, URL, ISP), **types of network**, **browser vs search engine**, **email terms** (CC, BCC, attachment) and **staying safe online**. The trade section asks the same ideas in more depth, so this note also helps there.

## 1. Understand the topic
A **computer network** is two or more devices connected so they can **share** data, printers, files and an internet connection. The **Internet** is the worldwide **network of networks**. The **World Wide Web** is the collection of linked pages you open on the internet with a **browser**.

```
 Your phone or PC → Wi-Fi router → ISP (Jio, Airtel, BSNL)
   → the Internet → the website's server
```

- **Server**: a computer that gives a service (a website, email).
- **Client**: the device that asks for it (your browser, your mail app).
- **Bandwidth** is how much data a connection can carry each second, measured in **bps** (Mbps, Gbps).

## 2. Types of network
| Type | Full form | Covers | Example |
| --- | --- | --- | --- |
| **PAN** | Personal Area Network | A few metres around one person | Bluetooth earphones with a phone |
| **LAN** | Local Area Network | One room, building or campus | Computer lab of an ITI |
| **MAN** | Metropolitan Area Network | A city | Cable TV network of a city |
| **WAN** | Wide Area Network | Countries, the whole world | The Internet, bank networks |

- **Intranet**: a private network inside one organisation, using internet technology.
- **Extranet**: part of an intranet opened to chosen outsiders (suppliers, partners).

## 3. Topologies (how devices are connected)
| Topology | Layout | Remember |
| --- | --- | --- |
| **Bus** | All devices on one main cable | Cable break stops all |
| **Star** | All devices to a central **switch or hub** | Most common in LANs; hub failure stops all |
| **Ring** | Each device to the next in a circle | Data goes round in one direction |
| **Mesh** | Every device to many others | Very reliable, costly |
| Tree | Stars joined in levels | Hierarchy |
| Hybrid | Mix of the above | Large networks |

## 4. Devices and media
| Device | Job |
| --- | --- |
| **Modem** | Changes digital signals to analog and back (modulator-demodulator) |
| **Router** | Connects different networks and chooses the path; joins home LAN to the internet |
| **Switch** | Connects devices in a LAN and sends data only to the right device |
| Hub | Sends data to every device (older, slower) |
| Access point | Gives Wi-Fi to a wired network |
| NIC | Network Interface Card in each computer; has a **MAC address** |

| Medium | Note |
| --- | --- |
| Twisted pair cable (Cat 5e, Cat 6) | Common LAN cable with an **RJ-45** plug |
| Coaxial cable | Cable TV |
| **Optical fibre** | Light signals; fastest, long distance |
| Wireless | Wi-Fi, Bluetooth, mobile data (4G, 5G), satellite |

## 5. Internet and web terms
| Term | Meaning |
| --- | --- |
| **Website** | A group of related web pages |
| **Web page** | One page of a website |
| **Home page** | The first page of a website |
| **URL** | Address of a page, e.g. https://www.mp.gov.in/about |
| **Domain name** | The name part, e.g. mp.gov.in |
| **IP address** | Number of a device on a network, e.g. 192.168.1.1 |
| **DNS** | Turns a domain name into an IP address |
| **Hyperlink** | Clickable text or picture that opens another page |
| **Browser** | Software that opens web pages: **Chrome, Firefox, Edge, Safari** |
| **Search engine** | Website that finds pages: **Google, Bing, Yahoo, DuckDuckGo** |
| Cookie | Small file a website saves in your browser |
| Download / upload | From the internet to your device / from your device to the internet |
| Bookmark | Saved address of a page in a browser |
| Cache | Saved copies of pages that load faster next time |

**Parts of a URL**
```
 https://  www.example.co.in  /results/2024.html
 protocol    domain name         path to the page
```

**Domain endings**
| Ending | Used by |
| --- | --- |
| .com | Companies |
| .org | Organisations |
| .edu | Educational bodies |
| .gov / .gov.in | Government (India uses .gov.in) |
| .net | Network services |
| .in | India (country code) |

## 6. Protocols in one line
| Protocol | Job |
| --- | --- |
| **TCP/IP** | Basic rules of the internet |
| **HTTP / HTTPS** | Opening web pages; **HTTPS is secure** (padlock in the address bar) |
| FTP | Transferring files |
| **SMTP** | **Sending** email |
| POP3 / IMAP | Receiving email |
| VoIP | Voice calls over the internet (WhatsApp calls) |

## 7. Email
| Part | Meaning |
| --- | --- |
| Address | **username@domain**, e.g. anita@gmail.com; must have **@** |
| To | Main receiver |
| **CC** (Carbon Copy) | Copy to others; all receivers can see these addresses |
| **BCC** (Blind Carbon Copy) | Copy to others; their addresses are hidden from the other receivers |
| Subject | One-line topic of the mail |
| **Attachment** | A file sent with the mail (marked by a paper clip) |
| Inbox / Sent / Drafts / Spam | Received / sent / unfinished / unwanted mail |
| Reply / Reply All / Forward | Answer the sender / answer everyone / send to someone new |

- **Ray Tomlinson** sent the first network email (1971) and chose the **@** sign.

## 8. History and India
- **ARPANET** (1969, USA) was the network that led to the internet.
- **Tim Berners-Lee** invented the **World Wide Web** in **1989** at CERN.
- Public internet in India started on **15 August 1995** through **VSNL**.
- Web 1.0 was read-only pages; Web 2.0 lets users create content (social media, blogs).

## 9. Online services in India
| Service | What it does |
| --- | --- |
| **UPI** | Instant bank payments by phone (by NPCI) |
| **DigiLocker** | Keeps official documents online (mark sheets, driving licence) |
| **UMANG** | One app for many government services |
| **IRCTC** | Railway tickets online |
| e-Hospital, CoWIN | Hospital and vaccination services |
| BHIM | UPI payment app of NPCI |
| Aadhaar (UIDAI) | 12-digit identity number |

## 10. Staying safe online
| Threat | What it is |
| --- | --- |
| **Phishing** | Fake mail or site that steals passwords or bank details |
| Virus / malware | Harmful program that damages or spies |
| Spam | Unwanted bulk email |
| Hacking | Breaking into a computer or account |
| Cyberbullying | Harassing someone online |

- Use **strong passwords** and **two-step verification**; never share an **OTP** or PIN.
- Look for **https** and the padlock before typing bank details.
- Report cyber crime at **cybercrime.gov.in** or call **1930**.

## 11. Full forms to know
| Short | Full form |
| --- | --- |
| LAN / MAN / WAN / PAN | Local / Metropolitan / Wide / Personal Area Network |
| WWW | World Wide Web |
| URL | Uniform Resource Locator |
| ISP | Internet Service Provider |
| HTTP | HyperText Transfer Protocol |
| HTML | HyperText Markup Language |
| DNS | Domain Name System |
| IP | Internet Protocol |
| Wi-Fi | Wireless Fidelity (a trade name) |
| Modem | Modulator-Demodulator |
| NIC | Network Interface Card |
| SMTP | Simple Mail Transfer Protocol |
| UPI | Unified Payments Interface |
| OTP | One Time Password |

## 12. Easily confused
| These | The deciding difference |
| --- | --- |
| **Internet vs WWW** | The network vs the web pages on it |
| **Browser vs search engine** | Chrome opens pages vs Google finds them |
| **Website vs web page vs home page** | Whole site vs one page vs first page |
| **LAN vs WAN** | One building vs countries |
| **Intranet vs internet** | Private vs public |
| **Router vs switch** | Between networks vs inside one LAN |
| **CC vs BCC** | Seen by all vs hidden from other receivers |
| **Upload vs download** | Device to internet vs internet to device |
| **HTTP vs HTTPS** | Not secure vs secure |
| **Domain name vs IP address** | Name for people vs number for machines |

> **Trap:** **Google** in a question means the **search engine**; **Google Chrome** is the **browser**.

## 13. Memory aids
- **"PLMW" by size**: Personal < Local < Metropolitan < Wide.
- **"Star needs a centre"**: the star topology needs a hub or switch.
- **"BCC = Blind"**: receivers cannot see each other.
- **"S for Send"**: SMTP sends mail.
- **"69 ARPANET, 89 Web, 95 India"**.

## 14. One-minute revision
1. Network = connected devices sharing data; internet = network of networks.
2. PAN, LAN, MAN, WAN by size; the internet is the biggest WAN.
3. Star topology uses a central switch; bus uses one cable.
4. Modem converts digital and analog; router joins networks.
5. Browser opens pages; search engine finds them.
6. URL = protocol + domain + path; DNS turns names into IP addresses.
7. HTTPS is secure; SMTP sends email.
8. CC visible, BCC hidden; @ in every email address.
9. Web by Tim Berners-Lee (1989); internet in India from 15 August 1995 (VSNL).
10. Never share OTPs; report cyber crime on 1930.

## 15. Practice questions
**Q1 (Easy).** Which of these is a web browser?
- A) Google Search  B) Bing  C) Mozilla Firefox  D) Yahoo Search
- **Answer: C.** The others are search engines.

**Q2 (Easy).** The first page of a website is called its:
- A) Home page  B) Web page  C) Index link  D) Bookmark
- **Answer: A.**

**Q3 (Easy).** The network of a computer lab in one building is a:
- A) WAN  B) MAN  C) LAN  D) PAN
- **Answer: C.**

**Q4 (Medium).** What does URL stand for?
- A) Uniform Resource Locator  B) Universal Routing Link  C) User Resource Line  D) Unique Remote Location
- **Answer: A.**

**Q5 (Medium).** Which topology connects every device to a central switch?
- A) Bus  B) Ring  C) Star  D) Mesh
- **Answer: C.**

**Q6 (Medium).** Which protocol is used to send email?
- A) HTTP  B) SMTP  C) FTP  D) DNS
- **Answer: B.**

**Q7 (Medium).** Addresses in which field are hidden from the other receivers of an email?
- A) To  B) CC  C) BCC  D) Subject
- **Answer: C.**

**Q8 (Medium).** Which device converts digital signals to analog and back?
- A) Switch  B) Modem  C) Hub  D) Repeater
- **Answer: B.**

**Q9 (Hard).** Who invented the World Wide Web?
- A) Vint Cerf  B) Ray Tomlinson  C) Tim Berners-Lee  D) Bill Gates
- **Answer: C.** He proposed it at CERN in 1989.

**Q10 (Hard).** Which system changes a domain name like mp.gov.in into an IP address?
- A) DHCP  B) DNS  C) FTP  D) ISP
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0 (networking and internet scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- National Cyber Crime Reporting Portal: https://cybercrime.gov.in/
- NPCI (UPI, BHIM): https://www.npci.org.in/ · DigiLocker: https://www.digilocker.gov.in/
- Exam scope: MPESB 2026 rulebook, general section (Class 10 level). The topic split is this app's own.$n$),
    ('cloud-sdlc', 'cloud', 'Cloud computing: exam notes', $n$> **Exam focus:** About **2 of the 100 questions** are on cloud computing and big data. The papers asked **Hadoop** (the framework that stores and processes very large data on many ordinary computers). Also expect **IaaS / PaaS / SaaS with examples**, **public / private / hybrid cloud**, **virtualisation** and the **features of cloud**.

## 1. Understand the topic
**Cloud computing** means using computing services (servers, storage, databases, software) **over the internet, on demand, paying only for what you use**, instead of buying and running your own machines.

```
 You (browser / app)  ──internet──▶  Provider's data centres
                                     (servers, storage, software)
```

**Five essential features** (NIST definition):
| Feature | Meaning |
| --- | --- |
| **On-demand self-service** | Get resources yourself, any time, without calling anyone |
| **Broad network access** | Use from any device over the internet |
| **Resource pooling** | Many customers share the same hardware (**multi-tenancy**) |
| **Rapid elasticity** | Grows or shrinks quickly with demand |
| **Measured service** | Use is metered: **pay as you go** |

**Benefits:** no large upfront cost (capital expense becomes operating expense), scalability, access from anywhere, automatic backups and updates.
**Concerns:** needs internet, data privacy and security, dependence on one provider (**vendor lock-in**), downtime.

## 2. Service models
```
 SaaS  → you just use the software          (most managed for you)
 PaaS  → you bring the code / app
 IaaS  → you get virtual machines, storage, network  (most control)
```

| Model | Full form | Provider gives | Examples |
| --- | --- | --- | --- |
| **IaaS** | Infrastructure as a Service | Virtual servers, storage, networks | **Amazon EC2**, Google Compute Engine, Azure Virtual Machines |
| **PaaS** | Platform as a Service | A platform to build and run apps (OS, runtime, database) | **Google App Engine**, Heroku, Azure App Service |
| **SaaS** | Software as a Service | Ready software in the browser | **Gmail**, Google Docs, Microsoft 365, Salesforce, Zoom |

- Other "as a Service" terms: **DaaS** (Desktop), **FaaS** (Function = **serverless**, e.g. AWS Lambda), **STaaS** (Storage), **DBaaS** (Database).
- **Google Drive, Dropbox and OneDrive** are cloud storage services used as SaaS.

## 3. Deployment models
| Model | Who uses it | Example |
| --- | --- | --- |
| **Public cloud** | Anyone; owned by a provider | AWS, Microsoft Azure, Google Cloud |
| **Private cloud** | **One organisation** only | A bank's own data centre |
| **Hybrid cloud** | Mix of public and private | Sensitive data private, website public |
| **Community cloud** | Several organisations with shared needs | Government departments; India's **MeghRaj (GI Cloud)** |
| Multi-cloud | Services from more than one public provider | |

## 4. Providers and Indian initiatives
| Provider | Cloud | Started |
| --- | --- | --- |
| Amazon | **Amazon Web Services (AWS)**: EC2 (servers), **S3 (storage)** | 2006 (largest) |
| Microsoft | **Azure** | 2010 |
| Google | Google Cloud Platform (GCP) | 2008 (App Engine) |
| Others | IBM Cloud, Oracle Cloud, Alibaba Cloud | |

- **MeghRaj** is the Government of India's cloud initiative (**GI Cloud**), run by MeitY and NIC.
- **DigiLocker** is a government cloud locker for documents such as marksheets and licences.

## 5. Virtualisation and related ideas
- **Virtualisation** runs **many virtual machines (VMs)** on one physical computer. It is the base technology of the cloud.
- A **hypervisor** creates and runs VMs: **Type 1** (bare metal, on the hardware: VMware ESXi, Hyper-V) and **Type 2** (hosted, on an OS: VirtualBox, VMware Workstation).
- **Containers** (**Docker**) package an app with what it needs, lighter than a VM; **Kubernetes** manages many containers.
- **Serverless**: you upload functions; the provider runs them only when called.
- **Edge computing** processes data near where it is made (IoT devices); **fog computing** is a layer between the edge and the cloud.
- **SLA** (Service Level Agreement) promises uptime, for example 99.9%.
- **Scalability** = able to grow; **elasticity** = grows and shrinks **automatically** with demand.

## 6. Big data and Hadoop
**Big data** is data too large or fast for ordinary tools. Its **5 Vs**: **Volume** (size), **Velocity** (speed), **Variety** (types: text, video), **Veracity** (trustworthiness), **Value**.

**Apache Hadoop** is an **open-source framework** that **stores and processes very large data sets on clusters of many ordinary (commodity) computers**. It was created by **Doug Cutting** and Mike Cafarella and named after Cutting's son's **toy elephant**. It is written in **Java**.

| Hadoop part | Job |
| --- | --- |
| **HDFS** (Hadoop Distributed File System) | **Stores** data split into blocks across many machines, with copies |
| **MapReduce** | **Processes** data in parallel: Map splits the work, Reduce combines the results |
| **YARN** | Manages resources and schedules jobs |
| Hive, Pig, HBase | SQL-like queries, scripting, a NoSQL database on Hadoop |

- **Apache Spark** is a faster engine that processes data **in memory**.
- **NoSQL** databases (MongoDB, Cassandra) store data that does not fit in tables.

## 7. Asked in past papers
- **Hadoop** is the open-source framework that stores and processes very large data sets on many ordinary computers, using **HDFS** for storage and **MapReduce** for processing.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **IaaS vs PaaS vs SaaS** | Virtual machines vs a platform for your code vs ready software |
| **EC2 vs S3** | Virtual servers vs storage |
| **Public vs private cloud** | Shared by anyone vs one organisation |
| **Hybrid vs community** | Public + private mix vs shared by similar organisations |
| **HDFS vs MapReduce** | Stores vs processes |
| **Hadoop vs Spark** | Disk-based batches vs in-memory, faster |
| **VM vs container** | Full OS each vs shares the host OS, lighter |
| **Type 1 vs Type 2 hypervisor** | On the hardware vs on an operating system |
| **Scalability vs elasticity** | Can grow vs grows and shrinks automatically |

> **Trap:** Gmail and Google Docs are **SaaS**, but **Google App Engine is PaaS** and **Google Compute Engine is IaaS**. Check the product, not the company.

## 9. Memory aids
- **"I build the house (IaaS: land and walls), P rents a furnished flat (PaaS), S checks into a hotel (SaaS)."**
- **"HDFS Holds, MapReduce Mixes."**
- **"Hadoop = toy elephant, Java, Doug Cutting."**
- **"5 Vs: Very Very Valuable Very Visible"**: Volume, Velocity, Variety, Veracity, Value.
- **"MeghRaj = cloud king"** (megh = cloud, raj = rule).

## 10. One-minute revision
1. Cloud: on-demand services over the internet, pay as you go.
2. Features: self-service, network access, pooling, elasticity, measured service.
3. IaaS (EC2), PaaS (App Engine), SaaS (Gmail, Microsoft 365).
4. Public, private, hybrid, community clouds.
5. AWS (2006), Azure, Google Cloud; S3 is storage.
6. MeghRaj is India's government cloud.
7. Virtualisation and hypervisors run many VMs on one machine.
8. Docker containers; Kubernetes manages them; serverless = FaaS.
9. Big data 5 Vs.
10. Hadoop: HDFS stores, MapReduce processes, YARN schedules.

## 11. Practice questions
**Q1 (Easy).** Gmail is an example of which service model?
- A) IaaS  B) PaaS  C) SaaS  D) DaaS
- **Answer: C.**

**Q2 (Easy).** A cloud used by only one organisation is a:
- A) Public cloud  B) Private cloud  C) Community cloud  D) Hybrid cloud
- **Answer: B.**

**Q3 (Easy).** "Pay only for what you use" describes which cloud feature?
- A) Resource pooling  B) Measured service  C) Broad network access  D) Virtualisation
- **Answer: B.**

**Q4 (Medium).** Amazon EC2 provides virtual servers. Which model is it?
- A) SaaS  B) PaaS  C) IaaS  D) FaaS
- **Answer: C.**

**Q5 (Medium).** Which open-source framework stores and processes very large data sets on many ordinary computers?
- A) Oracle  B) Hadoop  C) Excel  D) Photoshop
- **Answer: B.**

**Q6 (Medium).** In Hadoop, which part stores the data?
- A) MapReduce  B) YARN  C) HDFS  D) Hive
- **Answer: C.**

**Q7 (Medium).** Which software creates and runs virtual machines?
- A) Compiler  B) Hypervisor  C) Firewall  D) Browser
- **Answer: B.**

**Q8 (Medium).** What is the Government of India's cloud initiative called?
- A) DigiLocker  B) MeghRaj  C) BharatNet  D) UMANG
- **Answer: B.** DigiLocker is a document locker that runs on the cloud.

**Q9 (Hard).** Google App Engine, where developers deploy their own code, is an example of:
- A) IaaS  B) PaaS  C) SaaS  D) STaaS
- **Answer: B.**

**Q10 (Hard).** Which of the 5 Vs of big data refers to the speed at which data arrives?
- A) Volume  B) Variety  C) Velocity  D) Veracity
- **Answer: C.**

## Sources
- NIST SP 800-145, The NIST Definition of Cloud Computing: https://csrc.nist.gov/publications/detail/sp/800-145/final
- Apache Hadoop: https://hadoop.apache.org/
- MeghRaj (GI Cloud), MeitY: https://www.meity.gov.in/content/gi-cloud-meghraj
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('cloud-sdlc', 'sdlc', 'SDLC: exam notes', $n$## Concept explanation
The **software development life cycle (SDLC)** is the ordered process of building and maintaining software.

```
 Planning -> Analysis -> Design -> Coding -> Testing -> Deployment -> Maintenance
```

## Important definitions
- **SRS**: software requirements specification.
- **Prototype**: early working model.
- **Testing**: finding defects.
- **Maintenance**: changes after release.

## Important facts for the exam
| Phase | Main output | Usual role |
| --- | --- | --- |
| Analysis | SRS | Business or system analyst |
| Design | Architecture, database design | Designer, architect |
| Coding | Source code | Developer |
| Testing | Defect reports | Tester |
| Deployment | Live system | Operations |

## Comparisons and differences
| Model | Key idea |
| --- | --- |
| Waterfall | Phases one after another |
| Iterative | Repeated cycles |
| Spiral | Cycles driven by risk analysis |
| V-model | Testing paired with each phase |
| Agile | Short sprints, frequent feedback |

| White box | Black box |
| --- | --- |
| Tests internal code | Tests behaviour only |

## Practical example
For a school fee app: collect needs from the clerk (analysis), draw screens and tables (design), write code, test with sample students, then install.

## Important exam points
- Levels of testing: **unit, integration, system, acceptance**.
- A mistake found late costs more to fix.
- Acceptance testing is done with the customer.

## Commonly confused
- **Verification vs validation**: built it right versus built the right thing.
- **Alpha vs beta**: tested inside the company versus by real users.

## Quick revision
1. Analysis produces the SRS.
2. Waterfall is sequential.
3. Spiral focuses on risk.
4. Agile works in sprints.
5. Maintenance is usually the longest phase.

## Practice questions
**Q1 (Easy).** Which model moves through phases strictly one after another?
- A) Spiral  B) Prototype  C) Agile  D) Waterfall
- **Answer: D.**

**Q2 (Easy).** The SRS document is produced during:
- A) coding  B) deployment  C) requirement analysis  D) maintenance
- **Answer: C.**

**Q3 (Medium).** Which model is known for risk analysis in each cycle?
- A) Spiral  B) Big bang  C) V-model  D) Waterfall
- **Answer: A.**

**Q4 (Medium).** Testing individual functions on their own is:
- A) unit testing  B) system testing  C) acceptance testing  D) beta testing
- **Answer: A.**

**Q5 (Medium).** Testing without looking at the internal code is:
- A) black box testing  B) code review  C) white box testing  D) compiling
- **Answer: A.**

**Q6 (Hard).** Checking that the product meets the real need of users is:
- A) normalisation  B) validation  C) compilation  D) verification
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, page 33 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'bios-uefi-cmos-post', 'BIOS, UEFI, CMOS and POST: exam notes', $n$## Concept explanation
**Firmware** on the motherboard starts the computer before the operating system.

```
 Power on -> POST -> find boot device -> boot loader -> OS
```

## Important definitions
- **BIOS**: basic input output system.
- **UEFI**: modern firmware that replaces legacy BIOS.
- **CMOS**: small memory holding settings and clock, kept by a battery.
- **POST**: power on self test.
- **Flashing**: updating firmware.

## Important facts for the exam
- The usual CMOS battery is a **CR2032, 3 V** coin cell.
- Setup keys vary: **Del, F2, F10, Esc**.
- **Boot order** decides which device is tried first.
- Beep codes differ between BIOS makers.

## Comparisons and differences
| Legacy BIOS | UEFI |
| --- | --- |
| Text screens, keyboard | Graphical, mouse possible |
| MBR disks | GPT disks |
| No Secure Boot | Secure Boot |

| Cold boot | Warm boot |
| --- | --- |
| From power off | Restart |

## Practical example
To install Windows from a pen drive: enter setup, set **USB** first in boot order, save with F10 and restart.

## Important exam points
- **Secure Boot** allows only signed boot software.
- Removing the CMOS battery usually resets settings.
- A supervisor password can lock BIOS setup.
- Do not switch off during a firmware update.

## Commonly confused
- **BIOS vs CMOS**: the program versus the memory for its settings.
- **POST vs boot**: testing versus loading the OS.

## Quick revision
1. POST runs first.
2. CR2032 keeps the clock.
3. UEFI supports GPT and Secure Boot.
4. Del or F2 opens setup.
5. Change boot order to install an OS.

## More exam facts
| BIOS + MBR | UEFI + GPT |
| --- | --- |
| Disks up to 2 TB | Disks far larger than 2 TB |
| 4 primary partitions | 128 partitions in Windows |
| Text setup screen | Graphical setup, mouse support |
| No Secure Boot | Secure Boot |

- **Cold boot**: start from power off. **Warm boot**: restart with power on (Ctrl + Alt + Del / Restart).
- Boot sequence: power on > POST > BIOS/UEFI finds the boot device (boot order) > boot loader > operating system.
- Common setup keys: **Del**, **F2**, F10 or Esc (varies by maker).
- **Flashing** the BIOS means updating its firmware. Do not switch off during it.
- Beep codes vary by maker; repeated long beeps often mean a RAM fault.

## Practice questions
**Q1 (Easy).** What keeps the system clock running when the PC is off?
- A) RAM  B) CMOS battery  C) SMPS fan  D) Hard disk
- **Answer: B.**

**Q2 (Easy).** Which runs first when a PC is switched on?
- A) POST  B) Web browser  C) Desktop  D) Antivirus
- **Answer: A.**

**Q3 (Medium).** Secure Boot is a feature of:
- A) the RAM  B) legacy BIOS only  C) UEFI  D) the SMPS
- **Answer: C.**

**Q4 (Medium).** The voltage of a CR2032 cell is:
- A) 9 V  B) 3 V  C) 12 V  D) 1.5 V
- **Answer: B.**

**Q5 (Medium).** To boot from a pen drive you change the:
- A) screen resolution  B) mouse speed  C) file system of C:  D) boot order
- **Answer: D.**

**Q6 (Hard).** Updating the firmware on the BIOS chip is called:
- A) flashing  B) defragmenting  C) formatting  D) partitioning
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'cpu', 'CPU: exam notes', $n$## Concept explanation
The **CPU** (processor) runs instructions in a cycle: **fetch, decode, execute, store**.

```
 [Control Unit] -> directs
 [ALU]          -> calculates
 [Registers]    -> hold current values
 [Cache]        -> keeps frequent data close
```

## Important definitions
- **Clock speed**: cycles per second, in GHz.
- **Core**: an independent processing unit inside one chip.
- **Thread**: a stream of instructions; some cores run two.
- **Bus**: wires carrying data, address and control signals.

## Important facts for the exam
| Register | Holds |
| --- | --- |
| Program Counter | Address of the next instruction |
| Instruction Register | Current instruction |
| Accumulator | Results of ALU work |

- Cache levels: **L1** smallest and fastest, then L2, then L3.
- **Intel 4004** (1971) is known as the first commercial microprocessor.

## Comparisons and differences
| RISC | CISC |
| --- | --- |
| Few, simple instructions | Many, complex instructions |
| ARM | x86 |

| Data bus | Address bus |
| --- | --- |
| Two-way | One-way from CPU |

## Practical example
A CPU runs hot and slows down. Clean the dust from the fan, apply fresh thermal paste and check the fan speed.

## Important exam points
- A wider data bus moves more bits at once.
- n address lines can address 2 to the power n locations.
- A **GPU** specialises in graphics and parallel work.
- Sockets: **LGA** has pins on the board, **PGA** on the processor.

## Commonly confused
- **Core vs clock**: number of workers versus speed of each.
- **32-bit vs 64-bit**: 64-bit can address far more memory.

## Quick revision
1. CPU = ALU + CU + registers.
2. Fetch, decode, execute.
3. L1 is the fastest cache.
4. x86 is CISC, ARM is RISC.
5. Speed is measured in GHz.

## More exam facts
| Register | Holds |
| --- | --- |
| Program Counter (PC) | address of the next instruction |
| Instruction Register (IR) | the current instruction |
| MAR | address to read or write |
| MDR | data being read or written |
| Accumulator | results of the ALU |

- **Cache**: L1 (smallest, fastest, per core) < L2 < L3 (largest, shared).
- **CISC** (x86: Intel, AMD) has many complex instructions; **RISC** (ARM in phones) has fewer simple ones.
- **Hyper-Threading / SMT**: one core runs two threads.
- **Overclocking** raises clock speed and heat; **throttling** slows a hot CPU.
- Clock speed is in **GHz**; 1 GHz = 1000 million cycles per second.

## Practice questions
**Q1 (Easy).** Which register holds the address of the next instruction?
- A) Status flag  B) Program Counter  C) Accumulator  D) Instruction Register
- **Answer: B.**

**Q2 (Easy).** Which cache level is usually the smallest and fastest?
- A) L4  B) L3  C) L1  D) L2
- **Answer: C.**

**Q3 (Medium).** Which processor family is a RISC design?
- A) ARM  B) x86  C) Neither has instructions  D) Both are CISC
- **Answer: A.**

**Q4 (Medium).** Which bus carries signals only from the CPU outward?
- A) SATA  B) Address bus  C) USB  D) Data bus
- **Answer: B.**

**Q5 (Medium).** In an LGA socket, the pins are on the:
- A) processor  B) RAM module  C) motherboard socket  D) heat sink
- **Answer: C.**

**Q6 (Hard).** With 16 address lines, the number of addressable locations is:
- A) 16  B) 32000  C) 1024  D) 65536
- **Answer: D.** 2 to the power 16.

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'data-representation-logic-gates', 'Number systems and logic gates: exam notes', $n$## Concept explanation
Computers work with two states, so they use **binary** (base 2). Logic gates are tiny circuits that take binary inputs and give one output.

```
 Place values:  8  4  2  1
 Binary 1011 =  8 +0 +2 +1 = 11
```

## Important definitions
- **Bit**: 0 or 1. **Byte**: 8 bits.
- **ASCII**: 7-bit character code (128 characters).
- **Unicode**: code covering the world's scripts.
- **Truth table**: all inputs with their outputs.

## Important facts for the exam
| System | Base | Digits |
| --- | --- | --- |
| Binary | 2 | 0, 1 |
| Octal | 8 | 0-7 |
| Decimal | 10 | 0-9 |
| Hexadecimal | 16 | 0-9, A-F |

- ASCII codes: A = 65, a = 97, 0 = 48.
- **1's complement** flips every bit. **2's complement** is 1's complement plus 1.

## Comparisons and differences
| Gate | Output is 1 when |
| --- | --- |
| AND | all inputs are 1 |
| OR | any input is 1 |
| NOT | input is 0 |
| NAND | not all inputs are 1 |
| NOR | all inputs are 0 |
| XOR | inputs differ |

## Practical example
Decimal 25 to binary: divide by 2 and read remainders upward.
```
25/2=12 r1, 12/2=6 r0, 6/2=3 r0, 3/2=1 r1, 1/2=0 r1
Answer: 11001
```

## Important exam points
- **NAND and NOR are universal gates**: any circuit can be built from either.
- One hex digit equals 4 bits; one octal digit equals 3 bits.
- n inputs give 2 to the power n rows in a truth table.

## Commonly confused
- **OR vs XOR**: XOR gives 0 when both inputs are 1.
- **ASCII vs Unicode**: small English set versus all scripts.

## Quick revision
1. Binary base 2, hex base 16.
2. A=65, a=97.
3. NAND and NOR are universal.
4. 2's complement = flip bits, add 1.
5. 1 hex digit = 4 bits.

## More exam facts
| Gate | Output is 1 when |
| --- | --- |
| AND | all inputs are 1 |
| OR | any input is 1 |
| NOT | input is 0 (inverter) |
| NAND | not all inputs are 1 |
| NOR | all inputs are 0 |
| XOR | inputs differ |
| XNOR | inputs are the same |

- **NAND** and **NOR** are universal gates: any circuit can be built from either one.
- Conversions: decimal to binary by repeated division by 2; binary to hex by groups of 4 bits; binary to octal by groups of 3.
- 8 bits give 2^8 = 256 values (0 to 255). n bits give 2^n values.
- **BCD** uses 4 bits per decimal digit: 59 = 0101 1001.
- **1's complement**: flip every bit. **2's complement**: 1's complement + 1 (used for negative numbers).

## Practice questions
**Q1 (Easy).** Binary 1101 equals which decimal number?
- A) 14  B) 12  C) 11  D) 13
- **Answer: D.** 8 + 4 + 0 + 1.

**Q2 (Easy).** Which is a universal gate?
- A) XOR  B) OR  C) NAND  D) AND
- **Answer: C.**

**Q3 (Medium).** Hexadecimal 2F equals decimal:
- A) 47  B) 32  C) 29  D) 215
- **Answer: A.** 2 x 16 + 15.

**Q4 (Medium).** An XOR gate gets inputs 1 and 1. The output is:
- A) 0  B) 1  C) undefined  D) 2
- **Answer: A.**

**Q5 (Medium).** The 2's complement of the 4-bit number 0101 is:
- A) 0110  B) 1010  C) 1011  D) 1101
- **Answer: C.**

**Q6 (Hard).** How many rows does a truth table with 4 inputs have?
- A) 4  B) 16  C) 8  D) 32
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'fundamentals', 'Computer fundamentals: exam notes', $n$## Concept explanation
A **computer** is an electronic machine that takes input, processes it using stored instructions, stores data and gives output. It is fast and accurate but does only what its instructions say.

```
 Input -> Process -> Output
            |
         Storage
```

## Important definitions
- **Data**: raw facts. **Information**: processed, meaningful data.
- **Program**: set of instructions.
- **Firmware**: software stored in a chip of a device.
- **GIGO**: garbage in, garbage out.

## Important facts for the exam
| Generation | Main technology |
| --- | --- |
| First | Vacuum tubes |
| Second | Transistors |
| Third | Integrated circuits |
| Fourth | Microprocessors |
| Fifth | Artificial intelligence |

- **Charles Babbage** designed the Analytical Engine.
- The **Von Neumann** design stores program and data in the same memory.
- **ENIAC** was an early electronic computer.

## Comparisons and differences
| Hardware | Software |
| --- | --- |
| Physical parts | Programs |
| Keyboard, CPU | Windows, Word |

| Analog | Digital |
| --- | --- |
| Continuous values | Discrete values 0 and 1 |

## Practical example
A marks list: typed marks are **data**, the computer adds them (**processing**), and the printed rank list is **information**.

## Important exam points
- Types by size: supercomputer, mainframe, server or mini, microcomputer.
- PARAM is an Indian supercomputer series made by C-DAC.
- Laptops, desktops and smartphones are microcomputers.

## Commonly confused
- **Data vs information**: raw versus processed.
- **Microprocessor vs microcomputer**: the CPU chip versus the whole small computer.

## Quick revision
1. Input, process, output, storage.
2. Tubes, transistors, ICs, microprocessors, AI.
3. Data becomes information after processing.
4. Babbage is linked with the first computer design.
5. Supercomputers are the fastest.

## More exam facts
| Generation | Technology | Example |
| --- | --- | --- |
| First (1940s-50s) | Vacuum tubes | ENIAC, UNIVAC |
| Second (1950s-60s) | Transistors | IBM 1401 |
| Third (1960s-70s) | Integrated circuits | IBM 360 |
| Fourth (1970s-now) | Microprocessors (VLSI) | Personal computers |
| Fifth (now and future) | AI, parallel processing | Expert systems |

- **Charles Babbage**: Father of the Computer (Analytical Engine). **Ada Lovelace**: first programmer.
- **Analog** computers measure continuous values; **digital** computers count 0 and 1; **hybrid** computers do both (ICU monitors).
- By size: supercomputer > mainframe > minicomputer > microcomputer (PC).
- India's supercomputers: **PARAM** (C-DAC, 1991), **Pratyush** and **Mihir** (weather).
- Characteristics: speed, accuracy, diligence, storage, versatility. Limitation: no own intelligence (GIGO).

## Practice questions
**Q1 (Easy).** Which technology marked the second generation of computers?
- A) Microprocessors  B) Integrated circuits  C) Vacuum tubes  D) Transistors
- **Answer: D.**

**Q2 (Easy).** Processed data that has meaning is called:
- A) Noise  B) Input  C) Information  D) Firmware
- **Answer: C.**

**Q3 (Medium).** Which pair is correctly matched?
- A) First generation - transistors  B) Third generation - integrated circuits  C) Fourth generation - vacuum tubes  D) Second generation - AI
- **Answer: B.**

**Q4 (Medium).** Who designed the Analytical Engine?
- A) Charles Babbage  B) Alan Turing  C) Tim Berners-Lee  D) Bill Gates
- **Answer: A.**

**Q5 (Medium).** PARAM computers are associated with which organisation?
- A) ISRO  B) C-DAC  C) TRAI  D) NPCI
- **Answer: B.**

**Q6 (Hard).** "Garbage in, garbage out" means:
- A) Wrong input gives wrong output  B) Computers correct all errors  C) Deleted files are recycled  D) Old hardware must be discarded
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'input-devices', 'Input devices: exam notes', $n$## Concept explanation
**Input devices** send data and commands into the computer.

```
 Keyboard, mouse, scanner, mic, camera -> CPU
```

## Important definitions
- **Pointing device**: moves the pointer (mouse, touchpad, trackball, joystick).
- **OCR**: reads printed text into editable text.
- **OMR**: reads marks. **MICR**: reads magnetic ink.
- **Biometric**: identifies a person by body features.

## Important facts for the exam
| Device | Reads |
| --- | --- |
| Scanner | Images and pages |
| Barcode reader | Bar codes |
| QR scanner | 2D codes |
| MICR reader | Cheque numbers |
| OMR reader | Filled bubbles |
| Light pen | Points on a screen |

- A standard full keyboard has about **101 to 104 keys** and **F1 to F12**.
- **Douglas Engelbart** invented the mouse.

## Comparisons and differences
| OCR | OMR |
| --- | --- |
| Recognises characters | Detects marks |

| Optical mouse | Mechanical mouse |
| --- | --- |
| Light sensor | Rolling ball |

## Practical example
A school scans answer sheets with **OMR**, and uses **OCR** to turn a printed circular into an editable document.

## Important exam points
- Caps Lock, Num Lock and Scroll Lock are **toggle keys**.
- Ctrl, Alt and Shift are **modifier keys**.
- **DPI** of a mouse or scanner shows sensitivity or detail.

## Commonly confused
- **Scanner vs printer**: input versus output.
- **Barcode vs QR**: one-dimensional versus two-dimensional.

## Quick revision
1. OMR reads marks.
2. OCR reads characters.
3. MICR is for cheques.
4. Fingerprint reader is biometric.
5. F1 to F12 are function keys.

## More exam facts
| Device | Reads |
| --- | --- |
| OMR | pencil/pen marks on answer sheets |
| OCR | printed text into editable text |
| MICR | magnetic ink numbers on cheques |
| Barcode reader | barcodes on products |
| Magnetic stripe reader | stripe on debit/credit cards |
| Biometric scanner | fingerprint, iris, face |

- Pointing devices: mouse, touchpad, trackball, joystick, light pen, stylus.
- **Optical mouse**: LED and sensor. Old **mechanical mouse**: rubber ball.
- **Graphics tablet**: drawing with a stylus.
- A touchscreen is both an input and an output device.

## Practice questions
**Q1 (Easy).** Which is a biometric input device?
- A) Projector  B) Plotter  C) Speaker  D) Fingerprint reader
- **Answer: D.**

**Q2 (Easy).** Which technology turns a printed page into editable text?
- A) OMR  B) MICR  C) GPS  D) OCR
- **Answer: D.**

**Q3 (Medium).** Who invented the computer mouse?
- A) Charles Babbage  B) James Gosling  C) Linus Torvalds  D) Douglas Engelbart
- **Answer: D.**

**Q4 (Medium).** Which is a modifier key?
- A) Ctrl  B) Caps Lock  C) Esc  D) Enter
- **Answer: A.**

**Q5 (Medium).** A QR code is different from a barcode because it stores data in:
- A) one dimension  B) two dimensions  C) magnetic ink  D) sound
- **Answer: B.**

**Q6 (Hard).** A trackball is best described as:
- A) a storage drive  B) a type of monitor  C) a pointing device whose ball is rolled by hand  D) a printer part
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'laptops-mobile', 'Laptops and mobiles: exam notes', $n$## Concept explanation
**Portable computers** put the whole system in one small battery-powered unit.

```
 Screen - keyboard - touchpad - battery - SSD - Wi-Fi
```

## Important definitions
- **SoC**: system on a chip (CPU, GPU and more together), used in phones.
- **SO-DIMM**: laptop memory module.
- **Docking station**: adds ports and screens to a laptop.
- **IMEI**: 15-digit identity number of a mobile phone.

## Important facts for the exam
| Item | Laptop | Phone |
| --- | --- | --- |
| Processor | Mobile CPU | SoC, mostly ARM |
| Storage | SSD or HDD | eMMC or UFS |
| OS | Windows, Linux, macOS | Android, iOS |
| Battery | Li-ion or Li-polymer | Li-ion or Li-polymer |

- Dial `*#06#` to see the IMEI.

## Comparisons and differences
| Laptop | Desktop |
| --- | --- |
| Portable, has battery | Needs constant mains |
| Hard to upgrade | Easy to upgrade |

| Bluetooth | NFC |
| --- | --- |
| About 10 m | A few centimetres |

## Practical example
A laptop shows a dim picture only with a torch: the display works but the **backlight** has failed. An external monitor confirms the graphics chip is fine.

## Important exam points
- Battery capacity is given in **Wh** or **mAh**.
- Keep vents clear; do not use on bedding.
- A **Kensington lock** slot secures a laptop physically.

## Commonly confused
- **GPS vs Wi-Fi location**: satellites versus nearby networks.
- **Charger vs battery fault**: test with a known good adapter.

## Quick revision
1. SO-DIMM in laptops.
2. Phones use SoCs.
3. IMEI is 15 digits.
4. NFC works over a few centimetres.
5. Keep laptop vents open.

## More exam facts
| Feature | What it does |
| --- | --- |
| Fn key | volume, brightness, Wi-Fi with F-keys |
| SO-DIMM | laptop RAM |
| Docking station | one cable to monitors, network, power |
| Bluetooth | short-range wireless (earphones) |
| NFC | tap-to-pay, a few cm range |
| GPS / NavIC | location from satellites |
| Accelerometer | screen rotation, motion |
| SoC | CPU + GPU + modem on one chip |

- Mobile operating systems: **Android** (Google, Linux kernel), **iOS** (Apple).
- Laptop batteries: lithium-ion, rated in **mAh** or **Wh**.

## Practice questions
**Q1 (Easy).** The IMEI number of a phone has how many digits?
- A) 10  B) 15  C) 48  D) 12
- **Answer: B.**

**Q2 (Easy).** Which memory module is used in most upgradable laptops?
- A) SIMM  B) DIMM  C) DIP  D) SO-DIMM
- **Answer: D.**

**Q3 (Medium).** Which works only over a very short distance, for tap payments?
- A) Wi-Fi  B) Ethernet  C) NFC  D) Satellite
- **Answer: C.**

**Q4 (Medium).** A chip combining CPU, GPU and other parts is called a:
- A) SoC  B) SMPS  C) NIC  D) PSU
- **Answer: A.**

**Q5 (Medium).** Which is an operating system for phones?
- A) Photoshop  B) BIOS  C) Oracle  D) Android
- **Answer: D.**

**Q6 (Hard).** A laptop image is very faint but visible with a torch. The likely fault is the:
- A) Wi-Fi card  B) backlight  C) hard disk  D) RAM
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'memory', 'Memory: exam notes', $n$## Concept explanation
Memory holds data the computer is using or must keep. Faster memory is smaller and costlier.

```
 Registers  (fastest, smallest)
 Cache
 RAM
 SSD / HDD  (slowest, largest)
```

## Important definitions
- **Volatile**: loses data without power.
- **Virtual memory**: disk space used as extra RAM.
- **Refresh**: recharging DRAM cells.
- **DIMM**: desktop memory module. **SO-DIMM**: laptop module.

## Important facts for the exam
| Type | Feature |
| --- | --- |
| SRAM | Fast, costly, used for cache |
| DRAM | Needs refreshing, main memory |
| PROM | Written once |
| EPROM | Erased with ultraviolet light |
| EEPROM | Erased electrically |
| Flash | Block-erasable EEPROM |

| DDR | Desktop DIMM pins |
| --- | --- |
| DDR3 | 240 |
| DDR4 | 288 |
| DDR5 | 288 (different notch) |

## Comparisons and differences
| RAM | ROM |
| --- | --- |
| Volatile | Non-volatile |
| Read and write | Mainly read |

| SRAM | DRAM |
| --- | --- |
| No refresh | Refresh needed |

## Practical example
A PC is slow with many browser tabs and the disk light stays on. The system is swapping to virtual memory. Adding RAM helps.

## Important exam points
- DDR generations are **not** interchangeable.
- Using two matched modules enables **dual channel**.
- A 32-bit Windows can use only about 4 GB of RAM.

## Commonly confused
- **Memory vs storage**: RAM versus disk.
- **EPROM vs EEPROM**: UV light versus electricity.

## Quick revision
1. RAM is volatile.
2. Cache uses SRAM.
3. Main memory uses DRAM.
4. EPROM: UV erase.
5. DDR4 desktop modules have 288 pins.

## More exam facts
| Type | Erased by | Writable |
| --- | --- | --- |
| ROM (mask) | cannot be erased | no |
| PROM | cannot be erased | once |
| EPROM | ultraviolet light | many times |
| EEPROM / Flash | electricity | many times |

- BIOS/UEFI firmware lives in a **flash** chip.
- Desktops use **DIMM**; laptops use **SO-DIMM**.
- **Dual channel**: two matching modules in matching slots double the bandwidth.
- **SRAM** (cache) is fast and costly; **DRAM** (main RAM) needs refreshing.
- DDR generations: DDR3 1.5 V, DDR4 1.2 V, DDR5 1.1 V. Notches differ, so they do not fit each other's slots.
- **Access time** is the delay to get data; lower is better.

## Practice questions
**Q1 (Easy).** Which memory needs periodic refreshing?
- A) SRAM  B) Flash  C) ROM  D) DRAM
- **Answer: D.**

**Q2 (Easy).** Which memory can be rewritten electrically without removing it?
- A) EPROM  B) EEPROM  C) Mask ROM  D) PROM
- **Answer: B.**

**Q3 (Medium).** Laptop RAM modules are usually:
- A) SIMM  B) PGA  C) full-size DIMM  D) SO-DIMM
- **Answer: D.**

**Q4 (Medium).** Which lists memory from fastest to slowest?
- A) Cache, SSD, RAM  B) RAM, cache, SSD  C) Cache, RAM, SSD  D) SSD, RAM, cache
- **Answer: C.**

**Q5 (Medium).** A DDR4 module in a DDR3 slot will:
- A) not fit, because the notch differs  B) run at half speed  C) run normally  D) fit after a BIOS update
- **Answer: A.**

**Q6 (Hard).** Using disk space as an extension of RAM is called:
- A) cache memory  B) virtual memory  C) register memory  D) flash memory
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'motherboard', 'Motherboard: exam notes', $n$## Concept explanation
The **motherboard** is the main printed circuit board. Every part connects to it.

```
 CPU socket - RAM slots - chipset
 PCIe slots - SATA/M.2  - BIOS chip
 Power connectors - rear I/O ports
```

## Important definitions
- **Chipset**: chips that manage data flow.
- **Form factor**: standard size and hole layout.
- **Jumper**: small cap that sets an option.
- **Expansion slot**: socket for add-on cards.

## Important facts for the exam
| Form factor | Size |
| --- | --- |
| ATX | 305 x 244 mm |
| Micro-ATX | 244 x 244 mm |
| Mini-ITX | 170 x 170 mm |

- **Northbridge** handled fast parts (RAM, graphics); **southbridge** handled slow parts (USB, SATA). Modern CPUs include most northbridge functions.

## Comparisons and differences
| PCI | PCIe |
| --- | --- |
| Older, shared parallel bus | Serial point-to-point lanes |

| AGP | PCIe x16 |
| --- | --- |
| Old graphics slot | Current graphics slot |

## Practical example
Adding a graphics card: switch off, unplug, open the case, seat the card in PCIe x16, screw it down, connect its power cable and install the driver.

## Important exam points
- The BIOS chip and CMOS battery are on the motherboard.
- Front panel switches connect to the **F_PANEL** header.
- Standoffs stop the board touching the metal case.

## Commonly confused
- **Slot vs socket**: cards and RAM versus the CPU.
- **SATA vs M.2**: cable drive versus card-style drive on the board.

## Quick revision
1. ATX is the common desktop size.
2. PCIe x16 for graphics.
3. Southbridge: slow devices.
4. CMOS battery is on the board.
5. Use standoffs.

## More exam facts
- **Buses**: address bus (one way, CPU to memory), data bus (two way), control bus (read, write, interrupt signals).
- The **CMOS battery** is usually a 3 V **CR2032** coin cell.
- **M.2** slot: NVMe/SATA SSDs and Wi-Fi cards. **DIMM** slots: RAM. **PCIe x1** slots: small cards.
- **VRM** (voltage regulator module) supplies steady low voltage to the CPU; it has heat sinks.
- Rear I/O panel ports are fixed on the board; the cabinet's **I/O shield** covers the gap.
- Form factor sizes: E-ATX > ATX > Micro-ATX > Mini-ITX.

## Practice questions
**Q1 (Easy).** Which slot is used by modern graphics cards?
- A) ISA  B) AGP  C) PCIe x16  D) PCI
- **Answer: C.**

**Q2 (Easy).** The smallest of these form factors is:
- A) Mini-ITX  B) ATX  C) Extended ATX  D) Micro-ATX
- **Answer: A.**

**Q3 (Medium).** In the older two-chip design, USB and SATA were handled by the:
- A) ALU  B) SMPS  C) southbridge  D) northbridge
- **Answer: C.**

**Q4 (Medium).** PCIe differs from PCI mainly because it uses:
- A) wireless links  B) serial point-to-point lanes  C) a shared parallel bus  D) optical fibre
- **Answer: B.**

**Q5 (Medium).** Where is the CPU installed?
- A) Socket  B) SATA port  C) DIMM slot  D) PCI slot
- **Answer: A.**

**Q6 (Hard).** A jumper on a motherboard is used to:
- A) convert AC to DC  B) store the BIOS  C) cool the chipset  D) set a hardware option by closing pins
- **Answer: D.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'network-hardware', 'Network hardware: exam notes', $n$## Concept explanation
**Network hardware** lets computers share data and the Internet.

```
 PC (NIC) - switch - router - modem/ONT - ISP
              |
         access point ~~ phone
```

## Important definitions
- **NIC**: network interface card with a MAC address.
- **Modem**: modulator-demodulator.
- **Access point**: gives Wi-Fi access to a wired LAN.
- **Patch panel**: fixed termination point for cables.

## Important facts for the exam
| Device | Job |
| --- | --- |
| Hub | Repeats to all ports |
| Switch | Forwards by MAC address |
| Router | Forwards by IP address |
| Repeater | Regenerates signals |
| Modem | Converts signals for the line |

- A MAC address is **48 bits**, written as 12 hex digits.
- UTP segments: up to **100 m**.

## Comparisons and differences
| Managed switch | Unmanaged switch |
| --- | --- |
| Can be configured | Plug and play |

| 2.4 GHz Wi-Fi | 5 GHz Wi-Fi |
| --- | --- |
| Longer range | Faster, shorter range |

## Practical example
A far room has weak Wi-Fi. Add an access point there, connected to the switch by cable.

## Important exam points
- Link lights on a port show a physical connection.
- **PoE** powers devices such as cameras through the network cable.
- A home 'Wi-Fi router' often combines router, switch and access point.

## Commonly confused
- **Access point vs router**: wireless bridge versus network-to-network forwarding.
- **MAC vs IP**: hardware address versus logical address.

## Quick revision
1. Switch uses MAC, router uses IP.
2. MAC is 48 bits.
3. UTP limit 100 m.
4. PoE sends power on the cable.
5. 5 GHz is faster, 2.4 GHz reaches farther.

## More exam facts
| Device | OSI layer | Sends data by |
| --- | --- | --- |
| Hub / repeater | 1 Physical | to all ports |
| Switch / bridge | 2 Data link | MAC address |
| Router | 3 Network | IP address |
| Gateway | many layers | translating protocols |

- **UTP** cable: up to **100 m** per run. Cat5e: 1 Gbps; Cat6: 1 Gbps (10 Gbps short runs).
- **Straight-through** (same standard both ends): PC to switch. **Crossover** (T568A one end, T568B other): PC to PC (older devices).
- Fibre: **single-mode** for long distance, **multimode** for short. Connectors SC, LC, ST.
- **BNC** for coaxial. **Access point** joins Wi-Fi devices to a wired LAN.
- MAC address: 48 bits, 12 hex digits.

## Practice questions
**Q1 (Easy).** A MAC address is how many bits long?
- A) 48  B) 128  C) 32  D) 64
- **Answer: A.**

**Q2 (Easy).** Which device forwards data using IP addresses?
- A) Repeater  B) Router  C) Patch panel  D) Hub
- **Answer: B.**

**Q3 (Medium).** PoE stands for:
- A) Packet on Error  B) Port of Entry  C) Protocol of Exchange  D) Power over Ethernet
- **Answer: D.**

**Q4 (Medium).** Which Wi-Fi band usually reaches farther through walls?
- A) 6 GHz  B) 2.4 GHz  C) 60 GHz  D) 5 GHz
- **Answer: B.**

**Q5 (Medium).** Which device is used to add wireless access to a wired LAN?
- A) Crimper  B) Repeater for UTP  C) Access point  D) UPS
- **Answer: C.**

**Q6 (Hard).** The first 24 bits of a MAC address usually identify the:
- A) manufacturer  B) port number  C) network number  D) user account
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE standards: https://standards.ieee.org/$n$),
    ('computer-hardware', 'output-devices', 'Output devices: exam notes', $n$## Concept explanation
**Output devices** present results to people.

```
 Soft copy: monitor, projector, speaker
 Hard copy: printer, plotter
```

## Important definitions
- **Resolution**: number of pixels, for example 1920 x 1080.
- **Pixel**: smallest picture element.
- **Refresh rate**: screen updates per second (Hz).
- **PPM**: printer speed in pages per minute.

## Important facts for the exam
| Printer | Method |
| --- | --- |
| Dot matrix | Pins strike a ribbon |
| Inkjet | Sprays ink drops |
| Laser | Toner on a drum, fixed by heat |
| Thermal | Heat on special paper |

- **dpi** measures print quality.
- Colour printers use **CMYK**; screens use **RGB**.

## Comparisons and differences
| Impact | Non-impact |
| --- | --- |
| Dot matrix, line printer | Inkjet, laser, thermal |
| Noisy, can make carbon copies | Quiet |

| LCD | OLED |
| --- | --- |
| Needs backlight | Pixels emit light |

## Practical example
A shop bill needs a carbon copy: use a **dot matrix** printer. A card receipt comes from a **thermal** printer.

## Important exam points
- A **plotter** draws large maps and engineering drawings.
- Screen size is measured **diagonally**.
- A **touch screen** is both input and output.

## Commonly confused
- **Soft vs hard copy**: screen versus paper.
- **ppm vs dpi**: speed versus detail.

## Quick revision
1. Laser uses toner and a drum.
2. Dot matrix is impact.
3. CMYK for print, RGB for screens.
4. Plotter for large drawings.
5. dpi = quality.

## More exam facts
| Impact printers | Non-impact printers |
| --- | --- |
| Dot-matrix, daisy wheel, line | Laser, inkjet, thermal |
| Noisy, can print carbon copies | Quiet, better quality |
| Speed in CPS | Speed in PPM |

- **Thermal printers**: billing and ATM receipts, no ink.
- **Plotter**: large drawings and maps.
- Monitor refresh rate in **Hz**; screen size measured diagonally in inches.
- **OLED** pixels make their own light (no backlight); LCD needs a backlight.
- Colour models: screens use **RGB** (additive); printers use **CMYK** (subtractive).
- Printer resolution in **DPI**; projector brightness in **lumens**.

## Practice questions
**Q1 (Easy).** Which printer is an impact printer?
- A) Inkjet  B) Dot matrix  C) Laser  D) Thermal
- **Answer: B.**

**Q2 (Easy).** Printer speed is commonly given in:
- A) rpm  B) VA  C) ppm  D) GHz
- **Answer: C.**

**Q3 (Medium).** The colour model used by colour printers is:
- A) CMYK  B) RGB only  C) HTML  D) ASCII
- **Answer: A.**

**Q4 (Medium).** Which display gives each pixel its own light?
- A) LCD  B) Plotter  C) OLED  D) Dot matrix
- **Answer: C.**

**Q5 (Medium).** Toner is used in a:
- A) thermal printer  B) dot matrix printer  C) plotter pen  D) laser printer
- **Answer: D.**

**Q6 (Hard).** A 1920 x 1080 screen has about how many pixels?
- A) 20 million  B) 2 million  C) 3000  D) 200 thousand
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'pc-assembly', 'PC assembly: exam notes', $n$## Concept explanation
Assembling a PC means fitting the parts in a safe order.

```
 1 CPU  2 cooler  3 RAM   (on the board)
 4 board into case   5 SMPS   6 drives
 7 cards   8 cables   9 test
```

## Important definitions
- **ESD**: electrostatic discharge that can damage chips.
- **ZIF socket**: zero insertion force CPU socket with a lever.
- **Standoff**: spacer under the motherboard.
- **Thermal paste**: fills gaps between CPU and cooler.

## Important facts for the exam
| Cable | Connects |
| --- | --- |
| 24-pin ATX | SMPS to board |
| 4 or 8-pin | CPU power |
| SATA data (7-pin) | Drive to board |
| SATA power (15-pin) | SMPS to drive |
| Front panel wires | Switches and LEDs |

- Match the **triangle mark** on the CPU with the socket.

## Comparisons and differences
| Pin 1 aid | Where |
| --- | --- |
| Triangle | CPU and socket |
| Notch | RAM and slot |
| Keyed shape | SATA and ATX plugs |

## Practical example
After assembly there is no display. Recheck the RAM seating, the 8-pin CPU power and the monitor cable.

## Important exam points
- Unplug power and wear an anti-static strap.
- Never force a part: check its orientation.
- The CPU cooler fan goes on the **CPU_FAN** header.
- After assembly: check BIOS, then install the OS.

## Commonly confused
- **CPU power vs PCIe power**: similar plugs, not interchangeable.
- **Case fan header vs CPU_FAN**: the board watches CPU_FAN.

## Quick revision
1. ESD protection first.
2. CPU, cooler, RAM, then board into case.
3. Use standoffs.
4. 24-pin and CPU power both needed.
5. Test with POST.

## More exam facts
**Usual order of assembly**
1. Ground yourself (wrist strap), switch off and unplug.
2. Fit CPU, thermal paste, cooler and RAM on the motherboard.
3. Fit standoffs and I/O shield, then the motherboard in the cabinet.
4. Fit the SMPS, drives and expansion cards.
5. Connect 24-pin, CPU 4/8-pin, SATA data and power, front panel and fan cables.
6. Tie the cables for airflow, close the case.
7. Power on, enter BIOS/UEFI to check all parts are detected, then install the OS and drivers.

- A SATA drive needs a 7-pin data cable and a 15-pin power cable.
- The CPU fan goes on the **CPU_FAN** header.

## Practice questions
**Q1 (Easy).** The lever-operated CPU socket is called:
- A) SATA  B) AGP  C) ZIF  D) DIMM
- **Answer: C.**

**Q2 (Easy).** What protects parts from static charge while assembling?
- A) Anti-static wrist strap  B) Jumper  C) Thermal paste  D) Cable tie
- **Answer: A.**

**Q3 (Medium).** The SATA data connector has how many pins?
- A) 40  B) 15  C) 24  D) 7
- **Answer: D.**

**Q4 (Medium).** The CPU cooler fan should be plugged into:
- A) F_PANEL  B) the audio header  C) a USB header  D) CPU_FAN
- **Answer: D.**

**Q5 (Medium).** The triangle mark on a CPU helps to:
- A) measure heat  B) align it correctly in the socket  C) count its cores  D) show its speed
- **Answer: B.**

**Q6 (Hard).** Which is normally done first?
- A) Close the side panel  B) Fit the CPU to the motherboard  C) Connect the printer  D) Install the operating system
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'ports-connectors', 'Ports and connectors: exam notes', $n$## Concept explanation
A **port** is a socket where a device connects; the **connector** is the plug that fits it.

```
 Rear panel: PS/2 | VGA | HDMI | USB | RJ-45 | Audio
```

## Important definitions
- **Serial**: bits sent one after another.
- **Parallel**: many bits at once.
- **Hot swappable**: can be plugged in while running (USB).

## Important facts for the exam
| Port | Pins or speed | Use |
| --- | --- | --- |
| VGA | 15 pins | Analog video |
| HDMI | 19 pins | Video and audio |
| Serial (DB9) | 9 pins | Old devices |
| Parallel (DB25) | 25 pins | Old printers |
| RJ-45 | 8 pins | LAN |
| RJ-11 | telephone | Phone line |
| SATA III | 6 Gbps | Drives |

| USB | Top speed |
| --- | --- |
| 1.1 | 12 Mbps |
| 2.0 | 480 Mbps |
| 3.0 (3.2 Gen 1) | 5 Gbps |
| 3.2 Gen 2 | 10 Gbps |

## Comparisons and differences
| HDMI | VGA |
| --- | --- |
| Digital | Analog |
| Video and audio | Video only |

| PS/2 purple | PS/2 green |
| --- | --- |
| Keyboard | Mouse |

## Practical example
A projector shows picture but no sound over VGA. Use an HDMI cable, which carries both.

## Important exam points
- USB can supply **power** as well as data.
- **USB-C** is reversible; it is a connector shape, not a speed.
- **3.5 mm jacks**: pink for microphone, green for speaker.

## Commonly confused
- **USB-C vs USB4**: shape versus standard.
- **RJ-11 vs RJ-45**: telephone versus network.

## Quick revision
1. HDMI carries audio and video.
2. VGA is analog, 15 pins.
3. USB 2.0 is 480 Mbps.
4. RJ-45 for LAN.
5. Purple keyboard, green mouse.

## Asked in past papers
- **SCSI** (Small Computer System Interface): an older fast connection for server disks, scanners and tape drives. SAS is its modern serial form.
- **USB** is the port for a pen drive.

## More exam facts
| USB version | Speed |
| --- | --- |
| 1.1 | 12 Mbps |
| 2.0 | 480 Mbps |
| 3.0 / 3.2 Gen 1 (blue) | 5 Gbps |
| 3.1 / 3.2 Gen 2 | 10 Gbps |
| USB4 / Thunderbolt 4 | 40 Gbps |

| Connector | Use |
| --- | --- |
| RJ-45 | Ethernet LAN |
| RJ-11 | telephone line |
| DB-9 | serial COM port |
| DB-25 | old parallel printer port |
| BNC | coaxial cable |
| HDMI, DisplayPort | digital video + audio |
| DVI | digital video only |

- Audio jacks: **green** line out, **pink** mic, **light blue** line in.

## Practice questions
**Q1 (Easy).** Which carries both digital video and audio?
- A) HDMI  B) VGA  C) RJ-11  D) PS/2
- **Answer: A.**

**Q2 (Easy).** The top speed of USB 2.0 is:
- A) 6 Gbps  B) 480 Mbps  C) 12 Mbps  D) 5 Gbps
- **Answer: B.**

**Q3 (Medium).** A VGA connector has how many pins?
- A) 15  B) 25  C) 9  D) 8
- **Answer: A.**

**Q4 (Medium).** The pink audio jack is for the:
- A) network  B) monitor  C) microphone  D) speaker
- **Answer: C.**

**Q5 (Medium).** Which statement about USB-C is correct?
- A) It is a video card  B) It always runs at 40 Gbps  C) It is a reversible connector shape  D) It carries power only
- **Answer: C.**

**Q6 (Hard).** Which sends data one bit after another over a single data path?
- A) Spooling  B) Parallel transmission  C) Refreshing  D) Serial transmission
- **Answer: D.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- USB Implementers Forum: https://www.usb.org/$n$),
    ('computer-hardware', 'power-smps-ups', 'Power supply, SMPS and UPS: exam notes', $n$## Concept explanation
The **SMPS** converts mains AC (230 V, 50 Hz in India) into low DC voltages. A **UPS** gives battery power when the mains fails.

```
 AC mains -> SMPS -> +3.3 V, +5 V, +12 V DC -> parts
```

## Important definitions
- **AC**: alternating current. **DC**: direct current.
- **Wattage**: power capacity of a supply.
- **Inverter**: converts DC to AC.
- **Surge**: sudden rise in voltage.

## Important facts for the exam
| Wire colour | Output |
| --- | --- |
| Orange | +3.3 V |
| Red | +5 V |
| Yellow | +12 V |
| Black | Ground |
| Purple | +5 V standby |
| Green | Power-on signal |

- The main ATX connector has **24 pins** (older boards 20).

## Comparisons and differences
| UPS type | Change to battery |
| --- | --- |
| Offline (standby) | Short delay |
| Line-interactive | Short delay, regulates voltage |
| Online (double conversion) | No delay |

| UPS | Stabiliser |
| --- | --- |
| Backup and protection | Voltage regulation only |

## Practical example
Lights flicker and the PC restarts. A UPS keeps it running long enough to save work and shut down properly.

## Important exam points
- An SMPS holds charge in capacitors even after unplugging: **do not open it**.
- UPS capacity is rated in **VA**.
- Earthing protects people and equipment.

## Commonly confused
- **Watt vs VA**: real power versus apparent power.
- **UPS vs inverter for home**: instant computer backup versus longer household backup.

## Quick revision
1. SMPS: AC to DC.
2. Yellow is 12 V, red is 5 V.
3. Online UPS has no switching delay.
4. 24-pin main connector.
5. Never open an SMPS casually.

## More exam facts
| ATX wire | Voltage / signal |
| --- | --- |
| Yellow | +12 V |
| Red | +5 V |
| Orange | +3.3 V |
| Black | Ground |
| Green | PS_ON (turns the SMPS on) |
| Purple | +5 V standby |
| Grey | Power Good |

| UPS type | Transfer time |
| --- | --- |
| Offline (standby) | a few ms; switches on a cut |
| Line-interactive | short; has AVR |
| Online (double conversion) | zero; always on the inverter |

- UPS capacity is in **VA / kVA**. Power: **P = V x I**.
- A **surge protector** stops spikes but gives no backup.

## Practice questions
**Q1 (Easy).** The yellow wire of a PC power supply carries:
- A) ground  B) +5 V  C) +3.3 V  D) +12 V
- **Answer: D.**

**Q2 (Easy).** Which gives battery backup during a power cut?
- A) UPS  B) SMPS  C) Stabiliser  D) Modem
- **Answer: A.**

**Q3 (Medium).** Which UPS type has no transfer delay?
- A) Standby  B) Online  C) Offline  D) Surge strip
- **Answer: B.**

**Q4 (Medium).** An SMPS mainly converts:
- A) voice to data  B) DC to AC  C) AC to low-voltage DC  D) digital to analog
- **Answer: C.**

**Q5 (Medium).** The main ATX power connector on current boards has:
- A) 24 pins  B) 15 pins  C) 4 pins  D) 40 pins
- **Answer: A.**

**Q6 (Hard).** UPS capacity is normally stated in:
- A) dpi  B) GHz  C) rpm  D) VA
- **Answer: D.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'preventive-maintenance', 'Preventive maintenance: exam notes', $n$## Concept explanation
**Preventive maintenance** is regular care that stops faults before they happen.

```
 Daily: proper shutdown
 Weekly: scan, updates
 Monthly: clean, check disk space, verify backup
```

## Important definitions
- **Backup**: separate copy of data.
- **Defragmentation**: rearranging file pieces on an HDD.
- **Disk Cleanup**: removes temporary files.
- **Antivirus definitions**: data used to recognise malware.

## Important facts for the exam
| Task | Tool |
| --- | --- |
| Remove dust | Soft brush, air blower |
| Clean screen | Microfibre cloth, mild cleaner |
| Free space | Disk Cleanup, Storage Sense |
| Speed up HDD | Defragment |
| Protect power | UPS, surge protector |

- **3-2-1 backup**: 3 copies, 2 media types, 1 off site.

## Comparisons and differences
| Full backup | Incremental | Differential |
| --- | --- | --- |
| Everything | Changes since the last backup | Changes since the last full backup |
| Slow to make | Quick to make | In between |

## Practical example
A lab PC takes backups every day: a full one on Monday and incrementals after. Restoring Thursday needs Monday plus Tuesday, Wednesday and Thursday.

## Important exam points
- Do not defragment an SSD; Windows uses **TRIM** for it.
- Clean only with power off and unplugged.
- Keep the OS and apps updated.

## Commonly confused
- **Incremental vs differential**: since last backup versus since last full.
- **Sleep vs shutdown** before cleaning: always shut down and unplug.

## Quick revision
1. Dust causes heat.
2. 3-2-1 backup rule.
3. Defragment HDD only.
4. Update regularly.
5. Test that backups restore.

## More exam facts
| Task | How often (typical) |
| --- | --- |
| Antivirus and OS updates | automatic, weekly check |
| Backup | daily or weekly (3-2-1 rule) |
| Dust cleaning inside | every 3 to 6 months |
| Disk check, cleanup | monthly |
| UPS battery check | every few months |

- Lab: 20 to 25 °C, dry, dust-free, stable power, earthing.
- Do **not** defragment SSDs; Windows uses **TRIM** for them.
- Keep a **maintenance log** of repairs and part changes.
- Clean keyboards with compressed air and a barely damp lint-free cloth, power off.

## Practice questions
**Q1 (Easy).** In the 3-2-1 rule, the 1 means:
- A) one hard disk only  B) one password  C) one copy kept off site  D) one backup per year
- **Answer: C.**

**Q2 (Easy).** Which drive should not be defragmented?
- A) SSD  B) HDD  C) Both must be  D) Neither exists
- **Answer: A.**

**Q3 (Medium).** Which backup copies changes since the last full backup?
- A) Mirror image of RAM  B) Differential  C) Incremental  D) Full
- **Answer: B.**

**Q4 (Medium).** Which is safest for removing dust inside a cabinet?
- A) Air blower with power off  B) Water spray  C) Wet cloth  D) Metal brush while on
- **Answer: A.**

**Q5 (Medium).** Which backup type is usually quickest to make?
- A) Differential on the first day only  B) Full  C) System image  D) Incremental
- **Answer: D.**

**Q6 (Hard).** Full backup Sunday, differential daily. To restore Wednesday you need:
- A) only Sunday full  B) Sunday full and Wednesday differential  C) all four backups  D) only Wednesday differential
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'safety-first-aid-ewaste', 'Safety, first aid and e-waste: exam notes', $n$## Concept explanation
Safety protects people first, then equipment. Old electronics must be disposed of properly.

```
 Fire: raise alarm -> cut power -> right extinguisher -> evacuate
```

## Important definitions
- **Earthing**: safe path for fault current.
- **PPE**: personal protective equipment.
- **E-waste**: discarded electrical and electronic equipment.
- **First aid**: immediate help before medical treatment.

## Important facts for the exam
| Safety sign | Meaning |
| --- | --- |
| Red circle with bar | Prohibition |
| Yellow triangle | Warning |
| Blue circle | Mandatory action |
| Green rectangle | Safe condition, first aid, exit |

- Extinguisher use: **PASS** (pull, aim, squeeze, sweep).
- India's **E-Waste (Management) Rules, 2022** took effect on 1 April 2023.

## Comparisons and differences
| Fire | Suitable extinguisher |
| --- | --- |
| Electrical equipment | CO2 or dry powder |
| Paper, wood | Water |

| Reduce | Reuse | Recycle |
| --- | --- | --- |
| Buy less | Use again | Recover material |

## Practical example
A classmate is getting a shock. Switch off the supply first. If you cannot, pull them away with a dry non-conducting object. Then call for help.

## Important exam points
- Never use water on an electrical fire.
- Keep exits and cables clear.
- Give e-waste to **authorised** recyclers; do not burn it.
- Sit with the screen at or slightly below eye level and take breaks.

## Commonly confused
- **Warning vs prohibition sign**: yellow triangle versus red circle.
- **CO2 vs water**: electrical versus ordinary fire.

## Quick revision
1. CO2 for electrical fires.
2. Cut power before touching a shock victim.
3. Blue circle: must do.
4. PASS for extinguishers.
5. E-waste to authorised recyclers.

## More exam facts
| Fire class | Burning material | Extinguisher |
| --- | --- | --- |
| A | wood, paper, cloth | water, foam |
| B | oil, petrol | foam, CO2, dry powder |
| C | gases | dry powder |
| D | metals | special dry powder |
| E | electrical | CO2, dry powder, never water |

| Sign | Meaning |
| --- | --- |
| Red circle with bar | prohibition |
| Yellow triangle | warning |
| Blue circle | mandatory |
| Green | safe condition, first aid |

- Electric shock: switch off the power first.
- Minor burn: cool running water 10 to 20 minutes.
- India: **E-Waste (Management) Rules** with **Extended Producer Responsibility (EPR)**.

## Practice questions
**Q1 (Easy).** A yellow triangular sign indicates:
- A) prohibition  B) mandatory action  C) safe exit  D) warning
- **Answer: D.**

**Q2 (Easy).** Which extinguisher suits an electrical fire?
- A) Foam with water jet  B) Water  C) CO2  D) Wet cloth soaked in water
- **Answer: C.**

**Q3 (Medium).** In PASS, the first S stands for:
- A) squeeze  B) spray water  C) stop  D) shout
- **Answer: A.**

**Q4 (Medium).** A blue circular sign means:
- A) the action is banned  B) first aid post  C) danger of fire  D) you must do the action
- **Answer: D.**

**Q5 (Medium).** First step for a person still touching a live wire:
- A) hold them with bare hands  B) switch off the supply  C) give them food  D) pour water
- **Answer: B.**

**Q6 (Hard).** The E-Waste (Management) Rules, 2022 came into force on:
- A) 1 April 2023  B) 26 January 1950  C) 17 October 2000  D) 1 January 2000
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- E-waste rules, Central Pollution Control Board: https://cpcb.nic.in/$n$),
    ('computer-hardware', 'storage-devices', 'Storage devices: exam notes', $n$## Concept explanation
**Secondary storage** keeps data when power is off.

```
 Magnetic : HDD, tape
 Optical  : CD, DVD, Blu-ray
 Flash    : SSD, pen drive, memory card
```

## Important definitions
- **Platter**: magnetic disk inside an HDD.
- **Track and sector**: circle on a disk and its segments.
- **Partition**: a division of a drive.
- **Formatting**: preparing a drive with a file system.

## Important facts for the exam
| Media | Typical capacity |
| --- | --- |
| Floppy 3.5 inch | 1.44 MB |
| CD | 700 MB |
| DVD single layer | 4.7 GB |
| DVD dual layer | 8.5 GB |
| Blu-ray single layer | 25 GB |

- HDD speeds: 5400 or 7200 rpm.
- SATA III: 6 Gbps. **NVMe** SSDs use PCIe and are faster.

## Comparisons and differences
| HDD | SSD |
| --- | --- |
| Moving parts | No moving parts |
| Cheaper per GB | Faster |
| Benefits from defragmentation | Do not defragment |

| RAID 0 | RAID 1 | RAID 5 |
| --- | --- | --- |
| Striping, no safety | Mirroring | Striping with parity |

## Practical example
A 1 TB drive shows about 931 GB in Windows: the maker counts 1 TB as 1,000,000,000,000 bytes, Windows divides by 1024.

## Important exam points
- **Seek time**: moving the head to a track.
- **Latency**: waiting for the sector to rotate under the head.
- RAID 5 needs at least 3 disks; RAID 0 and 1 need at least 2.
- **GPT** supports larger disks than **MBR** (about 2 TB limit).

## Commonly confused
- **Partition vs format**: divide versus prepare.
- **CD-R vs CD-RW**: write once versus rewritable.

## Quick revision
1. DVD 4.7 GB, CD 700 MB.
2. SSD has no moving parts.
3. RAID 1 mirrors.
4. MBR limit about 2 TB.
5. NVMe runs over PCIe.

## More exam facts
| Medium | Typical capacity |
| --- | --- |
| Floppy disk (3.5 inch) | 1.44 MB |
| CD | 700 MB |
| DVD (single layer) | 4.7 GB |
| Blu-ray (single layer) | 25 GB |

| RAID | Method | Disks (min) |
| --- | --- | --- |
| 0 | striping, no safety | 2 |
| 1 | mirroring | 2 |
| 5 | striping + parity | 3 |
| 10 | mirror + stripe | 4 |

- Magnetic: HDD, tape. Optical: CD, DVD, Blu-ray. Flash: pen drive, SSD, memory card.
- **NVMe** SSDs use PCIe and are much faster than SATA SSDs.
- HDD speed is in **RPM** (5400, 7200). **Partitioning** creates sections; **formatting** creates the file system.

## Practice questions
**Q1 (Easy).** A single-layer Blu-ray disc holds about:
- A) 700 MB  B) 25 GB  C) 1 TB  D) 4.7 GB
- **Answer: B.**

**Q2 (Easy).** Which drive has no moving parts?
- A) HDD  B) Floppy drive  C) SSD  D) CD drive
- **Answer: C.**

**Q3 (Medium).** Time for the required sector to rotate under the head is:
- A) boot time  B) seek time  C) refresh time  D) latency
- **Answer: D.**

**Q4 (Medium).** The minimum number of disks for RAID 5 is:
- A) 2  B) 1  C) 3  D) 5
- **Answer: C.**

**Q5 (Medium).** NVMe SSDs communicate over:
- A) PCIe  B) RS-232  C) PS/2  D) VGA
- **Answer: A.**

**Q6 (Hard).** Which partition scheme is needed for a 4 TB boot disk on a UEFI system?
- A) NTFS only  B) MBR  C) FAT16  D) GPT
- **Answer: D.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'tools-lab-equipment', 'Tools and lab equipment: exam notes', $n$## Concept explanation
A technician needs the right tool for each job.

```
 Open: screwdrivers   Cable: stripper, crimper, punch-down
 Test: multimeter, cable tester   Safety: ESD strap
```

## Important definitions
- **Multimeter**: measures voltage, current and resistance.
- **Crimper**: fixes a connector onto a cable.
- **Punch-down tool**: seats wires in a patch panel or I/O box.
- **Loopback plug**: sends a port's output back to its input for testing.

## Important facts for the exam
| Tool | Use |
| --- | --- |
| Phillips screwdriver | Cross-head screws |
| Wire stripper | Removes insulation |
| RJ-45 crimper | Makes patch cords |
| Cable tester | Checks wiring order and breaks |
| Soldering iron | Joins parts with solder |
| Solder sucker | Removes solder |
| PSU tester | Checks supply voltages |

## Comparisons and differences
| Crimper | Punch-down tool |
| --- | --- |
| Plug on a cable | Wires into a jack or panel |

| Voltage measurement | Resistance measurement |
| --- | --- |
| Power on, meter in parallel | Power off |

## Practical example
A new LAN cable does not link. A cable tester shows wire 3 open. Cut the plug and crimp again.

## Important exam points
- Measure current with the meter **in series**, voltage **in parallel**.
- Never measure resistance on a live circuit.
- Magnetised screwdrivers help hold screws; keep them away from magnetic media.

## Commonly confused
- **Stripper vs cutter**: removes the jacket versus cuts the whole wire.

## Quick revision
1. Crimper for RJ-45.
2. Punch-down for panels.
3. Multimeter: V, A, ohm.
4. Resistance only with power off.
5. ESD strap for safety.

## More exam facts
| Tool | Use |
| --- | --- |
| Crimping tool | fix RJ-45 on UTP |
| Punch-down tool | wires into patch panels |
| LAN cable tester | check each pair |
| PSU tester | read SMPS voltages |
| POST card | show start-up error codes |
| Multimeter | V, A, ohm, continuity |
| Soldering iron / desoldering pump | join / remove solder |
| ESD wrist strap and mat | stop static damage |
| Torx screwdriver | star-shaped screws |

- Continuity test: meter beeps for an unbroken path; always with power off.

## Practice questions
**Q1 (Easy).** Which tool attaches an RJ-45 plug to a cable?
- A) Multimeter  B) Crimping tool  C) Punch-down tool  D) Soldering iron
- **Answer: B.**

**Q2 (Easy).** Which instrument measures voltage and resistance?
- A) Crimper  B) Solder sucker  C) Stripper  D) Multimeter
- **Answer: D.**

**Q3 (Medium).** Wires are fixed into a patch panel with a:
- A) punch-down tool  B) screwdriver  C) crimper  D) PSU tester
- **Answer: A.**

**Q4 (Medium).** To measure voltage, a meter is connected:
- A) in parallel  B) in series  C) to earth only  D) not at all
- **Answer: A.**

**Q5 (Medium).** A loopback plug is used to:
- A) charge a battery  B) add memory  C) cool a port  D) test a port
- **Answer: D.**

**Q6 (Hard).** Resistance should be measured when the circuit is:
- A) live at 230 V  B) under load  C) switched off  D) wet
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'troubleshooting', 'Troubleshooting: exam notes', $n$## Concept explanation
**Troubleshooting** means finding the cause of a fault step by step. Check simple things first.

```
 Identify -> guess cause -> test -> fix -> verify -> record
```

## Important definitions
- **POST beep code**: sounds that point to a hardware fault.
- **Safe Mode**: Windows with minimum drivers.
- **BSOD**: Windows stop error screen.
- **Device Manager**: lists hardware and driver problems.

## Important facts for the exam
| Symptom | First checks |
| --- | --- |
| Dead, no fan | Power cord, switch, SMPS |
| Fans run, no display | Monitor cable, RAM |
| Wrong date each start | CMOS battery |
| No boot device | Boot order, disk cable |
| Clicking disk | Back up at once |
| Overheats | Dust, fan, thermal paste |

## Comparisons and differences
| Hardware fault | Software fault |
| --- | --- |
| Appears even before the OS loads | Appears inside the OS |
| Fix by reseating or replacing | Fix by updating or reinstalling |

## Practical example
A printer stops after a driver update. Check Device Manager, then **roll back** the driver.

## Important exam points
- `ipconfig` and `ping` diagnose network faults.
- `chkdsk` checks a disk for errors.
- **System Restore** returns system settings to an earlier point.
- Change one thing at a time.

## Commonly confused
- **Restart vs reinstall**: try the small fix first.
- **System Restore vs backup**: system settings versus your files.

## Quick revision
1. Start with cables and power.
2. CMOS battery for date errors.
3. Back up a clicking disk immediately.
4. Safe Mode isolates driver problems.
5. Record the fix.

## More exam facts
**Six steps of troubleshooting**
1. Identify the problem. 2. Find a likely cause. 3. Test the cause. 4. Plan and fix. 5. Check it works fully. 6. Document it.

| Symptom | First check |
| --- | --- |
| Shuts down after some minutes | CPU fan, dust, overheating |
| Faded laser prints | toner level |
| No Internet, 169.254.x.x address | DHCP / cable / switch port |
| Yellow mark in Device Manager | driver |
| Picture only when cable is pressed | video cable |
| Disk errors | run **chkdsk** |

- Useful commands: **ipconfig**, **ping**, **chkdsk**, **sfc /scannow**, **tasklist**.

## Practice questions
**Q1 (Easy).** Which Windows tool shows devices with driver problems?
- A) Device Manager  B) Calculator  C) Paint  D) Notepad
- **Answer: A.**

**Q2 (Easy).** A PC loses its date after every power-off. Replace the:
- A) keyboard  B) network cable  C) monitor  D) CMOS battery
- **Answer: D.**

**Q3 (Medium).** Which mode starts Windows with minimum drivers?
- A) Sleep  B) Safe Mode  C) Full screen  D) Hibernate
- **Answer: B.**

**Q4 (Medium).** A hard disk starts clicking loudly. The first action is to:
- A) defragment it  B) format it  C) shake it  D) back up important data
- **Answer: D.**

**Q5 (Medium).** Which command checks a disk for errors?
- A) chkdsk  B) ping  C) cls  D) ver
- **Answer: A.**

**Q6 (Hard).** After a new driver causes crashes, the most direct fix is to:
- A) change the wallpaper  B) buy a UPS  C) roll back the driver  D) replace the CPU
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('cyber-security', 'it-act', 'IT Act 2000: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** comes from the IT Act. The papers asked **its full name**, **the date it came into force (17 October 2000)**, **CERT-In**, and **which section covers an offence**: **66C identity theft**, **66D cheating by personation**, **66F cyber terrorism**. Learn the section table below by heart.

## 1. Understand the topic
The **Information Technology Act, 2000** (**IT Act** or **ITA-2000**) is India's main law on **electronic records, digital signatures and cybercrime**.

| Fact | Detail |
| --- | --- |
| Based on | **UNCITRAL Model Law on Electronic Commerce, 1996** (United Nations) |
| Passed by Parliament | May 2000 |
| President's assent | **9 June 2000** |
| **Came into force** | **17 October 2000** |
| Original size | 13 chapters, 94 sections, 4 schedules |
| **Major amendment** | **IT (Amendment) Act, 2008**, in force **27 October 2009**: added 66A to 66F, 67A, 67B, "electronic signature" and data protection (43A) |
| Ministry | Ministry of Electronics and Information Technology (**MeitY**) |
| Extends to | Whole of India; also offences **outside India** that involve a computer in India (Section 75) |

**Aims:** legal recognition of **electronic records** and **e-commerce**, legal status of **digital signatures**, electronic filing with government offices, and punishment for cybercrime.

**Does not apply to** (First Schedule): a **will**, a **trust**, a **power of attorney**, a **negotiable instrument other than a cheque**, and a **contract for sale of immovable property**.

## 2. Important sections
| Section | Covers | Punishment (in short) |
| --- | --- | --- |
| 3, 3A | Digital signature; electronic signature | |
| 4 | Legal recognition of **electronic records** | |
| 17 | **Controller of Certifying Authorities (CCA)** | |
| **43** | **Damage to a computer**: access without permission, copying data, virus, disruption | **Compensation** (civil) |
| **43A** | A company **fails to protect sensitive personal data** | Compensation |
| **65** | **Tampering with computer source code** | Up to 3 years or ₹2 lakh fine, or both |
| **66** | **Computer related offences (hacking)**: acts of Section 43 done dishonestly | Up to 3 years or ₹5 lakh, or both |
| 66A | Offensive messages | **Struck down** by the Supreme Court (**Shreya Singhal case, 24 March 2015**) |
| 66B | Receiving a **stolen computer** or device | Up to 3 years or ₹1 lakh |
| **66C** | **Identity theft**: using another's password, electronic signature or ID | Up to 3 years and ₹1 lakh |
| **66D** | **Cheating by personation** using a computer (pretending to be someone else online) | Up to 3 years and ₹1 lakh |
| **66E** | **Violation of privacy**: capturing or sharing private images | Up to 3 years or ₹2 lakh |
| **66F** | **Cyber terrorism** | Up to **life imprisonment** |
| **67** | Publishing **obscene material** electronically | Up to 3 years and ₹5 lakh (first conviction) |
| 67A | Sexually explicit material | Up to 5 years and ₹10 lakh |
| 67B | Child sexual abuse material | Up to 5 years and ₹10 lakh |
| 69 | Government power to **intercept, monitor or decrypt** | |
| **69A** | Government power to **block websites and apps** | |
| 70 | Protected systems (critical infrastructure); 70A NCIIPC | |
| **70B** | **CERT-In** as the national agency for cyber incidents | |
| 72 | Breach of **confidentiality and privacy** by an official | Up to 2 years or ₹1 lakh |
| 79 | **Intermediaries** (websites, ISPs) are not liable if they follow due diligence ("safe harbour") | |
| 78, 80 | Investigation and search by a police officer **not below Inspector** rank | |

## 3. Bodies and terms
| Body | Job |
| --- | --- |
| **CERT-In** (Indian Computer Emergency Response Team, set up 2004) | Handles **cyber security incidents**; incidents must be reported within **6 hours** (2022 directions) |
| **CCA** (Controller of Certifying Authorities) | Licenses the **Certifying Authorities** that issue Digital Signature Certificates |
| NCIIPC | Protects critical information infrastructure (power, banking) |
| Adjudicating Officer | Decides compensation claims under Section 43 |
| Cyber Appellate Tribunal | Hears appeals; merged with **TDSAT** in 2017 |

- A **Digital Signature Certificate (DSC)** is issued by a Certifying Authority. Digital signatures use **asymmetric (public key) cryptography** and a **hash function**: you sign with your **private key**; others check with your **public key**.
- **Electronic signature** is the wider term (includes Aadhaar eSign).
- Report cybercrime on **cybercrime.gov.in** or helpline **1930**.
- Related laws: **IT Rules, 2021** (intermediary guidelines) and the **Digital Personal Data Protection (DPDP) Act, 2023**.

## 4. Matching the offence to the section
| Situation | Section |
| --- | --- |
| Someone logs in with your password | **66C** identity theft |
| A fraudster poses as a bank officer on a call or fake site to steal money | **66D** cheating by personation |
| Hacking into a server and deleting files | **66** (compensation under **43**) |
| An attack on the power grid to threaten the nation | **66F** cyber terrorism |
| Secretly photographing someone and sharing it | **66E** privacy |
| A company leaks customers' card data through poor security | **43A** |
| Changing a program's source code without permission | **65** |

## 5. Asked in past papers
- ITA-2000 is the **Information Technology Act**.
- It came into force on **17 October 2000** (assent 9 June 2000).
- **CERT-In** handles cyber security incidents in India.
- **Section 66C** deals with identity theft.
- **Section 66D** is cheating by pretending to be someone else online.
- **Section 66F** deals with cyber terrorism (up to life imprisonment).

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **66C vs 66D** | Using someone's identity (password, signature) vs cheating by pretending to be someone |
| **66E vs 66F** | Privacy vs cyber terrorism |
| **43 vs 66** | Compensation (civil) vs crime with jail (done dishonestly) |
| **43 vs 43A** | Damage by a person vs a company failing to protect data |
| **65 vs 66** | Source code tampering vs hacking |
| **67 vs 67A vs 67B** | Obscene vs sexually explicit vs child abuse material |
| **9 June vs 17 October 2000** | Assent vs came into force |
| **2000 vs 2008** | Original Act vs amendment (in force 2009) |
| **CERT-In vs CCA** | Incident response vs licenses certifying authorities |

> **Trap:** Section **66A was struck down** in 2015 (Shreya Singhal v. Union of India). If an option says 66A punishes offensive posts "today", it is wrong.

## 7. Memory aids
- **"C-D-E-F: Card (identity), Disguise (personation), Eye (privacy), Fear (terror)."**
- **"Oct 17 is the IT birthday"**: came into force 17-10-2000.
- **"43 pays, 66 jails"**: 43 is compensation, 66 is punishment.
- **"65 = code tampering"** (six-five, source code).
- **"CERT-In = Cyber 108"**: the emergency team.

## 8. One-minute revision
1. IT Act 2000: assent 9 June, in force 17 October 2000.
2. Based on the UNCITRAL Model Law, 1996.
3. Amended 2008 (in force 27 October 2009).
4. 43 compensation; 43A company fails to protect data.
5. 65 source code tampering; 66 hacking.
6. 66C identity theft; 66D cheating by personation.
7. 66E privacy; 66F cyber terrorism (life).
8. 67 obscene material; 69A blocking websites.
9. 66A struck down in 2015 (Shreya Singhal).
10. CERT-In (70B) handles incidents; CCA licenses certifying authorities; helpline 1930.

## 9. Practice questions
**Q1 (Easy).** What is the full name of ITA-2000?
- A) Internet Technology Act  B) Information Technology Act  C) Indian Telecom Act  D) Information Transfer Act
- **Answer: B.**

**Q2 (Easy).** Which agency handles cyber security incidents in India?
- A) ISRO  B) CERT-In  C) TRAI  D) NIC
- **Answer: B.**

**Q3 (Easy).** Which section of the IT Act deals with cyber terrorism?
- A) 66C  B) 66D  C) 66E  D) 66F
- **Answer: D.**

**Q4 (Medium).** On which date did the IT Act, 2000 come into force?
- A) 9 June 2000  B) 15 August 2000  C) 17 October 2000  D) 27 October 2009
- **Answer: C.** 9 June was the assent; 27 October 2009 is when the 2008 amendment came into force.

**Q5 (Medium).** Which section deals with identity theft?
- A) 66B  B) 66C  C) 67  D) 43A
- **Answer: B.**

**Q6 (Medium).** A fraudster pretends to be a bank officer online to cheat a customer. Which section applies?
- A) 66D  B) 66E  C) 65  D) 69A
- **Answer: A.** Cheating by personation using a computer.

**Q7 (Medium).** The IT Act is based on a model law of:
- A) WTO  B) UNCITRAL  C) ITU  D) IEEE
- **Answer: B.**

**Q8 (Medium).** Tampering with computer source code is covered by:
- A) Section 43  B) Section 65  C) Section 72  D) Section 79
- **Answer: B.**

**Q9 (Hard).** Which section was struck down by the Supreme Court in 2015?
- A) 66A  B) 66F  C) 67  D) 69
- **Answer: A.** In Shreya Singhal v. Union of India.

**Q10 (Hard).** The IT Act does NOT apply to which of these?
- A) An email contract  B) A will  C) A digital invoice  D) An e-tender
- **Answer: B.** Wills, trusts, powers of attorney and sale deeds of property are excluded.

## Sources
- The Information Technology Act, 2000 (India Code): https://www.indiacode.nic.in/handle/123456789/1999
- CERT-In: https://www.cert-in.org.in/
- Shreya Singhal v. Union of India (2015), Supreme Court of India.
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('cyber-security', 'security', 'Cyber security: exam notes', $n$> **Exam focus:** About **6 to 7 of the 100 questions** come from cyber security, and the number **doubled in 2024**. Most asked: **types of malware**, **names of attacks** (phishing, pharming, DDoS, man-in-the-middle), **types of hackers**, **encryption keys**, **firewall and antivirus**, and **cybercrime terms**.

## 1. Understand the topic
**Cyber security** is the protection of computers, networks, programs and data from attack, damage and unauthorised access. Every security measure aims at one or more goals of the **CIA triad**:

```
          Confidentiality
            /          \
     Integrity ------ Availability
```

- **Confidentiality**: only allowed people can see the information (passwords, encryption, access control).
- **Integrity**: data is not changed wrongly; you can trust it is complete and correct (hashing, digital signatures, checksums).
- **Availability**: data and services work when needed (backups, UPS, redundancy, DDoS protection).

Three more words describe risk:
- **Vulnerability**: a weakness in software, hardware or practice, such as an unpatched bug or a weak password.
- **Threat**: anything that could use the weakness to do harm (a hacker, malware, a flood).
- **Exploit**: the piece of code or method that actually uses a vulnerability. A **patch** (software update) repairs the weakness. A **zero-day** is a weakness attacked before any patch exists.

## 2. Malware (malicious software)
| Malware | How it behaves |
| --- | --- |
| **Virus** | Attaches itself to a host file or program; spreads when that file is run or shared |
| **Worm** | Copies itself across a network **by itself**, without a host file |
| **Trojan horse** | Pretends to be a useful program but does harm in the background |
| **Ransomware** | **Locks or encrypts files** and demands money (ransom) to unlock them. Examples: WannaCry (2017), Petya |
| **Spyware** | Secretly watches what the user does and sends it out |
| **Keylogger** | **Records every key pressed**, stealing passwords and card numbers |
| **Adware** | Shows unwanted adverts |
| **Rootkit** | Hides deep in the system and gives the attacker hidden control |
| **Backdoor** | A secret way in that skips normal login |
| **Logic bomb** | Malicious code that runs when a condition is met (a date, an event) |
| **Bot / zombie** | An infected computer controlled from far away; many together form a **botnet** |
| **Scareware** | Fake warnings ("Your PC is infected!") that push you to buy or install something |

Signs of infection: a slow computer, pop-ups, programs that open by themselves, missing or renamed files, a changed browser home page.

> **Trap:** A **virus needs a host file**; a **worm does not**. A **Trojan** does not copy itself at all, it tricks the user into installing it.

## 3. Attacks on people (social engineering)
**Social engineering** gets secret information by **tricking people**, not by breaking software.
| Attack | What happens |
| --- | --- |
| **Phishing** | Fake emails or websites that look real (your bank, a courier) to steal passwords or card details |
| **Spear phishing** | Phishing aimed at one chosen person or company |
| **Whaling** | Phishing aimed at senior officials ("big fish") |
| **Vishing** | Voice phishing, by phone call |
| **Smishing** | SMS phishing, by text message |
| **Pharming** | DNS or the hosts file is changed so that even a **correctly typed address** opens a fake site |
| **Pretexting** | The attacker invents a story ("I am from your bank's KYC team") |
| **Baiting** | A free gift or an infected pen drive left for someone to use |
| **Shoulder surfing** | Watching someone type a PIN or password |
| **Dumpster diving** | Searching thrown-away papers for information |
| **Tailgating** | Following an authorised person through a secure door |

## 4. Attacks on networks and systems
| Attack | What happens |
| --- | --- |
| **DoS** (Denial of Service) | One source floods a server so real users cannot reach it |
| **DDoS** (Distributed Denial of Service) | **Many computers (a botnet) flood one target together** |
| **Man-in-the-middle (MITM)** | The attacker secretly sits between two users and reads or changes their messages; also called eavesdropping |
| **Session hijacking** | The attacker steals a session cookie and takes over a logged-in session |
| **Spoofing** | Faking an identity: IP spoofing, email spoofing, caller-ID spoofing |
| **Sniffing** | Capturing data packets on a network to read them |
| **Brute force** | Trying every possible password |
| **Dictionary attack** | Trying common words as passwords |
| **SQL injection** | Typing database commands into a website form to read or change its data |
| **Cross-site scripting (XSS)** | Injecting a harmful script into a web page that other users open |
| **Teardrop attack** | Sending **overlapping or broken IP fragments** so the target cannot rebuild them and crashes |
| **Ping of death** | Sending an oversized ping packet to crash a system |
| **Smurf attack** | Flooding a target with ping replies using its spoofed address |
| **Cryptojacking** | Secretly using someone's computer to mine cryptocurrency |

## 5. Hackers and cyber criminals
| Type | Who they are |
| --- | --- |
| **White hat (ethical hacker)** | Tests systems **with permission** to find and fix weaknesses |
| **Black hat** | Breaks in illegally to steal money or data or cause damage |
| **Grey hat** | Breaks in without permission but without bad intent, then often reports the weakness |
| **Script kiddie** | Unskilled; uses ready-made tools written by others |
| **Hacktivist** | Attacks for a **political or social cause** |
| **State-sponsored hacker** | Works for a government to spy, attack other countries or defend its own |
| **Insider** | An employee or trusted person who misuses access |
| **Cyber terrorist** | Attacks systems to cause fear or damage to a nation |

## 6. Cybercrime terms
- **Hacking**: entering a computer or data without permission (IT Act Section 66).
- **Identity theft**: using someone's password, Aadhaar or other identity data (Section 66C).
- **Cyber stalking**: using the internet to follow, threaten or frighten a person repeatedly.
- **Cyber bullying**: harassing, insulting or humiliating someone online.
- **Cyber defamation**: publishing false, harmful content about a person online.
- **Spamming**: sending the same unwanted message to a very large number of people.
- **Piracy**: copying or sharing paid software, films or music without permission; it breaks copyright law.
- **Plagiarism**: presenting someone else's work as your own.
- **Salami attack**: stealing tiny amounts from many accounts so no one notices.
- **Data diddling**: changing data just before or while it is entered.
- **Email bombing**: sending a huge number of emails to crash an inbox.
- **Cyber squatting**: registering a domain name similar to a famous brand to profit from it.

## 7. Protection
- **Antivirus**: finds and removes malware. It needs **regular updates** (virus definitions) to know new threats. Examples: Quick Heal (Indian), Norton, McAfee, Kaspersky, Windows Defender (Microsoft Defender).
- **Firewall**: guards a network by **allowing or blocking traffic according to rules**. It can be software (Windows Firewall) or a hardware device.
- **Encryption**: changing readable data (**plaintext**) into a secret form (**ciphertext**) with a key; **decryption** changes it back.
- **Backup**: copies of important files kept elsewhere so they can be restored, especially after ransomware. Keep at least one copy away from the computer.
- **Patching and updates**: close known weaknesses.
- **Strong passwords**: at least 8 to 12 characters mixing capitals, small letters, numbers and symbols; a different password for every account.
- **Two-factor / multi-factor authentication (2FA/MFA)**: two of the three factors: something you **know** (password, PIN), something you **have** (phone, OTP, card), something you **are** (fingerprint, face, iris).
- **OTP**: One Time Password, valid once and for a short time. Never share an OTP, PIN or CVV.
- **CAPTCHA**: a test that tells humans and bots apart.
- **VPN** (Virtual Private Network): an encrypted tunnel over the internet, useful on public Wi-Fi.
- **HTTPS** and the **padlock** in the address bar show an encrypted (SSL/TLS) connection.
- **IDS / IPS**: Intrusion Detection System warns about attacks; Intrusion Prevention System also blocks them.
- **Honeypot**: a decoy system set up to attract and study attackers.
- **Sandbox**: an isolated space where a suspicious program can run safely.

## 8. Encryption and keys
| Symmetric encryption | Asymmetric (public key) encryption |
| --- | --- |
| **One shared secret key** locks and unlocks | A **key pair**: a **public key** (shared with all) and a **private key** (kept secret) |
| Fast; used for bulk data | Slower; used for key exchange and signatures |
| Examples: **AES**, DES, 3DES | Examples: **RSA**, ECC, Diffie–Hellman |

- A message locked with your **public key** can be opened **only with your private key**.
- A **digital signature** is made with the sender's **private key** and checked with the sender's **public key**. It proves who sent the data and that it was not changed (authentication and integrity, plus non-repudiation).
- A **hash** (MD5, SHA-1, SHA-256) is a fixed-length fingerprint of data; any change gives a different hash. It cannot be reversed.
- A **digital certificate** links a public key to its owner and is issued by a **Certifying Authority (CA)**.

## 9. Indian bodies to know
- **CERT-In** (Indian Computer Emergency Response Team, under MeitY, set up 2004): national agency for responding to cyber incidents.
- **I4C** (Indian Cyber Crime Coordination Centre, under the Ministry of Home Affairs).
- **National cybercrime helpline: 1930**; reporting portal **cybercrime.gov.in**.
- **NCIIPC** protects critical information infrastructure (power, banking, telecom).
- **Cyber Swachhta Kendra**: free botnet cleaning and malware analysis centre run by CERT-In.

## 10. Asked in past papers
- A fake website that looks like your bank is a **phishing site**.
- Hackers who steal money are **black hat**; ethical testers with permission are **white hat**.
- **OTP** = One Time Password.
- A **firewall** allows or blocks traffic by rules.
- Changing data into a secret form is **encryption**; turning it back is decryption.
- Copying files elsewhere to restore them later is a **backup**.
- Sending the same unwanted message to very many people is **spamming**.
- **Ransomware** locks files and asks for money; a **keylogger** records key presses.
- **Antivirus** finds and removes harmful software.
- False, hurtful posts about a person are **cyber defamation**; repeated online threats are **cyberstalking**.
- Tricking people for secrets is **social engineering**.
- A message locked with your public key opens with **your private key**.
- A group of infected computers controlled remotely is a **botnet**; DDoS = **Distributed Denial of Service**.
- Entering a system without permission is **hacking**; copying paid software or films is **piracy**.
- A hacker with a political or social cause is a **hacktivist**; one working for a government is **state-sponsored**.
- A **worm** spreads by itself without a host file.
- **Confidentiality** = only allowed people can see information.
- Someone secretly reading and changing messages between two users is a **man-in-the-middle** attack.
- A correctly typed address opening a fake site is **pharming**.
- Code that uses a software weakness is an **exploit**.
- Overlapping IP fragments that crash a computer are a **teardrop** attack.

## 11. Easily confused
| These | The deciding difference |
| --- | --- |
| **Virus vs worm** | Needs a host file vs spreads by itself |
| **Worm vs Trojan** | Self-copying vs disguised as a useful program, no self-copying |
| **Phishing vs pharming** | Tricks you into clicking a fake link vs redirects even a correct address (DNS poisoning) |
| **Vishing vs smishing** | Phone call vs SMS |
| **DoS vs DDoS** | One attacking source vs many (a botnet) |
| **Spyware vs keylogger** | Watches activity in general vs records key presses |
| **Authentication vs authorisation** | Who you are vs what you are allowed to do |
| **Symmetric vs asymmetric** | One shared key vs public–private key pair |
| **Encryption vs hashing** | Reversible with a key vs one-way fingerprint |
| **IDS vs IPS** | Detects and alerts vs detects and blocks |
| **Firewall vs antivirus** | Filters network traffic vs finds malware in files |
| **Black vs white vs grey hat** | Illegal for gain vs with permission vs without permission but not malicious |

> **Trap:** In a **digital signature** the sender signs with **their own private key**. In **encryption for privacy** the sender locks with the **receiver's public key**.

## 12. Memory aids
- **CIA** = **C**an only see (confidential), **I**s not changed (integrity), **A**lways there (availability).
- **V-S-P**: **V**ishing = **V**oice, **S**mishing = **S**MS, **Ph**ishing = email/web ("fishing" for passwords).
- **Worm walks alone**; **virus needs a vehicle (host)**.
- **Ransom = money**: ransomware wants payment.
- **Know – Have – Are** are the three authentication factors.

## 13. One-minute revision
1. CIA triad: Confidentiality, Integrity, Availability.
2. Virus needs a host; worm spreads alone; Trojan disguises itself.
3. Ransomware encrypts files for money; keylogger records keys.
4. Phishing = fake email/site; vishing = call; smishing = SMS; pharming = DNS redirect.
5. DDoS uses a botnet to flood a target.
6. Firewall filters traffic; antivirus removes malware and needs updates.
7. Public key locks, private key unlocks; signatures use the sender's private key.
8. AES symmetric; RSA asymmetric; SHA/MD5 are hashes.
9. White hat = ethical with permission; hacktivist = political cause.
10. CERT-In handles cyber incidents; helpline 1930; cybercrime.gov.in.

## 14. Practice questions
**Q1 (Easy).** Which malware spreads across a network by itself without a host file?
- A) Virus  B) Worm  C) Trojan  D) Adware
- **Answer: B.** A virus needs a host file.

**Q2 (Easy).** Fraud by SMS asking for an OTP is called:
- A) Vishing  B) Phishing  C) Smishing  D) Pharming
- **Answer: C.** Vishing is by phone call.

**Q3 (Easy).** Which device or program allows or blocks network traffic by rules?
- A) Antivirus  B) Firewall  C) Router table  D) Proxy cache
- **Answer: B.** Antivirus scans files for malware.

**Q4 (Medium).** Which part of the CIA triad is broken when a hacker changes marks stored in a database?
- A) Confidentiality  B) Integrity  C) Availability  D) Authentication
- **Answer: B.** Integrity means data is not changed wrongly.

**Q5 (Medium).** A message is encrypted with Ravi's public key. Which key can decrypt it?
- A) Ravi's public key  B) The sender's private key  C) Ravi's private key  D) Any public key
- **Answer: C.** Only the matching private key opens it.

**Q6 (Medium).** Thousands of infected computers flood a website at the same moment. This is:
- A) DoS  B) DDoS  C) Phishing  D) Spoofing
- **Answer: B.** Many sources together make it distributed.

**Q7 (Medium).** Which is an example of asymmetric encryption?
- A) AES  B) DES  C) RSA  D) 3DES
- **Answer: C.** AES, DES and 3DES use one shared key.

**Q8 (Medium).** A hacker who attacks government sites to protest a law is a:
- A) Script kiddie  B) Hacktivist  C) White hat  D) Insider
- **Answer: B.** Hacktivists attack for a political or social cause.

**Q9 (Hard).** A user types the correct bank address but reaches a fake site because DNS was poisoned. This is:
- A) Phishing  B) Pharming  C) Sniffing  D) Spear phishing
- **Answer: B.** Phishing needs the user to click a fake link.

**Q10 (Hard).** Which statement about a digital signature is correct?
- A) It is made with the receiver's public key  B) It hides the message from everyone  C) It is made with the sender's private key and checked with the sender's public key  D) It needs no keys
- **Answer: C.** It proves the sender and that the data was not changed.

## Sources
- DGT COPA CTS 3.0 (cyber security scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- CERT-In: https://www.cert-in.org.in
- National Cyber Crime Reporting Portal: https://cybercrime.gov.in
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('ecommerce', 'basics', 'E-commerce: exam notes', $n$## Concept explanation
**E-commerce** is buying and selling goods or services over electronic networks, mainly the Internet.

```
 Browse -> Cart -> Checkout -> Payment gateway -> Order processing -> Delivery
```

## Important definitions
- **Payment gateway**: service that securely passes payment details for authorisation.
- **Authorisation**: the bank approving a payment.
- **Chargeback**: reversal of a card payment after a dispute.
- **UPI**: instant bank transfer system run by **NPCI**.

## Important facts for the exam
| Type | Between | Example |
| --- | --- | --- |
| B2B | business to business | wholesale portal |
| B2C | business to consumer | online store |
| C2C | consumer to consumer | used goods site |
| C2B | consumer to business | freelancer offering work |
| G2C | government to citizen | online certificate |

- Payment methods: cards, net banking, UPI, wallets, cash on delivery.

## Comparisons and differences
| Debit card | Credit card |
| --- | --- |
| Money leaves your account | Borrowed, paid later |

| E-commerce | M-commerce |
| --- | --- |
| Any electronic means | Through mobile devices |

## Practical example
You order a book, pay by UPI and receive an order number. The seller confirms, packs and ships it, and you track the parcel.

## Important exam points
- Advantages: open all day, wide reach, lower shop costs.
- Limitations: cannot touch goods, delivery delay, fraud risk.
- Pay only on sites with **HTTPS**, and check the address.

## Commonly confused
- **Payment gateway vs bank**: the gateway carries the request; the bank approves it.
- **Refund vs chargeback**: from the seller versus forced through the card issuer.

## Quick revision
1. B2B, B2C, C2C, C2B.
2. Gateway secures payment.
3. UPI is run by NPCI.
4. Chargeback reverses a card payment.
5. OTP adds a second check.

## Practice questions
**Q1 (Easy).** An online store selling to the public is:
- A) G2G  B) C2C  C) B2C  D) B2B
- **Answer: C.**

**Q2 (Easy).** Which organisation runs UPI?
- A) SEBI  B) ISRO  C) TRAI  D) NPCI
- **Answer: D.**

**Q3 (Medium).** Selling your old phone to another person online is:
- A) G2C  B) C2C  C) B2B  D) B2C
- **Answer: B.**

**Q4 (Medium).** A forced reversal of a card payment after a dispute is a:
- A) chargeback  B) cashback  C) gateway  D) checkout
- **Answer: A.**

**Q5 (Medium).** Which passes card details securely for approval?
- A) Payment gateway  B) Shopping cart image  C) Search engine  D) Web browser history
- **Answer: A.**

**Q6 (Hard).** A company buying raw material from another through a portal is:
- A) C2B  B) B2C  C) B2B  D) C2C
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, page 33 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- NPCI: https://www.npci.org.in/$n$),
    ('general-knowledge', 'india', 'India: polity, economy and science: exam notes', $n$> **Exam focus:** About **4 or 5 of the 100 questions** are general knowledge about India. The 2022 and 2024 papers asked **history dates and people**, **classical dances and artists**, **ISRO and its rockets**, **government schemes**, **national monuments** and **important days**. The Constitution, Parliament and the economy are steady favourites in every state exam.

## 1. Understand the topic
General knowledge questions are one-line facts: a date, a person, a place or a number. You cannot work them out, so the way to score is **many short reviews** of the same facts. This note groups the facts the way examiners ask them:

```
 Constitution and Parliament → History → Culture and days
 → Science and space → Economy and schemes → National symbols
```

Read one group a day, then test yourself with the practice questions at the end.

## 2. The Constitution in short
| Fact | Detail |
| --- | --- |
| Constituent Assembly first met | 9 December 1946 |
| President of the Assembly | Dr Rajendra Prasad |
| Chairman, Drafting Committee | Dr B. R. Ambedkar |
| Adopted | **26 November 1949** (Constitution Day) |
| Came into force | **26 January 1950** (Republic Day) |
| Time taken | 2 years, 11 months, 18 days |
| At the start | 395 articles, 22 parts, 8 schedules |
| Today | 12 schedules; about 470 articles |
| Preamble opens with | "We, the people of India" |

- The Preamble calls India a **Sovereign, Socialist, Secular, Democratic Republic**. The words **socialist, secular** and **integrity** were added by the **42nd Amendment (1976)**.
- **Fundamental Rights**: Part III, Articles 12 to 35. Courts can enforce them.
- **Directive Principles of State Policy**: Part IV, Articles 36 to 51. They guide the government; courts cannot enforce them.
- **Fundamental Duties**: Part IVA, Article **51A**, added by the 42nd Amendment on the advice of the Swaran Singh Committee. There are **11** duties; the 11th (parents to give children aged 6 to 14 a chance to study) came with the 86th Amendment (2002).

> **Trap:** The Constitution was **adopted** in **1949** and came **into force** in **1950**. "Adopted" and "enforced" questions have different answers.

## 3. Articles that are asked again and again
| Article | What it says |
| --- | --- |
| 14 | Equality before law |
| 15 | No discrimination by religion, race, caste, sex or place of birth |
| 16 | Equal opportunity in government jobs |
| 17 | Untouchability abolished |
| 19 | Six freedoms (speech, assembly, association, movement, residence, profession) |
| 21 | Protection of life and personal liberty |
| 21A | Free and compulsory education, ages 6 to 14 (86th Amendment, 2002) |
| 24 | No child below 14 in factories or mines |
| 32 | Right to constitutional remedies ("heart and soul", said Ambedkar) |
| 40 | Village panchayats |
| 44 | Uniform civil code |
| 51A | Fundamental Duties |
| 72 | President's power to pardon |
| 76 | Attorney General |
| 110 | Money Bill |
| 112 | Annual financial statement (the Budget) |
| 123 | Ordinances by the President |
| 148 | Comptroller and Auditor General (CAG) |
| 280 | Finance Commission |
| 324 | Election Commission |
| 343 | Hindi in Devanagari is the official language of the Union |
| 352 / 356 / 360 | National emergency / President's rule in a state / Financial emergency |
| 368 | Amending the Constitution |

## 4. Parliament, President and courts
| Post or house | Key numbers |
| --- | --- |
| Lok Sabha | Lower house, directly elected; 543 elected seats; minimum age **25**; term 5 years, can be dissolved |
| Rajya Sabha | Upper house; up to 250 members (12 nominated by the President); minimum age **30**; permanent, one third retire every 2 years |
| President | Minimum age **35**; elected by MPs and MLAs; term 5 years |
| Vice-President | Chairs the Rajya Sabha |
| Speaker | Chairs the Lok Sabha |
| Supreme Court judges | Retire at **65** |
| High Court judges | Retire at **62** |
| Voting age | **18** (61st Amendment, 1988; earlier 21) |

- First general election: **1951-52**.
- First President: **Dr Rajendra Prasad**. First Prime Minister: **Jawaharlal Nehru**. First woman Prime Minister: **Indira Gandhi**. First woman President: **Pratibha Patil**.
- A **Money Bill** can start only in the Lok Sabha; the Rajya Sabha can hold it for at most **14 days**.

## 5. History: the dates that are asked
**Ancient and medieval**
| Event | Year |
| --- | --- |
| First Battle of Tarain: Prithviraj Chauhan defeats Muhammad Ghori | **1191** |
| Second Battle of Tarain: Ghori defeats Prithviraj | **1192** |
| First Battle of Panipat: Babur defeats Ibrahim Lodi (Mughal rule begins) | 1526 |
| Second Battle of Panipat: Akbar's army defeats Hemu | 1556 |
| Third Battle of Panipat: Ahmad Shah Abdali defeats the Marathas | 1761 |
| Battle of Plassey: the East India Company defeats Siraj-ud-Daulah | 1757 |
| Battle of Buxar | 1764 |

**Freedom movement**
| Event | Date |
| --- | --- |
| Revolt of 1857 begins at Meerut | 10 May 1857 |
| Indian National Congress founded in Bombay (A. O. Hume; first president W. C. Bonnerjee) | 1885 |
| Partition of Bengal | 1905 |
| Gandhi returns from South Africa (Pravasi Bharatiya Divas) | 9 January 1915 |
| Champaran Satyagraha, Gandhi's first in India | 1917 |
| Jallianwala Bagh massacre, Amritsar | 13 April 1919 |
| Non-Cooperation Movement | 1920-22 |
| Chauri Chaura incident; movement called off | February 1922 |
| Gandhi tried at Ahmedabad by Judge **C. N. Broomfield**; six years for sedition | March 1922 |
| Dandi (Salt) March | 12 March to 6 April 1930 |
| Quit India Movement ("Do or Die") | 8 August 1942 |
| Independence | 15 August 1947 |

## 6. Culture and important days
**Classical dances and their states**
| Dance | State | Famous artist |
| --- | --- | --- |
| Bharatanatyam | Tamil Nadu | Rukmini Devi Arundale |
| Kathak | North India (Uttar Pradesh) | Pandit Birju Maharaj |
| Kathakali | Kerala | (dance-drama with painted faces) |
| Mohiniyattam | Kerala | (graceful solo dance by women) |
| Kuchipudi | Andhra Pradesh | Yamini Krishnamurthy |
| **Odissi** | **Odisha** | **Guru Kelucharan Mohapatra**, Sonal Mansingh |
| Manipuri | Manipur | (themes of Radha and Krishna) |
| Sattriya | Assam | (from Vaishnav monasteries) |

**Days to remember**
| Date | Day |
| --- | --- |
| 9 January | Pravasi Bharatiya Divas |
| **10 January** | **World Hindi Day** |
| 12 January | National Youth Day (Swami Vivekananda) |
| 21 February | International Mother Language Day |
| 28 February | National Science Day (Raman effect, 1928) |
| 5 June | World Environment Day |
| 21 June | International Day of Yoga |
| 23 August | National Space Day (Chandrayaan-3 landing) |
| 29 August | National Sports Day (Major Dhyan Chand) |
| 5 September | Teachers' Day (Dr S. Radhakrishnan) |
| **14 September** | **Hindi Diwas** |
| 15 September | Engineers' Day (M. Visvesvaraya) |
| 31 October | National Unity Day (Sardar Patel) |
| 14 November | Children's Day (Nehru) |
| 26 November | Constitution Day |
| 22 December | National Mathematics Day (Ramanujan) |

> **Trap:** **World** Hindi Day is **10 January**; **Hindi Diwas** in India is **14 September**. Both are asked.

## 7. Science, space and defence
- **ISRO** was set up on **15 August 1969**; its headquarters is in **Bengaluru**. **Dr Vikram Sarabhai** is called the father of India's space programme.
- Rockets are launched from the **Satish Dhawan Space Centre, Sriharikota** (Andhra Pradesh).
- **PSLV** (Polar Satellite Launch Vehicle), **GSLV** and **LVM3** are ISRO's launch vehicles.

| Mission | Fact |
| --- | --- |
| Aryabhata | India's first satellite, 19 April 1975 (launched by the Soviet Union) |
| Chandrayaan-1 | 2008; helped find water on the Moon |
| Mangalyaan (Mars Orbiter Mission) | Launched November 2013; reached Mars orbit on 24 September 2014, on the first attempt |
| Chandrayaan-3 | Landed near the Moon's south pole on **23 August 2023**; lander Vikram, rover Pragyan |
| Aditya-L1 | India's first mission to study the Sun, launched 2 September 2023 |
| Gaganyaan | India's human space flight programme |

- The **National War Memorial** is in **New Delhi**, near India Gate; it opened on **25 February 2019**.
- **Dr A. P. J. Abdul Kalam** is called the Missile Man of India.

## 8. Economy and government schemes
| Body or event | Fact |
| --- | --- |
| Reserve Bank of India | Set up **1 April 1935**; nationalised 1949; headquarters Mumbai; runs **monetary policy** |
| Planning Commission → NITI Aayog | NITI Aayog replaced it on **1 January 2015** |
| GST | Started **1 July 2017** (101st Amendment) |
| Demonetisation of ₹500 and ₹1000 notes | 8 November 2016 |
| UPI | Launched 2016 by NPCI |

| Scheme | Purpose |
| --- | --- |
| **Jal Jeevan Mission** (15 August 2019) | **Tap water** to every rural home: "Har Ghar Jal" |
| Pradhan Mantri Jan Dhan Yojana (2014) | A bank account for every household |
| Swachh Bharat Mission (2 October 2014) | Cleanliness and toilets |
| Digital India (1 July 2015) | Online services and connectivity |
| Ayushman Bharat PM-JAY (2018) | Health cover up to ₹5 lakh a family a year |
| PM-KISAN (2019) | ₹6,000 a year to farmer families, in three instalments |
| Skill India (15 July 2015) | Training for jobs; 15 July is World Youth Skills Day |

- **Fiscal policy** (taxes and spending) is the government's job; **monetary policy** (interest rates, money supply) is the RBI's.

## 9. National symbols
| Symbol | What it is |
| --- | --- |
| National animal | Tiger |
| National bird | Peacock |
| National flower | Lotus |
| National tree | Banyan |
| National river | Ganga |
| National aquatic animal | Ganges river dolphin |
| National heritage animal | Elephant |
| National anthem | Jana Gana Mana by Rabindranath Tagore; adopted 24 January 1950; about 52 seconds |
| National song | Vande Mataram by Bankim Chandra Chattopadhyay |
| State emblem | From the Lion Capital of Ashoka at **Sarnath**; motto "Satyameva Jayate" from the Mundaka Upanishad |
| National calendar | Saka calendar |

## 10. Asked in past papers
- **World Hindi Day** is on **10 January**.
- **Jal Jeevan Mission** (15 August 2019) aims to bring **tap water** to every rural home.
- **Guru Kelucharan Mohapatra** is famous for **Odissi**.
- **Prithviraj Chauhan** defeated **Muhammad Ghori** in the First Battle of Tarain in **1191**.
- **PSLV** is a launch vehicle of **ISRO**.
- The **National War Memorial** is in **New Delhi**.
- The judge at Gandhi's 1922 trial in Ahmedabad was **C. N. Broomfield**.

## 11. Easily confused
| These | The deciding difference |
| --- | --- |
| **26 Nov 1949 vs 26 Jan 1950** | Constitution adopted vs came into force |
| **Fundamental Rights vs Directive Principles** | Part III, enforceable vs Part IV, only guidance |
| **Article 21 vs 21A** | Life and liberty vs education for ages 6 to 14 |
| **Lok Sabha vs Rajya Sabha age** | 25 vs 30 |
| **Tarain 1191 vs 1192** | Prithviraj won the first vs Ghori won the second |
| **Panipat 1526 / 1556 / 1761** | Babur vs Lodi / Akbar vs Hemu / Abdali vs Marathas |
| **World Hindi Day vs Hindi Diwas** | 10 January vs 14 September |
| **PSLV vs GSLV** | Polar orbits, smaller loads vs geosynchronous orbits, heavier loads |
| **Fiscal vs monetary policy** | Government vs RBI |
| **National song vs anthem** | Vande Mataram vs Jana Gana Mana |
| **Kathakali vs Mohiniyattam** | Both Kerala: dance-drama with painted faces vs graceful solo by women |

> **Trap:** Article **32** (remedies) is the "heart and soul", not Article 21. Article 21 is the most widely used right.

## 12. Memory aids
- **"14-17-21-32"**: equality, untouchability, life, remedies, in that order.
- **Tarain "91 Prithvi, 92 Ghori"**: the winner changes after one year.
- **Panipat "26, 56, 61"**: Babur, Akbar, Abdali.
- **Ages ladder 18-25-30-35**: vote, Lok Sabha, Rajya Sabha, President.
- **RBI 35, NITI 15, GST 17**: 1935, 2015, 2017.
- **"Hindi 10 world, 14 home"**: World Hindi Day 10 January, Hindi Diwas 14 September.

## 13. One-minute revision
1. Constitution adopted 26 November 1949, in force 26 January 1950; Ambedkar chaired the drafting committee.
2. Rights: Part III (Arts 12-35); Directive Principles: Part IV; Duties: Art 51A.
3. Art 14 equality, 17 untouchability, 21 life, 21A education, 32 remedies, 324 Election Commission.
4. Ages: vote 18, Lok Sabha 25, Rajya Sabha 30, President 35.
5. Tarain 1191 Prithviraj won; 1192 Ghori won.
6. Congress 1885; Jallianwala 1919; Dandi 1930; Quit India 1942.
7. Odissi: Kelucharan Mohapatra; Kathak: Birju Maharaj.
8. ISRO 1969, Bengaluru; PSLV is ISRO's; Chandrayaan-3 landed 23 August 2023.
9. RBI 1935; NITI Aayog 2015; GST 1 July 2017; Jal Jeevan Mission = tap water.
10. National War Memorial: New Delhi, 2019.

## 14. Practice questions
**Q1 (Easy).** On which date is World Hindi Day celebrated?
- A) 14 September  B) 21 February  C) 10 January  D) 26 January
- **Answer: C.** 14 September is Hindi Diwas.

**Q2 (Easy).** Which article of the Constitution abolishes untouchability?
- A) 14  B) 17  C) 21  D) 32
- **Answer: B.**

**Q3 (Easy).** PSLV is a launch vehicle of:
- A) DRDO  B) HAL  C) ISRO  D) BARC
- **Answer: C.**

**Q4 (Medium).** Guru Kelucharan Mohapatra is associated with:
- A) Kathak  B) Odissi  C) Kathakali  D) Manipuri
- **Answer: B.**

**Q5 (Medium).** In which year did Prithviraj Chauhan defeat Muhammad Ghori?
- A) 1191  B) 1192  C) 1526  D) 1206
- **Answer: A.** Ghori won the second battle in 1192.

**Q6 (Medium).** The minimum age for a member of the Rajya Sabha is:
- A) 18  B) 25  C) 30  D) 35
- **Answer: C.**

**Q7 (Medium).** What does the Jal Jeevan Mission aim to provide to every rural home?
- A) Electricity  B) Tap water  C) Gas connection  D) Bank account
- **Answer: B.** Its slogan is Har Ghar Jal.

**Q8 (Medium).** Where is the National War Memorial?
- A) Mumbai  B) Pune  C) New Delhi  D) Dehradun
- **Answer: C.**

**Q9 (Hard).** Who was the judge at Mahatma Gandhi's trial in Ahmedabad in 1922?
- A) Reginald Dyer  B) C. N. Broomfield  C) Lord Irwin  D) Michael O'Dwyer
- **Answer: B.** He sentenced Gandhi to six years for sedition.

**Q10 (Hard).** Which amendment added the words "socialist" and "secular" to the Preamble?
- A) 42nd  B) 44th  C) 61st  D) 86th
- **Answer: A.** It was passed in 1976.

## Sources
- Constitution of India (Legislative Department): https://legislative.gov.in/constitution-of-india/
- Know India, national symbols: https://knowindia.india.gov.in/national-identity-elements/
- ISRO missions: https://www.isro.gov.in/
- Reserve Bank of India: https://www.rbi.org.in/ · Jal Jeevan Mission: https://jaljeevanmission.gov.in/
- Sangeet Natak Akademi (classical dances): https://sangeetnatak.gov.in/
- Facts asked in the MPESB COPA papers of 2022 and 2024. Exam scope: MPESB 2026 rulebook, general section (Class 10 level).$n$),
    ('general-knowledge', 'mp-history', 'Madhya Pradesh GK: exam notes', $n$> **Exam focus:** About **1 or 2 of the 100 questions** are about Madhya Pradesh, but they are easy marks for an MP candidate. The 2022 and 2024 papers asked **when the state was formed**, **where Khajuraho and Sanchi are**, **the state bird**, **the Narmada's source** and **culture centres in Bhopal**. Rivers, heritage sites, tiger reserves and freedom fighters are asked most.

## 1. Understand the topic
Madhya Pradesh is in the centre of India, so it is called the **"heart of India"**. Questions come from six areas:

```
 Formation and government → Geography and rivers → Heritage and religion
 → History and people → Wildlife → Economy, culture and schemes
```

Learn each fact together with its **district**: examiners often ask "in which district is...".

## 2. Formation and government
| Fact | Detail |
| --- | --- |
| Formed | **1 November 1956** (MP Foundation Day), with **Bhopal** as capital |
| Made from | Madhya Bharat, Vindhya Pradesh, Bhopal state and the Mahakoshal part of the old Madhya Pradesh |
| Chhattisgarh separated | **1 November 2000** |
| First Chief Minister | Pt. Ravishankar Shukla |
| First Governor | Dr B. Pattabhi Sitaramayya |
| High Court | **Jabalpur** (benches at Indore and Gwalior) |
| Area | About 3.08 lakh sq km; **second largest** state after Rajasthan |
| Districts / divisions | 55 / 10 |
| Vidhan Sabha seats | **230** |
| Lok Sabha / Rajya Sabha seats | **29 / 11** |

- **Indore** is the commercial capital and has topped the national cleanliness survey (Swachh Survekshan) many times.
- **Jabalpur** is called the Sanskardhani (cultural capital).
- Renamed places: Hoshangabad → **Narmadapuram** (2022); Habibganj station → **Rani Kamlapati** station (2021).

## 3. State symbols
| Symbol | What it is |
| --- | --- |
| State animal | **Barasingha** (swamp deer; saved in Kanha) |
| State bird | **Dudhraj**, the Indian **paradise flycatcher** |
| State tree | Banyan |
| State fish | Mahseer |
| State sport | Malkhamb |
| State song | "Mera Madhya Pradesh" |

- The state flower is given differently by different sources (Palash or white lily); check the latest government list if it is asked.

## 4. Geography and rivers
**Mountains and plateaus**
- The **Vindhya** range is in the north and the **Satpura** range in the south; the Narmada flows in the valley between them.
- **Dhupgarh** (about 1,350 m) at **Pachmarhi** is the highest peak. Pachmarhi is called the "Queen of Satpura".
- Plateaus: **Malwa** (west, black soil), **Bundelkhand** (north), **Baghelkhand** (east).

| River | Where it starts | Where it goes |
| --- | --- | --- |
| **Narmada** | **Amarkantak** (Anuppur district) | Flows **west** to the **Arabian Sea**; longest river of MP, its "lifeline" |
| Son | Amarkantak area | Flows north-east and joins the **Ganga** |
| Tapti (Tapi) | **Multai** (Betul) | Flows west to the Arabian Sea |
| Chambal | **Janapav** hills near Mhow (Indore) | Joins the **Yamuna** |
| Betwa | Near Bhopal (Raisen) | Joins the Yamuna |
| Kshipra | Near Indore | Flows past **Ujjain** |
| Mahi | Dhar | Flows west to the Gulf of Khambhat |

**Dams**
| Dam | River | Note |
| --- | --- | --- |
| Indira Sagar | Narmada | Khandwa; one of India's largest reservoirs |
| Omkareshwar | Narmada | Khandwa; also has a floating solar plant |
| Bargi | Narmada | Jabalpur |
| Gandhi Sagar | Chambal | Mandsaur |
| Tawa | Tawa | Narmadapuram |

> **Trap:** The **Narmada** and **Tapti** flow **west** to the Arabian Sea; most other rivers of MP flow north to the Yamuna or Ganga. The Son also starts near Amarkantak but goes the other way.

## 5. Heritage sites and places of faith
**UNESCO World Heritage Sites in MP (three)**
| Site | District | Known for |
| --- | --- | --- |
| **Khajuraho** group of temples | **Chhatarpur** | Temples built by the **Chandela** kings (about 950-1050 AD); listed 1986 |
| **Sanchi** Buddhist monuments | **Raisen** | The **Great Stupa**, started by **Emperor Ashoka**; listed 1989 |
| **Bhimbetka** rock shelters | Raisen | Stone Age cave paintings; listed 2003 |

- **Gwalior** was named a UNESCO **City of Music** in 2023 (home of Tansen).

**Other famous places**
| Place | Why it is famous |
| --- | --- |
| Ujjain | **Mahakaleshwar** Jyotirlinga; **Simhastha** (Kumbh) on the Kshipra every 12 years; Kalidasa |
| Omkareshwar (Khandwa) | Jyotirlinga on an island in the Narmada; Statue of Oneness of Adi Shankaracharya |
| Mandu (Dhar) | Jahaz Mahal; story of Baz Bahadur and Rani Roopmati |
| Maheshwar | Ahilyabai Holkar's capital; Maheshwari sarees |
| Chanderi (Ashoknagar) | Chanderi sarees |
| Orchha (Niwari) | Bundela palaces and Ram Raja temple |
| Bhojpur (Raisen) | Huge Shiva temple of Raja Bhoj |
| Gwalior Fort | Called "the pearl among the fortresses of India" |

## 6. History and people
| Person or event | Fact |
| --- | --- |
| Avanti (Ujjain) | One of the 16 Mahajanapadas; Ashoka was governor here |
| Raja Bhoj | Paramara king of Malwa (Dhar); Bhopal's name is linked to him |
| **Rani Durgavati** | Gond queen of Garha-Mandla; died fighting Akbar's army in **1564** |
| Ahilyabai Holkar | Ruler of Indore (Holkar state), famous for temples and ghats |
| **Rani Laxmibai** of Jhansi | Died fighting at **Gwalior** on 18 June 1858 |
| **Tatya Tope** | Hanged at **Shivpuri** in 1859 |
| **Chandrashekhar Azad** | Born at Bhabhra, now **Chandrashekhar Azad Nagar** (Alirajpur), in 1906 |
| Tantya Bhil | Tribal hero of Nimar, called "Indian Robin Hood" |
| Tansen | Singer at Akbar's court; his tomb is at Gwalior; Tansen Samaroh held there |
| Lata Mangeshkar | Born in **Indore** (1929) |
| **Bhopal gas tragedy** | Night of **2-3 December 1984**; methyl isocyanate (MIC) gas leaked from the Union Carbide plant |

## 7. Wildlife
- MP is called the **Tiger State of India**; it had the most tigers in the 2022 count (785).
- **9 tiger reserves**: Kanha, Pench, Bandhavgarh, Panna, Satpura, Sanjay-Dubri, Veerangana Durgavati (2023), Ratapani (2024) and **Madhav** (2025, the ninth).

| Park | Known for |
| --- | --- |
| **Kanha** (Mandla, Balaghat) | Barasingha; said to have inspired *The Jungle Book* |
| **Bandhavgarh** (Umaria) | Very high density of tigers |
| Pench (Seoni, Chhindwara) | Also linked to *The Jungle Book* |
| **Kuno** (Sheopur) | **Cheetahs** brought from Namibia on 17 September 2022 |
| Van Vihar | National park inside Bhopal city |

## 8. Economy, culture and schemes
| Item | Fact |
| --- | --- |
| **Panna** | India's only working **diamond** mine (Majhgawan, NMDC) |
| **Malanjkhand** (Balaghat) | **Copper**; Balaghat also has manganese |
| Singrauli | Coal and power; the "energy capital" |
| Dewas | **Bank Note Press** |
| Narmadapuram | **Security Paper Mill** |
| Soybean | MP is the top producer: the "Soya State" |

**Culture**
- **Bharat Bhavan** (1982) and the **Dhrupad Kendra** are in **Bhopal**. Dhrupad is one of the oldest styles of Hindustani classical singing.
- **Khajuraho Dance Festival** (February), **Tansen Samaroh** (Gwalior), **Kalidas Samaroh** (Ujjain).
- **Bhil** is the largest tribe and **Gond** the second; MP has the largest tribal population of any state. **Bhagoria** is a Bhil festival of Jhabua and Alirajpur. Gond painting is a famous art form.

**Schemes**
- **Ladli Laxmi Yojana** (2007): support for girl children from birth to education.
- **Ladli Behna Yojana** (2023): monthly help to eligible women. The amount has changed over time; check it before the exam.

## 9. Asked in past papers
- Madhya Pradesh was formed in **1956** with **Bhopal** as its capital.
- The **Khajuraho** temples are in **Chhatarpur** district.
- The **Dhrupad Kendra** is in **Bhopal**.
- The state bird is the **paradise flycatcher** (Dudhraj).
- **Sanchi** has the **Great Stupa**, a World Heritage Site.
- The **Narmada** starts at **Amarkantak** and flows west to the Arabian Sea.

## 10. Easily confused
| These | The deciding difference |
| --- | --- |
| **1956 vs 2000** | MP formed vs Chhattisgarh separated (both on 1 November) |
| **Bhopal vs Jabalpur** | Capital vs High Court |
| **Narmada vs Son** | Both near Amarkantak: west to the Arabian Sea vs north-east to the Ganga |
| **Narmada vs Tapti source** | Amarkantak vs Multai |
| **Chambal source** | Janapav (near Mhow), joins the Yamuna |
| **Khajuraho vs Sanchi vs Bhimbetka** | Chandela temples (Chhatarpur) vs Ashoka's stupa (Raisen) vs Stone Age paintings (Raisen) |
| **Barasingha vs Dudhraj** | State animal vs state bird |
| **Kanha vs Kuno** | Barasingha and tigers vs cheetahs |
| **Ladli Laxmi vs Ladli Behna** | Girls (2007) vs women (2023) |
| **Laxmibai vs Durgavati** | Died at Gwalior in 1858 vs Gond queen who died fighting Akbar's army in 1564 |

> **Trap:** Khajuraho is in **Chhatarpur**, not Panna or Tikamgarh. Sanchi and Bhimbetka are both in **Raisen**.

## 11. Memory aids
- **"KSB"** = the three UNESCO sites: Khajuraho, Sanchi, Bhimbetka.
- **"230-29-11"**: Vidhan Sabha, Lok Sabha, Rajya Sabha seats.
- **"Narmada Never turns"**: it flows straight west from Amarkantak.
- **"Panna shines, Malanjkhand glows copper"**: Panna for diamonds, Malanjkhand for copper.
- **"Dudhraj flies, Barasingha runs"**: bird and animal.

## 12. One-minute revision
1. Formed 1 November 1956; Chhattisgarh out on 1 November 2000.
2. Capital Bhopal; High Court Jabalpur; 230 MLAs, 29 Lok Sabha, 11 Rajya Sabha.
3. Second largest state by area; 55 districts.
4. Narmada: Amarkantak, flows west; Tapti: Multai; Chambal: Janapav.
5. Highest peak Dhupgarh, Pachmarhi.
6. UNESCO: Khajuraho (Chhatarpur), Sanchi and Bhimbetka (Raisen).
7. State animal Barasingha; state bird Dudhraj (paradise flycatcher).
8. Tiger State; 9 tiger reserves; cheetahs at Kuno.
9. Panna diamonds; Malanjkhand copper; Dewas bank note press.
10. Dhrupad Kendra and Bharat Bhavan in Bhopal; Tansen Samaroh in Gwalior.

## 13. Practice questions
**Q1 (Easy).** In which year was Madhya Pradesh formed?
- A) 1947  B) 1950  C) 1956  D) 2000
- **Answer: C.** It was formed on 1 November 1956.

**Q2 (Easy).** Which is the state bird of Madhya Pradesh?
- A) Peacock  B) Paradise flycatcher  C) Great Indian bustard  D) Koel
- **Answer: B.** It is called Dudhraj.

**Q3 (Easy).** The Narmada river starts at:
- A) Multai  B) Janapav  C) Amarkantak  D) Pachmarhi
- **Answer: C.**

**Q4 (Medium).** In which district are the Khajuraho temples?
- A) Panna  B) Chhatarpur  C) Raisen  D) Tikamgarh
- **Answer: B.**

**Q5 (Medium).** The Dhrupad Kendra is in:
- A) Gwalior  B) Ujjain  C) Bhopal  D) Indore
- **Answer: C.**

**Q6 (Medium).** Where were cheetahs brought from Namibia released in 2022?
- A) Kanha  B) Kuno  C) Panna  D) Bandhavgarh
- **Answer: B.**

**Q7 (Medium).** Which place in MP has the Great Stupa?
- A) Sanchi  B) Mandu  C) Orchha  D) Maheshwar
- **Answer: A.** Emperor Ashoka started it.

**Q8 (Medium).** How many seats does the Madhya Pradesh Vidhan Sabha have?
- A) 200  B) 230  C) 243  D) 288
- **Answer: B.**

**Q9 (Hard).** Which Gond queen died fighting Akbar's army in 1564?
- A) Rani Avantibai  B) Rani Kamlapati  C) Rani Durgavati  D) Ahilyabai
- **Answer: C.** She ruled Garha-Mandla.

**Q10 (Hard).** India's only working diamond mine is in which district?
- A) Balaghat  B) Panna  C) Singrauli  D) Katni
- **Answer: B.** It is at Majhgawan.

## Sources
- Madhya Pradesh state profile and history: https://mp.gov.in/state-profile · https://mp.gov.in/history
- National Tiger Conservation Authority: https://ntca.gov.in/tiger-reserves/
- UNESCO World Heritage List, India: https://whc.unesco.org/en/statesparties/in
- Facts asked in the MPESB COPA papers of 2022 and 2024. Exam scope: MPESB 2026 rulebook, general section (Class 10 level).$n$),
    ('html-css', 'css', 'CSS: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** is on CSS. The papers asked **the parts of a rule** (selector, property, value), **which style sheet type styles a whole site (external)**, **the id selector (#)** and **the semicolon between declarations**.

## 1. Understand the topic
**CSS** = **Cascading Style Sheets**. HTML gives the structure; CSS sets the **look**: colours, fonts, sizes, spacing and layout. One CSS file can style hundreds of pages.

- "Cascading" means that when several rules apply to one element, a fixed order decides which one wins.
- CSS files are saved as **.css**. The current standard is often called **CSS3**.

## 2. Parts of a CSS rule
```
 p   { color : blue ; font-size : 16px ; }
 │       │       │   │
 selector property value  semicolon ends a declaration
        └──── declaration ────┘
        └───────── declaration block (inside { }) ─────────┘
```

| Part | Meaning |
| --- | --- |
| **Selector** | Picks the elements to style (`p`, `.box`, `#menu`) |
| **Property** | What to change (`color`, `margin`) |
| **Value** | The setting (`blue`, `10px`) |
| **Colon (:)** | Joins a property to its value |
| **Semicolon (;)** | Separates one declaration from the next |
| **Curly brackets { }** | Hold the declaration block |
| Comment | `/* like this */` |

## 3. Three ways to add CSS
| Type | Where | Example | Best for |
| --- | --- | --- | --- |
| **Inline** | `style` attribute on one tag | `<p style="color:red">` | One element only |
| **Internal (embedded)** | `<style>` tag in `<head>` | `<style> p {color:red} </style>` | One page |
| **External** | A separate **.css** file linked with `<link>` | `<link rel="stylesheet" href="site.css">` | **A whole website**: one change updates every page |

**Which wins (priority):** inline > internal and external (whichever comes later) > browser default. `!important` beats all normal rules.

## 4. Selectors
| Selector | Picks | Example |
| --- | --- | --- |
| Element (type) | All tags of that name | `p { }` |
| **Class** | Elements with that class; written with a **dot** | `.note { }` → `class="note"` |
| **Id** | The **one** element with that id; written with a **hash** | `#menu { }` → `id="menu"` |
| Universal | Every element | `* { }` |
| Group | Several selectors at once | `h1, h2, p { }` |
| Descendant | Elements inside another | `div p { }` |
| Pseudo-class | A state | `a:hover { }`, `a:visited { }` |

- An **id** should be used once per page; a **class** can be used on many elements.
- **Specificity**: id is stronger than class, and class is stronger than element.

## 5. Common properties
| Property | Job | Example |
| --- | --- | --- |
| `color` | Text colour | `color: #ff0000;` |
| `background-color` | Background colour | `background-color: yellow;` |
| `font-family` | Typeface | `font-family: Arial, sans-serif;` |
| `font-size` | Text size | `font-size: 16px;` |
| `font-weight` | Bold | `font-weight: bold;` |
| `text-align` | left, right, center, justify | `text-align: center;` |
| `text-decoration` | underline, none | `text-decoration: none;` (removes link underline) |
| `border` | Width, style, colour | `border: 1px solid black;` |
| `margin` | Space **outside** the border | `margin: 10px;` |
| `padding` | Space **inside** the border | `padding: 10px;` |
| `width`, `height` | Size | `width: 50%;` |
| `display` | block, inline, none, flex, grid | `display: none;` hides it |

**Colours** can be written as a name (`red`), hex (`#FF0000`), `rgb(255, 0, 0)` or `rgba()` with transparency. Hex `#000000` is black and `#FFFFFF` is white.

**Units:** `px` (pixels), `%` (of the parent), `em` (of the parent font size), `rem` (of the root font size).

## 6. The box model
```
 ┌──────────── margin ────────────┐
 │ ┌────────── border ──────────┐ │
 │ │ ┌──────── padding ───────┐ │ │
 │ │ │        content         │ │ │
 │ │ └────────────────────────┘ │ │
 │ └────────────────────────────┘ │
 └────────────────────────────────┘
```

- Order from inside: **content → padding → border → margin**.
- `margin: 10px 20px 30px 40px;` sets **top, right, bottom, left** (clockwise).

## 7. Asked in past papers
- In `p { color: blue; }`, **p is the selector**, color is the property and blue is the value.
- One CSS file that styles all pages of a site is an **external** style sheet.
- **`#menu`** selects an element by its **id**.
- A **semicolon** separates two declarations.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **# vs .** | Id vs class |
| **Margin vs padding** | Outside the border vs inside the border |
| **Inline vs internal vs external** | One tag vs `<style>` in one page vs a .css file for the whole site |
| **Colon vs semicolon** | Property to value vs between declarations |
| **`color` vs `background-color`** | Text vs behind the text |
| **`display: none` vs `visibility: hidden`** | Removed with its space vs invisible but keeps its space |

> **Trap:** The tag that links a CSS file is `<link>`, not `<a>` and not `<style>`. `<style>` holds CSS written inside the page.

## 9. Memory aids
- **"Hash for ID, Dot for class"**: `#` is like a number tag on one person; `.` is a group.
- **"SPV"**: Selector, Property, Value.
- **"TRouBLe"**: Top, Right, Bottom, Left for margin and padding.
- **"Margin = Moat outside the wall, Padding = Pillow inside."**

## 10. One-minute revision
1. CSS = Cascading Style Sheets; files end in .css.
2. Rule: selector { property: value; }.
3. Inline (style attribute), internal (`<style>`), external (.css file with `<link>`).
4. External styles a whole site.
5. `.class`, `#id`, `*` all, `h1, h2` group.
6. Inline beats internal and external; `!important` beats all.
7. Box model: content, padding, border, margin.
8. Margin order: top, right, bottom, left.
9. `display: none` hides an element.
10. Comments: `/* */`.

## 11. Practice questions
**Q1 (Easy).** What does CSS stand for?
- A) Computer Style Sheets  B) Cascading Style Sheets  C) Creative Style System  D) Colourful Style Sheets
- **Answer: B.**

**Q2 (Easy).** In `h1 { color: green; }`, what is h1 called?
- A) Property  B) Value  C) Selector  D) Declaration
- **Answer: C.**

**Q3 (Easy).** Which selector picks an element with `id="menu"`?
- A) .menu  B) #menu  C) *menu  D) menu
- **Answer: B.**

**Q4 (Medium).** Which character separates two declarations in a CSS block?
- A) Colon  B) Comma  C) Semicolon  D) Full stop
- **Answer: C.**

**Q5 (Medium).** One CSS file sets the look of all 40 pages of a site. It is a:
- A) Inline style  B) Internal style sheet  C) External style sheet  D) Embedded script
- **Answer: C.**

**Q6 (Medium).** Which property adds space inside an element's border?
- A) margin  B) padding  C) spacing  D) border-width
- **Answer: B.**

**Q7 (Medium).** Which HTML tag links an external CSS file?
- A) `<style>`  B) `<css>`  C) `<link>`  D) `<a>`
- **Answer: C.**

**Q8 (Medium).** How is a comment written in CSS?
- A) `<!-- -->`  B) `//`  C) `/* */`  D) `#`
- **Answer: C.**

**Q9 (Hard).** An element has an inline style and an external rule that set different colours. Which wins?
- A) The external rule  B) The inline style  C) The browser default  D) Neither
- **Answer: B.** Inline styles are the most specific, unless `!important` is used.

**Q10 (Hard).** `margin: 5px 10px 15px 20px;` sets the left margin to:
- A) 5px  B) 10px  C) 15px  D) 20px
- **Answer: D.** The order is top, right, bottom, left.

## Sources
- MDN CSS reference: https://developer.mozilla.org/en-US/docs/Web/CSS
- DGT COPA CTS 3.0 (web design module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('html-css', 'html', 'HTML: exam notes', $n$> **Exam focus:** About **2 to 3 of the 100 questions** come from HTML and web pages. The 2022 and 2024 papers asked **which tag does a job** (`<a>`, `<br>`, `<dl>`), **heading levels (6)**, **closing tags**, **what the H in HTML stands for**, and also **XML** and **PHP** basics (the `$` sign, `<?php`, `echo`, where PHP runs).

## 1. Understand the topic
A web page is built from three layers:

```
 HTML  → structure   (headings, paragraphs, lists, links, tables, forms)
 CSS   → look        (colours, fonts, spacing, layout)
 JavaScript → behaviour (clicks, checks, changing the page)
```

- **HTML** = **HyperText Markup Language**. It is a **markup** language, not a programming language.
- **HTTP** = **HyperText Transfer Protocol**: the rule set that carries pages from a **web server** to the **browser**. The H in both is **Hyper**.
- HTML was created by **Tim Berners-Lee** (1991). The current version is **HTML5**.
- HTML files are saved as **.html** or **.htm**. They are plain text, so Notepad can write them.
- A **web server** (Apache, Nginx, IIS) receives requests from browsers and sends pages back.

## 2. Tags, elements and attributes
```
 <p class="note">Hello</p>
 └┬┘ └────┬─────┘ └─┬─┘└─┬┘
 start  attribute  content  end tag
```

- A **tag** is written in angle brackets: `<p>`.
- A **closing tag** has a **forward slash**: `</p>`.
- **Element** = start tag + content + end tag.
- An **attribute** gives extra information and sits inside the **start tag**: `name="value"`.
- **Empty (void) tags** have no closing tag: `<br>`, `<hr>`, `<img>`, `<input>`, `<meta>`, `<link>`.
- HTML tags are **not case sensitive** (`<P>` works), but lowercase is the convention.
- A **comment** is written `<!-- comment -->` and is not shown on the page.

## 3. Structure of a page
```
<!DOCTYPE html>
<html>
  <head>
    <title>My page</title>     ← shown on the browser tab
    <meta charset="UTF-8">
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    ...everything you see on the page...
  </body>
</html>
```

| Tag | Job |
| --- | --- |
| `<!DOCTYPE html>` | Tells the browser this is HTML5 (it is not a tag that closes) |
| `<html>` | The root element of the page |
| `<head>` | Information about the page: title, meta, styles, scripts |
| `<title>` | Text on the browser tab and in bookmarks |
| `<body>` | Everything visible on the page |

## 4. Text tags
| Tag | Job |
| --- | --- |
| `<h1>` to `<h6>` | **6 heading levels**; `<h1>` is the largest, `<h6>` the smallest |
| `<p>` | Paragraph |
| `<br>` | **Line break**: moves to the next line without a new paragraph |
| `<hr>` | Horizontal rule (a line across the page) |
| `<b>` / `<strong>` | Bold / important (bold) |
| `<i>` / `<em>` | Italic / emphasis (italic) |
| `<u>` | Underline |
| `<sup>` / `<sub>` | Superscript (x²) / subscript (H₂O) |
| `<pre>` | Preformatted text: keeps spaces and line breaks |
| `<marquee>` | Scrolling text (old, not in HTML5) |
| `&nbsp;` | A non-breaking space (extra spaces are otherwise squeezed into one) |

## 5. Lists
| List | Outer tag | Item tag | Looks like |
| --- | --- | --- | --- |
| **Ordered** | `<ol>` | `<li>` | 1, 2, 3 (or A, a, I, i with `type`) |
| **Unordered** | `<ul>` | `<li>` | Bullets |
| **Definition (description)** | `<dl>` | `<dt>` term, `<dd>` description | Term, then indented meaning |

- `<ol type="A" start="3">` starts at C.

## 6. Links and images
| Tag | Example | Notes |
| --- | --- | --- |
| **`<a>`** (anchor) | `<a href="page.html">Open</a>` | Makes a **hyperlink**; `href` holds the address |
| `target="_blank"` | inside `<a>` | Opens the link in a new tab |
| `<a href="mailto:x@y.com">` | | Opens an email to that address |
| `<a href="#top">` | | Jumps to the element with `id="top"` on the same page |
| **`<img>`** | `<img src="cat.jpg" alt="A cat" width="200">` | `src` = file; **`alt`** = text shown if the image cannot load |
| `<link>` | in `<head>` | Connects a **style sheet**, not a clickable link |

## 7. Tables
| Tag or attribute | Job |
| --- | --- |
| `<table>` | The table |
| `<tr>` | Table **row** |
| `<th>` | Header cell (bold and centred) |
| `<td>` | Data cell |
| `<caption>` | Title of the table |
| `colspan="2"` | A cell spreads across 2 **columns** |
| `rowspan="2"` | A cell spreads down 2 **rows** |
| `border`, `cellpadding`, `cellspacing` | Old attributes for borders and spacing |

## 8. Forms
| Tag | Job |
| --- | --- |
| `<form action="save.php" method="post">` | Holds the inputs; `action` is where data goes |
| `<input type="text">` | One-line text box |
| `type="password"` | Text shown as dots |
| `type="radio"` | Choose **one** option from a group |
| `type="checkbox"` | Choose **many** options |
| `type="submit"` / `type="reset"` | Send / clear the form |
| `<textarea>` | Multi-line text box |
| `<select>` with `<option>` | Drop-down list |
| `<label>` | Text that names an input |

- **GET** puts the data in the URL (visible, short). **POST** sends it inside the request (hidden, for passwords and long data).

## 9. HTML5, XML and PHP
**New in HTML5:** `<audio>`, `<video>`, `<canvas>`, `<header>`, `<footer>`, `<nav>`, `<section>`, `<article>`, input types `email`, `date`, `number`.

**XML** = **eXtensible Markup Language**
- Stores and **carries data**; HTML **displays** data.
- You **make your own tags**; there are no fixed tags.
- **Tags are case sensitive**; every tag must close; attribute values need quotes.
- An XML document has **exactly one root element**.

**PHP** = **PHP: Hypertext Preprocessor** (first "Personal Home Page")
- A **server-side** scripting language: it **runs on the web server**, which sends plain HTML to the browser.
- Code starts with **`<?php`** and ends with **`?>`**.
- Every variable begins with **`$`**: `$marks = 75;`
- **`echo`** (or `print`) shows text: `echo "Hello";`
- Statements end with a semicolon.

## 10. Asked in past papers
- The structure of a web page is written in **HTML**.
- HTML has **6** heading levels.
- The **`/`** marks a closing tag.
- **`<a>`** makes a hyperlink; **`<br>`** breaks a line; **`<dl>`** makes a definition list.
- The H in HTML and HTTP stands for **Hyper**.
- **Web server** software sends pages to browsers.
- XML = **eXtensible Markup Language**; its tags are **case sensitive**; it has exactly **one root**.
- PHP runs **on the server**, starts with **`<?php`**, its variables begin with **`$`** and **`echo`** prints text.

## 11. Easily confused
| These | The deciding difference |
| --- | --- |
| **`<a>` vs `<link>`** | Clickable hyperlink vs connects a CSS file |
| **`<br>` vs `<p>` vs `<hr>`** | Line break vs new paragraph vs horizontal line |
| **`<th>` vs `<td>` vs `<tr>`** | Header cell vs data cell vs row |
| **colspan vs rowspan** | Across columns vs down rows |
| **`<ol>` vs `<ul>` vs `<dl>`** | Numbered vs bullets vs term and description |
| **radio vs checkbox** | One choice vs many |
| **GET vs POST** | Data in the URL vs hidden in the request |
| **`<head>` vs `<header>`** | Page information (invisible) vs a visible top section |
| **HTML vs XML** | Fixed tags, shows data vs own tags, carries data |
| **`src` vs `href`** | Image or script file vs link address |

> **Trap:** `<title>` appears on the **browser tab**, not on the page itself. The big heading on the page is `<h1>`.

## 12. Memory aids
- **"HTML builds, CSS decorates, JS acts."**
- **"Six heads: h1 big, h6 small."**
- **"O for Order (numbers), U for Unorder (bullets), D for Definition."**
- **"Dollar PHP"**: every PHP variable starts with $.
- **"Table → Row → Data"**: `<table>` → `<tr>` → `<td>`.

## 13. One-minute revision
1. HTML = HyperText Markup Language; HTML5 is current; Tim Berners-Lee.
2. Closing tag has /; `<br>`, `<hr>`, `<img>` have no closing tag.
3. `<title>` is in `<head>`; visible content in `<body>`.
4. h1 to h6: six headings.
5. `<a href>` link; `<img src alt>` image; `<link>` for CSS.
6. `<ol>`, `<ul>`, `<dl>` with `<li>`, `<dt>`, `<dd>`.
7. `<table>`, `<tr>`, `<th>`, `<td>`; colspan and rowspan.
8. Radio = one, checkbox = many; GET shows data in the URL.
9. XML: own tags, case sensitive, one root.
10. PHP: server side, `<?php`, `$` variables, `echo`.

## 14. Practice questions
**Q1 (Easy).** Which tag makes a hyperlink?
- A) `<link>`  B) `<a>`  C) `<href>`  D) `<url>`
- **Answer: B.** `<link>` connects a style sheet.

**Q2 (Easy).** How many heading levels does HTML have?
- A) 3  B) 4  C) 6  D) 8
- **Answer: C.**

**Q3 (Easy).** Which character marks a closing tag?
- A) Backslash  B) Forward slash (/)  C) !  D) #
- **Answer: B.** For example `</p>`.

**Q4 (Medium).** Which tag moves text to the next line without starting a new paragraph?
- A) `<p>`  B) `<hr>`  C) `<br>`  D) `<lb>`
- **Answer: C.**

**Q5 (Medium).** In a definition list, which tag holds the term?
- A) `<dd>`  B) `<dt>`  C) `<li>`  D) `<dl>`
- **Answer: B.** `<dd>` holds the description.

**Q6 (Medium).** Which attribute makes a table cell spread across three columns?
- A) rowspan="3"  B) colspan="3"  C) cols="3"  D) span="3"
- **Answer: B.**

**Q7 (Medium).** Which input type lets the user choose only one option from a group?
- A) checkbox  B) radio  C) select  D) text
- **Answer: B.**

**Q8 (Medium).** Which statement about XML is true?
- A) It has fixed tags  B) Tags are case sensitive  C) Closing tags are optional  D) It can have many root elements
- **Answer: B.**

**Q9 (Hard).** Where does PHP code run?
- A) In the browser  B) On the web server  C) In the database only  D) In the router
- **Answer: B.** The browser receives only the HTML that PHP produces.

**Q10 (Hard).** With which character does every PHP variable begin?
- A) @  B) #  C) $  D) &
- **Answer: C.** For example `$marks = 75;`

## Sources
- MDN HTML reference: https://developer.mozilla.org/en-US/docs/Web/HTML/Element
- PHP manual, basic syntax: https://www.php.net/manual/en/language.basic-syntax.php
- DGT COPA CTS 3.0 (web design module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('java', 'basics', 'Java basics: exam notes', $n$## Concept explanation
**Java** is an object-oriented language developed at **Sun Microsystems** by **James Gosling**, released in **1995**. Source code compiles to **bytecode**, which the **JVM** runs, so one program works on many systems.

```
 Hello.java --javac--> Hello.class (bytecode) --JVM--> output
```

## Important definitions
- **JVM**: Java Virtual Machine, runs bytecode.
- **JRE**: JVM plus libraries needed to run programs.
- **JDK**: JRE plus development tools such as javac.
- **Statically typed**: every variable has a declared type.

## Important facts for the exam
| Primitive | Size |
| --- | --- |
| byte | 1 byte |
| short | 2 bytes |
| int | 4 bytes |
| long | 8 bytes |
| float | 4 bytes |
| double | 8 bytes |
| char | 2 bytes (Unicode) |
| boolean | true or false |

- Entry point: `public static void main(String[] args)`.
- The file name must match the **public class** name.

## Comparisons and differences
| == | equals() |
| --- | --- |
| Compares references for objects | Compares content (as for String) |

| Java | JavaScript |
| --- | --- |
| Compiled to bytecode | Script run by an engine |
| Static types | Dynamic types |

## Practical example
```
public class Hello {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 3; i++) sum += i;
        System.out.println("Sum = " + sum);
    }
}
```
Output: `Sum = 6`

## Important exam points
- `String` is a class, not a primitive, and is **immutable**.
- Integer division drops the fraction: `7/2` is 3.
- Array indexes start at 0; `arr.length` gives the size.
- Statements end with `;`.

## Commonly confused
- **JDK vs JRE**: develop versus run.
- **.java vs .class**: source versus bytecode.

## Quick revision
1. Gosling, Sun, 1995.
2. javac compiles, JVM runs.
3. int is 4 bytes.
4. char is 2 bytes.
5. Use equals() for string content.

## Practice questions
**Q1 (Easy).** Which tool compiles Java source code?
- A) javadoc only  B) javac  C) JVM  D) java
- **Answer: B.**

**Q2 (Easy).** Which Java primitive type uses 8 bytes?
- A) short  B) char  C) int  D) long
- **Answer: D.**

**Q3 (Medium).** Compiled Java code is called:
- A) source code  B) markup  C) bytecode  D) machine code for one CPU
- **Answer: C.**

**Q4 (Medium).** What does `System.out.println(7 / 2);` print?
- A) 3.5  B) 4  C) 3  D) 3.0
- **Answer: C.**

**Q5 (Medium).** Which is NOT a primitive type?
- A) String  B) boolean  C) char  D) int
- **Answer: A.**

**Q6 (Hard).** To compare the text of two String objects, use:
- A) compareReference()  B) ==  C) =  D) equals()
- **Answer: D.**

## Sources
- Java tutorials (Oracle): https://docs.oracle.com/javase/tutorial/
- Official syllabus item "Python / Java language": MPESB 2026 rulebook, page 68. The DGT CTS 3.0 theory list covers Python only, so this note follows standard Java documentation.$n$),
    ('java', 'oop', 'Java OOP: exam notes', $n$## Concept explanation
**Object-oriented programming** models a program as objects that hold data and behaviour. A **class** is the blueprint; an **object** is one instance.

```
        Animal
        /    \
      Dog    Cat
```

## Important definitions
- **Encapsulation**: keeping data private and giving access through methods.
- **Inheritance**: a class takes members of another (`extends`).
- **Polymorphism**: one name, many behaviours.
- **Abstraction**: showing what an object does and hiding how.

## Important facts for the exam
- A **constructor** has the class name and no return type.
- `this` means the current object; `super` means the parent.
- `static` members belong to the class.
- `final`: a variable cannot be reassigned, a method cannot be overridden, a class cannot be extended.

| Modifier | Visible in |
| --- | --- |
| private | same class |
| (none) | same package |
| protected | package and subclasses |
| public | everywhere |

## Comparisons and differences
| Overloading | Overriding |
| --- | --- |
| Same name, different parameters | Subclass redefines parent method |
| Decided at compile time | Decided at run time |

| Abstract class | Interface |
| --- | --- |
| Can hold fields and constructors | No constructors |
| A class extends one | A class implements many |

## Practical example
```
class Animal { String sound() { return "..."; } }
class Dog extends Animal {
    @Override String sound() { return "Woof"; }
}
// Animal a = new Dog();  a.sound() returns "Woof"
```

## Important exam points
- Java allows **single inheritance** of classes.
- Objects are created with `new`.
- An abstract class cannot be instantiated.
- Unused objects are removed by **garbage collection**.

## Commonly confused
- **Class vs object**: blueprint versus instance.
- **extends vs implements**: inherit a class versus fulfil an interface.

## Quick revision
1. Four pillars: encapsulation, inheritance, polymorphism, abstraction.
2. Overload: parameters differ.
3. Override: subclass redefines.
4. One parent class only.
5. Many interfaces allowed.

## Practice questions
**Q1 (Easy).** Which keyword creates an object?
- A) new  B) static  C) class  D) this
- **Answer: A.**

**Q2 (Easy).** Which keyword makes one class inherit another?
- A) import  B) super  C) implements  D) extends
- **Answer: D.**

**Q3 (Medium).** Keeping fields private and using get and set methods is:
- A) compilation  B) overloading  C) encapsulation  D) inheritance
- **Answer: C.**

**Q4 (Medium).** Two methods named `add` with different parameter lists show:
- A) abstraction  B) overloading  C) casting  D) overriding
- **Answer: B.**

**Q5 (Medium).** A final class cannot be:
- A) compiled  B) imported  C) extended  D) instantiated
- **Answer: C.**

**Q6 (Hard).** `Animal a = new Dog(); a.sound();` runs the Dog version because of:
- A) static binding  B) garbage collection  C) encapsulation  D) run-time polymorphism
- **Answer: D.**

## Sources
- Java tutorials (Oracle): https://docs.oracle.com/javase/tutorial/
- Official syllabus item "Python / Java language": MPESB 2026 rulebook, page 68. The DGT CTS 3.0 theory list covers Python only, so this note follows standard Java documentation.$n$),
    ('javascript', 'basics', 'JavaScript basics: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** is on JavaScript basics. The papers asked **= vs == vs ===**, **square brackets for arrays**, **the for loop**, **switch**, **Math.cos uses radians**, and **types of error** (syntax error = parsing error; runtime error = exception).

## 1. Understand the topic
**JavaScript (JS)** adds **behaviour** to web pages: it reacts to clicks, checks forms and changes the page without reloading.

- Created by **Brendan Eich** at **Netscape** in **1995** (in about 10 days). First called Mocha, then LiveScript.
- The standard is **ECMAScript** (ES6 in 2015 added `let`, `const`, arrow functions).
- JavaScript is **not Java**: the two languages are unrelated.
- It is **interpreted**, **dynamically typed** (a variable can hold any type) and **case sensitive** (`Name` and `name` are different).
- It runs **in the browser** (client side) and also on servers with **Node.js**.
- Files are saved as **.js**. In a page it goes inside `<script>` ... `</script>`, or `<script src="app.js"></script>`.

## 2. Output and comments
| Statement | Shows |
| --- | --- |
| `alert("Hi")` | A pop-up message box |
| `console.log("Hi")` | Text in the browser console (for testing) |
| `document.write("Hi")` | Writes into the page |
| `prompt("Name?")` | A box that **asks** for input |
| `confirm("Sure?")` | OK / Cancel box; returns true or false |

- Comments: `// one line` and `/* many lines */`.
- Statements end with a semicolon (optional but recommended).

## 3. Variables and data types
| Keyword | Can change? | Scope |
| --- | --- | --- |
| `var` | Yes | Function (old style) |
| `let` | Yes | Block `{ }` |
| `const` | **No** (constant) | Block |

```
let age = 20;          // number
let name = "Asha";     // string
let pass = true;       // boolean
let marks = [82, 75];  // array: square brackets
let student = { name: "Asha", age: 20 };   // object: curly brackets
```

**Types:** number, string, boolean, **undefined** (declared but no value), **null** (empty on purpose), object, symbol, bigint.
- `typeof 5` gives "number"; `typeof "5"` gives "string"; `typeof null` gives "object" (a known quirk).
- Names may start with a letter, `_` or `$`, never a digit.

## 4. Operators
| Operator | Meaning | Example |
| --- | --- | --- |
| **`=`** | **Assigns** a value | `x = 5` |
| **`==`** | Equal **value** (converts types) | `5 == "5"` is true |
| **`===`** | Equal **value and type** (strict) | `5 === "5"` is false |
| `!=`, `!==` | Not equal, strictly not equal | |
| `+ - * / %` | Arithmetic; `%` gives the remainder | `10 % 3` is 1 |
| `**` | Power | `2 ** 3` is 8 |
| `++`, `--` | Add 1, subtract 1 | `i++` |
| `+=` | Add and assign | `x += 2` |
| `&&` | AND: true only if both are true | |
| `\|\|` (two vertical bars) | OR: true if either is true | |
| `!` | NOT | `!true` is false |
| `? :` | Ternary (short if-else) | `age >= 18 ? "Adult" : "Minor"` |

- `+` with a string **joins**: `"5" + 2` gives "52", but `"5" - 2` gives 3.

## 5. Decisions and loops
```
if (marks >= 33) { result = "Pass"; }
else { result = "Fail"; }

switch (day) {
  case 1: name = "Monday"; break;
  case 2: name = "Tuesday"; break;
  default: name = "Other";     // runs when no case matches
}

for (let i = 0; i < 5; i++) { }     // start; condition; step in one line
while (n > 0) { n--; }              // checks first
do { n++; } while (n < 3);          // runs at least once
```

- **`break`** leaves the loop or switch; **`continue`** skips to the next turn.
- Without `break`, a switch "falls through" into the next case.

## 6. Functions, arrays and strings
```
function add(a, b) { return a + b; }   // a, b are parameters
add(2, 3);                              // 2, 3 are arguments → 5
const square = (x) => x * x;            // arrow function
```

| Array method | Job |
| --- | --- |
| `arr.length` | Number of items (index starts at **0**) |
| `push()` / `pop()` | Add / remove at the **end** |
| `unshift()` / `shift()` | Add / remove at the **start** |
| `indexOf(x)` | Position of x (−1 if absent) |
| `join(", ")` | Array to text |
| `sort()`, `reverse()` | Reorder |

| String method | Example result |
| --- | --- |
| `"copa".toUpperCase()` | "COPA" |
| `"copa".length` | 4 |
| `"copa".charAt(0)` | "c" |
| `"a,b".split(",")` | ["a", "b"] |

**Math object:** `Math.round(4.5)` 5, `Math.floor(4.9)` 4, `Math.ceil(4.1)` 5, `Math.abs(-7)` 7, `Math.sqrt(16)` 4, `Math.max(2, 9)` 9, `Math.random()` a number from 0 up to 1. **`Math.sin`, `Math.cos`, `Math.tan` take angles in radians**, not degrees.

**Number conversion:** `parseInt("42px")` 42, `parseFloat("3.5")` 3.5, `Number("7")` 7; `NaN` means "Not a Number".

## 7. Types of error
| Error | When | Example |
| --- | --- | --- |
| **Syntax error** (also called **parsing error**) | The code breaks the language rules, so it cannot be read | A missing bracket |
| **Runtime error** (also called an **exception**) | Appears **while the program runs** | Calling a function that does not exist |
| **Logical error** | Runs but gives the wrong answer | Using + instead of * |

```
try { riskyWork(); }
catch (e) { console.log(e.message); }   // handles the exception
finally { }                              // always runs
```

## 8. Asked in past papers
- **`=`** assigns a value; **`==`** compares values after converting types; **`===`** compares value and type.
- Array items go in **square brackets [ ]**.
- The **for** loop keeps the start value, condition and step in one line.
- **switch** chooses one block from many values of one variable.
- **`Math.cos(x)`** returns the cosine of x, with x in **radians**.
- A syntax error is also called a **parsing error**; a **runtime error** is also called an **exception**.

## 9. Easily confused
| These | The deciding difference |
| --- | --- |
| **= vs == vs ===** | Assign vs equal value vs equal value and type |
| **let vs const** | Can change vs cannot be reassigned |
| **null vs undefined** | Empty on purpose vs no value given |
| **[ ] vs { }** | Array vs object |
| **while vs do-while** | May run zero times vs runs at least once |
| **break vs continue** | Leaves the loop vs skips one turn |
| **Syntax vs runtime error** | Cannot be parsed vs fails while running |
| **Java vs JavaScript** | Compiled, separate language vs browser scripting language |
| **push vs unshift** | Adds at the end vs at the start |

> **Trap:** `"5" + 2` is **"52"** (joined as text), but `"5" * 2` is **10**. Only `+` joins strings.

## 10. Memory aids
- **"One = sets, two == checks, three === checks strictly."**
- **"Square for a list, curly for a person"**: `[ ]` array, `{ }` object.
- **"Push and pop at the back door; shift and unshift at the front door."**
- **"Syntax = Spelling, Runtime = Running, Logic = Wrong answer."**

## 11. One-minute revision
1. JavaScript: Brendan Eich, Netscape, 1995; standard ECMAScript.
2. Case sensitive; goes in `<script>`; files end in .js.
3. let and const (ES6); const cannot be reassigned.
4. = assigns; == loose; === strict.
5. "5" + 2 = "52"; % gives the remainder.
6. for (start; condition; step); do-while runs at least once.
7. switch with case, break, default.
8. Arrays start at index 0; push/pop at the end.
9. Math.cos uses radians; Math.floor rounds down.
10. Syntax error = parsing error; runtime error = exception; try...catch.

## 12. Practice questions
**Q1 (Easy).** Which sign assigns a value to a variable?
- A) ==  B) ===  C) =  D) :=
- **Answer: C.**

**Q2 (Easy).** Which brackets hold the items of an array?
- A) ( )  B) { }  C) [ ]  D) < >
- **Answer: C.**

**Q3 (Easy).** Which keyword declares a value that cannot be reassigned?
- A) var  B) let  C) const  D) fixed
- **Answer: C.**

**Q4 (Medium).** What is the result of `5 === "5"`?
- A) true  B) false  C) 5  D) Error
- **Answer: B.** The types differ: number and string.

**Q5 (Medium).** Which loop keeps the start value, condition and step in one line?
- A) while  B) do-while  C) for  D) switch
- **Answer: C.**

**Q6 (Medium).** Which statement picks one block from many possible values of one variable?
- A) if  B) switch  C) for  D) try
- **Answer: B.**

**Q7 (Medium).** What does `"5" + 2` give?
- A) 7  B) "52"  C) 3  D) NaN
- **Answer: B.**

**Q8 (Medium).** In what unit does `Math.cos(x)` take x?
- A) Degrees  B) Radians  C) Gradians  D) Percent
- **Answer: B.**

**Q9 (Hard).** What is another name for a syntax error in JavaScript?
- A) Logical error  B) Parsing error  C) Exception  D) Overflow
- **Answer: B.**

**Q10 (Hard).** An error that appears while the program runs, such as calling a missing function, is a:
- A) Syntax error  B) Runtime error (exception)  C) Compile error  D) Logical error
- **Answer: B.** try...catch can handle it.

## Sources
- MDN JavaScript guide: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
- MDN equality comparisons: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Equality_comparisons_and_sameness
- DGT COPA CTS 3.0 (JavaScript module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('javascript', 'dom', 'DOM and events: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** is on the DOM and events. The papers asked **which event runs code after the page has loaded (onload)**. Also learn **getElementById**, **innerHTML**, the common **mouse and form events**, and the **window** and **document** objects.

## 1. Understand the topic
The **DOM** (**Document Object Model**) is the browser's model of a web page as a **tree of objects**. JavaScript reads and changes this tree to change the page without reloading it.

```
 window                      ← the browser tab (top object)
 └── document                ← the page
     └── <html>              ← root element
         ├── <head>
         │   └── <title>
         └── <body>
             ├── <h1>
             └── <p id="msg">   ← element node; its text is a text node
```

- Each tag is an **element node**; text is a **text node**; attributes are **attribute nodes**.
- Nodes have a **parent**, **children** and **siblings**.
- The DOM is a **W3C** standard.

## 2. BOM: window, location, history
The **BOM** (Browser Object Model) covers the browser itself.

| Object | Example | Job |
| --- | --- | --- |
| `window` | `window.alert("Hi")` | Top object; `alert`, `setTimeout` belong to it |
| `document` | `document.title` | The page |
| `location` | `location.href = "a.html"` | Current address; set it to go to another page |
| `history` | `history.back()` | Go back like the Back button |
| `navigator` | `navigator.userAgent` | Information about the browser |
| `screen` | `screen.width` | Screen size |

**Timers:** `setTimeout(fn, 2000)` runs once after **2 seconds** (time in **milliseconds**); `setInterval(fn, 1000)` repeats every second; `clearInterval()` stops it.

## 3. Finding elements
| Method | Returns |
| --- | --- |
| **`document.getElementById("msg")`** | The **one** element with that id |
| `document.getElementsByClassName("note")` | All elements with that class (a collection) |
| `document.getElementsByTagName("p")` | All `<p>` elements |
| `document.getElementsByName("city")` | Elements with that name attribute |
| **`document.querySelector(".note")`** | The **first** match of a CSS selector |
| `document.querySelectorAll("p")` | **All** matches of a CSS selector |

## 4. Changing elements
| Code | Effect |
| --- | --- |
| `el.innerHTML = "<b>Hi</b>"` | Sets the HTML inside (tags work) |
| `el.innerText` / `el.textContent = "Hi"` | Sets plain text only |
| `el.style.color = "red"` | Changes one CSS property (camelCase: `backgroundColor`) |
| `el.setAttribute("src", "b.jpg")` | Changes an attribute |
| `el.getAttribute("href")` | Reads an attribute |
| `el.classList.add("active")` | Adds a class (`remove`, `toggle` also exist) |
| `input.value` | Text typed in a form box |

**Adding and removing:**
```
let p = document.createElement("p");   // make a new element
p.textContent = "New line";
document.body.appendChild(p);          // put it in the page
p.remove();                            // take it out
```

## 5. Events
An **event** is something that happens: a click, a key press, a page finishing loading. An **event handler** is the code that runs.

| Event | Fires when |
| --- | --- |
| **`onload`** | The **whole page** (with images) has finished loading |
| **`onclick`** | An element is clicked |
| `ondblclick` | Double-clicked |
| `onmouseover` / `onmouseout` | Pointer moves onto / off an element |
| `onkeydown` / `onkeyup` | A key is pressed / released |
| **`onchange`** | A form field's value changes (after leaving it, or a select choice) |
| `oninput` | Every time the text changes |
| **`onsubmit`** | A form is submitted |
| `onfocus` / `onblur` | A field gets / loses focus |
| `onresize`, `onscroll` | The window is resized / scrolled |
| `onunload` | The page is being left |

**Three ways to attach a handler**
```
<body onload="start()">                          // 1. HTML attribute
btn.onclick = function () { };                   // 2. property
btn.addEventListener("click", sayHi);           // 3. listener (best: allows many)
```

- In `addEventListener`, the event name has **no "on"**: `"click"`, not `"onclick"`.
- `event.preventDefault()` stops the default action, for example a form submitting when a check fails.
- **DOMContentLoaded** fires when the HTML is ready, before images; **load** waits for everything.

## 6. Form check example
```
<form onsubmit="return check()">
  <input id="age">
</form>
<script>
function check() {
  let a = document.getElementById("age").value;
  if (a === "") { alert("Enter your age"); return false; }  // false stops submit
  return true;
}
</script>
```

## 7. Asked in past papers
- The **`onload`** event runs code after the whole page has loaded: `<body onload="start()">` calls start() when loading is complete.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **innerHTML vs innerText** | Reads tags as HTML vs plain text only |
| **getElementById vs querySelectorAll** | One element by id vs all matches of a selector |
| **querySelector vs querySelectorAll** | First match vs all matches |
| **onload vs onclick** | Page finished loading vs element clicked |
| **onchange vs oninput** | After the value is changed vs on every keystroke |
| **onmouseover vs onmouseout** | Pointer enters vs leaves |
| **setTimeout vs setInterval** | Once vs repeatedly |
| **window vs document** | Browser tab vs the page inside it |
| **DOM vs BOM** | The page's elements vs the browser's objects |

> **Trap:** `getElementById` has **Element** singular (one id = one element); `getElementsByClassName` and `getElementsByTagName` have **Elements** plural.

## 9. Memory aids
- **"DOM = Document as a family tree"**: parent, children, siblings.
- **"ById = one, ByClass and ByTag = many."**
- **"onLOAD = page Loaded, onCLICK = Clicked, onSUBMIT = Sent."**
- **"Timeout once, Interval again and again."**
- Milliseconds: **1000 ms = 1 second**.

## 10. One-minute revision
1. DOM = Document Object Model: the page as a tree of nodes.
2. window is the top object; document is the page.
3. getElementById returns one element; querySelectorAll returns all matches.
4. innerHTML sets HTML; textContent sets plain text.
5. el.style.backgroundColor uses camelCase.
6. createElement and appendChild add elements.
7. onload: page fully loaded; onclick: clicked; onsubmit: form sent.
8. addEventListener("click", fn): no "on" prefix.
9. setTimeout once; setInterval repeats; times in milliseconds.
10. return false (or preventDefault) stops a form from submitting.

## 11. Practice questions
**Q1 (Easy).** What does DOM stand for?
- A) Data Object Model  B) Document Object Model  C) Digital Output Method  D) Document Order Map
- **Answer: B.**

**Q2 (Easy).** Which event runs code after the whole page has loaded?
- A) onclick  B) onload  C) onchange  D) onsubmit
- **Answer: B.**

**Q3 (Easy).** Which method returns the one element with a given id?
- A) getElementsByName  B) getElementById  C) getElementsByTagName  D) querySelectorAll
- **Answer: B.**

**Q4 (Medium).** Which property sets the HTML inside an element?
- A) innerHTML  B) value  C) src  D) title
- **Answer: A.**

**Q5 (Medium).** Which event fires when the pointer moves onto an element?
- A) onmouseout  B) onmouseover  C) onfocus  D) onkeydown
- **Answer: B.**

**Q6 (Medium).** `setTimeout(show, 3000)` runs show():
- A) Every 3 seconds  B) Once, after 3 seconds  C) After 3000 seconds  D) Immediately
- **Answer: B.** The time is in milliseconds.

**Q7 (Medium).** Which is the top object of the browser in JavaScript?
- A) document  B) window  C) body  D) screen
- **Answer: B.**

**Q8 (Medium).** Which event fires when a form is sent?
- A) onsend  B) onsubmit  C) onpost  D) onload
- **Answer: B.**

**Q9 (Hard).** Which is the correct way to add a click listener?
- A) `btn.addEventListener("onclick", f)`  B) `btn.addEventListener("click", f)`  C) `btn.listen("click", f)`  D) `btn.onClick(f)`
- **Answer: B.** The event name is written without "on".

**Q10 (Hard).** `document.querySelector(".note")` returns:
- A) All elements with class note  B) The first element with class note  C) The element with id note  D) The number of notes
- **Answer: B.**

## Sources
- MDN, Introduction to the DOM: https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction
- MDN event reference: https://developer.mozilla.org/en-US/docs/Web/Events
- DGT COPA CTS 3.0 (JavaScript module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('maths-science', 'arithmetic', 'Arithmetic: exam notes', $n$> **Exam focus:** About **4 of the 100 questions** are Class 10 arithmetic. The 2022 and 2024 papers asked **age problems** four times (present age, ages in a ratio, average age) and **time and work** once (A and B painting a wall together). Percentage, profit and loss, interest, averages and speed are the other usual sums. Each one takes under a minute once you know the formula.

## 1. Understand the topic
Every word problem becomes a small equation. Follow the same four steps each time:

```
 1. Let the unknown be x (or the parts of a ratio be 4x and 5x)
 2. Turn each sentence into an equation
 3. Solve, then answer what the question asks (often a difference or a sum, not x)
 4. Check by putting the answer back into the story
```

> **Trap:** Many questions ask for the **difference**, the **youngest** or the age **after** some years, not x itself. Read the last line again before choosing.

## 2. Number basics
**BODMAS**: Brackets, Orders (powers, roots), Division and Multiplication (left to right), Addition and Subtraction (left to right).
- 18 ÷ 3 × 2 + 4 = 6 × 2 + 4 = **16**.

**Divisibility rules**
| By | Rule | Example |
| --- | --- | --- |
| 2 | Last digit even | 348 |
| 3 | Sum of digits divisible by 3 | 471 (4 + 7 + 1 = 12) |
| 4 | Last two digits divisible by 4 | 1,316 |
| 5 | Ends in 0 or 5 | 735 |
| 8 | Last three digits divisible by 8 | 5,128 |
| 9 | Sum of digits divisible by 9 | 7,281 (sum 18) |
| 11 | (Sum of odd places) − (sum of even places) is 0 or divisible by 11 | 1,331 |

**HCF and LCM**
- For two numbers: **HCF × LCM = product of the numbers**.
- 12 and 18: HCF 6, LCM 36; 6 × 36 = 216 = 12 × 18 ✓.
- Use **LCM** for "when will they ring together again"; use **HCF** for "the largest size that fits exactly".

## 3. Percentage
| Formula | Example |
| --- | --- |
| x% of N = x × N ÷ 100 | 20% of 450 = **90** |
| Percentage change = change ÷ original × 100 | 400 → 500 is a 25% rise |
| Increase by a% then decrease by b% | Net = a − b − ab/100 |

- Up 25% then down 20%: 25 − 20 − (25 × 20 ÷ 100) = **0**, no change.
- Fractions to know: ½ = 50%, ⅓ = 33⅓%, ¼ = 25%, ⅕ = 20%, ⅛ = 12.5%, 1/10 = 10%.

## 4. Profit, loss and discount
| Term | Formula |
| --- | --- |
| Profit | SP − CP |
| Profit % | Profit ÷ **CP** × 100 |
| Loss % | Loss ÷ **CP** × 100 |
| Discount | Marked price − SP |
| Discount % | Discount ÷ **marked price** × 100 |

- CP ₹400, SP ₹500: profit ₹100, profit % = 100 ÷ 400 × 100 = **25%**.
- Marked price ₹800, discount 10%: SP = ₹720.

> **Trap:** Profit and loss % are on the **cost price**; discount % is on the **marked price**.

## 5. Simple and compound interest
| | Formula |
| --- | --- |
| **Simple interest** | SI = P × R × T ÷ 100 |
| Amount (simple) | P + SI |
| **Compound amount** | A = P × (1 + R/100)ᵀ |
| Compound interest | A − P |

- ₹5,000 at 8% for 3 years: SI = 5,000 × 8 × 3 ÷ 100 = **₹1,200**.
- ₹10,000 at 10% compound for 2 years: A = 10,000 × 1.1 × 1.1 = ₹12,100, so CI = **₹2,100** (₹100 more than SI).

## 6. Ratio and average
- Divide ₹600 in the ratio 2 : 3: parts are 600 × 2/5 = **₹240** and 600 × 3/5 = **₹360**.
- **Average = total ÷ number of items**, so **total = average × number**.
- The average age of two friends is 45: total 90. If one is 38, the other is 90 − 38 = **52**.
- If one number joins a group, new total = old total + new number; find the new average from that.

## 7. Ages
| Story | Equation | Answer |
| --- | --- | --- |
| After 30 years a man will be three times his present age | x + 30 = 3x | **x = 15 years** |
| Three brothers' ages add to 63; each is 4 years older than the next | x + (x + 4) + (x + 8) = 63 | Youngest **17** |
| Ages in ratio 4 : 5; after 6 years, 6 : 7 | (4x + 6) ÷ (5x + 6) = 6 ÷ 7 | x = 3; difference = 5x − 4x = **3 years** |

**Solving the ratio one:** 7(4x + 6) = 6(5x + 6) → 28x + 42 = 30x + 36 → 2x = 6 → x = 3. Ages are 12 and 15; after 6 years 18 and 21, which is 6 : 7 ✓.

- The **difference between two people's ages never changes**.
- "n years ago" means subtract n from **every** person's age.

## 8. Time and work
- If A finishes a job in **a** days, A does **1/a** of it each day.
- Together: 1/a + 1/b of the job each day, so **time = a × b ÷ (a + b)**.
- A paints a wall in 20 days, B in 30: 1/20 + 1/30 = 5/60 = 1/12, so **12 days** together.
- More workers, fewer days: **workers × days = constant** for the same job. 10 men in 12 days = 120 man-days; 15 men need 8 days.

## 9. Time, speed and distance
| Formula | Note |
| --- | --- |
| Distance = speed × time | |
| km/h → m/s | × 5/18 (72 km/h = **20 m/s**) |
| m/s → km/h | × 18/5 |
| Average speed for equal distances | 2xy ÷ (x + y) |
| Train passing a pole | Time = train length ÷ speed |
| Train passing a platform | Time = (train + platform length) ÷ speed |

- A 150 m train at 54 km/h (= 15 m/s) passes a pole in 150 ÷ 15 = **10 seconds**.
- Going at 40 km/h and returning at 60 km/h: average = 2 × 40 × 60 ÷ 100 = **48 km/h**, not 50.

## 10. Area and volume
| Shape | Area or volume | Perimeter |
| --- | --- | --- |
| Rectangle | l × b | 2(l + b) |
| Square | a² | 4a |
| Triangle | ½ × base × height | Sum of sides |
| Circle | πr² | 2πr (circumference) |
| Cube | a³ (volume) | Surface 6a² |
| Cuboid | l × b × h (volume) | Surface 2(lb + bh + hl) |
| Cylinder | πr²h (volume) | Curved surface 2πrh |

- Use π = 22/7 when the radius is a multiple of 7.

## 11. Asked in past papers
- After 30 years a man will be three times his age now: he is **15**.
- Three brothers' ages add to 63, each 4 years apart: the youngest is **17**.
- The average age of two friends is 45 and one is 38: the other is **52**.
- Sisters' ages 4 : 5, after 6 years 6 : 7: the difference is **3 years**.
- A paints a wall in 20 days, B in 30: together **12 days**.

## 12. Easily confused
| These | The deciding difference |
| --- | --- |
| **Profit % vs discount %** | On cost price vs on marked price |
| **SI vs CI** | Interest on the principal only vs interest on interest too |
| **HCF vs LCM** | Largest common factor vs smallest common multiple |
| **Average speed vs average of speeds** | 2xy/(x + y) vs (x + y)/2 (wrong for equal distances) |
| **x vs what is asked** | Solve x, then find the difference, youngest or future age |
| **km/h → m/s vs m/s → km/h** | × 5/18 vs × 18/5 |
| **Pole vs platform** | Train length only vs train plus platform |

> **Trap:** A 20% rise followed by a 20% fall is a **4% loss**, not zero: 20 − 20 − 400/100 = −4.

## 13. Memory aids
- **"Work is 1 over days"**: add the daily parts, then turn the sum upside down.
- **"5/18 makes it Smaller"**: km/h to m/s gives a smaller number.
- **"Age gaps never age"**: the difference stays the same.
- **"PRT over 100"** for simple interest.
- **"Profit on Cost, Discount on Mark"**.

## 14. One-minute revision
1. BODMAS: divide and multiply left to right before adding.
2. HCF × LCM = product of two numbers.
3. Profit % on CP; discount % on marked price.
4. SI = PRT/100; CI amount = P(1 + R/100)ᵀ.
5. Average × number = total.
6. Ages: make x the present age; the difference never changes.
7. Together time = ab/(a + b); 20 and 30 days → 12 days.
8. km/h × 5/18 = m/s; 72 km/h = 20 m/s.
9. Equal distances: average speed = 2xy/(x + y).
10. Read the last line: answer what is asked.

## 15. Practice questions
**Q1 (Easy).** What is 20% of 450?
- A) 45  B) 90  C) 80  D) 225
- **Answer: B.**

**Q2 (Easy).** After 30 years a man will be three times his present age. How old is he now?
- A) 10  B) 15  C) 20  D) 45
- **Answer: B.** x + 30 = 3x.

**Q3 (Easy).** The average age of two friends is 45 years. One is 38. How old is the other?
- A) 45  B) 48  C) 52  D) 54
- **Answer: C.** 90 − 38 = 52.

**Q4 (Medium).** A can paint a wall in 20 days and B in 30 days. How long will they take together?
- A) 10 days  B) 12 days  C) 15 days  D) 25 days
- **Answer: B.** 20 × 30 ÷ 50 = 12.

**Q5 (Medium).** Three brothers' ages add up to 63 years, and each is 4 years older than the next. How old is the youngest?
- A) 15  B) 17  C) 19  D) 21
- **Answer: B.** 3x + 12 = 63, so x = 17.

**Q6 (Medium).** What is the simple interest on ₹5,000 at 8% a year for 3 years?
- A) ₹1,000  B) ₹1,200  C) ₹1,500  D) ₹400
- **Answer: B.**

**Q7 (Medium).** An article bought for ₹400 is sold for ₹500. What is the profit percentage?
- A) 20%  B) 25%  C) 30%  D) 100%
- **Answer: B.** 100 ÷ 400 × 100. (20% would be on the selling price, which is wrong.)

**Q8 (Medium).** 72 km/h is equal to:
- A) 15 m/s  B) 20 m/s  C) 25 m/s  D) 36 m/s
- **Answer: B.** 72 × 5/18 = 20.

**Q9 (Hard).** The present ages of two sisters are in the ratio 4 : 5. After 6 years the ratio will be 6 : 7. What is the difference of their ages?
- A) 2 years  B) 3 years  C) 4 years  D) 6 years
- **Answer: B.** x = 3; ages 12 and 15.

**Q10 (Hard).** A 150 m long train runs at 54 km/h. How long does it take to pass a pole?
- A) 8 s  B) 10 s  C) 12 s  D) 15 s
- **Answer: B.** 54 km/h = 15 m/s; 150 ÷ 15 = 10.

## Sources
- NCERT Class 10 Mathematics: https://ncert.nic.in/textbook.php
- MPESB 2026 rulebook: the general section includes maths at Class 10 level.
- Facts asked in the MPESB COPA papers of 2022 and 2024. Every worked answer here was checked by putting it back into the question.$n$),
    ('maths-science', 'science', 'General science: exam notes', $n$> **Exam focus:** About **3 of the 100 questions** are Class 10 science. The 2022 and 2024 papers asked **physical vs chemical properties**, **acid rain pH (5.6)**, **tooth enamel**, **Avogadro's number**, **the gas used in welding (acetylene)**, **the study of tree rings** and even **DDR in RAM**. Expect one physics, one chemistry and one biology or "-ology" question.

## 1. Understand the topic
Science questions in this exam are short facts, mostly from NCERT Class 9 and 10. Learn them in four groups:

```
 Physics (units, light, electricity, sound)
 Chemistry (changes, pH, common compounds, gases)
 Biology (human body, vitamins, diseases)
 Branches of science and everyday technology
```

## 2. Physics
**Units and constants**
| Quantity | SI unit | Remember |
| --- | --- | --- |
| Force | newton (N) | F = m × a |
| Work, energy | joule (J) | |
| Power | watt (W) | P = V × I |
| Pressure | pascal (Pa) | |
| Current | ampere (A) | |
| Resistance | ohm (Ω) | **Ohm's law: V = I × R** |
| Frequency | hertz (Hz) | India's mains: **220-230 V, 50 Hz** |
| Electric energy bill | kilowatt-hour (kWh) | 1 kWh = 1 "unit" |

| Constant | Value |
| --- | --- |
| Speed of light in vacuum | 3 × 10⁸ m/s |
| Speed of sound in air | About 343 m/s at 20 °C (sound cannot travel in a vacuum) |
| Acceleration due to gravity, g | 9.8 m/s² |
| Normal body temperature | 37 °C = 98.6 °F |
| Same reading on °C and °F | −40 |

**Light**
| Fact | Detail |
| --- | --- |
| **Concave mirror** | Torch and headlight reflectors, shaving and dentist's mirrors |
| **Convex mirror** | Rear-view mirrors of vehicles (wider view) |
| **Myopia** (short sight) | Corrected with a **concave** lens |
| **Hypermetropia** (long sight) | Corrected with a **convex** lens |
| Rainbow | **Dispersion** of sunlight by raindrops |
| Blue sky | **Scattering** of light by air molecules |
| Pencil looks bent in water | **Refraction** |

**Electricity**
- A **fuse** wire has a **low melting point** and melts when too much current flows.
- Bulb filaments are made of **tungsten** (very high melting point).
- Copper and aluminium are used for wires because they conduct well.
- In a house, appliances are connected in **parallel** so each gets the full voltage.

## 3. Chemistry
**Physical and chemical**
| Physical change or property | Chemical change or property |
| --- | --- |
| No new substance forms; often reversible | A new substance forms |
| **Melting point**, boiling point, colour, density | Burning, rusting, digestion, cooking |
| Ice melting, sugar dissolving | Milk turning to curd |

**pH scale (0 to 14)**
| pH | Meaning | Example |
| --- | --- | --- |
| Below 7 | Acid | Lemon juice, stomach acid (HCl) |
| 7 | Neutral | Pure water |
| Above 7 | Base (alkali) | Soap, baking soda solution |
| About 7.4 | Human blood | Slightly basic |
| Below **5.6** | **Acid rain** | Caused by sulphur and nitrogen oxides |
| Below **5.5** in the mouth | Tooth enamel starts to dissolve | |

- Normal rain is slightly acidic (about 5.6) because carbon dioxide dissolves in it.

**Common names and formulas**
| Common name | Chemical name | Formula |
| --- | --- | --- |
| Common salt | Sodium chloride | NaCl |
| Baking soda | Sodium hydrogen carbonate | NaHCO₃ |
| Washing soda | Sodium carbonate decahydrate | Na₂CO₃·10H₂O |
| Bleaching powder | Calcium oxychloride | CaOCl₂ |
| Plaster of Paris | Calcium sulphate hemihydrate | CaSO₄·½H₂O |
| Gypsum | Calcium sulphate dihydrate | CaSO₄·2H₂O |
| Quicklime / slaked lime | Calcium oxide / calcium hydroxide | CaO / Ca(OH)₂ |
| Rust | Hydrated iron(III) oxide | Fe₂O₃·xH₂O |
| Dry ice | Solid carbon dioxide | CO₂ |

**Gases and fuels**
| Gas | Use or fact |
| --- | --- |
| **Acetylene** (C₂H₂) | Burnt with oxygen in **gas welding**; the flame reaches about 3,200 °C |
| LPG | Mainly butane and propane; a smell (ethyl mercaptan) is added to detect leaks |
| CNG, biogas | Mainly **methane** |
| Nitrogen | About **78%** of air; used to fill chip packets |
| Oxygen | About **21%** of air |
| Carbon dioxide | About 0.04% of air; used in fire extinguishers |
| Ozone (O₃) | Layer in the stratosphere blocks UV rays; damaged by CFCs |

**Atoms and moles**
- **Avogadro's number = 6.022 × 10²³**: the number of particles in one **mole**.
- Atomic number = number of **protons**. Mass number = protons + neutrons.
- **Galvanisation** coats iron with **zinc** to stop rusting.
- **Mercury** is the metal that is liquid at room temperature; **diamond** is the hardest natural substance; **graphite** (also carbon) conducts electricity.

## 4. Biology
**Human body**
| Fact | Answer |
| --- | --- |
| Basic unit of life | Cell (discovered by Robert Hooke, 1665) |
| Powerhouse of the cell | Mitochondria |
| Bones in an adult | **206** |
| Smallest bone | Stapes (in the ear) |
| Largest organ | Skin |
| Largest gland | Liver |
| **Hardest substance** | **Tooth enamel**, mainly **calcium phosphate** (hydroxyapatite) |
| Heart chambers | 4 |
| Normal blood pressure | About 120/80 mm Hg |
| Insulin is made by | Pancreas |
| Red pigment in blood | Haemoglobin (contains iron) |
| Universal blood donor / receiver | **O negative** / **AB positive** (blood groups found by Karl Landsteiner) |

**Vitamins and deficiency diseases**
| Vitamin | Lack causes |
| --- | --- |
| A | Night blindness |
| B1 | Beriberi |
| **C** | **Scurvy** (bleeding gums) |
| **D** | **Rickets** (weak bones) |
| K | Blood does not clot |

| Mineral | Lack causes |
| --- | --- |
| Iron | Anaemia |
| Iodine | Goitre |
| Calcium | Weak bones and teeth |

**Diseases and their causes**
| Disease | Caused by | Spread by |
| --- | --- | --- |
| Malaria | Plasmodium (protozoan) | Female **Anopheles** mosquito |
| Dengue | Virus | **Aedes** mosquito |
| Tuberculosis, typhoid, cholera | Bacteria | Air (TB); water and food (typhoid, cholera) |
| Polio, COVID-19 | Virus | |

**Plants**
- **Photosynthesis**: carbon dioxide + water → glucose + oxygen, using sunlight and chlorophyll.
- Plants take in water through **roots** (xylem carries water; phloem carries food).

## 5. Branches of science and study names
| Study of | Name |
| --- | --- |
| **Tree rings, to find a tree's age** | **Dendrochronology** |
| Birds | Ornithology |
| Insects | Entomology |
| Earthquakes | Seismology |
| Fungi | Mycology |
| Heart | Cardiology |
| Kidneys | Nephrology |
| Skin | Dermatology |
| Eyes | Ophthalmology |
| Coins | Numismatics |
| Stamps | Philately |
| Weather | Meteorology |

## 6. Science in technology and scientists
| Fact | Detail |
| --- | --- |
| **DDR** in DDR4 RAM | **Double Data Rate**: data moves twice in each clock cycle |
| LED | Light Emitting Diode; uses less power than a bulb |
| Solar cell | Turns light into electricity; made of silicon |
| C. V. Raman | Raman effect (1928); Nobel Prize 1930; National Science Day 28 February |
| Isaac Newton | Laws of motion, gravitation |
| Albert Einstein | E = mc², photoelectric effect |
| Alexander Fleming | Penicillin, the first antibiotic (1928) |
| Edward Jenner | First vaccine (smallpox) |
| Homi J. Bhabha | Father of India's nuclear programme |

## 7. Asked in past papers
- **Melting point** is a **physical** property.
- Rain is **acid rain** when its pH is below **5.6**.
- **Tooth enamel** is mainly **calcium phosphate**; acid below pH 5.5 damages it.
- **DDR** stands for **Double Data Rate**.
- **Avogadro's number** is **6.022 × 10²³**.
- **Acetylene** is burnt with oxygen in gas welding.
- The study of tree rings is **dendrochronology**.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **Physical vs chemical change** | No new substance vs new substance |
| **Concave vs convex mirror** | Torch and shaving mirror vs rear-view mirror |
| **Myopia vs hypermetropia lens** | Concave vs convex |
| **Baking soda vs washing soda** | NaHCO₃ vs Na₂CO₃·10H₂O |
| **Plaster of Paris vs gypsum** | ½ water vs 2 water molecules |
| **Acetylene vs LPG** | Welding vs cooking |
| **Anopheles vs Aedes** | Malaria vs dengue |
| **Vitamin C vs D** | Scurvy vs rickets |
| **Dendrochronology vs dendrology** | Age from tree rings vs study of trees |
| **Ornithology vs entomology** | Birds vs insects |

> **Trap:** Acid rain is below pH **5.6**, not below 7. Ordinary rain is already a little acidic.

## 9. Memory aids
- **"VIR"**: V = I × R. **"PVI"**: power = voltage × current.
- **"Mirror, Mirror: Cave shaves, Vex looks back"**: concave for shaving, convex for rear-view.
- **"Myopia Minus"**: short sight uses a concave (minus) lens.
- **"A-Night, C-Scurvy, D-Bones"** for vitamins.
- **"Dendro = tree, chrono = time"**.

## 10. One-minute revision
1. V = IR; P = VI; 1 unit = 1 kWh; India's mains 230 V, 50 Hz.
2. Light 3 × 10⁸ m/s; sound needs a medium.
3. Concave lens for myopia; convex mirror for rear view.
4. Melting point is physical; rusting is chemical.
5. pH 7 neutral; acid rain below 5.6; blood 7.4.
6. Baking soda NaHCO₃; washing soda Na₂CO₃·10H₂O; bleaching powder CaOCl₂.
7. Acetylene for welding; methane in CNG and biogas; air is 78% nitrogen.
8. Avogadro's number 6.022 × 10²³.
9. Enamel is calcium phosphate, the hardest substance in the body.
10. Dendrochronology = tree-ring dating; DDR = Double Data Rate.

## 11. Practice questions
**Q1 (Easy).** The melting point of a substance is a:
- A) Chemical property  B) Physical property  C) Biological property  D) Nuclear property
- **Answer: B.** Melting changes the state, not the substance.

**Q2 (Easy).** Which vitamin's lack causes scurvy?
- A) A  B) B1  C) C  D) D
- **Answer: C.**

**Q3 (Easy).** Which lens corrects short sight (myopia)?
- A) Convex  B) Concave  C) Cylindrical  D) Bifocal only
- **Answer: B.**

**Q4 (Medium).** Rain is called acid rain when its pH falls below:
- A) 7.0  B) 6.5  C) 5.6  D) 4.0
- **Answer: C.**

**Q5 (Medium).** Which gas is burnt with oxygen in gas welding?
- A) Methane  B) Acetylene  C) Butane  D) Hydrogen sulphide
- **Answer: B.**

**Q6 (Medium).** Tooth enamel is mainly made of:
- A) Calcium carbonate  B) Calcium phosphate  C) Sodium chloride  D) Keratin
- **Answer: B.**

**Q7 (Medium).** What is the chemical formula of baking soda?
- A) Na₂CO₃  B) NaCl  C) NaHCO₃  D) CaOCl₂
- **Answer: C.**

**Q8 (Medium).** What does DDR stand for in DDR4 RAM?
- A) Dual Data Read  B) Double Data Rate  C) Direct Data Route  D) Dynamic Data RAM
- **Answer: B.**

**Q9 (Hard).** What is the value of Avogadro's number?
- A) 6.022 × 10²³  B) 3 × 10⁸  C) 9.8 × 10²  D) 1.6 × 10⁻¹⁹
- **Answer: A.** 3 × 10⁸ m/s is the speed of light; 1.6 × 10⁻¹⁹ C is the charge of an electron.

**Q10 (Hard).** The study of tree rings to find the age of a tree is called:
- A) Dendrology  B) Dendrochronology  C) Horticulture  D) Silviculture
- **Answer: B.**

## Sources
- NCERT Class 9 and 10 Science: https://ncert.nic.in/textbook.php
- MPESB 2026 rulebook: the general section includes science at Class 10 level.
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('mysql', 'ddl-dml', 'DDL, DML and database concepts: exam notes', $n$> **Exam focus:** About **2 of the 100 questions** test database concepts and SQL commands. The papers asked **UPDATE vs ALTER**, **referential integrity**, **InnoDB supports foreign keys**, **API** and even **who MySQL is named after**. Learn the command groups (DDL, DML, DCL, TCL) and the keys.

## 1. Understand the topic
- **Data** is raw facts; **information** is processed, useful data.
- A **database** is an organised collection of related data.
- A **DBMS** (Database Management System) is software that stores, finds and protects that data: **MySQL**, **Oracle**, **MS Access**, SQL Server, PostgreSQL.
- An **RDBMS** (relational DBMS) keeps data in **tables** that are linked by keys. The relational model was given by **E. F. Codd** (1970).
- **SQL** = **Structured Query Language**, the language used to talk to an RDBMS.

**MySQL facts**
- Open source RDBMS, first released in **1995** by MySQL AB (Sweden).
- Named after **My**, the daughter of co-founder **Michael "Monty" Widenius**. (MariaDB is named after his other daughter, Maria.)
- Owned by **Oracle** since 2010 (Sun bought it in 2008).
- Default port **3306**. Default storage engine **InnoDB**.

## 2. Table words
```
 Table: students           ← relation
 ┌────┬────────┬───────┐
 │ id │ name   │ marks │   ← attributes (columns, fields)
 ├────┼────────┼───────┤
 │ 1  │ Asha   │ 82    │   ← tuple (row, record)
 │ 2  │ Ravi   │ 75    │
 └────┴────────┴───────┘
```

| Word | Meaning |
| --- | --- |
| **Relation** | A table |
| **Tuple / record / row** | One entry in the table |
| **Attribute / field / column** | One kind of data |
| **Degree** | Number of **columns** (here 3) |
| **Cardinality** | Number of **rows** (here 2) |
| **Domain** | The set of allowed values for a column |
| **Schema** | The structure (design) of the database |

## 3. Keys and constraints
| Key | Meaning |
| --- | --- |
| **Primary key** | Uniquely identifies each row; **cannot be NULL or repeated**; one per table |
| **Candidate key** | Any column that could be the primary key |
| **Alternate key** | A candidate key not chosen as primary |
| **Composite key** | A primary key made of two or more columns |
| **Foreign key** | A column that refers to the primary key of **another (parent) table** |
| **Unique** | No repeats, but NULL is allowed |

| Constraint | Effect |
| --- | --- |
| `NOT NULL` | The column must have a value |
| `UNIQUE` | No two rows may have the same value |
| `DEFAULT` | Value used when none is given |
| `CHECK` | Value must pass a test (`CHECK (marks <= 100)`) |
| `AUTO_INCREMENT` | MySQL numbers new rows by itself |

- **Referential integrity**: every foreign key value must exist in the parent table. It stops an order from pointing to a customer who does not exist.
- **Entity integrity**: the primary key is never NULL.

## 4. SQL command groups
| Group | Full form | Commands | Works on |
| --- | --- | --- | --- |
| **DDL** | Data Definition Language | `CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `RENAME` | **Structure** (tables) |
| **DML** | Data Manipulation Language | `INSERT`, `UPDATE`, `DELETE`, (`SELECT`) | **Data** (rows) |
| **DQL** | Data Query Language | `SELECT` | Reading data |
| **DCL** | Data Control Language | `GRANT`, `REVOKE` | Permissions |
| **TCL** | Transaction Control Language | `COMMIT`, `ROLLBACK`, `SAVEPOINT` | Transactions |

## 5. DDL examples
```
CREATE DATABASE school;
USE school;
CREATE TABLE students (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(40) NOT NULL,
  marks INT,
  class_id INT,
  FOREIGN KEY (class_id) REFERENCES classes(id)
) ENGINE = InnoDB;

ALTER TABLE students ADD city VARCHAR(30);     -- add a column
ALTER TABLE students MODIFY marks DECIMAL(5,2); -- change a column
ALTER TABLE students DROP COLUMN city;          -- remove a column
DESC students;                                  -- show the structure
SHOW TABLES;
TRUNCATE TABLE students;   -- delete all rows, keep the table
DROP TABLE students;       -- delete the table itself
```

## 6. DML examples
```
INSERT INTO students (name, marks) VALUES ('Asha', 82);
UPDATE students SET marks = 85 WHERE id = 1;
DELETE FROM students WHERE marks < 33;
```

- **Without WHERE**, `UPDATE` changes **every** row and `DELETE` removes **every** row.

## 7. Data types
| Type | Holds |
| --- | --- |
| `INT` | Whole numbers |
| `DECIMAL(p, s)` / `FLOAT` | Numbers with decimals; DECIMAL is exact |
| **`CHAR(n)`** | **Fixed** length text (always uses n characters) |
| **`VARCHAR(n)`** | **Variable** length text (uses only what is needed) |
| `TEXT` | Long text |
| `DATE` | Date in **YYYY-MM-DD** form |
| `DATETIME` / `TIMESTAMP` | Date and time |
| `BOOLEAN` | Stored as TINYINT(1): 0 or 1 |

## 8. Transactions and engines
- A **transaction** is a group of steps done as one unit; `COMMIT` saves it and `ROLLBACK` undoes it.
- **ACID**: **A**tomicity (all or nothing), **C**onsistency, **I**solation, **D**urability (saved changes survive a crash).
- **InnoDB** (default engine) supports **foreign keys, transactions and row-level locking**. **MyISAM** (older) does not support foreign keys or transactions.
- **Normalisation** removes repeated data by splitting tables: 1NF (no repeating groups, single values), 2NF, 3NF.
- An **API** (Application Programming Interface) is the set of ready-made functions a program uses to create, read and search data in MySQL (for example, PHP's mysqli or PDO).

## 9. Asked in past papers
- **UPDATE** changes data already in a table; **ALTER** changes the table's structure.
- **Referential integrity** makes sure every foreign key value exists in the parent table.
- **InnoDB** supports foreign keys.
- A set of functions a program uses to work with the database is an **API**.
- MySQL is named after co-founder Michael Widenius's daughter, **My**.

## 10. Easily confused
| These | The deciding difference |
| --- | --- |
| **UPDATE vs ALTER** | Changes rows (DML) vs changes structure (DDL) |
| **DELETE vs TRUNCATE vs DROP** | Chosen rows (can roll back) vs all rows, table stays vs the whole table goes |
| **Primary key vs unique** | No NULL, one per table vs NULL allowed, many per table |
| **Primary key vs foreign key** | Identifies own rows vs points to another table |
| **Degree vs cardinality** | Columns vs rows |
| **CHAR vs VARCHAR** | Fixed vs variable length |
| **COMMIT vs ROLLBACK** | Save vs undo |
| **GRANT vs REVOKE** | Give vs take back permission |
| **InnoDB vs MyISAM** | Foreign keys and transactions vs neither |

> **Trap:** `SELECT` is listed under DML in many Indian textbooks and under DQL in others. If both DML and DQL are options, choose **DQL**; if only DML is offered, it is the answer.

## 11. Memory aids
- **"CAD-TR is DDL"**: Create, Alter, Drop, Truncate, Rename.
- **"IUD is DML"**: Insert, Update, Delete.
- **"GR for DCL"**: Grant, Revoke. **"CRS for TCL"**: Commit, Rollback, Savepoint.
- **"Degree = Down the top (columns), Cardinality = Count of rows."**
- **"My SQL, My daughter."**

## 12. One-minute revision
1. DBMS manages data; RDBMS uses linked tables (E. F. Codd).
2. SQL = Structured Query Language.
3. Row = tuple, column = attribute; degree = columns, cardinality = rows.
4. Primary key: unique and not NULL; foreign key points to a parent table.
5. Referential integrity: every foreign key value exists in the parent.
6. DDL: CREATE, ALTER, DROP, TRUNCATE. DML: INSERT, UPDATE, DELETE.
7. DCL: GRANT, REVOKE. TCL: COMMIT, ROLLBACK, SAVEPOINT.
8. UPDATE/DELETE without WHERE affect every row.
9. InnoDB (default) supports foreign keys and transactions.
10. MySQL: 1995, port 3306, owned by Oracle, named after My.

## 13. Practice questions
**Q1 (Easy).** What does SQL stand for?
- A) Simple Query Language  B) Structured Query Language  C) Sequential Query Logic  D) Standard Question Language
- **Answer: B.**

**Q2 (Easy).** Which command changes data already stored in a table?
- A) ALTER  B) UPDATE  C) MODIFY  D) CHANGE
- **Answer: B.** ALTER changes the structure.

**Q3 (Easy).** Which key uniquely identifies each row and cannot be NULL?
- A) Foreign key  B) Primary key  C) Unique key  D) Alternate key
- **Answer: B.**

**Q4 (Medium).** CREATE, ALTER and DROP belong to:
- A) DML  B) DCL  C) DDL  D) TCL
- **Answer: C.**

**Q5 (Medium).** A table has 5 columns and 40 rows. What is its degree?
- A) 5  B) 40  C) 45  D) 200
- **Answer: A.** Degree counts columns; cardinality (40) counts rows.

**Q6 (Medium).** Which rule makes sure every foreign key value exists in the parent table?
- A) Entity integrity  B) Referential integrity  C) Normalisation  D) Domain integrity
- **Answer: B.**

**Q7 (Medium).** Which MySQL storage engine supports foreign keys?
- A) MyISAM  B) MEMORY  C) InnoDB  D) CSV
- **Answer: C.**

**Q8 (Medium).** Which command removes all rows but keeps the table structure?
- A) DROP  B) TRUNCATE  C) REVOKE  D) ROLLBACK
- **Answer: B.**

**Q9 (Hard).** Which pair belongs to DCL?
- A) COMMIT, ROLLBACK  B) GRANT, REVOKE  C) INSERT, DELETE  D) CREATE, DROP
- **Answer: B.**

**Q10 (Hard).** MySQL was named after:
- A) A Swedish city  B) A founder's daughter  C) The word "my" in "my database"  D) An Oracle product
- **Answer: B.** Michael Widenius named it after his daughter My.

## Sources
- MySQL 8.0 Reference Manual: https://dev.mysql.com/doc/refman/8.0/en/
- InnoDB and foreign keys: https://dev.mysql.com/doc/refman/8.0/en/create-table-foreign-keys.html
- DGT COPA CTS 3.0 (database module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('mysql', 'queries', 'SELECT and joins: exam notes', $n$> **Exam focus:** About **2 of the 100 questions** test queries and database software. Expect **SELECT clauses** (WHERE, ORDER BY, GROUP BY, HAVING), **aggregate functions**, **LIKE patterns** and **joins**. The papers also asked **MS Access forms** (single item, split form), the **label** control, and **which software is a DBMS (Oracle)**.

## 1. Understand the topic
A **query** asks the database a question. In SQL every query starts with `SELECT`. The clauses always come in this order:

```
SELECT   columns          ← what to show
FROM     table            ← where from
WHERE    condition        ← filter rows (before grouping)
GROUP BY column           ← make groups
HAVING   condition        ← filter groups (after grouping)
ORDER BY column ASC/DESC  ← sort
LIMIT    n;               ← only the first n rows (MySQL)
```

All examples below use this table:

| id | name | city | marks |
| --- | --- | --- | --- |
| 1 | Asha | Indore | 82 |
| 2 | Ravi | Bhopal | 75 |
| 3 | Meena | Indore | 91 |
| 4 | Imran | Gwalior | NULL |

## 2. SELECT and WHERE
```
SELECT * FROM students;                       -- all columns, all rows
SELECT name, marks FROM students;             -- two columns
SELECT DISTINCT city FROM students;           -- Indore, Bhopal, Gwalior (no repeats)
SELECT name FROM students WHERE marks > 80;   -- Asha, Meena
SELECT name AS student FROM students;         -- AS renames a column in the result
```

| Operator | Example | Meaning |
| --- | --- | --- |
| `=`, `<>` or `!=` | `city = 'Indore'` | Equal, not equal |
| `>`, `<`, `>=`, `<=` | `marks >= 75` | Comparison |
| `AND`, `OR`, `NOT` | `city = 'Indore' AND marks > 85` | Combine conditions (Meena) |
| **`BETWEEN`** | `marks BETWEEN 75 AND 85` | **Includes both ends** (Asha, Ravi) |
| **`IN`** | `city IN ('Bhopal', 'Gwalior')` | Any value in the list |
| **`LIKE`** | `name LIKE 'M%'` | Pattern match (Meena) |
| **`IS NULL`** | `marks IS NULL` | Imran; `= NULL` never works |

**LIKE wildcards**
| Pattern | Matches |
| --- | --- |
| `%` | Any number of characters (zero or more) |
| `_` | Exactly **one** character |
| `'A%'` | Starts with A |
| `'%a'` | Ends with a |
| `'%ee%'` | Contains ee |
| `'_a%'` | Second letter is a (Ravi) |

## 3. Sorting and limiting
```
SELECT name, marks FROM students ORDER BY marks DESC;   -- highest first
SELECT name FROM students ORDER BY city, name;          -- by city, then name
SELECT name FROM students ORDER BY marks DESC LIMIT 1;  -- the topper
```

- **ASC** (ascending) is the **default**.

## 4. Aggregate functions
| Function | Result on the table |
| --- | --- |
| `COUNT(*)` | 4 (counts every row) |
| `COUNT(marks)` | **3** (NULL is not counted) |
| `SUM(marks)` | 248 |
| `AVG(marks)` | 82.67 (248 ÷ 3; NULL is ignored) |
| `MAX(marks)` | 91 |
| `MIN(marks)` | 75 |

## 5. GROUP BY and HAVING
```
SELECT city, COUNT(*) FROM students GROUP BY city;
-- Indore 2, Bhopal 1, Gwalior 1

SELECT city, AVG(marks) FROM students GROUP BY city HAVING AVG(marks) > 80;
-- Indore 86.5
```

- **WHERE** filters **rows** before grouping and **cannot** use aggregate functions.
- **HAVING** filters **groups** after grouping and **can** use them.

## 6. Joins
Two tables are joined on a matching column, usually a foreign key.

| Join | Returns |
| --- | --- |
| **INNER JOIN** | Only rows that match in **both** tables |
| **LEFT JOIN** | **All rows of the left** table, plus matches (NULL where none) |
| **RIGHT JOIN** | All rows of the right table, plus matches |
| **CROSS JOIN** | Every row with every row (**Cartesian product**: 3 rows × 4 rows = 12) |
| Self join | A table joined to itself |

```
SELECT s.name, c.teacher
FROM students s INNER JOIN classes c ON s.class_id = c.id;
```

- MySQL has **no FULL OUTER JOIN**; it is made by joining a LEFT and a RIGHT join with `UNION`.
- **UNION** joins the results of two SELECTs and removes repeats; **UNION ALL** keeps them.
- A **subquery** is a SELECT inside another: `WHERE marks > (SELECT AVG(marks) FROM students)` gives Meena.

## 7. Useful functions
| Function | Result |
| --- | --- |
| `UPPER('abc')`, `LOWER('ABC')` | ABC, abc |
| `LENGTH('Asha')` | 4 |
| `CONCAT('MP', '-', 'ITI')` | MP-ITI |
| `SUBSTRING('COMPUTER', 1, 3)` | COM |
| `ROUND(82.666, 1)` | 82.7 |
| `NOW()`, `CURDATE()` | Current date and time, current date |

## 8. MS Access basics
**MS Access** is Microsoft's desktop DBMS (file type **.accdb**; older **.mdb**). **Oracle**, **MySQL** and **Access** are all DBMS software; Excel is not.

| Access object | Job |
| --- | --- |
| **Table** | Stores the data |
| **Query** | Finds and filters data |
| **Form** | Screen for entering and viewing data |
| **Report** | Formatted output for printing |
| Macro / Module | Automates tasks / VBA code |

| Form type | Shows |
| --- | --- |
| **Single item form** | **One record at a time** |
| **Multiple items form** | Many records, like a list |
| **Split form** | A **datasheet and a single record together**, kept on the same record |
| Datasheet form | Rows and columns like a table |

| Control | Job |
| --- | --- |
| **Label** | **Fixed text** that describes another control |
| **Text box** | Shows or takes data from a field |
| Combo box / list box | Choose from a list |
| Command button | Runs an action |

- Access views: **Datasheet view** (enter data) and **Design view** (change structure).
- The **Primary Key** button in Design view sets the key; AutoNumber numbers new records.

## 9. Asked in past papers
- In Access, a **single item form** shows one record at a time.
- A **split form** shows a datasheet and a single record together.
- A **label** shows fixed text that tells the user what a box is for.
- **Oracle** is a database management system.

## 10. Easily confused
| These | The deciding difference |
| --- | --- |
| **WHERE vs HAVING** | Rows, before grouping, no aggregates vs groups, after grouping |
| **% vs _** | Any number of characters vs exactly one |
| **COUNT(*) vs COUNT(column)** | Every row vs only non-NULL values |
| **INNER vs LEFT JOIN** | Matches only vs all left rows too |
| **UNION vs UNION ALL** | Removes repeats vs keeps them |
| **ORDER BY vs GROUP BY** | Sorts vs makes groups |
| **Single item vs split form** | One record vs datasheet plus one record |
| **Label vs text box** | Fixed text vs data from a field |

> **Trap:** `BETWEEN 75 AND 85` **includes** 75 and 85. And `marks = NULL` returns nothing: always write `IS NULL`.

## 11. Memory aids
- **"Some Friends Will Go Home On Lunch"**: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.
- **"Percent = plenty, underscore = one."**
- **"WHERE for rows, HAVING for heaps (groups)."**
- **"Left join leaves nobody on the left behind."**
- Access objects: **"TQFR"**: Tables, Queries, Forms, Reports.

## 12. One-minute revision
1. Order: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.
2. DISTINCT removes repeats; AS renames.
3. BETWEEN includes both ends; IN takes a list.
4. LIKE: % any, _ one character.
5. IS NULL, never = NULL.
6. ORDER BY is ASC by default; DESC for highest first.
7. COUNT(*) counts all rows; other aggregates skip NULL.
8. WHERE before grouping; HAVING after.
9. INNER = matches only; LEFT = all left rows; CROSS = every pair.
10. Access: single item form = one record; split form = both; label = fixed text.

## 13. Practice questions
**Q1 (Easy).** Which keyword sorts the result of a query?
- A) SORT BY  B) ORDER BY  C) GROUP BY  D) ARRANGE
- **Answer: B.**

**Q2 (Easy).** Which of these is a database management system?
- A) Photoshop  B) Oracle  C) Chrome  D) Notepad
- **Answer: B.**

**Q3 (Easy).** Which keyword removes repeated values from a result?
- A) UNIQUE  B) DISTINCT  C) DIFFERENT  D) SINGLE
- **Answer: B.**

**Q4 (Medium).** `name LIKE '_a%'` matches names whose:
- A) First letter is a  B) Second letter is a  C) Last letter is a  D) Only letter is a
- **Answer: B.**

**Q5 (Medium).** A column has the values 10, 20, NULL and 30. What does `COUNT(column)` return?
- A) 4  B) 3  C) 60  D) NULL
- **Answer: B.** NULL is not counted.

**Q6 (Medium).** Which clause filters groups made by GROUP BY?
- A) WHERE  B) HAVING  C) ORDER BY  D) LIMIT
- **Answer: B.**

**Q7 (Medium).** Which join returns all rows of the left table even when there is no match?
- A) INNER JOIN  B) LEFT JOIN  C) CROSS JOIN  D) SELF JOIN
- **Answer: B.**

**Q8 (Medium).** In MS Access, which form shows one record at a time?
- A) Split form  B) Multiple items form  C) Single item form  D) Datasheet
- **Answer: C.**

**Q9 (Hard).** Which Access form shows a datasheet and a single record together?
- A) Split form  B) Pivot form  C) Navigation form  D) Modal form
- **Answer: A.**

**Q10 (Hard).** A table with 3 rows is cross joined with a table of 5 rows. How many rows result?
- A) 8  B) 5  C) 15  D) 3
- **Answer: C.** A cross join pairs every row with every row: 3 × 5.

## Sources
- MySQL SELECT statement: https://dev.mysql.com/doc/refman/8.0/en/select.html
- Microsoft Access forms: https://support.microsoft.com/office/create-a-form-in-access-5d550a3d-92e1-4f38-9772-7e7e21e80c6b
- DGT COPA CTS 3.0 (database module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('networking', 'devices', 'Network devices and cabling: exam notes', $n$> **Exam focus:** About **4 of the 100 questions** come from network devices and cabling. Most asked: **which device does a job** (hub, switch, router, gateway, repeater, bridge, brouter), **the OSI layer of each device**, **connectors** (RJ-45, RJ-11, BNC, LC/SC/ST), **cable types** and their limits, **Wi-Fi and Ethernet standards**, and **peer-to-peer vs client–server**.

## 1. Understand the topic
Network devices join computers and carry data between them. The easiest way to remember what a device does is to ask **which address it reads**:
- a **hub** or **repeater** reads **no address**; it just repeats bits (Physical layer, 1);
- a **switch** or **bridge** reads **MAC addresses** (Data Link layer, 2);
- a **router** reads **IP addresses** (Network layer, 3);
- a **gateway** understands whole **protocols** (can work at all layers, up to 7).

```
 PC ─┐
 PC ─┼─ SWITCH ── ROUTER ── MODEM / ONT ── ISP ── Internet
 PC ─┘   (inside one LAN)  (between networks)
 Laptop ~~~ ACCESS POINT ─┘ (Wi-Fi joins the wired LAN)
```

**Network models:**
- **Peer-to-peer (P2P)**: **every computer is both client and server**; no central server; cheap and good for a small office or home.
- **Client–server**: files, printers and applications are kept on a **central server**; clients request services. Easier to secure, back up and manage; used in larger offices.

## 2. Network devices
| Device | OSI layer | What it does |
| --- | --- | --- |
| **NIC** (network interface card / network adapter) | 1–2 | Connects a computer to the network; holds the **48-bit MAC address** |
| **Repeater** | **1 Physical** | **Regenerates (strengthens) a weak signal** so it can travel further |
| **Hub** | **1 Physical** | Sends every incoming signal **to all ports**; one shared collision domain. Active hubs amplify; passive hubs do not |
| **Bridge** | **2 Data Link** | Joins **two LAN segments** and filters traffic by MAC address |
| **Switch** | **2 Data Link** | **Learns MAC addresses** and sends each frame **only to the port where it is needed**; each port is its own collision domain |
| Layer-3 switch | 3 | A switch that can also route between VLANs |
| **Router** | **3 Network** | **Moves packets between different networks by reading IP addresses**; chooses the best path using a routing table; separates broadcast domains |
| **Brouter** | 2 and 3 | **Works as both bridge and router**: routes the protocols it knows and bridges the others |
| **Gateway** | **All layers (up to 7)** | **Joins networks that use different protocols** and translates between them |
| **Modem** (modulator–demodulator) | 1 | Converts **digital** computer signals to **analog** line signals and back (dial-up, DSL, cable modem) |
| **Access point (WAP)** | 2 | Lets **wireless devices join a wired LAN** |
| Wireless router | 1–3 | Router + switch + access point in one box (home Wi-Fi) |
| **Firewall** | 3–7 | Allows or blocks traffic by rules |
| Proxy server | 7 | Makes requests on behalf of clients; can cache pages and filter sites |
| ONT / ONU | 1 | Fibre box at home that converts light to Ethernet (FTTH) |
| Patch panel | 1 | Ends fixed building cables in a rack, so short patch cords can link them to a switch |

> **Trap:** A **hub** sends data to **all** ports; a **switch** sends it **only** to the right port. A **router** connects **different networks**; a **switch** connects devices **inside one network**.

## 3. Twisted-pair cables
Twisted pairs reduce interference (crosstalk). **UTP** (unshielded) is the most common LAN cable; **STP** (shielded) has foil for noisy places.

| Category | Highest speed | Notes |
| --- | --- | --- |
| Cat 3 | 10 Mbps | Telephone, old 10Base-T |
| Cat 5 | 100 Mbps | Fast Ethernet |
| **Cat 5e** | 1 Gbps | Most common in offices |
| Cat 6 | 1 Gbps (10 Gbps up to 55 m) | |
| Cat 6a | 10 Gbps up to 100 m | |
| Cat 7 / 8 | 10 / 25–40 Gbps | Shielded, data centres |

- A twisted-pair Ethernet cable ends in an **RJ-45** connector (**8 pins**, 4 pairs). A telephone line uses **RJ-11** (smaller, 4 or 6 positions).
- A copper Ethernet segment (UTP) can be at most **100 metres** long.
- Colour standards: **T568A** and **T568B**.

| Straight-through cable | Crossover cable |
| --- | --- |
| **Same standard on both ends** (T568B–T568B) | **T568A on one end, T568B on the other** |
| Joins **unlike devices**: PC to switch, switch to router | Joins **like devices**: PC to PC, switch to switch |

A **rollover (console) cable** connects a PC to a router's console port. Modern devices with **Auto-MDIX** work with either cable.

**Tools:** **crimping tool** (fits RJ-45 plugs), **punch-down tool** (fits wires into a patch panel or keystone jack), **cable tester** (checks each wire), wire stripper, **LAN tester**.

## 4. Coaxial cable
A copper centre wire, insulation, a braided shield and an outer cover.
| Cable | Impedance | Use |
| --- | --- | --- |
| **RG-58** | **50 ohm** | **Thin Ethernet (10Base2)** with **BNC** connectors |
| RG-8 | 50 ohm | Thick Ethernet (10Base5) |
| **RG-59** | **75 ohm** | **Cable TV**, CCTV |
| RG-6 | 75 ohm | Cable TV, satellite, broadband (F-connector) |

- **10Base2** = 10 Mbps, baseband, about 185–200 m (thinnet). **10Base5** = 500 m (thicknet).
- Coax connectors: **BNC**, F-type, N-type.

## 5. Optical fibre
**Fibre-optic cable carries data as light** through glass or plastic. It is very fast, goes long distances, and is **not affected by electrical noise** (EMI) or lightning; it is hard to tap, so it is secure.
| Single-mode fibre (SMF) | Multimode fibre (MMF) |
| --- | --- |
| Very thin core (about 9 µm); one light path | Thicker core (50 or 62.5 µm); many paths |
| **Laser** light; very long distances (tens of km) | **LED** or VCSEL light; shorter distances (up to about 500 m at 10 Gbps) |
| Telecom backbones, ISPs | Inside buildings and data centres |

- Fibre connectors: **LC** (Lucent Connector, small), **SC** (square, push-pull), **ST** (round, twist-lock), MT-RJ.
- **10GBASE-SR** = short reach on multimode; **10GBASE-LR** = **10 Gbps over single-mode up to 10 km** (long reach); **10GBASE-ER** = extended reach, 40 km.

## 6. Ethernet naming
**Speed + BASE (baseband) + medium.** Example: **100BASE-TX** = 100 Mbps over twisted pair.
| Standard | Speed | Medium |
| --- | --- | --- |
| 10BASE5 / 10BASE2 | 10 Mbps | Thick / thin coax |
| **10BASE-T** | 10 Mbps | Twisted pair |
| **100BASE-TX** (Fast Ethernet) | 100 Mbps | Cat 5 UTP |
| **1000BASE-T** (Gigabit) | 1 Gbps | Cat 5e/6 UTP |
| 1000BASE-SX / LX | 1 Gbps | Multimode / single-mode fibre |
| 10GBASE-T | 10 Gbps | Cat 6a UTP |

Ethernet uses **CSMA/CD** (Carrier Sense Multiple Access with Collision Detection) on shared media. Wi-Fi uses **CSMA/CA** (Collision Avoidance).

## 7. Wireless standards
| IEEE standard | Name | Band | Top speed |
| --- | --- | --- | --- |
| 802.11b | — | 2.4 GHz | 11 Mbps |
| 802.11a | — | 5 GHz | 54 Mbps |
| 802.11g | — | 2.4 GHz | 54 Mbps |
| 802.11n | Wi-Fi 4 | 2.4 / 5 GHz | 600 Mbps |
| 802.11ac | Wi-Fi 5 | 5 GHz | about 3.5 Gbps |
| 802.11ax | Wi-Fi 6 / 6E | 2.4 / 5 / 6 GHz | about 9.6 Gbps |

- **IEEE 802.11 = Wi-Fi (wireless LAN)**, **802.3 = Ethernet**, **802.5 = Token Ring**, **802.15 = Bluetooth (PAN)**, 802.16 = WiMAX.
- **SSID** is the network name. Security: WEP (weak, old) → WPA → **WPA2** → **WPA3** (newest).
- **Bluetooth** (802.15.1) range is about 10 m; it forms a **piconet**. **Infrared** needs line of sight. **NFC** works within a few centimetres.

## 8. Network size and terms
- **PAN** (personal, a few metres), **LAN** (room or building), **CAN** (campus), **MAN** (city), **WAN** (country or world; **the Internet is the largest WAN**).
- **Bandwidth**: the amount of data a link can carry per second, measured in **bps** (Kbps, Mbps, Gbps).
- **Latency**: delay; **throughput**: actual data delivered.
- **Collision domain**: devices whose signals can collide; **switches split collision domains**. **Broadcast domain**: devices that receive a broadcast; **routers split broadcast domains**.
- **VLAN**: one physical switch split into separate logical networks.

## 9. Asked in past papers
- **802.11** is the Wi-Fi family; 802.3 Ethernet, 802.5 token ring, 802.15 Bluetooth.
- A twisted-pair cable joins a computer with an **RJ-45** connector; RJ-11 is for telephones.
- A **hub** works at the **Physical** layer.
- In a **peer-to-peer** network every computer is both client and server; in **client–server** files are kept on a central computer.
- A **switch** sends each frame only where it is needed.
- A **gateway** joins networks using different protocols.
- A **repeater** makes a weak signal strong again.
- A **router** sends packets between networks by reading IP addresses.
- **Fibre optic** cable carries data as light; **LC** is a fibre connector.
- **RG-59** coaxial cable is **75 ohm** (cable TV); thin Ethernet **10Base2** used **RG-58** (50 ohm).
- A **brouter** works as both bridge and router.
- **10GBASE-LR** carries 10 Gbps over single-mode fibre up to 10 km.

## 10. Easily confused
| These | The deciding difference |
| --- | --- |
| **Hub vs switch** | Sends to all ports (layer 1) vs only to the destination port by MAC (layer 2) |
| **Switch vs router** | Inside one LAN by MAC vs between networks by IP |
| **Bridge vs switch** | Joins two segments, few ports vs many ports, a "multi-port bridge" |
| **Router vs gateway** | Same protocol, different networks vs different protocols, translates |
| **Repeater vs amplifier** | Regenerates a clean digital signal vs boosts signal and noise |
| **Modem vs router** | Converts signals for the ISP line vs directs packets between networks |
| **Straight vs crossover** | Unlike devices vs like devices |
| **RJ-45 vs RJ-11** | 8-pin network vs smaller telephone connector |
| **Single-mode vs multimode** | Thin core, laser, long distance vs thick core, LED, short distance |
| **UTP vs STP** | No shield vs foil shield against interference |
| **Peer-to-peer vs client–server** | All equal vs central server |

## 11. Memory aids
- **"Hubs Shout, Switches Whisper, Routers Read maps"**: hub to all, switch to one, router by IP.
- **Layer by letters**: **R**epeater and hub **1**; **B**ridge and **S**witch **2**; **R**outer **3**; **G**ateway **all**.
- **RJ-45 = 4 pairs, 8 pins, LAN**; **RJ-11 = 1 phone line**.
- **75 ohm = TV**; **50 ohm = old Ethernet**.
- **S-L-E** for 10G fibre: **S**hort, **L**ong (10 km), **E**xtended (40 km).

## 12. One-minute revision
1. Repeater and hub: layer 1. Bridge and switch: layer 2. Router: layer 3. Gateway: all layers.
2. Switch sends to one port by MAC; hub sends to all.
3. Router joins different networks by IP; gateway joins different protocols.
4. Brouter = bridge + router.
5. RJ-45 for UTP (8 pins); RJ-11 for phone; BNC for coax; LC/SC/ST for fibre.
6. UTP Ethernet limit 100 m.
7. Straight-through for unlike devices; crossover for like devices.
8. Fibre carries light, immune to electrical noise; single-mode for long distance.
9. 802.3 Ethernet, 802.11 Wi-Fi, 802.15 Bluetooth.
10. P2P = all equal; client–server = central server.

## 13. Practice questions
**Q1 (Easy).** Which device sends data only to the port where the destination computer is connected?
- A) Hub  B) Repeater  C) Switch  D) Modem
- **Answer: C.** A hub sends to every port.

**Q2 (Easy).** Which connector is used on a twisted-pair LAN cable?
- A) RJ-11  B) RJ-45  C) BNC  D) LC
- **Answer: B.**

**Q3 (Easy).** Which device regenerates a weak signal?
- A) Router  B) Repeater  C) Gateway  D) Bridge
- **Answer: B.**

**Q4 (Medium).** At which OSI layer does a router work?
- A) Physical  B) Data Link  C) Network  D) Transport
- **Answer: C.** It reads IP addresses.

**Q5 (Medium).** Which cable is best between two buildings 2 km apart near heavy electrical machines?
- A) UTP Cat 5e  B) STP  C) Coaxial RG-59  D) Single-mode fibre
- **Answer: D.** Fibre is immune to electrical noise and covers long distances.

**Q6 (Medium).** Two computers are joined directly without a switch (no Auto-MDIX). Which cable is needed?
- A) Straight-through  B) Crossover  C) Rollover  D) Coaxial
- **Answer: B.** Like devices need a crossover cable.

**Q7 (Medium).** Which IEEE standard is Wi-Fi?
- A) 802.3  B) 802.5  C) 802.11  D) 802.15
- **Answer: C.**

**Q8 (Medium).** A small office has five computers sharing files with no dedicated server. This is a:
- A) Client–server network  B) Peer-to-peer network  C) MAN  D) VLAN
- **Answer: B.**

**Q9 (Hard).** Which device translates between networks that use different protocols?
- A) Switch  B) Bridge  C) Gateway  D) Hub
- **Answer: C.**

**Q10 (Hard).** What is the impedance of RG-59 coaxial cable?
- A) 50 ohm  B) 75 ohm  C) 93 ohm  D) 100 ohm
- **Answer: B.** RG-58 is 50 ohm.

## Sources
- DGT COPA CTS 3.0, pages 11-13 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE 802 LAN/MAN standards: https://www.ieee802.org
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('networking', 'internet', 'Internet services and protocols: exam notes', $n$> **Exam focus:** About **4 of the 100 questions** come from the Internet, the web and email. Most asked: **protocols and their ports** (HTTP, FTP, SMTP, POP3, IMAP, Telnet), **email fields** (CC, BCC), **browser vs search engine**, **internet history** (ARPANET, WWW) and **who runs the internet** (ICANN, ISOC, IETF).

## 1. Understand the topic
The **Internet** is a worldwide **network of networks** that all use the **TCP/IP** protocols. Nobody owns it; organisations coordinate its addresses and standards.

The **World Wide Web (WWW)** is **one service on the Internet**: linked documents (web pages) that you open in a **web browser** using **HTTP/HTTPS**. Email, file transfer, video calls, online games and chat are other services.

```
 You type a URL in the browser
   → DNS turns the domain name into an IP address
   → the browser connects to the web server (port 80 or 443)
   → the server sends the page (HTML, CSS, JavaScript, pictures)
   → the browser displays it
```

**Ways to connect:** dial-up (modem on a phone line, up to 56 Kbps), **DSL/ADSL** (broadband on a phone line), cable broadband, **fibre (FTTH)**, **mobile data** (3G, 4G, 5G), **Wi-Fi hotspot**, satellite, leased line. An **ISP** (Internet Service Provider, such as BSNL, Jio, Airtel) gives the connection. A **modem** (modulator–demodulator) changes digital signals to analog for a telephone line and back.

## 2. Web terms
| Term | Meaning |
| --- | --- |
| **Web page** | One document on the web, written in **HTML** |
| **Website** | A set of linked pages under one domain |
| **Home page** | The **first page** of a website; links to the others. Also the page a browser opens at start |
| **URL** | Uniform Resource Locator: the full address of a resource |
| **Hyperlink** | Clickable text or picture that opens another page |
| **Web browser** | Software that **opens and shows web pages**: Chrome, Firefox, Edge, Safari, Opera. **Mosaic** (1993) was the first popular graphical browser; **Netscape Navigator** followed |
| **Search engine** | A **website that finds pages**: **Google**, Bing, Yahoo, DuckDuckGo. It is **not** a browser |
| **Web server** | Computer and software that send pages: **Apache**, Nginx, Microsoft **IIS** |
| **Web hosting** | Renting space on a server to keep a website online |
| **Cookie** | Small piece of data a site stores in your browser (login, preferences) |
| **Cache** | Saved copies of pages and pictures so they load faster next time |
| **Bookmark / Favourite** | A saved link to a page |
| **History** | List of pages visited; **Incognito / Private** mode does not keep it |
| **Plug-in / extension** | Adds features to a browser |
| **Blog, vlog, wiki, forum, podcast** | Web logs, video logs, pages anyone can edit (Wikipedia), discussion boards, audio shows |
| **Intranet / Extranet** | Private network inside an organisation / part of it opened to partners |

**Parts of a URL:** `https://www.example.co.in:443/courses/copa.html?id=7#fees`
- `https` = **protocol**; `www.example.co.in` = **domain name** (host); `.in` = **top-level domain (TLD)**; `443` = port; `/courses/copa.html` = **path** and file; `?id=7` = query; `#fees` = fragment.

**Top-level domains:** .com (commercial), .org (organisation), .net (network), **.edu** (education), **.gov** (government), .mil (US military), .int (international bodies), **.in** (India), .uk, .us (country codes), .info, .biz, .ac.in (academic India), .nic.in (Indian government sites hosted by NIC), .gov.in.

## 3. Protocols and ports
| Protocol | Full form | Job | Port |
| --- | --- | --- | --- |
| **HTTP** | HyperText Transfer Protocol | Web pages | **80** |
| **HTTPS** | HTTP Secure | Encrypted web pages (TLS); padlock icon | **443** |
| **FTP** | **File Transfer Protocol** | **Uploading and downloading files** | **20** data, **21** control |
| SFTP / FTPS | Secure FTP | Encrypted file transfer | 22 / 990 |
| **SMTP** | Simple Mail Transfer Protocol | **Sending** email | **25** (587 for submission) |
| **POP3** | Post Office Protocol 3 | **Downloads** mail from the server to one computer | **110** |
| **IMAP** | Internet Message Access Protocol | **Keeps mail on the server**, so phone and laptop show the same inbox | **143** |
| **Telnet** | Teletype Network | Remote login, **not encrypted** | **23** |
| **SSH** | Secure Shell | Secure remote login (safe replacement for Telnet) | **22** |
| **DNS** | Domain Name System | Domain name → IP address | **53** |
| **DHCP** | Dynamic Host Configuration Protocol | Gives IP addresses automatically | 67/68 |
| SNMP | Simple Network Management Protocol | Monitors network devices | 161 |
| NTP | Network Time Protocol | Keeps clocks correct | 123 |
| **VoIP** | Voice over IP | Phone calls over the internet | — |

**History of FTP:** the first FTP specification was **RFC 114** by **Abhay Bhushan** (1971); the current standard is **RFC 959** (1985).

## 4. Email
- An email address is **username@domain** (name@example.com). The **@** sign separates the user name from the domain and must be in every address.
- **Fields:** **To** (main receivers), **CC** (carbon copy: others who should see it; **everyone sees CC addresses**), **BCC** (**blind** carbon copy: hidden; **only the sender** sees BCC addresses), **Subject**, **Body**, **Attachment** (paperclip icon).
- **Reply** answers the sender; **Reply All** answers everyone in To and CC; **Forward** sends the mail to someone new.
- Folders: Inbox, **Outbox** (waiting to be sent), **Sent**, **Drafts** (unfinished), **Spam/Junk**, **Trash/Bin**, Archive.
- **Signature**: text added automatically at the end. **Spam**: bulk unwanted email.
- **Email clients:** Outlook, Thunderbird, Apple Mail. **Webmail:** Gmail, Outlook.com, Yahoo Mail, Rediffmail.
- **Ray Tomlinson** sent the first network email in **1971** and chose the @ sign.
- **MIME** lets email carry attachments, pictures and non-English text.

## 5. Internet history
| Year | Event |
| --- | --- |
| **1969** | **ARPANET**, funded by the US Department of Defense (ARPA), connects 4 computers; **forerunner of the internet** |
| 1971 | First email (Ray Tomlinson); FTP (RFC 114) |
| 1974 | **Vint Cerf and Bob Kahn** design TCP/IP ("fathers of the internet") |
| 1983 | ARPANET switches to TCP/IP (1 January); DNS invented (Paul Mockapetris) |
| **1989** | **Tim Berners-Lee** proposes the **World Wide Web** at **CERN**; first website online in 1991 |
| 1993 | Mosaic browser |
| **15 August 1995** | **VSNL** starts public internet in India |
| 1998 | Google founded |

## 6. Who runs the internet
| Body | Role |
| --- | --- |
| **ICANN** (Internet Corporation for Assigned Names and Numbers, 1998) | **Coordinates IP address blocks and domain names worldwide**; through **IANA** it gives address blocks to regional registries (APNIC for Asia-Pacific), which pass them to ISPs |
| **ISOC** (Internet Society, **1992**) | **Non-profit that supports open internet standards** and is the home of the IETF |
| **IETF** (Internet Engineering Task Force) | Writes internet standards as **RFCs** (Request for Comments) |
| **W3C** (World Wide Web Consortium, 1994, led by Tim Berners-Lee) | Web standards: HTML, CSS, XML |
| IAB | Internet Architecture Board, oversees IETF |
| **NIXI** | National Internet Exchange of India; manages the **.in** registry |

## 7. Other internet services
- **Search operators**: "exact phrase" in quotes, minus sign to exclude (copa -syllabus), site:gov.in to search one site.
- **E-commerce, net banking, UPI**, e-governance (DigiLocker, UMANG), e-learning (SWAYAM, NPTEL).
- **Video conferencing**: Zoom, Google Meet, Microsoft Teams. **Instant messaging**: WhatsApp, Telegram.
- **Social media**: Facebook, X (Twitter), Instagram, LinkedIn, YouTube.
- **Cloud storage**: Google Drive, OneDrive, Dropbox.
- **IoT** (Internet of Things): everyday devices connected to the internet.
- **Saving a Word document as a web page** uses **HTML** (.htm/.html), so it opens directly in a browser.

## 8. Asked in past papers
- The first page of a website is the **home page**.
- Every email address must contain **@**.
- A **modem** changes digital signals to analog and back for a telephone line.
- **Google** is a search engine, not a web browser.
- **FTP** uploads and downloads files (ports 20 and 21).
- **POP3** downloads mail to the computer; SMTP sends mail.
- Addresses in **BCC** are seen **only by the sender**.
- A document saved as **HTML** opens directly in a browser.
- **ARPANET** (1969, US defence funding) led to the internet.
- **Telnet** uses port **23**; SSH 22, FTP 21, DNS 53, POP3 110.
- **IMAP** keeps mail on the server so all devices show the same inbox (port 143).
- **ICANN** coordinates IP address blocks and domain names.
- **ISOC** (1992) supports open standards and the IETF.
- The first FTP specification was **RFC 114** (1971).

## 9. Easily confused
| These | The deciding difference |
| --- | --- |
| **Internet vs WWW** | The worldwide network vs one service on it (linked web pages) |
| **Browser vs search engine** | Software that opens pages vs a website that finds pages |
| **Website vs web page** | Collection of pages vs one page |
| **HTTP vs HTTPS** | Plain text, port 80 vs encrypted with TLS, port 443 |
| **SMTP vs POP3 vs IMAP** | Sends vs downloads to one device vs keeps mail on the server in sync |
| **CC vs BCC** | Visible to all vs hidden from other receivers |
| **Reply All vs Forward** | Answers everyone already in the mail vs sends to someone new |
| **Telnet vs SSH** | Unencrypted, port 23 vs encrypted, port 22 |
| **Domain name vs IP address** | Human name vs number that DNS finds for it |
| **Intranet vs Internet** | Private to one organisation vs public |
| **ICANN vs IETF vs W3C** | Names and numbers vs internet standards (RFCs) vs web standards |
| **Upload vs download** | From your computer to a server vs from a server to your computer |

> **Trap:** Google Chrome is a **browser**; Google Search is a **search engine**. Questions often list "Google" alone: it means the search engine.

## 10. Memory aids
- **"Send Mail To People" = SMTP sends**; **"POP it down" = POP3 downloads**; **"IMAP In Many Apps Parallel"** keeps mail synced.
- **BCC = Blind**: receivers are blind to each other.
- **Ports ladder**: 20-21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS.
- **69 ARPANET, 89 Web, 95 India.**

## 11. One-minute revision
1. Internet = network of networks on TCP/IP; WWW = web pages over HTTP.
2. Browser opens pages; search engine finds them.
3. URL = protocol + domain + path; .in is India's TLD.
4. HTTP 80, HTTPS 443, FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, POP3 110, IMAP 143.
5. SMTP sends; POP3 downloads; IMAP keeps mail on the server.
6. BCC addresses are seen only by the sender.
7. ARPANET 1969; TCP/IP by Cerf and Kahn; WWW by Tim Berners-Lee at CERN, 1989.
8. VSNL started public internet in India on 15 August 1995.
9. ICANN manages names and numbers; ISOC supports IETF; W3C makes web standards.
10. A modem converts digital to analog and back.

## 12. Practice questions
**Q1 (Easy).** Which of these is a web browser?
- A) Google Search  B) Mozilla Firefox  C) Bing  D) Yahoo Search
- **Answer: B.** The others are search engines.

**Q2 (Easy).** Which protocol sends email from a mail client to the server?
- A) POP3  B) IMAP  C) SMTP  D) FTP
- **Answer: C.**

**Q3 (Easy).** Which symbol separates the user name from the domain in an email address?
- A) #  B) @  C) &  D) %
- **Answer: B.**

**Q4 (Medium).** Who can see the addresses in the BCC field?
- A) All receivers  B) Only CC receivers  C) Only the sender  D) Nobody
- **Answer: C.**

**Q5 (Medium).** Which protocol keeps email on the server so a phone and a laptop show the same inbox?
- A) POP3  B) IMAP  C) SMTP  D) HTTP
- **Answer: B.**

**Q6 (Medium).** What is the default port of HTTPS?
- A) 21  B) 80  C) 110  D) 443
- **Answer: D.**

**Q7 (Medium).** The World Wide Web was proposed by:
- A) Vint Cerf  B) Tim Berners-Lee  C) Ray Tomlinson  D) Bill Gates
- **Answer: B.** Vint Cerf co-designed TCP/IP; Ray Tomlinson sent the first email.

**Q8 (Medium).** Which early network, started in 1969, led to the internet?
- A) NSFNET  B) ARPANET  C) ERNET  D) Ethernet
- **Answer: B.**

**Q9 (Hard).** Which body coordinates domain names and IP address blocks worldwide?
- A) W3C  B) IETF  C) ICANN  D) ISOC
- **Answer: C.**

**Q10 (Hard).** In https://www.example.co.in/about, what is ".in"?
- A) Protocol  B) Path  C) Top-level domain  D) Port
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0 (internet and email scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IANA port numbers: https://www.iana.org/assignments/service-names-port-numbers
- ICANN: https://www.icann.org · Internet Society: https://www.internetsociety.org
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('networking', 'osi-tcpip', 'OSI and TCP/IP: exam notes', $n$> **Exam focus:** About **5 of the 100 questions** come from network models, addressing and topologies, and networking as a whole rose sharply in 2024. Most asked: **which OSI layer does a job**, **layer order**, **TCP vs UDP**, **IPv4/IPv6/MAC sizes**, **subnet masks and IP classes**, **topologies**, **transmission modes** and **protocols such as ARP, DHCP, PPP**.

## 1. Understand the topic
A **computer network** is two or more computers connected to share data and resources (printers, internet). A **protocol** is an agreed set of rules for communication, like a common language.

Moving a message needs many jobs: making signals, finding the right computer, choosing a route, checking errors and showing the result. **Network models** split these jobs into **layers**; each layer serves the one above it.

- The **OSI model** (Open Systems Interconnection) has **7 layers**. It was published by **ISO** in 1984. It is a **reference model** used for learning and troubleshooting.
- The **TCP/IP model** has **4 layers** (some books say 5). It is the model the **Internet actually uses**; it came from the US ARPANET project.

```
 SENDER                                   RECEIVER
 7 Application    data                        ^
 6 Presentation   data                        |
 5 Session        data                        |
 4 Transport      segment (TCP) / datagram    |
 3 Network        packet                      |
 2 Data Link      frame                       |
 1 Physical       bits  ----------------->  bits
```

Going down at the sender, each layer adds its own header (**encapsulation**). Going up at the receiver, the headers are removed (**decapsulation**). The data at each layer is a **PDU** (protocol data unit).

## 2. The seven OSI layers
| No. | Layer | Main job | Protocols and devices | PDU |
| --- | --- | --- | --- | --- |
| 7 | **Application** | Network services for user programs; closest to the user | HTTP, HTTPS, FTP, SMTP, POP3, IMAP, DNS, Telnet, SSH, SNMP, DHCP | Data |
| 6 | **Presentation** | Translation of formats, **encryption**, **compression** | JPEG, GIF, MPEG, ASCII, EBCDIC, SSL/TLS | Data |
| 5 | **Session** | Opens, manages and closes sessions (dialogue control, checkpoints) | RPC, NetBIOS, PPTP, SQL session | Data |
| 4 | **Transport** | End-to-end delivery, **port numbers**, segmentation, **flow control**, error recovery | **TCP, UDP** | Segment |
| 3 | **Network** | **Logical (IP) addressing** and **routing** | **IP**, ICMP, IGMP, ARP*, OSPF, RIP; **router**, layer-3 switch | Packet |
| 2 | **Data Link** | Framing, **MAC addressing**, error detection (CRC), media access | Ethernet, PPP, HDLC, Wi-Fi (802.11); **switch, bridge, NIC** | Frame |
| 1 | **Physical** | Sends raw **bits** as electrical, light or radio signals; cables and connectors | **Hub, repeater**, cables, RJ45, modem | Bits |

*ARP links layers 2 and 3; most books place it at the Network layer.

- Order from the **bottom (1) to the top (7)**: Physical, Data Link, Network, **Transport (4th)**, Session, Presentation, Application.
- Memory trick, bottom to top: **Please Do Not Throw Sausage Pizza Away**. Top to bottom: **All People Seem To Need Data Processing**.
- The Data Link layer has two sub-layers: **LLC** (Logical Link Control) and **MAC** (Media Access Control).

## 3. TCP/IP model and OSI side by side
| TCP/IP layer | Matching OSI layers | Protocols |
| --- | --- | --- |
| **Application** | Application + Presentation + Session (top three) | HTTP, FTP, SMTP, DNS, DHCP |
| **Transport** (Host-to-host) | Transport | TCP, UDP |
| **Internet** | Network | IP, ICMP, ARP |
| **Network Access** (Link) | Data Link + Physical | Ethernet, Wi-Fi |

## 4. TCP and UDP
| TCP | UDP |
| --- | --- |
| Transmission Control Protocol | User Datagram Protocol |
| **Connection-oriented**: sets up a connection first with a **three-way handshake (SYN, SYN-ACK, ACK)** | **Connectionless**: just sends |
| **Reliable**: acknowledgements, resends lost data, keeps order | **No delivery guarantee**, no order |
| Slower, bigger header (20 bytes) | **Faster**, small header (8 bytes) |
| Web, email, file transfer | **Video calls, live streaming, online games, DNS queries, VoIP** |

## 5. Addresses
| Address | Size | Layer | Example |
| --- | --- | --- | --- |
| **MAC (physical) address** | **48 bits**, 12 hex digits | Data Link | 00-1A-2B-3C-4D-5E |
| **IPv4 address** | **32 bits**, four numbers 0–255 separated by **dots** | Network | 192.168.1.10 |
| **IPv6 address** | **128 bits**, **eight groups of four hexadecimal digits** separated by **colons** | Network | 2001:0db8:0000:0000:0000:0000:0000:0001 |
| **Port number** | 16 bits (0–65535) | Transport | 443 |

- The MAC address is burned into the **NIC** by the maker; the first half (24 bits) identifies the maker (OUI).
- IPv6 short form: leading zeros may be dropped and **one** run of zero groups replaced by **::** (2001:db8::1).
- IPv4 gives about 4.3 billion addresses (2³²); IPv6 gives 2¹²⁸.

**IPv4 classes**
| Class | First number | Default subnet mask | Use |
| --- | --- | --- | --- |
| A | 1–126 | **255.0.0.0** (/8) | Very large networks |
| B | 128–191 | **255.255.0.0** (/16) | Medium networks |
| C | 192–223 | **255.255.255.0** (/24) | Small networks |
| D | 224–239 | — | **Multicast** |
| E | 240–255 | — | Experimental |

- **127.0.0.1** is the **loopback** address (localhost): the computer talking to itself.
- **Private addresses** (used inside homes and offices, not on the internet): **10.0.0.0–10.255.255.255**, **172.16.0.0–172.31.255.255**, **192.168.0.0–192.168.255.255**.
- **169.254.x.x** (APIPA) is self-assigned when no DHCP server answers.
- A **subnet mask** has **32 bits**; it separates the **network part** of an IP address from the **host (computer) part**. 255.255.255.0 = /24: the first three numbers are the network, the last is the host.
- Hosts in a subnet = 2ⁿ − 2, where n is the number of host bits (a /24 gives 254 usable hosts).
- **Default gateway**: the router address a computer uses to reach other networks.

## 6. Important protocols and port numbers
| Protocol | Job | Port |
| --- | --- | --- |
| **HTTP** | Web pages | **80** |
| **HTTPS** | Secure web (TLS) | **443** |
| **FTP** | File transfer | **20** (data), **21** (control) |
| **SSH** | Secure remote login | **22** |
| **Telnet** | Remote login (not encrypted) | **23** |
| **SMTP** | **Sending** email | **25** |
| **DNS** | Names to IP addresses | **53** |
| **DHCP** | **Gives IP addresses automatically** | 67/68 |
| TFTP | Simple file transfer over UDP | 69 |
| **POP3** | **Receiving** email (downloads) | **110** |
| NTP | Time synchronisation | 123 |
| **IMAP** | Receiving email (kept on server) | **143** |
| SNMP | Network management | 161 |
| RDP | Windows Remote Desktop | 3389 |

- **ARP** (Address Resolution Protocol) finds the **MAC address for a known IP address**; RARP does the reverse.
- **ICMP** carries error and test messages; **ping** uses ICMP echo to test whether another computer answers; **tracert/traceroute** shows the route.
- **SLIP** (Serial Line Internet Protocol) sent IP over a **serial line**. **PPP** (Point-to-Point Protocol) **replaced it**, adding **error checking and login authentication** (PAP, CHAP).
- **RPC** (Remote Procedure Call): a program runs a procedure that actually executes on another computer.
- **Samba** lets Linux/UNIX share files and printers with Windows using the **SMB** protocol.
- **NAT** lets many private addresses share one public IP.
- Useful commands: **ipconfig** (Windows) / **ifconfig** or `ip a` (Linux) show your own address; **ipconfig /all** shows the MAC; **nslookup** queries DNS; **netstat** lists connections.

## 7. Topologies
| Topology | Layout | Good | Bad |
| --- | --- | --- | --- |
| **Bus** | All computers on one main cable (backbone) | Cheap, little cable | One cable fault stops all; needs a **terminator at each end** to stop signals reflecting back |
| **Star** | All connect to a central **hub or switch** | Easy to add and find faults | Central device fails → network fails |
| **Ring** | Each computer joined to two neighbours in a **closed loop**; data passes from one to the next | Orderly; token passing avoids collisions | One break can stop the ring |
| **Mesh** | **Every computer linked directly to every other** | Very reliable | Costly; a full mesh of n nodes needs **n(n − 1)/2** links |
| **Tree** | **Star networks joined through a bus backbone** (star-bus) | Expandable, hierarchical | Backbone failure splits it |
| **Hybrid** | Mix of two or more | Flexible | Complex |

## 8. Transmission modes and network types
| Mode | Direction | Example |
| --- | --- | --- |
| **Simplex** | **One way only** | Radio, TV broadcast, keyboard to computer |
| **Half duplex** | **Both ways, one at a time** | **Walkie-talkie** |
| **Full duplex** | **Both ways at the same time** | **Telephone**, mobile call |

| Network | Area |
| --- | --- |
| **PAN** | Personal, a few metres (Bluetooth) |
| **LAN** | A room, building or campus |
| **CAN** | Campus |
| **MAN** | A city (cable TV network) |
| **WAN** | Country or world (the Internet is the largest WAN) |

**IEEE 802 standards:** **802.3 = Ethernet** (wired), **802.11 = Wi-Fi** (wireless LAN), 802.15 = Bluetooth/PAN, 802.16 = WiMAX, 802.5 = Token Ring. **Ethernet** was developed by **Robert Metcalfe** and his team at **Xerox PARC** in the 1970s.

**Peer-to-peer** networks have no central server; every computer is equal. **Client–server** networks have a server that provides services to clients.

## 9. Asked in past papers
- Data passing from one computer to the next in a **closed loop** is a **ring** topology.
- **UDP** is faster than TCP but does not confirm delivery.
- A radio broadcast is **simplex**; a walkie-talkie is **half duplex**; a telephone is **full duplex**.
- A **bridge** works at the **Data Link** layer.
- From the bottom, the **fourth** OSI layer is **Transport**.
- An IPv4 subnet mask has **32 bits**; Class C default mask is **255.255.255.0**.
- **IEEE 802.3** is Ethernet; Ethernet came from **Xerox PARC**.
- **Mesh**: every computer joined to every other.
- **SLIP** sent IP over a **serial line**; **PPP** replaced it with error checking and authentication.
- A **MAC address** is **48 bits**.
- The **Network layer** gives logical addresses and chooses routes.
- The **Presentation layer** handles encryption and format changes.
- The **Application layer** is at the top, closest to the user.
- **ping** tests whether another computer answers.
- **DHCP** gives IP addresses automatically; **ARP** finds the MAC for an IP address.
- A **bus** needs **terminators** to stop signals reflecting.
- IPv6 groups are separated by **colons** and each group has **4 hex digits**.
- TCP/IP's **Application** layer does the work of the top three OSI layers.
- **10.5.20.3** is a private IP address.
- **Samba** shares files between Linux and Windows.
- A **tree** topology joins star networks through one main cable.
- **RPC** runs a procedure on another computer.

## 10. Easily confused
| These | The deciding difference |
| --- | --- |
| **MAC vs IP address** | 48-bit fixed hardware address for the local link vs 32/128-bit logical address across networks |
| **Switch vs router** | Forwards frames inside a LAN by MAC (layer 2) vs moves packets between networks by IP (layer 3) |
| **Hub vs switch** | Repeats to every port (layer 1) vs sends only to the right port (layer 2) |
| **TCP vs UDP** | Reliable, connection-oriented vs fast, connectionless |
| **ARP vs DNS** | IP → MAC vs name → IP |
| **DHCP vs DNS** | Gives an IP address vs looks up an IP address |
| **SMTP vs POP3/IMAP** | Sends mail vs receives mail |
| **POP3 vs IMAP** | Downloads and usually removes from server vs keeps mail on the server in sync |
| **Session vs Transport** | Manages the dialogue vs delivers the data reliably |
| **Half vs full duplex** | One direction at a time vs both together |
| **Packet vs frame vs segment** | Layer 3 vs layer 2 vs layer 4 |

> **Trap:** "Fourth layer" counts **from the bottom** (Transport). Counting from the top, the fourth layer is also Transport, because 7 layers have Transport in the middle. The **third** from the bottom is **Network**; the third from the top is **Session**.

## 11. Memory aids
- **Please Do Not Throw Sausage Pizza Away** (1 → 7).
- **Bits → Frames → Packets → Segments → Data** ("Big Fat Pigs Sit Down").
- **Hub 1, Switch 2, Router 3**.
- **48 – 32 – 128**: MAC, IPv4, IPv6 bits.
- **Ports**: 20/21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS.

## 12. One-minute revision
1. OSI 7 layers (ISO); TCP/IP 4 layers (Internet).
2. Bottom to top: Physical, Data Link, Network, Transport, Session, Presentation, Application.
3. Router layer 3; switch and bridge layer 2; hub and repeater layer 1.
4. Presentation = encryption, compression, format.
5. TCP reliable with 3-way handshake; UDP fast, no guarantee.
6. MAC 48 bits; IPv4 32 bits with dots; IPv6 128 bits, 8 groups of 4 hex digits with colons.
7. Class C mask 255.255.255.0; private 10.x, 172.16–31.x, 192.168.x; 127.0.0.1 loopback.
8. DHCP gives addresses; DNS names → IP; ARP IP → MAC; ping uses ICMP.
9. Ring = loop; mesh = everyone linked, n(n−1)/2; bus needs terminators; tree = stars on a bus.
10. Simplex radio; half duplex walkie-talkie; full duplex telephone.

## 13. Practice questions
**Q1 (Easy).** Which OSI layer is responsible for routing packets between networks?
- A) Data Link  B) Transport  C) Network  D) Session
- **Answer: C.** Routers and IP work at the Network layer.

**Q2 (Easy).** How many bits are in an IPv4 address?
- A) 16  B) 32  C) 48  D) 128
- **Answer: B.** MAC is 48 and IPv6 is 128.

**Q3 (Easy).** A walkie-talkie works in which mode?
- A) Simplex  B) Half duplex  C) Full duplex  D) Multiplex
- **Answer: B.** Both sides talk, but one at a time.

**Q4 (Medium).** Which protocol gives a laptop its IP address automatically when it joins Wi-Fi?
- A) DNS  B) ARP  C) DHCP  D) SMTP
- **Answer: C.**

**Q5 (Medium).** Which is the default subnet mask of a Class B address?
- A) 255.0.0.0  B) 255.255.0.0  C) 255.255.255.0  D) 255.255.255.255
- **Answer: B.**

**Q6 (Medium).** Which statement about UDP is true?
- A) It uses a three-way handshake  B) It resends lost data  C) It is connectionless and faster than TCP  D) It works at the Network layer
- **Answer: C.**

**Q7 (Medium).** How many links does a full mesh of 6 computers need?
- A) 6  B) 12  C) 15  D) 30
- **Answer: C.** 6 × 5 ÷ 2 = 15.

**Q8 (Medium).** Which OSI layer compresses and encrypts data?
- A) Application  B) Presentation  C) Session  D) Transport
- **Answer: B.**

**Q9 (Hard).** Which address is a private IPv4 address?
- A) 172.32.5.1  B) 192.169.1.1  C) 172.20.10.5  D) 11.0.0.1
- **Answer: C.** The private range is 172.16.0.0 to 172.31.255.255.

**Q10 (Hard).** Which protocol replaced SLIP and added authentication and error detection?
- A) PPTP  B) PPP  C) HDLC  D) ARP
- **Answer: B.** PPP = Point-to-Point Protocol.

## Sources
- DGT COPA CTS 3.0, pages 11-13 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IANA port number registry: https://www.iana.org/assignments/service-names-port-numbers
- RFC 1918 (private IPv4 addresses): https://www.rfc-editor.org/rfc/rfc1918
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('os-hardware', 'dos', 'DOS commands: exam notes', $n$## Concept explanation
**MS-DOS** is an older text-based operating system: you type a command and press Enter. Windows still offers many DOS-style commands in the **Command Prompt** (`cmd`).

A DOS command is either **internal** or **external**. Internal commands are built into the command interpreter (`COMMAND.COM` in DOS). External commands are separate program files on the disk.

```
 C:\>  dir  /p
 ───   ───  ──
 prompt command switch
```

## Important definitions
- **Prompt**: text showing that DOS is waiting, for example `C:\>`.
- **Switch**: option after a command, starting with `/`.
- **Path**: location of a file, for example `C:\Data\a.txt`.
- **Wildcard**: `*` matches any number of characters, `?` matches one.

## Important facts for the exam
| Internal commands | External commands |
| --- | --- |
| DIR, CD, MD, RD, COPY, DEL, REN, TYPE, CLS, DATE, TIME, VER, VOL | FORMAT, CHKDSK, XCOPY, TREE, ATTRIB, LABEL, DISKCOPY |

- Executable file types: `.COM`, `.EXE`, `.BAT`.
- A batch file has the extension `.BAT` and runs commands in order. DOS runs `AUTOEXEC.BAT` at start-up.
- Classic DOS names follow **8.3**: up to 8 characters, a dot, up to 3 for the extension.
- Reserved characters in names include `\ / : * ? " < > |`.

## Comparisons and differences
| COPY | XCOPY |
| --- | --- |
| Copies files | Copies files and folder trees |
| Internal | External |

| DEL | RD |
| --- | --- |
| Deletes files | Removes an empty folder |

## Practical example
```
C:\>md school
C:\>cd school
C:\school>copy con note.txt
Hello class
^Z
        1 file(s) copied.
C:\school>type note.txt
Hello class
```
`copy con` creates a file from the keyboard. Press **Ctrl + Z** or **F6** to finish.

## Important exam points
- `cd ..` goes up one level; `cd \` goes to the root.
- `dir /w` wide list, `dir /p` page by page, `dir /s` includes subfolders.
- `ren old.txt new.txt` renames. `del *.tmp` deletes all files ending in .tmp.
- `>` writes output to a file, `>>` appends, `|` sends output to another command.
- `help` or `command /?` shows usage.

## Commonly confused
- **md / mkdir** create; **rd / rmdir** remove; **cd / chdir** change folder.
- `*.*` means all files with any name and extension.
- `?at.txt` matches `cat.txt` and `bat.txt`, but not `flat.txt`.
- **VER** shows the OS version; **VOL** shows the disk label.
- **FORMAT** erases a drive. **CHKDSK** checks it.

## Quick revision
1. DOS is a command line, single-user system.
2. DIR, CD, COPY, DEL, CLS are internal.
3. FORMAT, CHKDSK, XCOPY, ATTRIB are external.
4. `*` many characters, `?` one character.
5. 8.3 file naming.
6. Batch files end in .BAT.
7. `copy con` creates a small text file.

## Practice questions
**Q1 (Easy).** Which is an internal DOS command?
- A) FORMAT  B) CHKDSK  C) CLS  D) XCOPY
- **Answer: C.**

**Q2 (Easy).** In a batch file, which command prints a message on the screen?
- A) ECHO  B) TREE  C) VOL  D) VER
- **Answer: A.**

**Q3 (Medium).** `del ?a*.txt` deletes text files whose:
- A) name starts with a  B) second character is a  C) name ends with a  D) name contains no a
- **Answer: B.**

**Q4 (Medium).** Which appends the folder listing to an existing file?
- A) `dir > list.txt`  B) `dir | list.txt`  C) `dir < list.txt`  D) `dir >> list.txt`
- **Answer: D.**

**Q5 (Medium).** You are in `C:\A\B` and type `cd ..`. You are now in:
- A) `C:\`  B) `C:\A`  C) `C:\A\B`  D) `C:\B`
- **Answer: B.**

**Q6 (Hard).** Which name is valid under the 8.3 rule?
- A) result2026a.txt  B) my:file.doc  C) marks25.dat  D) a.html
- **Answer: C.** `.html` has four characters.

## Sources
- DGT COPA CTS 3.0, page 15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Windows commands reference (Microsoft Learn): https://learn.microsoft.com/windows-server/administration/windows-commands/windows-commands
- Internal/external grouping and 8.3 naming refer to classic MS-DOS.$n$),
    ('os-hardware', 'hardware', 'Computer hardware basics: exam notes', $n$## Concept explanation
**Hardware** is the physical part of a computer; **software** is the instructions it runs. Data goes in, is processed, is stored and comes out: the **IPO cycle**.

```
 Input → CPU (ALU + Control unit + Registers) → Output
                     ↕
          RAM (working)  ↔  Storage (permanent)
```

## Important definitions
- **CPU**: central processing unit, carries out instructions.
- **Motherboard**: main circuit board joining all parts.
- **RAM**: working memory, lost when power is off.
- **ROM**: non-volatile memory holding firmware.
- **SMPS**: switched mode power supply, converts mains AC to low DC voltages.
- **BIOS/UEFI**: firmware that starts the computer.

## Important facts for the exam
| Unit | Size |
| --- | --- |
| Nibble | 4 bits |
| Byte | 8 bits |
| KB | 1024 bytes |
| MB | 1024 KB |
| GB | 1024 MB |
| TB | 1024 GB |

- Speed order, fastest first: **registers, cache, RAM, SSD, hard disk**.
- **Input**: keyboard, mouse, scanner, microphone, OMR, MICR, barcode reader.
- **Output**: monitor, printer, speaker, plotter, projector.
- **POST** (power on self test) checks hardware at start-up.
- The **CMOS battery** keeps the clock and settings.

## Comparisons and differences
| RAM | ROM |
| --- | --- |
| Volatile | Non-volatile |
| Read and write | Mainly read |
| Holds running programs | Holds start-up firmware |

| HDD | SSD |
| --- | --- |
| Spinning platters | Flash memory |
| Slower, cheaper per GB | Faster, no moving parts |

| Impact printer | Non-impact printer |
| --- | --- |
| Dot matrix | Inkjet, laser |

## Practical example
A PC shows the wrong date after every power cut. The CMOS battery is weak. Replace it and set the date again in BIOS setup.

## Important exam points
- The **ALU** does arithmetic and logic; the **control unit** directs operations.
- **Primary memory**: RAM and ROM. **Secondary**: HDD, SSD, optical disc, pen drive.
- Electrical fire: use a **CO2** extinguisher, never water.
- **PASS**: pull, aim, squeeze, sweep.
- Wear an anti-static wrist strap when handling components.

## Commonly confused
- **Memory vs storage**: RAM is temporary; disk is permanent.
- **Cache vs virtual memory**: fast memory near the CPU versus disk space used as extra RAM.
- **Firmware vs software**: firmware is stored in the device itself.
- **Plotter vs printer**: a plotter draws large line drawings.
- **Touch screen**: both input and output.

## Quick revision
1. Input, process, output, storage.
2. ALU plus control unit plus registers make the CPU.
3. RAM volatile, ROM non-volatile.
4. 1 byte is 8 bits; 1 KB is 1024 bytes.
5. Registers are the fastest storage.
6. POST runs at start-up.
7. CO2 for electrical fires.

## More exam facts
- **Input**: keyboard, mouse, scanner, microphone, webcam. **Output**: monitor, printer, speaker, projector.
- **Primary memory**: RAM (volatile), ROM. **Secondary storage**: hard disk, SSD, pen drive, DVD.
- 1 KB = 1024 bytes; 1 MB = 1024 KB; 1 GB = 1024 MB; 1 TB = 1024 GB.
- A **device driver** lets the operating system use a device. **Plug and Play** sets it up automatically.
- Network speed is in **bps** (kbps, Mbps, Gbps); CPU speed in **GHz**.

## Practice questions
**Q1 (Easy).** How many nibbles are in 2 bytes?
- A) 2  B) 8  C) 4  D) 16
- **Answer: C.**

**Q2 (Medium).** Which lists memory from fastest to slowest?
- A) Cache, registers, RAM, HDD  B) Registers, cache, RAM, HDD  C) RAM, cache, registers, HDD  D) Registers, RAM, cache, HDD
- **Answer: B.**

**Q3 (Easy).** Which is a secondary storage device?
- A) RAM  B) Cache  C) Register  D) SSD
- **Answer: D.**

**Q4 (Medium).** How many MB are in 3 GB?
- A) 3072  B) 3000  C) 1024  D) 3024
- **Answer: A.** 3 × 1024.

**Q5 (Medium).** A bank reads the special numbers printed on cheques using:
- A) OMR  B) MICR  C) Barcode reader  D) Plotter
- **Answer: B.**

**Q6 (Hard).** Which part of the CPU decides which operation happens next?
- A) ALU  B) Cache  C) Control unit  D) SMPS
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 14-15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Units use the binary convention common in exams (1 KB = 1024 bytes).$n$),
    ('os-hardware', 'linux', 'Linux: exam notes', $n$> **Exam focus:** About **2 of the 100 questions** are on Linux. The papers asked **folder jobs** (`/etc` settings, `/var` logs, `/usr/include` C headers), **wildcards** (`[a-c]`), **Linus Torvalds and Finland**, **Red Hat**, **open source** and **interprocess communication**. Commands and file permissions are the other favourites.

## 1. Understand the topic
**Linux** is a free, **open-source**, Unix-like operating system.

- **Linus Torvalds** released the first Linux **kernel** in **1991** while a student at the **University of Helsinki, Finland**.
- It is released under the **GNU General Public License (GPL)**, so anyone may read, change and share the source code. Most tools come from Richard Stallman's **GNU** project.
- The mascot is a penguin named **Tux**.
- A **distribution (distro)** packages the kernel with tools and a desktop: **Ubuntu**, Debian, Fedora, Linux Mint, Kali, CentOS, **Red Hat Enterprise Linux (RHEL)**.
- **Red Hat** sells enterprise Linux with paid support and became part of **IBM in 2019**.
- **Android** is built on the Linux kernel.

```
 User → Shell (bash) → Kernel → Hardware
```

- **Kernel**: the core that controls the CPU, memory and devices.
- **Shell**: the command interpreter; **bash** is the usual one. The prompt ends with **`$`** for a normal user and **`#`** for root.
- **Root** is the administrator (superuser). **`sudo`** runs one command with root rights.

## 2. The folder tree
Linux has **one tree starting at `/`** (root); there are no drive letters.

| Folder | Holds |
| --- | --- |
| `/` | The top of the whole tree |
| `/bin` | Essential commands (`ls`, `cp`) |
| `/sbin` | System commands for the administrator |
| **`/etc`** | **Configuration (settings) files** (`/etc/passwd` lists users) |
| `/home` | Users' own folders (`/home/asha`) |
| `/root` | The **root user's** home folder |
| **`/var`** | **Changing data: logs** (`/var/log`), mail and print queues |
| `/tmp` | Temporary files |
| `/usr` | Installed programs and libraries |
| **`/usr/include`** | **Header files for C programs** (`stdio.h`) |
| `/dev` | Device files (`/dev/sda` is the first disk) |
| `/boot` | Kernel and boot loader (GRUB) files |
| `/proc` | Live information about processes and the kernel |
| `/mnt`, `/media` | Mounted drives, USB sticks |
| `/lib` | Shared libraries |

- `.` = current folder, `..` = parent folder, `~` = your home folder.
- **Absolute path** starts from `/` (`/home/asha/a.txt`); a **relative path** starts from where you are.
- Hidden files start with a **dot** (`.bashrc`).

## 3. Commands to know
| Command | Job |
| --- | --- |
| `pwd` | Print the current folder |
| `ls`, `ls -l`, `ls -a` | List files; long details; include hidden files |
| `cd folder`, `cd ..`, `cd` | Change folder; go up; go home |
| `mkdir`, `rmdir` | Make / remove an empty folder |
| `touch a.txt` | Create an empty file (or update its time) |
| `cp`, `mv`, `rm` | Copy; move **or rename**; delete |
| `rm -r folder` | Delete a folder with its contents (no Recycle Bin) |
| `cat`, `more`, `less` | Show a file |
| `head`, `tail` | First / last 10 lines |
| `grep word file` | Search for text inside files |
| `find / -name a.txt` | Search for files by name |
| `wc` | Count lines, words, characters |
| `sort`, `uniq` | Sort lines; remove repeated lines |
| `chmod`, `chown` | Change permissions; change owner |
| `ps`, `top`, `kill PID` | List processes; live view; stop a process |
| `df`, `du` | Free disk space; space used by files |
| `whoami`, `who` | Your user name; who is logged in |
| `passwd` | Change your password |
| `man ls` | Manual (help) page for ls |
| `clear`, `history`, `echo` | Clear screen; past commands; print text |
| `tar`, `gzip` | Archive; compress |
| `sudo apt install pkg` | Install software (Debian, Ubuntu); `yum`/`dnf` on Red Hat |

## 4. Wildcards, redirection and pipes
| Symbol | Meaning | Example |
| --- | --- | --- |
| `*` | Any text (zero or more characters) | `*.txt` |
| `?` | Exactly one character | `file?.txt` matches file1.txt |
| **`[a-c]`** | **Any one of a, b or c** | `[a-c]*` files starting with a, b or c |
| `>` | Send output to a file, **overwriting** it | `ls > list.txt` |
| `>>` | **Append** output to a file | `date >> log.txt` |
| `<` | Take input from a file | `sort < names.txt` |
| `\|` (pipe) | Send one command's output into another | `ls \| wc -l` counts files |
| `&` | Run in the background | `firefox &` |

## 5. File permissions
```
 -rwxr-xr--
 │└┬┘└┬┘└┬┘
 │ │  │  └─ others: r--  = 4
 │ │  └──── group:  r-x  = 4+1 = 5
 │ └─────── owner:  rwx  = 4+2+1 = 7
 └───────── type: - file, d directory, l link
```

| Letter | Right | Number |
| --- | --- | --- |
| r | Read | 4 |
| w | Write | 2 |
| x | Execute | 1 |

- `chmod 754 file` gives the permissions above. `chmod 777` gives everyone everything; `chmod 644` is usual for files (rw-r--r--).
- `chmod u+x script.sh` adds execute for the owner (u = user/owner, g = group, o = others, a = all).

## 6. Processes and interprocess communication
- A **process** is a running program, identified by a **PID**. The first process is **init** (now **systemd**), PID 1.
- **Interprocess communication (IPC)** lets running processes share data and work together. Methods: **pipes**, **message queues**, **semaphores**, **shared memory**, sockets and signals.
- `kill -9 PID` forces a process to stop.
- A **daemon** is a background service (names often end in d: `sshd`, `httpd`).
- **Swap** is disk space used as extra memory.

## 7. Linux vs Windows
| Linux | Windows |
| --- | --- |
| Open source, free | Proprietary, paid licence |
| One tree from `/` | Drive letters (C:, D:) |
| Paths use `/` | Paths use `\` |
| File names are **case sensitive** (A.txt and a.txt differ) | Not case sensitive |
| File systems ext4, XFS | NTFS, FAT32 |
| Administrator = root | Administrator account |

## 8. Asked in past papers
- **`/etc`** holds configuration files; **`/var`** holds logs and other changing files; **`/usr/include`** holds C header files.
- **`[a-c]`** matches any one of a, b or c.
- Linus Torvalds released Linux in 1991 at a university in **Finland**.
- **Red Hat** sells enterprise Linux with paid support.
- **Linux** has source code anyone may read and change (open source, GPL).
- **Interprocess communication** lets processes share data.

## 9. Easily confused
| These | The deciding difference |
| --- | --- |
| **`/` vs `/root`** | Top of the tree vs the root user's home |
| **`/etc` vs `/var`** | Settings vs logs and changing data |
| **`/bin` vs `/usr/bin`** | Essential commands vs other installed programs |
| **`>` vs `>>`** | Overwrite vs append |
| **`*` vs `?`** | Any text vs one character |
| **`chmod` vs `chown`** | Permissions vs owner |
| **`cp` vs `mv`** | Copy (original stays) vs move or rename |
| **`$` vs `#` prompt** | Normal user vs root |
| **Kernel vs shell** | Controls hardware vs reads your commands |
| **`grep` vs `find`** | Text inside files vs file names |

> **Trap:** `/root` is **not** the top of the file system. The top is `/`; `/root` is only the administrator's home folder.

## 10. Memory aids
- **"Etc = Every setting"**, **"Var = Varies (logs)"**, **"Tmp = temporary"**.
- **"Read 4, Write 2, eXecute 1"**: add them; 7 = everything.
- **"Linus from Finland, 1991, Tux the penguin."**
- **"One arrow > overwrites, two arrows >> add on."**
- **"mv moves and renames; there is no rename command needed."**

## 11. One-minute revision
1. Linux: Linus Torvalds, 1991, Helsinki (Finland); GPL; open source.
2. Distros: Ubuntu, Debian, Fedora, Red Hat (IBM, paid support).
3. Kernel controls hardware; bash is the shell; root is the superuser.
4. `/etc` settings, `/var` logs, `/home` users, `/tmp` temporary, `/usr/include` C headers.
5. pwd, ls, cd, mkdir, cp, mv, rm, cat, grep, find.
6. `*` any text, `?` one character, `[a-c]` one of a, b, c.
7. `>` overwrite, `>>` append, pipe sends output on.
8. r = 4, w = 2, x = 1; 754 = rwxr-xr--.
9. IPC: pipes, message queues, semaphores, shared memory.
10. Case sensitive names; paths use /.

## 12. Practice questions
**Q1 (Easy).** Who released the first Linux kernel?
- A) Bill Gates  B) Linus Torvalds  C) Dennis Ritchie  D) Richard Stallman
- **Answer: B.**

**Q2 (Easy).** Which command shows the current folder?
- A) cd  B) ls  C) pwd  D) dir
- **Answer: C.**

**Q3 (Easy).** Which Linux folder holds the system's configuration files?
- A) /bin  B) /etc  C) /tmp  D) /home
- **Answer: B.**

**Q4 (Medium).** What does the /var folder mainly hold?
- A) User documents  B) Logs and other changing files  C) Boot files  D) C header files
- **Answer: B.**

**Q5 (Medium).** In a file name pattern, what does `[a-c]` match?
- A) The text "a-c"  B) Any one of a, b or c  C) Any three letters  D) Anything except a to c
- **Answer: B.**

**Q6 (Medium).** What number gives the permissions rwxr-xr-x?
- A) 777  B) 755  C) 644  D) 700
- **Answer: B.** rwx = 7, r-x = 5, r-x = 5.

**Q7 (Medium).** Which symbol adds output to the end of a file without erasing it?
- A) >  B) >>  C) <  D) &
- **Answer: B.**

**Q8 (Medium).** Where are the header files for C programs kept?
- A) /etc/include  B) /usr/include  C) /var/include  D) /bin/include
- **Answer: B.**

**Q9 (Hard).** Linus Torvalds was studying in which country when he released Linux?
- A) USA  B) Sweden  C) Finland  D) Germany
- **Answer: C.** At the University of Helsinki.

**Q10 (Hard).** Which feature lets running processes share data and work together?
- A) Paging  B) Interprocess communication  C) Spooling  D) Defragmentation
- **Answer: B.** It uses pipes, message queues, semaphores and shared memory.

## Sources
- The Linux Kernel documentation: https://www.kernel.org/doc/html/latest/
- Filesystem Hierarchy Standard 3.0: https://refspecs.linuxfoundation.org/FHS_3.0/fhs/index.html
- DGT COPA CTS 3.0 (operating system module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('os-hardware', 'powershell', 'PowerShell: exam notes', $n$## Concept explanation
**PowerShell** is Microsoft's command line shell and scripting language. Unlike Command Prompt, which passes plain text, PowerShell passes **objects** with properties from one command to the next.

Its commands are called **cmdlets** and are named **Verb-Noun**.

```
 Get-Process | Sort-Object CPU -Descending | Select-Object -First 5
 ──────────    ─────────────────────────    ─────────────────────
 get objects        sort them                  keep five
```

## Important definitions
- **Cmdlet**: a built-in PowerShell command such as `Get-Date`.
- **Pipeline** (`|`): sends output objects to the next command.
- **Alias**: a short name for a cmdlet.
- **Variable**: starts with `$`, for example `$name = "Ravi"`.
- **Script file**: extension **.ps1**.
- **Execution policy**: a setting that controls whether scripts may run.

## Important facts for the exam
| Cmdlet | Purpose | Alias |
| --- | --- | --- |
| Get-ChildItem | List files and folders | dir, ls, gci |
| Set-Location | Change folder | cd, sl |
| Get-Location | Show current folder | pwd, gl |
| Get-Content | Show file contents | type, cat, gc |
| Copy-Item | Copy | copy, cp |
| Move-Item | Move | move, mv |
| Remove-Item | Delete | del, rm |
| New-Item | Create file or folder | ni |
| Clear-Host | Clear screen | cls, clear |
| Get-Help | Help for a command | help |

- `ls`, `cat`, `cp`, `mv`, `rm` are aliases in **Windows** PowerShell; on Linux and macOS these names run the system's own programs.

## Comparisons and differences
| Command Prompt | PowerShell |
| --- | --- |
| Text output | Object output |
| Batch files .bat | Scripts .ps1 |
| Few built-in commands | Cmdlets, .NET access |

## Practical example
```
PS C:\> New-Item -ItemType Directory -Name lab
PS C:\> Set-Location lab
PS C:\lab> Set-Content a.txt "Hello"
PS C:\lab> Get-Content a.txt
Hello
```

## Important exam points
- `Get-Command` lists available commands. `Get-Member` shows an object's properties and methods.
- `Get-Process` lists processes; `Stop-Process` ends one. `Get-Service` lists services.
- Comparison operators: `-eq`, `-ne`, `-gt`, `-lt`, `-ge`, `-le`. PowerShell does not use `==`.
- `#` starts a comment.
- PowerShell is **not case-sensitive** for command names.

## Commonly confused
- **Get-Help vs Get-Command**: explains one command versus finds commands.
- **Set-Content vs Add-Content**: overwrite versus append.
- `>` in PowerShell redirects output; it does not mean "greater than". Use `-gt`.

## Quick revision
1. Cmdlets are Verb-Noun.
2. The pipeline carries objects.
3. Scripts end in .ps1.
4. Get-ChildItem lists; Set-Location changes folder.
5. Get-Help explains; Get-Member inspects.
6. Use -eq and -gt for comparison.
7. Execution policy controls scripts.

## Practice questions
**Q1 (Easy).** PowerShell script files use the extension:
- A) .bat  B) .sh  C) .exe  D) .ps1
- **Answer: D.**

**Q2 (Easy).** Which follows the cmdlet naming style?
- A) Get-Service  B) ServiceGet  C) get_service  D) ListService.exe
- **Answer: A.**

**Q3 (Medium).** Which cmdlet shows the properties of objects in the pipeline?
- A) Get-Help  B) Get-Member  C) Get-Content  D) Get-Location
- **Answer: B.**

**Q4 (Medium).** Which tests whether `$x` equals 5?
- A) `$x == 5`  B) `$x = 5`  C) `$x -eq 5`  D) `$x equals 5`
- **Answer: C.** `=` assigns a value.

**Q5 (Medium).** To add a line to a file without erasing it, use:
- A) Set-Content  B) New-Item  C) Clear-Content  D) Add-Content
- **Answer: D.**

**Q6 (Hard).** What passes through the PowerShell pipeline?
- A) Objects  B) Only plain text  C) Only file names  D) Only numbers
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, page 15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- PowerShell documentation (Microsoft Learn): https://learn.microsoft.com/powershell/scripting/overview
- About aliases: https://learn.microsoft.com/powershell/module/microsoft.powershell.core/about/about_aliases$n$),
    ('os-hardware', 'windows', 'Windows operating system: exam notes', $n$> **Exam focus:** About **6 of the 100 questions** come from Windows and operating-system basics. Most asked: **Windows key shortcuts**, **which tool does a job** (Task Manager, Disk Management, Control Panel), **file systems**, **Recycle Bin**, **boot and power options** and **Windows history**.

## 1. Understand the topic
An **operating system (OS)** is system software that manages the hardware and lets programs run. It sits between the user and the hardware:

```
 User → Application software → Operating system (kernel) → Hardware
```

**Jobs of an OS:** process (task) management, memory management, file management, device management (through **drivers**), security and user accounts, and the **user interface**.

- **Kernel**: the core of the OS that controls the CPU, memory and devices.
- **Shell**: the part the user talks to: a **GUI** (graphical user interface: windows, icons, menus, pointer) or a **CLI** (command line interface: typed commands such as Command Prompt).
- **Driver**: a small program that lets the OS use a device such as a printer.
- **System software** (OS, drivers, utilities) runs the computer; **application software** (Word, browser, games) does a task for the user. **Utility software** maintains the computer (antivirus, disk cleanup, compression).

**Types of OS:** single-user/single-task (MS-DOS), multi-user (Linux, Unix, Windows Server), **multitasking** (Windows), **real-time** (machines and medical devices that must respond within a fixed time), **distributed**, **network OS** (Windows Server), **mobile OS** (Android, iOS), **batch** (jobs run in groups without the user).

**Windows** is Microsoft's GUI operating system; it is **proprietary** (closed source). Linux is **open source**.

## 2. Windows versions
| Year | Version | Remember it for |
| --- | --- | --- |
| 1985 | Windows 1.0 | First Windows, ran on top of MS-DOS |
| 1990 | Windows 3.0 | First big success |
| 1993 | Windows NT 3.1 | NT kernel, NTFS |
| **1995** | **Windows 95** | **First Start button and taskbar**, Plug and Play |
| 1998 | Windows 98 | USB support, Internet Explorer built in |
| 2001 | Windows XP | Very popular; NT kernel for home users |
| 2007 | Windows Vista | Aero look, User Account Control (UAC) |
| 2009 | Windows 7 | Taskbar pinning, Libraries |
| 2012 | Windows 8 | Start screen with tiles; no Start button at first |
| 2015 | Windows 10 | Start menu back, **Cortana**, **Edge**, **virtual desktops**, Action Center |
| 2021 | Windows 11 | Centred taskbar, Widgets, Snap layouts; needs **TPM 2.0** |

## 3. The Windows screen
- **Desktop**: the main screen with icons and the wallpaper.
- **Taskbar**: the bar at the bottom with the **Start button**, pinned and open programs, and the **notification area (system tray)** with the clock, volume and network icons.
- **Start menu**: opens programs, settings and power options.
- **Icons** and **shortcuts**: a shortcut (with a small arrow) only points to the real file; deleting it does not delete the file.
- **Window parts**: title bar, minimise, maximise/restore and close buttons, menu bar or ribbon, scroll bars, status bar.
- **Dialog box**: a small window that asks for options (Print, Save As). It has buttons, check boxes, radio buttons, drop-down lists and text boxes.
- **Progress bar**: shows how much of a task, such as an installation, is finished.
- **Context menu**: opens with a **right-click**; shows options for the clicked item, such as **Send to** (copies a file straight to a pen drive or desktop), Rename, Properties.

## 4. Files, folders and the Recycle Bin
- A **file** holds data; a **folder** (directory) holds files and other folders. A **path** shows where a file is: `C:\Users\Asha\Documents\notes.docx`.
- File names cannot contain `\ / : * ? " < > |`.
- **File Explorer** (Windows + E; called Windows Explorer before Windows 8) browses drives and folders. **This PC** shows drives.
- **Copy** (Ctrl + C) keeps the original; **Cut** (Ctrl + X) moves it; Paste is Ctrl + V. Dragging a file to another **drive copies** it; dragging to a folder on the **same drive moves** it.
- **Delete** sends a hard-disk file to the **Recycle Bin**, from where it can be **Restored**. **Shift + Delete** deletes permanently, skipping the bin. Files deleted from a **pen drive or network drive** usually do not go to the Recycle Bin.
- **Empty Recycle Bin** removes files permanently.
- **Properties** (Alt + Enter) show size, type, location and **attributes**: Read-only, Hidden, Archive.
- **Compressed (zipped) folder** makes files smaller; right-click, Send to, Compressed folder.

## 5. File systems
| File system | Key facts |
| --- | --- |
| **NTFS** | Default for Windows system drives; file permissions, encryption, compression, very large files |
| **FAT32** | Works on almost every device; **a single file must be under 4 GB**; volume up to 2 TB in theory (Windows formats up to 32 GB) |
| **exFAT** | For pen drives and SD cards; no 4 GB file limit |
| FAT16 | Old; small partitions |
| ext4 | Linux |
| APFS / HFS+ | macOS |

## 6. Windows tools and where they are
| Tool | Job | Open with |
| --- | --- | --- |
| **Task Manager** | See running programs, end a frozen program, CPU and memory use, startup apps | **Ctrl + Shift + Esc** |
| **Control Panel** | Classic settings: programs, devices, user accounts | `control` |
| **Settings** | Modern settings app | **Windows + I** |
| **Disk Management** | **Create, delete, shrink, extend and format partitions** | `diskmgmt.msc` or right-click Start |
| **Device Manager** | See devices, update or roll back **drivers** | `devmgmt.msc` |
| **Disk Cleanup** | Delete temporary and unneeded files | `cleanmgr` |
| **Defragment and Optimize Drives** | Puts file pieces together on a hard disk (SSDs get TRIM instead) | `dfrgui` |
| **System Restore** | Returns system files and settings to an earlier restore point; personal files stay | `rstrui` |
| **Registry Editor** | Edits the Windows registry (settings database) | **regedit** |
| **System Configuration** | Boot options and services | **msconfig** |
| **Event Viewer** | Logs of errors and events | `eventvwr` |
| **Command Prompt** | Text commands | `cmd` |
| **Windows Security / Defender** | Built-in antivirus and firewall | Settings |
| **BitLocker** | Encrypts a whole drive | Control Panel |
| Snipping Tool | Screenshots (Windows + Shift + S) | |
| Notepad, WordPad, Paint, Calculator | Accessories | |

## 7. Shortcut keys
| Keys | Action |
| --- | --- |
| Windows key (or Ctrl + Esc) | Open Start |
| **Windows + E** | File Explorer |
| **Windows + D** | Show or hide the desktop |
| **Windows + M** | **Minimise all windows** (Windows + Shift + M restores) |
| **Windows + L** | Lock the computer |
| **Windows + R** | Run box |
| **Windows + I** | Settings |
| Windows + S | Search |
| Windows + X | Quick link (power user) menu |
| Windows + A | Action Center / quick settings |
| Windows + P | Project to a second screen |
| Windows + Tab | Task View |
| **Windows + Ctrl + D** | **Add a virtual desktop** |
| Windows + Ctrl + ← / → | Switch virtual desktop |
| Windows + Ctrl + F4 | Close the virtual desktop |
| Windows + ← / → / ↑ | Snap window left / right / maximise |
| Windows + V | Clipboard history |
| Windows + . | Emoji panel |
| Windows + Print Screen | Save a screenshot to Pictures |
| **Alt + Tab** | Switch between open windows |
| **Alt + F4** | Close the active window (on the desktop: shut-down box) |
| Ctrl + Shift + Esc | Task Manager |
| Ctrl + Alt + Delete | Security screen (lock, switch user, Task Manager) |
| **F2** | Rename |
| F5 | Refresh |
| Ctrl + Shift + N | New folder |
| Alt + Enter | Properties |
| Shift + Delete | Delete permanently |

## 8. Booting and power
- **Booting** loads the OS into RAM. **Cold boot**: starting from power off. **Warm boot**: restarting a running computer (Restart, Ctrl + Alt + Delete).
- Boot order: **Power on → POST → BIOS/UEFI → boot loader (Windows Boot Manager) → kernel → sign-in screen**.
- **Safe Mode** starts Windows with only basic drivers, to fix problems.

| Option | What happens |
| --- | --- |
| **Shut down** | Closes everything and powers off |
| **Restart** | Shuts down and starts again (warm boot) |
| **Sleep** | Work kept in **RAM**; low power; wakes in seconds |
| **Hibernate** | Work saved to the **hard disk** (hiberfil.sys); power fully off |
| Lock | Screen locked; programs keep running |
| Sign out (Log off) | Closes your programs; computer stays on for another user |

## 9. Installing Windows and user accounts
- Before installing a new OS on a used computer, first **back up the data**, because installing may erase the disk.
- A **clean install** formats the drive; an **upgrade** keeps files and programs.
- **Administrator** account can install software and change settings; **Standard** account cannot change system settings. **UAC** asks before a change needs admin rights.
- **Windows Update** installs security patches; **Product key / activation** proves a licensed copy.

## 10. Asked in past papers
- A **progress bar** shows how much of an installation is finished.
- **Windows + E** opens File Explorer; **Windows + I** opens Settings (Windows 10).
- **Alt + Tab** switches between open windows.
- **Send to** in the right-click menu copies a file straight to a pen drive.
- **Windows + M** minimises all windows.
- Before installing a new OS on a used computer, **back up the data** first.
- **Disk Management** creates, shrinks and formats partitions.
- The **Start button** first came with **Windows 95**.
- **Windows + Ctrl + D** adds a virtual desktop in Windows 10.

## 11. Easily confused
| These | The deciding difference |
| --- | --- |
| **Sleep vs hibernate** | Work kept in RAM vs saved to disk and power off |
| **Cold vs warm boot** | From power off vs restart |
| **Copy vs cut** | Keeps the original vs moves it |
| **Delete vs Shift + Delete** | To the Recycle Bin vs permanently |
| **Shortcut vs file** | Deleting a shortcut does not delete the file |
| **Windows + D vs Windows + M** | Toggles the desktop (press again to restore) vs minimises all |
| **Device Manager vs Disk Management** | Drivers and devices vs partitions |
| **Disk Cleanup vs Defragment** | Deletes junk files vs rearranges file pieces |
| **System Restore vs backup** | Rolls back system settings vs copies your own files |
| **NTFS vs FAT32** | Permissions and big files vs under-4 GB files but works everywhere |
| **GUI vs CLI** | Point and click vs typed commands |

> **Trap:** A file deleted from a **pen drive** does **not** go to the Recycle Bin. A **6 GB** file will not copy to a **FAT32** pen drive even with free space.

## 12. Memory aids
- **E for Explorer, L for Lock, D for Desktop, R for Run, I for "I want settings", M for Minimise.**
- **Sleep = short nap in RAM; Hibernate = bear sleeping on the disk.**
- **95 brought the Start button**; **11 needs TPM 2.0**.

## 13. One-minute revision
1. OS manages hardware; kernel is its core.
2. Windows is a GUI, proprietary, multitasking OS.
3. NTFS is the Windows default; FAT32 cannot hold a 4 GB file.
4. Shift + Delete skips the Recycle Bin.
5. Ctrl + Shift + Esc opens Task Manager to end a frozen program.
6. Disk Management handles partitions; Device Manager handles drivers.
7. Windows + E Explorer, + L lock, + R Run, + I Settings, + M minimise all.
8. Sleep keeps work in RAM; Hibernate saves it to disk.
9. Boot: POST → BIOS/UEFI → boot loader → kernel.
10. The Start button came in Windows 95.

## 14. Practice questions
**Q1 (Easy).** Which keys lock a Windows computer?
- A) Windows + D  B) Windows + L  C) Windows + E  D) Alt + F4
- **Answer: B.** Windows + D shows the desktop.

**Q2 (Easy).** Which key renames a selected file?
- A) F1  B) F2  C) F5  D) F12
- **Answer: B.** F5 refreshes.

**Q3 (Easy).** Which version of Windows introduced the Start button?
- A) Windows 3.1  B) Windows 95  C) Windows XP  D) Windows 7
- **Answer: B.**

**Q4 (Medium).** Which tool shrinks a partition to make space for a new one?
- A) Device Manager  B) Disk Cleanup  C) Disk Management  D) Task Manager
- **Answer: C.**

**Q5 (Medium).** A 6 GB video will not copy to a pen drive that has 20 GB free. The pen drive is most likely formatted as:
- A) NTFS  B) exFAT  C) FAT32  D) ext4
- **Answer: C.** FAT32 cannot store a single file of 4 GB or more.

**Q6 (Medium).** Which power option saves open work to the hard disk and switches the computer fully off?
- A) Sleep  B) Hibernate  C) Lock  D) Restart
- **Answer: B.** Sleep keeps work in RAM.

**Q7 (Medium).** Which keys open Task Manager directly?
- A) Ctrl + Alt + Tab  B) Ctrl + Shift + Esc  C) Windows + T  D) Alt + Esc
- **Answer: B.** Ctrl + Alt + Delete shows a menu that includes it.

**Q8 (Medium).** Restarting a computer that is already on is called:
- A) Cold boot  B) Warm boot  C) Safe boot  D) POST
- **Answer: B.**

**Q9 (Hard).** Which command opens the Registry Editor?
- A) msconfig  B) regedit  C) devmgmt.msc  D) cleanmgr
- **Answer: B.** msconfig opens System Configuration.

**Q10 (Hard).** Which statement about deleting a desktop shortcut is true?
- A) The program is uninstalled  B) The original file goes to the Recycle Bin  C) Only the shortcut is removed; the original stays  D) The file is deleted permanently
- **Answer: C.** A shortcut only points to the real file.

## Sources
- DGT COPA CTS 3.0, pages 13-15 (operating system scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Windows keyboard shortcuts: https://support.microsoft.com/windows/keyboard-shortcuts-in-windows-dcc61a57-8ff0-cffe-9796-cb9706c75eec
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('python', 'basics', 'Python basics: exam notes', $n$## Concept explanation
**Python** is a high-level, interpreted language created by **Guido van Rossum** and first released in **1991**. Blocks are shown by **indentation**, not braces.

```
name = input("Name: ")
print("Hello", name)
```

## Important definitions
- **Interpreter**: runs code without a separate compile step by the user.
- **Variable**: a name bound to a value; no type declaration.
- **Casting**: converting a type, such as `int("5")`.
- **IDLE**: the editor that comes with Python.

## Important facts for the exam
| Type | Example | Changeable |
| --- | --- | --- |
| int, float, bool | 5, 2.5, True | no |
| str | "abc" | no |
| list | [1, 2] | yes |
| tuple | (1, 2) | no |
| set | {1, 2} | yes |
| dict | {"a": 1} | yes |

- Comments start with `#`. Source files end in `.py`.
- `input()` always returns a **string**.

## Comparisons and differences
| Operator | Meaning | Example |
| --- | --- | --- |
| / | true division | 7/2 = 3.5 |
| // | floor division | 7//2 = 3 |
| % | remainder | 7%2 = 1 |
| ** | power | 2**3 = 8 |

| == | is |
| --- | --- |
| Same value | Same object |

## Practical example
```
s = "COMPUTER"
print(s[0], s[-1], s[0:4], len(s))
```
Output: `C R COMP 8`

## Important exam points
- Indexing starts at 0; negative indexes count from the end.
- A slice stops **before** the end index.
- `{}` makes an empty dictionary; `set()` an empty set.
- Python is **case-sensitive**.

## Commonly confused
- **List vs tuple**: changeable versus fixed.
- **= vs ==**: assign versus compare.
- **"5" + "2"** gives "52"; `"5" * 3` gives "555".

## Quick revision
1. Created by Guido van Rossum.
2. Indentation defines blocks.
3. input() returns str.
4. // floors the result.
5. Tuples cannot change.

## Practice questions
**Q1 (Easy).** Which of these cannot be changed after creation?
- A) dict  B) set  C) tuple  D) list
- **Answer: C.**

**Q2 (Easy).** After `x = input()` the user types 5. What is `x * 3`?
- A) 8  B) "555"  C) an error  D) 15
- **Answer: B.** input() returns a string.

**Q3 (Medium).** What is the value of `17 // 5`?
- A) 2  B) 4  C) 3.4  D) 3
- **Answer: D.**

**Q4 (Medium).** If `s = "PYTHON"`, then `s[1:4]` is:
- A) "YTH"  B) "YTHO"  C) "THO"  D) "PYT"
- **Answer: A.**

**Q5 (Medium).** What is `10 % 3 + 2 * 3 ** 2`?
- A) 37  B) 81  C) 27  D) 19
- **Answer: D.** Power first, then multiply and remainder.

**Q6 (Hard).** What is the value of `-7 // 2`?
- A) -3.5  B) -4  C) -3  D) 3
- **Answer: B.** Floor division rounds down.

## Sources
- DGT COPA CTS 3.0, pages 34-35 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Python tutorial: https://docs.python.org/3/tutorial/$n$),
    ('python', 'control-flow', 'Python control flow and functions: exam notes', $n$## Concept explanation
**Control flow** decides which lines run and how often. **Functions** package code for reuse.

```
condition ? -> yes: block A
            -> no : block B
```

## Important definitions
- **Iteration**: one pass of a loop.
- **Parameter**: name in the function definition. **Argument**: value passed.
- **Module**: a `.py` file of reusable code.
- **Docstring**: a string that documents a function.

## Important facts for the exam
| Statement | Use |
| --- | --- |
| if / elif / else | Choose a branch |
| for | Loop over a sequence |
| while | Loop while true |
| break | Leave the loop |
| continue | Skip to the next pass |
| pass | Do nothing |
| return | Send back a value |

- `range(5)` gives 0 to 4; `range(2,10,3)` gives 2, 5, 8.
- A function without `return` returns **None**.
- File modes: `r` read, `w` write (erases), `a` append, `x` create new, `b` binary.

## Comparisons and differences
| for | while |
| --- | --- |
| Known sequence | Unknown number of passes |

| *args | **kwargs |
| --- | --- |
| Extra positional values as a tuple | Extra named values as a dict |

## Practical example
```
def grade(m, pass_mark=33):
    return "Pass" if m >= pass_mark else "Fail"

for m in [20, 50]:
    print(grade(m))

squares = [x*x for x in range(4)]
print(squares)
```
Output: `Fail`, `Pass`, `[0, 1, 4, 9]`

## Important exam points
- A loop's `else` runs only if the loop was **not** ended by break.
- `with open(...)` closes the file automatically.
- `import math` then `math.sqrt(16)` gives 4.0.
- Errors are handled with `try` and `except`.

## Commonly confused
- **break vs continue**: stop the loop versus skip one pass.
- **print vs return**: show versus give back a value.

## Quick revision
1. elif means else if.
2. range excludes the end.
3. def defines a function.
4. w mode overwrites.
5. No return gives None.

## Practice questions
**Q1 (Easy).** Which keyword defines a function?
- A) function  B) func  C) lambda only  D) def
- **Answer: D.**

**Q2 (Easy).** Which statement leaves a loop at once?
- A) pass  B) return outside a function  C) continue  D) break
- **Answer: D.**

**Q3 (Medium).** How many times does `for i in range(3, 12, 3)` run?
- A) 12  B) 3  C) 9  D) 4
- **Answer: B.** The values are 3, 6 and 9.

**Q4 (Medium).** A function that has no return statement returns:
- A) None  B) False  C) ""  D) 0
- **Answer: A.**

**Q5 (Medium).** Which file mode adds data at the end without erasing?
- A) w  B) x  C) a  D) r
- **Answer: C.**

**Q6 (Hard).** What is `[x for x in range(6) if x % 2]`?
- A) [1, 3, 5]  B) [0, 2, 4]  C) [2, 4, 6]  D) [1, 2, 3, 4, 5]
- **Answer: A.** A remainder of 1 counts as true.

## Sources
- DGT COPA CTS 3.0, pages 34-35 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Python control flow: https://docs.python.org/3/tutorial/controlflow.html$n$),
    ('reasoning', 'logic', 'Relations, directions and statements: exam notes', $n$> **Exam focus:** About **2 of the 100 questions** test logical reasoning beyond series. The 2022 and 2024 papers asked **analogies**: 64 : 512 :: 25 : ? (square to cube) and Japan : Tokyo :: Nepal : ? (country to capital). Odd one out, blood relations, directions, ranking, statements (syllogisms), calendars and clocks are the other usual Class 10 level types. Coding-decoding is in the Series note.

## 1. Understand the topic
Every logic question hides **one relationship**. Name it in plain words before you look at the options:

```
 Read the given pair → say the link aloud ("8 squared, 8 cubed")
   → apply the same link to the new word or number
   → check that only ONE option fits
```

If two options seem to fit, the link you found is too loose: make it more exact (for example "capital city", not just "city").

## 2. Analogy (A : B :: C : ?)
| Kind of link | Example | Answer |
| --- | --- | --- |
| **Square to cube** | 64 : 512 :: 25 : ? | **125** (8² : 8³ :: 5² : 5³) |
| **Country to capital** | Japan : Tokyo :: Nepal : ? | **Kathmandu** |
| Worker to tool | Carpenter : Saw :: Tailor : ? | Needle |
| Worker to place | Doctor : Hospital :: Teacher : ? | School |
| Animal to young one | Cow : Calf :: Dog : ? | Puppy |
| Instrument to measure | Thermometer : Temperature :: Barometer : ? | Air pressure |
| Opposites | Hot : Cold :: Light : ? | Dark |
| Part to whole | Page : Book :: Petal : ? | Flower |
| Number rule | 3 : 10 :: 5 : ? | 26 (n² + 1) |

**Capitals of neighbours** (asked often): Nepal - **Kathmandu**, Bhutan - **Thimphu**, Bangladesh - **Dhaka**, Sri Lanka - Colombo (Sri Jayawardenepura Kotte is the official capital), Pakistan - Islamabad, Afghanistan - Kabul, Myanmar - Naypyidaw, China - Beijing, Maldives - Malé.

## 3. Classification (odd one out)
Find what **three options share**; the fourth is the answer.
| Group | Odd one | Why |
| --- | --- | --- |
| 9, 25, 49, **60**, 81 | 60 | The others are squares |
| 2, 3, 5, **9**, 11 | 9 | The others are prime |
| Rose, Lotus, Lily, **Mango** | Mango | The others are flowers |
| Mercury, Venus, Mars, **Moon** | Moon | The others are planets |
| Keyboard, Mouse, Scanner, **Printer** | Printer | The others are input devices |
| AE, IO, **BD**, UA | BD | The others are vowels only |

## 4. Blood relations
Draw a small family tree: **+ for male, − for female**, a horizontal line for a married couple, a vertical line for children.
| Relation | Means |
| --- | --- |
| Father's or mother's brother | Uncle (mother's brother is the maternal uncle, *mama*) |
| Father's sister | Aunt (*bua*) |
| Brother's son / daughter | Nephew / niece |
| Son's wife | Daughter-in-law |
| Wife's brother | Brother-in-law |
| Grandfather's only son | **Father** |

**Worked examples**
- A is B's brother and B is C's mother. A is C's **maternal uncle**.
- Pointing to a man, Neha says, "He is the son of my grandfather's only son." Her grandfather's only son is her father, so the man is her **brother**.

## 5. Directions
```
            North
   North-West  |  North-East
     West ---- + ---- East
   South-West  |  South-East
            South
```
- Facing north, **right** is east and **left** is west. Facing south, right is west.
- In the **morning** the sun is in the east, so shadows fall to the **west**; in the evening shadows fall to the east.
- Distance between two points: use **Pythagoras** when the moves are at right angles (3 km and 4 km → 5 km).

**Worked example:** Walk 5 km north, turn right and walk 3 km, turn right and walk 5 km. You end **3 km east** of the start.

## 6. Ranking and order
- **Total = rank from top + rank from bottom − 1.**
- Ravi is 7th from the top and 18th from the bottom: 7 + 18 − 1 = **24** students.
- Rank from the other end = total − rank + 1. In a class of 40, 15th from the top is 26th from the bottom.

## 7. Calendar and clock
**Calendar**
- An ordinary year has 365 days = 52 weeks + **1 odd day**; a leap year has **2 odd days**.
- So the same date moves **one weekday ahead** after an ordinary year and **two** after a leap year (if 29 February comes in between).
- 1 January 2024 was a Monday; 2024 was a leap year, so 1 January 2025 was a **Wednesday**.
- Leap year: divisible by 4; century years only if divisible by 400 (2000 yes, 1900 no).

**Clock**
- Angle between the hands = the **difference between 30 × H and 5.5 × M** degrees (take 360 minus it if it is over 180).
- At 3:00 the angle is 90°. At 3:30: 30 × 3 = 90 and 5.5 × 30 = 165; the difference is **75°**.
- The hands overlap 22 times in a day and are at right angles 44 times.

## 8. Syllogisms and Venn diagrams
- From "All A are B" and "All B are C" it follows that **all A are C**.
- From "All cats are animals" and "Some animals are dogs" you **cannot** say "Some cats are dogs". Only accept what must be true.
- **Venn diagrams**: draw one circle inside another for "all", overlapping circles for "some", separate circles for "no".
  - Doctors, women, Indians: three overlapping circles (some doctors are women, some are Indian).
  - Mammals, dogs, animals: dogs inside mammals inside animals.

## 9. Asked in past papers
- **64 is to 512 as 25 is to 125**: 64 = 8², 512 = 8³; 25 = 5², so 5³ = 125.
- **Japan is to Tokyo as Nepal is to Kathmandu**. Thimphu (Bhutan) and Dhaka (Bangladesh) were the wrong options.

## 10. Easily confused
| These | The deciding difference |
| --- | --- |
| **Square vs cube analogy** | 8 : 64 vs 8 : 512 |
| **Mama vs chacha** | Mother's brother vs father's brother |
| **Thimphu vs Kathmandu vs Dhaka** | Bhutan vs Nepal vs Bangladesh |
| **Facing north vs south** | Right is east vs right is west |
| **Morning vs evening shadow** | Falls west vs falls east |
| **Ordinary vs leap year** | 1 vs 2 odd days |
| **"Some" vs "all" in syllogisms** | Overlap vs one circle inside another |
| **Rank total formula** | Top + bottom − 1 (not + 1) |

> **Trap:** In ranking, people forget the **− 1**. The person is counted in both ranks.

## 11. Memory aids
- **"Say the link aloud"** before looking at the options.
- **"NEWS clockwise"**: North, East, South, West going right.
- **"Morning shadow goes West"**: sun in the east.
- **"Top + bottom − me"**: total = top rank + bottom rank − 1.
- **"30H minus 5.5M"** for clock angles (ignore the minus sign of the result).

## 12. One-minute revision
1. Analogy: name the link first; 64 : 512 :: 25 : 125.
2. Nepal - Kathmandu, Bhutan - Thimphu, Bangladesh - Dhaka.
3. Odd one out: find what three share.
4. Statements: draw circles and accept only what must be true.
5. Blood relations: draw a tree; grandfather's only son is your father.
6. Facing north, right is east; morning shadow falls west.
7. Ranking total = top + bottom − 1.
8. Ordinary year moves the weekday by 1, leap year by 2.
9. Clock angle = difference between 30H and 5.5M.
10. Syllogisms: accept only what must be true.

## 13. Practice questions
**Q1 (Easy).** Japan : Tokyo :: Nepal : ?
- A) Thimphu  B) Dhaka  C) Kathmandu  D) Colombo
- **Answer: C.**

**Q2 (Easy).** 64 : 512 :: 25 : ?
- A) 75  B) 125  C) 625  D) 225
- **Answer: B.** 8² : 8³ :: 5² : 5³.

**Q3 (Easy).** Find the odd one out: 9, 25, 49, 60, 81
- A) 25  B) 49  C) 60  D) 81
- **Answer: C.** The others are perfect squares.

**Q4 (Medium).** Statements: All pens are tools. All tools are useful. Which conclusion follows?
- A) All useful things are pens  B) All pens are useful  C) Some tools are not pens  D) No pen is useful
- **Answer: B.** Pens sit inside tools, and tools sit inside useful things.

**Q5 (Medium).** Ravi is 7th from the top and 18th from the bottom of his class. How many students are in the class?
- A) 24  B) 25  C) 23  D) 26
- **Answer: A.** 7 + 18 − 1 = 24.

**Q6 (Medium).** A man walks 5 km north, turns right and walks 3 km, then turns right and walks 5 km. Where is he from the start?
- A) 3 km west  B) 3 km east  C) 5 km north  D) 8 km east
- **Answer: B.**

**Q7 (Medium).** A is B's brother and B is C's mother. How is A related to C?
- A) Father  B) Paternal uncle  C) Maternal uncle  D) Brother
- **Answer: C.**

**Q8 (Hard).** 1 January 2024 was a Monday. What day was 1 January 2025?
- A) Tuesday  B) Wednesday  C) Thursday  D) Monday
- **Answer: B.** 2024 was a leap year, so the day moves two places.

**Q9 (Hard).** What is the angle between the hands of a clock at 3:30?
- A) 75°  B) 90°  C) 60°  D) 105°
- **Answer: A.** 30 × 3 = 90 and 5.5 × 30 = 165; the difference is 75.

**Q10 (Hard).** Pointing to a man, Neha says, "He is the son of my grandfather's only son." Who is the man?
- A) Her father  B) Her uncle  C) Her brother  D) Her cousin
- **Answer: C.** Her grandfather's only son is her father.

## Sources
- MPESB 2026 rulebook: the general section includes reasoning ("logical knowledge") at Class 10 level.
- Facts asked in the MPESB COPA papers of 2022 and 2024.
- Worked answers in this note were checked by hand.$n$),
    ('reasoning', 'series', 'Series and coding-decoding: exam notes', $n$> **Exam focus:** About **4 of the 100 questions** are series: find the next number, the next letter group, or the wrong term. The 2022 and 2024 papers asked **CD, FG, IJ, LM, ?** (each pair moves three letters) and **7, 32, 157, 782, ?** (×5 − 3). Coding-decoding is part of this topic too. These are sure marks once you know the eight common patterns below and the **letter positions** by heart.

## 1. Understand the topic
A **series** is a list of numbers or letters made by **one hidden rule**. Your job is to find the rule and apply it once more. Work in this order, and stop at the first rule that fits **every** term:

```
 1. Differences (subtract each term from the next)
 2. Ratios (divide each term by the one before)
 3. Squares, cubes or primes hidden in the terms
 4. Multiply-and-add rules (× n + k)
 5. Two series mixed together (odd places, even places)
 6. For letters: change letters to numbers (A = 1 ... Z = 26)
```

> **Trap:** A rule that fits only the first two or three terms is not the rule. Always **check it on the last term** before choosing an option.

## 2. Number series: the eight common patterns
| Pattern | Example | Next | Rule |
| --- | --- | --- | --- |
| Same difference | 3, 8, 13, 18, ? | **23** | +5 each time |
| Growing difference | 2, 5, 10, 17, 26, ? | **37** | +3, +5, +7, +9, +11 (also n² + 1) |
| Same ratio | 3, 6, 12, 24, ? | **48** | ×2 |
| Multiply and add | 1, 3, 7, 15, 31, ? | **63** | ×2 + 1 |
| Multiply and subtract | 7, 32, 157, 782, ? | **3907** | ×5 − 3 |
| Squares and cubes | 1, 8, 27, 64, ? | **125** | 1³, 2³, 3³, 4³, 5³ |
| Two mixed series | 2, 10, 4, 20, 6, 30, ? | **8** | Odd places 2, 4, 6, 8; even places 10, 20, 30 |
| Changing multiplier | 1, 2, 6, 21, 88, ? | **445** | ×1 + 1, ×2 + 2, ×3 + 3, ×4 + 4, ×5 + 5 |

**Worked example (asked in 2024):** 7, 32, 157, 782, ?
- Differences are 25, 125, 625: each is ×5, so the terms grow about five times.
- Try ×5: 7 × 5 = 35, but the next term is 32, so subtract 3.
- Check: 32 × 5 − 3 = 157 ✓, 157 × 5 − 3 = 782 ✓.
- Next: 782 × 5 − 3 = **3907**.

## 3. Numbers to know by heart
**Squares**
| n | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| n² | 1 | 4 | 9 | 16 | 25 | 36 | 49 | 64 | 81 | 100 | 121 | 144 | 169 | 196 | 225 |

**Cubes**
| n | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| n³ | 1 | 8 | 27 | 64 | 125 | 216 | 343 | 512 | 729 | 1000 |

**Primes up to 50**: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47.

**Near-square series** (common):
| Series | Rule |
| --- | --- |
| 0, 3, 8, 15, 24, 35 | n² − 1 |
| 2, 5, 10, 17, 26, 37 | n² + 1 |
| 2, 6, 12, 20, 30, 42 | n × (n + 1) |
| 2, 9, 28, 65, 126 | n³ + 1 |
| 1, 1, 2, 3, 5, 8, 13 | Fibonacci: each term is the sum of the two before |

## 4. Letter positions
| A | B | C | D | E | F | G | H | I | J | K | L | M |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |

| N | O | P | Q | R | S | T | U | V | W | X | Y | Z |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 |

- **EJOTY** marks 5, 10, 15, 20, 25. Count from the nearest one: R is T − 2 = 18.
- **Reverse position** = 27 − position. So A is 26th from the end and Z is 1st.
- **Opposite pairs** (they add up to 27): A-Z, B-Y, C-X, D-W, E-V, F-U, G-T, H-S, I-R, J-Q, K-P, L-O, M-N.
- After Z, start again at A: Y + 3 = B.

## 5. Letter series: common patterns
| Series | Next | Rule |
| --- | --- | --- |
| **CD, FG, IJ, LM, ?** | **OP** | First letters C, F, I, L move +3; each pair is two letters side by side |
| A, C, F, J, O, ? | **U** | Gaps +2, +3, +4, +5, +6 (O = 15, 15 + 6 = 21 = U) |
| Z, X, V, T, ? | **R** | −2 each time |
| AZ, BY, CX, DW, ? | **EV** | First letter +1, second letter −1 (opposite pairs) |
| B, E, H, K, ? | **N** | +3 each time |
| ACE, GIK, MOQ, ? | **SUW** | Every second letter, groups follow on |

**Letter-and-number groups**
| Series | Next | Rule |
| --- | --- | --- |
| 2A, 4C, 8E, 16G, ? | **32I** | Number ×2; letter +2 |
| A1, C3, E5, G7, ? | **I9** | The number is the letter's position |
| Z26, X24, V22, ? | **T20** | Letter −2 and its position |

## 6. The wrong term (odd one out in a series)
Find the rule from most of the terms; the one that breaks it is the answer.
- 2, 6, 12, 20, 30, 42, **55**: the rule is n × (n + 1), so the last term should be 56.
- 1, 4, 9, **15**, 25, 36: squares, so 15 should be 16.
- 3, 6, 12, 24, **46**, 96: ×2, so 46 should be 48.

> **Trap:** In "wrong term" questions the answer is the **wrong number shown**, not the correct value. Choose 55, not 56.

## 7. Coding and decoding
| Type | Example | Rule |
| --- | --- | --- |
| Letter shift | CAT → **DBU**, so DOG → **EPH** | Each letter +1 |
| Backward shift | FISH → EHRG | Each letter −1 |
| Reverse word | MANGO → OGNAM | Letters written backwards |
| Opposite letters | ABC → ZYX | A-Z, B-Y, C-X pairs |
| Letter to number | CAT → 3-1-20 | Positions in the alphabet |
| Sum of positions | CAT = 3 + 1 + 20 = **24** | Add the positions |

**Worked example:** If PEN is coded as QFO, what is INK?
- P → Q, E → F, N → O: every letter moves +1.
- I → J, N → O, K → L, so INK is **JOL**.

> **Trap:** Check the rule on **every letter** of the given word. Some codes add +1 to the first letter, +2 to the second and so on.

## 8. Speed method for the exam
1. Write the differences under the series. If they are equal or grow by a fixed step, you are done.
2. If the numbers grow fast (more than doubling), try **× n**, then **× n ± k**.
3. If they go up and down, split the **odd and even places**.
4. If nothing fits within 40 seconds, **guess and move on**: there is no negative marking, so never leave it blank.

## 9. Asked in past papers
- **CD, FG, IJ, LM, ?** → **OP**: each pair moves three letters ahead (C, F, I, L, O).
- **7, 32, 157, 782, ?** → **3907**: each term is five times the previous one minus 3.

## 10. Easily confused
| These | The deciding difference |
| --- | --- |
| **Difference vs ratio series** | Adds a fixed step vs multiplies |
| **n² + 1 vs n(n + 1)** | 2, 5, 10, 17 vs 2, 6, 12, 20 |
| **Position vs reverse position** | A = 1 from the start vs A = 26 from the end |
| **Next term vs wrong term** | Give the new term vs give the term that breaks the rule |
| **Mixed series vs one series** | Two rules on odd and even places vs one rule |
| **×2 + 1 vs ×2 − 1** | 1, 3, 7, 15 vs 2, 3, 5, 9 |

## 11. Memory aids
- **EJOTY** = 5, 10, 15, 20, 25.
- **Opposites add to 27**: if you know A-Z, every pair follows.
- **"Differences first, ratios second, split third"**.
- Learn squares to 15 and cubes to 10; they appear in almost every paper.

## 12. One-minute revision
1. Try differences, then ratios, then squares and cubes, then × n ± k, then split series.
2. Check the rule on the last term before answering.
3. Letter positions: EJOTY = 5, 10, 15, 20, 25.
4. Reverse position = 27 − position; opposite pairs add to 27.
5. CD, FG, IJ, LM → OP (+3).
6. 7, 32, 157, 782 → 3907 (×5 − 3).
7. 1, 3, 7, 15, 31 → 63 (×2 + 1).
8. 2, 6, 12, 20, 30 → 42 (n × (n + 1)).
9. In "wrong term", choose the wrong number shown.
10. Coding: check the shift on every letter; CAT → DBU means DOG → EPH.

## 13. Practice questions
**Q1 (Easy).** 3, 8, 13, 18, ?
- A) 21  B) 22  C) 23  D) 24
- **Answer: C.** +5 each time.

**Q2 (Easy).** CD, FG, IJ, LM, ?
- A) NO  B) OP  C) PQ  D) MN
- **Answer: B.** The first letters move +3: C, F, I, L, O.

**Q3 (Easy).** 1, 4, 9, 16, 25, ?
- A) 30  B) 34  C) 36  D) 49
- **Answer: C.** Squares of 1 to 6.

**Q4 (Medium).** 7, 32, 157, 782, ?
- A) 3907  B) 3910  C) 3125  D) 3902
- **Answer: A.** ×5 − 3: 782 × 5 = 3910, minus 3 = 3907.

**Q5 (Medium).** 2, 5, 10, 17, 26, ?
- A) 35  B) 36  C) 37  D) 39
- **Answer: C.** Differences 3, 5, 7, 9, 11.

**Q6 (Medium).** A, C, F, J, O, ?
- A) T  B) U  C) V  D) S
- **Answer: B.** Gaps +2, +3, +4, +5, +6: O (15) + 6 = 21 = U.

**Q7 (Medium).** 1, 3, 7, 15, 31, ?
- A) 47  B) 62  C) 63  D) 64
- **Answer: C.** ×2 + 1.

**Q8 (Medium).** Find the wrong term: 2, 6, 12, 20, 30, 42, 55
- A) 12  B) 30  C) 42  D) 55
- **Answer: D.** The rule is n × (n + 1); the last term should be 56.

**Q9 (Hard).** 2, 10, 4, 20, 6, 30, ?
- A) 8  B) 40  C) 36  D) 12
- **Answer: A.** Odd places go 2, 4, 6, 8.

**Q10 (Hard).** 1, 2, 6, 21, 88, ?
- A) 440  B) 445  C) 450  D) 352
- **Answer: B.** ×1 + 1, ×2 + 2, ×3 + 3, ×4 + 4, then 88 × 5 + 5 = 445.

## Sources
- MPESB 2026 rulebook: the general section includes reasoning ("logical knowledge") at Class 10 level.
- Facts asked in the MPESB COPA papers of 2022 and 2024.
- Worked rules in this note were checked by hand on every term.$n$),
    ('spreadsheets', 'advanced', 'Advanced spreadsheet tools: exam notes', $n$> **Exam focus:** About **2 of the 100 questions** test Excel's tools beyond formulas. The papers asked **which chart fits** (pie, column, scatter), **Goal Seek and What-If Analysis**, **refreshing a PivotTable**, **Data Validation**, **Conditional Formatting** and **Freeze Panes**. Learn which **tab** each tool sits on.

## 1. Understand the topic
Formulas calculate; the **advanced tools** help you **see, check, summarise and protect** data. Most questions are "which tool does this job?", so learn the job and the tab together.

| Tab | Tools |
| --- | --- |
| **Home** | **Conditional Formatting**, Format as Table, Sort & Filter, Find & Select |
| **Insert** | **Charts**, **PivotTable**, Sparklines, Table, Slicer |
| **Data** | **Sort, Filter, Advanced filter**, **Data Validation**, **Remove Duplicates**, **Text to Columns**, Flash Fill, **What-If Analysis**, **Subtotal**, Group, **Consolidate**, Get Data (Power Query) |
| **Review** | Spelling, Comments, **Protect Sheet**, Protect Workbook |
| **View** | **Freeze Panes**, Split, Zoom, Page Break Preview, **Macros** |
| **Formulas** | Name Manager, Trace Precedents, Show Formulas |
| **Page Layout** | Print Area, **Print Titles**, Orientation, Margins |

## 2. Charts
Select the data, then **Insert → Charts**, or press **F11** (chart on a new sheet) or **Alt + F1** (chart on the same sheet).

| Chart | Best for |
| --- | --- |
| **Column** | Comparing separate items with **upright (vertical) bars** |
| **Bar** | The same with **horizontal** bars; good for long names |
| **Line** | **Change over time** (trends) |
| **Pie** | **Share of each part in a whole** (one data series, slices of 100%) |
| Doughnut | Like pie, but can show more than one series |
| **Scatter (XY)** | **Relation between two sets of numbers** plotted as points |
| Area | Size of change over time |
| Histogram | How values are spread across ranges |
| Combo | Two chart types together (column + line) |

**Parts of a chart:** chart title, **axes** (X = horizontal category axis, Y = vertical value axis), **legend** (explains colours), **data labels**, gridlines, plot area, data series.

- A **sparkline** is a tiny chart inside **one cell** (line, column, win/loss).
- A chart updates by itself when its data changes.

## 3. PivotTable
A **PivotTable** **summarises large data** quickly: totals, counts and averages by group, without formulas. **Insert → PivotTable**.

| Area | Put here |
| --- | --- |
| **Rows** | Items listed down the side (e.g. City) |
| **Columns** | Items across the top (e.g. Year) |
| **Values** | Numbers to summarise (Sum of Sales, Count of ID) |
| **Filters** | A field that filters the whole report |

- A PivotTable **does not update by itself**. When the source data changes, **Refresh** it (right-click → Refresh, or PivotTable Analyze → Refresh; **Alt + F5**).
- A **PivotChart** is a chart made from a PivotTable. A **slicer** is a set of buttons that filters it.

## 4. What-If Analysis
**Data → What-If Analysis** has three tools:

| Tool | Job |
| --- | --- |
| **Goal Seek** | Finds the **one input value** needed to reach a **wanted result** |
| **Data Table** | Shows results for **many input values** at once (one or two variables) |
| **Scenario Manager** | Saves and switches between **sets of inputs** (best, worst, likely) |

- Goal Seek needs three things: **Set cell** (the formula), **To value** (the target) and **By changing cell** (the input).
- Example: marks needed in the last paper to average 60. Set cell = the average, To value = 60, By changing = the last paper's cell.
- **Solver** (an add-in) handles many inputs with limits.

## 5. Checking and cleaning data
| Tool | Job |
| --- | --- |
| **Data Validation** | Allows **only certain values** in a cell (whole numbers 0-100, a date range, a **drop-down list**); shows an input message and an error alert |
| **Conditional Formatting** | **Colours cells by itself** when values meet a rule (marks below 33 in red); also data bars, colour scales and icon sets |
| **Remove Duplicates** | Deletes repeated rows |
| **Text to Columns** | Splits one column into many (at commas or spaces) |
| **Flash Fill** (**Ctrl + E**) | Fills a pattern after you type one or two examples |
| **Advanced Filter** | Filters with a criteria range, can copy results elsewhere |
| **Subtotal** | Adds totals at each change in a **sorted** column |
| **Consolidate** | Combines data from **several sheets or ranges** into one summary |
| **Group / Outline** | Collapses rows or columns with + and − buttons |

## 6. Viewing and printing
- **Freeze Panes** (View → Freeze Panes) keeps the **heading row or first column in view** while you scroll. Options: Freeze Panes, **Freeze Top Row**, Freeze First Column.
- **Split** divides the window into scrollable parts.
- **Print Titles** (Page Layout) repeats the heading row on every printed page.
- **Page Break Preview** shows where pages end.

## 7. Protection, names and macros
- **Protect Sheet** (Review) stops changes to locked cells; all cells are **locked by default**, but locking works only after the sheet is protected.
- **Protect Workbook** stops adding, deleting or renaming sheets. A file can also need a password to open (File → Info → Protect Workbook → Encrypt with Password).
- A **named range** gives cells a name (`Marks`) for use in formulas: `=SUM(Marks)`. Define it in the Name Box or Formulas → Name Manager.
- A **macro** records steps to repeat them; it is written in **VBA** (Visual Basic for Applications). Files with macros are saved as **.xlsm**. **Alt + F8** lists macros; **Alt + F11** opens the VBA editor.
- **Ctrl + T** turns a range into a **Table** with banded rows and filter buttons.
- **XLOOKUP** (newer Excel) searches in any direction; **INDEX with MATCH** does the same in older versions.

## 8. Asked in past papers
- **Pie** chart: share of each part in a whole. **Column** chart: upright bars comparing items. **Scatter** chart: relation between two sets of numbers.
- **Goal Seek** finds the input needed to reach a wanted result.
- Goal Seek, Data Table and Scenario Manager together are **What-If Analysis**.
- A PivotTable must be **refreshed** to show new source data.
- **Data Validation** allows only certain values in a cell.
- **Conditional Formatting** colours cells that meet a rule.
- **Freeze Panes** keeps the heading row in view.

## 9. Easily confused
| These | The deciding difference |
| --- | --- |
| **Column vs bar chart** | Vertical bars vs horizontal bars |
| **Pie vs line chart** | Parts of a whole vs change over time |
| **Line vs scatter** | Categories or time on X vs numbers on both axes |
| **Goal Seek vs Scenario Manager** | One input for one target vs saved sets of inputs |
| **Goal Seek vs Data Table** | Works backwards to one answer vs many results at once |
| **Data Validation vs Conditional Formatting** | Stops wrong entries vs colours entries |
| **Freeze Panes vs Split** | Locks rows in view vs separate scrolling panes |
| **Filter vs Sort** | Hides rows vs reorders rows |
| **Subtotal vs Consolidate** | Totals within one list vs combines several ranges |
| **Protect Sheet vs Protect Workbook** | Cells vs sheet structure |
| **.xlsx vs .xlsm** | No macros vs macros allowed |

> **Trap:** Goal Seek is under **Data → What-If Analysis**, not under Formulas. And a PivotTable does **not** refresh by itself when the data changes.

## 10. Memory aids
- **"Goal Seek works backwards"**: you know the answer, it finds the input.
- **"Pie = Portions, Line = Lapse of time, Scatter = Spots."**
- **"Validation = Guard at the door; Conditional Formatting = Highlighter."**
- **"Freeze the face (headings)."**
- **"Pivot: Rows, Columns, Values, Filters."**

## 11. One-minute revision
1. Column = vertical bars, bar = horizontal, line = trend, pie = parts of a whole, scatter = two number sets.
2. F11 makes a chart on a new sheet; Alt + F1 on the same sheet.
3. PivotTable summarises; Refresh after data changes (Alt + F5).
4. What-If Analysis: Goal Seek, Data Table, Scenario Manager (Data tab).
5. Goal Seek: Set cell, To value, By changing cell.
6. Data Validation limits entries and makes drop-down lists.
7. Conditional Formatting colours cells by rule (Home tab).
8. Freeze Panes keeps headings in view (View tab).
9. Remove Duplicates, Text to Columns, Flash Fill (Ctrl + E).
10. Macros use VBA; saved as .xlsm.

## 12. Practice questions
**Q1 (Easy).** Which chart best shows the share of each part in a whole?
- A) Line  B) Pie  C) Scatter  D) Area
- **Answer: B.**

**Q2 (Easy).** Which feature keeps the heading row in view while you scroll down?
- A) Split  B) Freeze Panes  C) Zoom  D) Hide
- **Answer: B.**

**Q3 (Easy).** Which feature colours cells by itself when their values meet a rule?
- A) Data Validation  B) Conditional Formatting  C) Format Painter  D) Cell Styles
- **Answer: B.**

**Q4 (Medium).** Which tool finds the input value needed to reach a wanted result?
- A) Scenario Manager  B) Goal Seek  C) Data Table  D) Consolidate
- **Answer: B.**

**Q5 (Medium).** Goal Seek, Data Table and Scenario Manager are together called:
- A) Data Tools  B) What-If Analysis  C) Forecast Sheet  D) Solver
- **Answer: B.**

**Q6 (Medium).** Which feature allows only certain values, such as a drop-down list, in a cell?
- A) Data Validation  B) Conditional Formatting  C) Protect Sheet  D) Filter
- **Answer: A.**

**Q7 (Medium).** The source data of a PivotTable has changed. What must you do?
- A) Nothing; it updates itself  B) Refresh it  C) Delete and remake it  D) Press F9 only
- **Answer: B.**

**Q8 (Medium).** Which chart shows the relation between two sets of numbers as points?
- A) Column  B) Pie  C) Scatter  D) Doughnut
- **Answer: C.**

**Q9 (Hard).** Which chart compares separate items with upright bars?
- A) Bar  B) Column  C) Line  D) Area
- **Answer: B.** A bar chart has horizontal bars.

**Q10 (Hard).** In which file type must a workbook with macros be saved?
- A) .xlsx  B) .xlsm  C) .csv  D) .xltx
- **Answer: B.**

## Sources
- Microsoft, Introduction to What-If Analysis: https://support.microsoft.com/office/introduction-to-what-if-analysis-22bffa5f-e891-4acc-bf7a-e4645c446fb4
- Microsoft, Create a PivotTable: https://support.microsoft.com/office/create-a-pivottable-to-analyze-worksheet-data-a9a84538-bfe9-40a9-a8e9-f99134456576
- DGT COPA CTS 3.0 (spreadsheet module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('spreadsheets', 'basic-formulas', 'Spreadsheet basics and formulas: exam notes', $n$> **Exam focus:** About **7 of the 100 questions** come from spreadsheet basics and formulas. The papers ask the **result of a formula**, **which function** does a job, **error values**, **cell references**, **shortcut keys** and **where a command is**.

## 1. Understand the topic
A **spreadsheet** program (MS Excel, LibreOffice Calc, Google Sheets, Apple Numbers) stores data in a grid and recalculates results automatically when data changes. Early spreadsheets were **VisiCalc** (1979) and **Lotus 1-2-3**.

- A file is a **workbook** (.xlsx). It contains **worksheets** (sheets), shown as **sheet tabs** at the bottom.
- **Columns** are named by letters (A, B … Z, AA … XFD). **Rows** are numbered (1, 2, 3 …).
- A **cell** is where a row and column meet. Its **address (cell reference)** joins column letter and row number: **B4**. The selected cell is the **active cell**; its address shows in the **Name Box**, its content in the **Formula Bar**.
- A **range** is a rectangular block of cells written with a colon: **A1:B10**. A1:B1 is one row and two columns.
- A **formula** always starts with **=** and calculates a value: `=A1+B1`. A **function** is a built-in formula with a name and arguments: `=SUM(A1:A10)`.

```
      A        B       C
 1  Name     Marks   Result
 2  Asha       72    =IF(B2>=33,"Pass","Fail")
 3  Ravi       28    =IF(B3>=33,"Pass","Fail")
```

**Worksheet size (Excel 2007 onwards):** 1,048,576 rows × 16,384 columns; the last cell is **XFD1048576**. Older Excel (.xls) had 65,536 rows × 256 columns (last column IV). A new workbook has **1 sheet** in Excel 2013 and later (3 in Excel 2010).

## 2. Operators and their order
| Operator | Meaning | Example |
| --- | --- | --- |
| + − * / | Add, subtract, multiply, divide | =A1*B1 |
| **^** | Power | =2^3 gives 8 |
| **%** | Percent | =50% gives 0.5 |
| **&** | Joins text | =A1&" "&B1 |
| = > < >= <= **<>** | Compare (TRUE/FALSE); <> means not equal | =A1<>0 |
| : (colon) | Range | A1:A10 |
| , (comma) | Union of ranges / separates arguments | =SUM(A1:A3,C1) |

**Order of calculation (BODMAS in Excel):** brackets → negation → % → **^** → * and / (left to right) → + and − (left to right) → & → comparisons.
- `=2+3*4` gives **14**; `=(2+3)*4` gives **20**; `=10-2^2` gives **6**; `=8/2*2` gives **8** (left to right).

## 3. Cell references
| Type | Written | When the formula is copied |
| --- | --- | --- |
| **Relative** | A1 | Both column and row change |
| **Absolute** | **$A$1** | Nothing changes |
| **Mixed** | $A1 | Column fixed, row changes |
| **Mixed** | A$1 | Row fixed, column changes |

- Press **F4** while editing to cycle A1 → $A$1 → A$1 → $A1.
- Another sheet: `=Sheet2!B3`. Another workbook: `=[Book2.xlsx]Sheet1!A1`.
- Example: price in B2:B5, tax rate in E1. In C2 type `=B2*$E$1` and drag down; B2 becomes B3, B4, B5 while $E$1 stays fixed.

## 4. Functions you must know
| Function | What it gives | Example and result |
| --- | --- | --- |
| **SUM** | Total | =SUM(2,3,5) → 10 |
| **AVERAGE** | Arithmetic mean | =AVERAGE(4,6,8) → 6 |
| **MAX / MIN** | Largest / smallest | =MAX(3,9,4) → 9 |
| **COUNT** | Cells containing **numbers** | Text and blanks are ignored |
| **COUNTA** | **Non-empty** cells (any content) | |
| **COUNTBLANK** | Empty cells | |
| **COUNTIF** | Cells meeting one condition | =COUNTIF(B2:B50,">=33") |
| **SUMIF** | Adds cells meeting a condition | =SUMIF(A1:A10,">50") |
| **AVERAGEIF** | Average of cells meeting a condition | |
| **IF** | One of two results | =IF(B2>=33,"Pass","Fail") |
| **AND / OR / NOT** | TRUE only if all / any / reverses | =AND(A1>5,B1>5) |
| **ROUND** | Rounds to given decimals | =ROUND(27.456,1) → 27.5 |
| ROUNDUP / ROUNDDOWN | Always up / always down | =ROUNDUP(2.11,1) → 2.2 |
| **INT** | Whole number part (rounds down) | =INT(7.9) → 7; =INT(−7.9) → −8 |
| **MOD** | Remainder | =MOD(17,5) → 2 |
| **ABS** | Value without sign | =ABS(−4) → 4 |
| **SQRT / POWER** | Square root / power | =SQRT(81) → 9; =POWER(2,5) → 32 |
| PRODUCT | Multiplies all | =PRODUCT(2,3,4) → 24 |
| **RANK** | Position of a number in a list | |
| **LEN** | Number of characters (spaces count) | =LEN("COPA ITI") → 8 |
| **LEFT / RIGHT** | Characters from start / end | =LEFT("COPA2024",4) → COPA |
| **MID** | Characters from the middle | =MID("COMPUTER",4,3) → PUT |
| **UPPER / LOWER / PROPER** | CAPITALS / small / First Letter Capital | =PROPER("mp iti copa") → Mp Iti Copa |
| **TRIM** | Removes extra spaces (keeps one between words) | |
| **CONCATENATE / CONCAT / &** | Joins text | =CONCATENATE(A1," ",B1) |
| **EXACT** | TRUE only if two texts match including case | =EXACT("Copa","copa") → FALSE |
| FIND / SEARCH | Position of text (FIND is case-sensitive) | |
| **TODAY / NOW** | Today's date / date and time (update automatically) | |
| **DATEDIF** | Gap between two dates | =DATEDIF(A1,B1,"Y") → full years |
| **VLOOKUP** | Finds a value in the **first column** and returns a value from a column to its right | =VLOOKUP(101,A2:D50,3,FALSE) |
| **HLOOKUP** | Finds a value in the **top row** and returns from a row below | =HLOOKUP(B1,A1:F4,3,FALSE) |

- In VLOOKUP, **V = Vertical**; the third argument is the **column number** of the table; **FALSE (0) = exact match**, TRUE = approximate match. In HLOOKUP, **H = Horizontal** and the third argument is the **row number**.
- **Nested IF**: `=IF(B2>=60,"First",IF(B2>=45,"Second",IF(B2>=33,"Third","Fail")))`.
- **AutoSum** (Alt + =) inserts SUM for the cells above or to the left.

## 5. Error values
| Error | Meaning | Typical cause |
| --- | --- | --- |
| **#DIV/0!** | Division by zero | =A1/B1 when B1 is 0 or empty |
| **#NAME?** | Excel does not know a name | =SUMM(A1:A5), or text without quotes |
| **#REF!** | Invalid cell reference | A referenced row or column was deleted |
| **#VALUE!** | Wrong type of value | ="abc"+5 |
| **#N/A** | Value not available | VLOOKUP could not find the value |
| **#NUM!** | Invalid number | =SQRT(−4) |
| **#NULL!** | Ranges do not intersect | A space between two ranges that do not meet |
| **#####** | Column too narrow (or negative date) | Widen the column |

A **circular reference** is a formula that refers to its own cell, directly or indirectly, such as `=A1+1` typed in A1.

## 6. Entering, editing and formatting data
- By default **text is left aligned** and **numbers and dates are right aligned**.
- **F2** edits the active cell; **Esc** cancels; **Enter** moves down; **Tab** moves right.
- Type an apostrophe first (**'0123**) to keep a number as text with its leading zero.
- **Fill handle**: the small square at the bottom-right corner of the selection. Dragging copies a formula or continues a series (1, 2, 3 …; Mon, Tue …; Jan, Feb …). **Flash Fill** (Ctrl + E) fills a pattern it detects.
- **Wrap Text** shows long text on several lines in one cell. **Merge & Center** joins cells and centres the text.
- **Number formats** (Home, Number; Ctrl + 1 opens Format Cells): General, Number, Currency, Accounting, Date, Time, Percentage, Fraction, Scientific, Text, Custom.
- **Cell Styles** (Home tab) apply a saved set of formats; **New Cell Style** saves your own.
- **Conditional Formatting** (Home) colours cells that meet a rule, for example marks below 33 in red.
- **Freeze Panes** (View tab) keeps heading rows or columns visible while scrolling.
- **Sheet tab**: right-click for Insert, Delete, Rename, Move or Copy, **Tab Color**, Hide, Protect Sheet.
- **Delete key** clears only the content; **Delete cells** (Ctrl + −) removes the cells and shifts others up or left.

## 7. Sort and filter (basic)
- **Sort** (Data tab or Home, Sort & Filter) arranges rows A to Z, Z to A, smallest to largest or by several columns.
- **Filter** (Data, Filter; Ctrl + Shift + L) shows only the rows that match a condition. The other rows are **hidden, not deleted**.

## 8. Shortcut keys
| Keys | Action |
| --- | --- |
| **Ctrl + Home** | Go to cell A1 |
| Ctrl + End | Go to the last used cell |
| Ctrl + arrow | Jump to the edge of the data |
| **Ctrl + ;** | Insert today's date (fixed) |
| **Ctrl + Shift + ;** | Insert the current time |
| **Ctrl + X / C / V** | Cut / copy / paste |
| **Ctrl + D** | Fill down (copy the cell above) |
| Ctrl + R | Fill right |
| **F2** | Edit the active cell |
| **F4** | Toggle absolute/relative reference (or repeat last action) |
| **Alt + =** | AutoSum |
| Ctrl + 1 | Format Cells box |
| Ctrl + ` (grave) | Show formulas instead of results |
| Ctrl + Shift + L | Filter on or off |
| Shift + F11 | Insert a new worksheet |
| Ctrl + Page Down / Up | Next / previous sheet |
| Ctrl + Space / Shift + Space | Select column / row |
| Alt + Enter | New line inside a cell |
| **F11** | Create a chart on a new sheet |
| F9 | Recalculate |
| **Ctrl + F9** | Minimise the workbook window |
| Ctrl + F10 | Maximise or restore the workbook window |
| Ctrl + F4 | Close the workbook window |

## 9. Asked in past papers
- Data is arranged in **rows and columns**; the box where they meet is a **cell**.
- A formula must start with **=**.
- **COUNT** counts cells with numbers; COUNTA counts non-empty cells; COUNTBLANK counts blanks.
- **Filter** shows only matching rows; others are hidden.
- **PROPER** turns "mp iti copa" into "Mp Iti Copa".
- **Ctrl + X** cuts; **Ctrl + D** fills the cell above downwards; **Ctrl + Home** goes to A1.
- In `=A1&" "&B1` the quotes add a **space**.
- **TRIM** removes extra spaces; **V** in VLOOKUP means **Vertical**.
- **#DIV/0!** means division by zero; a wrong function name gives **#NAME?**.
- The **fill handle** copies or continues a series.
- `=ROUND(27.456,1)` gives **27.5**.
- **AND** is TRUE only when every test is true; OR when at least one is.
- **New Cell Style** is under **Home, Cell Styles**.
- **SUMIF** adds only cells that meet a condition.
- **CONCATENATE** (or &) joins text.
- **Ctrl + ;** enters today's date; Ctrl + Shift + ; the time.
- **MOD** returns a remainder; there is no MODULUS function.
- **A1:B1** covers one row and two columns.
- **$A$1** stays the same when copied.
- Sheet tab colour: right-click the tab, **Tab Color**.
- In HLOOKUP, the 3 means **take the value from row 3** of the table.
- `=DATEDIF(A1,B1,"Y")` gives **complete years** between two dates.
- `=LEFT("COPA2024",4)` gives **COPA**.
- **EXACT** compares two texts including capital letters.
- **Ctrl + F9** minimises the workbook window.

## 10. Easily confused
| These | The deciding difference |
| --- | --- |
| **COUNT vs COUNTA** | Numbers only vs any non-empty cell |
| **COUNTIF vs SUMIF** | Counts matching cells vs adds them |
| **Formula vs function** | Any calculation starting with = vs a named built-in formula |
| **VLOOKUP vs HLOOKUP** | Searches the first column (returns a column number) vs the top row (returns a row number) |
| **ROUND vs INT** | Nearest value at given decimals vs always down to a whole number |
| **TODAY() vs Ctrl + ;** | Updates every day vs a fixed date typed into the cell |
| **FIND vs SEARCH** | Case-sensitive vs not case-sensitive |
| **Sort vs Filter** | Rearranges rows vs hides rows that do not match |
| **Workbook vs worksheet** | The file vs one sheet inside it |
| **Clear vs Delete** | Empties the cell vs removes it and shifts neighbours |
| **#N/A vs #NAME?** | Value not found vs unknown function name |

> **Trap:** `=COUNT(A1:A10)` ignores cells with text. If the question says "cells that are not empty", the answer is **COUNTA**.

## 11. Memory aids
- **"Dollar locks"**: the $ sign locks whatever comes right after it ($A locks the column, $1 locks the row).
- **V looks down, H looks across.**
- **"Divide by Zero = DIV/0"**, **"NAME = spelling"**, **"REF = deleted reference"**, **"N/A = not found"**.
- **PEMDAS order**: brackets, power, multiply/divide, add/subtract.

## 12. One-minute revision
1. Every formula starts with =.
2. Cell address = column letter + row number (B4).
3. $A$1 absolute, A1 relative, $A1/A$1 mixed; F4 toggles.
4. COUNT numbers, COUNTA non-empty, COUNTBLANK empty.
5. IF(test, true-value, false-value); AND needs all, OR needs one.
6. VLOOKUP: vertical, column number, FALSE = exact.
7. #DIV/0! divide by zero; #NAME? wrong name; #REF! deleted cell; ##### narrow column.
8. Text aligns left, numbers right.
9. Ctrl + ; date, Ctrl + Home to A1, Alt + = AutoSum.
10. Excel has 1,048,576 rows and 16,384 columns (last column XFD).

## 13. Practice questions
**Q1 (Easy).** Which function counts only the cells that contain numbers?
- A) COUNTA  B) COUNT  C) COUNTBLANK  D) SUM
- **Answer: B.** COUNTA counts every non-empty cell.

**Q2 (Easy).** What does #DIV/0! mean?
- A) Column too narrow  B) Unknown name  C) Division by zero  D) Value not found
- **Answer: C.** A narrow column shows #####.

**Q3 (Easy).** What is the result of =2+3*4?
- A) 20  B) 14  C) 24  D) 9
- **Answer: B.** Multiplication is done before addition.

**Q4 (Medium).** Which reference stays the same when the formula is copied anywhere?
- A) A1  B) $A1  C) A$1  D) $A$1
- **Answer: D.** $A1 and A$1 are mixed references.

**Q5 (Medium).** What does =MID("COMPUTER",4,3) return?
- A) COM  B) PUT  C) UTE  D) MPU
- **Answer: B.** It starts at the 4th character (P) and takes 3.

**Q6 (Medium).** In =VLOOKUP(101,A2:D50,3,FALSE), what does FALSE mean?
- A) Approximate match  B) Exact match  C) Sort descending  D) Ignore case
- **Answer: B.** TRUE (or leaving it out) gives an approximate match.

**Q7 (Medium).** Which keys insert the current date as a fixed value?
- A) Ctrl + ;  B) Ctrl + Shift + ;  C) Ctrl + D  D) Alt + =
- **Answer: A.** Ctrl + Shift + ; inserts the time.

**Q8 (Medium).** What does =ROUND(27.456,1) return?
- A) 27  B) 27.4  C) 27.5  D) 27.46
- **Answer: C.** One decimal place; the next digit is 5, so it rounds up.

**Q9 (Hard).** What does =INT(−7.9) return?
- A) −7  B) −8  C) 7  D) −7.9
- **Answer: B.** INT always rounds down to the next lower whole number.

**Q10 (Hard).** A formula in C5 refers to C5 itself. Excel reports a:
- A) #REF! error  B) Circular reference  C) #VALUE! error  D) #NULL! error
- **Answer: B.** A formula that depends on its own cell is a circular reference.

## Sources
- DGT COPA CTS 3.0, pages 20-22 (spreadsheet scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Microsoft Excel functions (by category): https://support.microsoft.com/office/excel-functions-by-category-5f91f4e9-7b42-46d2-9bd1-63f26a86c0eb
- Facts asked in the MPESB COPA papers of 2022 and 2024, checked against Microsoft's help pages.$n$),
    ('spreadsheets', 'power-query', 'Power Query and Power BI: exam notes', $n$## Concept explanation
**Power Query** imports data, cleans it and loads it, remembering every step so the same work repeats with one **Refresh**. **Power BI** turns data into interactive reports and dashboards.

```
 Connect → Transform → Load → Refresh later
 (source)  (clean)     (sheet or data model)
```

This is often called **ETL**: extract, transform, load.

## Important definitions
- **Query**: saved set of steps that gets and shapes data.
- **Applied steps**: the list of changes, in order.
- **M language**: the formula language of Power Query.
- **DAX**: formula language for calculations in the data model and Power BI.
- **Data model**: related tables used together.
- **Dashboard**: one screen of key charts and figures.

## Important facts for the exam
- In Excel, find Power Query under **Data → Get & Transform Data**.
- Sources include Excel files, CSV, text, folders, databases and web pages.
- The source file is **not changed** by the transformations.

| Operation | Meaning |
| --- | --- |
| Append | Stack rows of two tables |
| Merge | Join columns using a matching key |
| Unpivot | Turn columns into rows |
| Group By | Summarise rows |
| Split Column | Break one column into several |

## Comparisons and differences
| Append | Merge |
| --- | --- |
| Adds rows | Adds columns |
| Like SQL UNION | Like SQL JOIN |

| Power Query | Power Pivot |
| --- | --- |
| Gets and cleans data | Models and calculates |
| M | DAX |

## Practical example
Each month a new CSV of sales arrives in one folder. Create one query on the **folder**, remove blank rows and set data types. Next month, copy the file in and press **Refresh**.

## Important exam points
- Set the correct **data type** for each column.
- Steps can be renamed, deleted or reordered.
- **Power BI Desktop** builds reports; the Power BI service shares them online.
- A **slicer** is a clickable filter.
- Relationships link tables on a common field.

## Commonly confused
- **Refresh vs re-enter**: refresh re-runs the steps on the current source.
- **Query vs formula**: a query shapes whole tables; a formula works in cells.
- **Report vs dashboard**: a report can have many pages; a Power BI dashboard is a single page.

## Quick revision
1. Power Query does ETL.
2. Its language is M.
3. DAX is for the data model.
4. Append adds rows.
5. Merge joins columns.
6. Refresh repeats the steps.
7. Slicers filter visually.

## Practice questions
**Q1 (Easy).** The formula language behind Power Query is:
- A) DAX  B) M  C) VBA  D) SQL only
- **Answer: B.**

**Q2 (Medium).** January and February sales have the same columns. To make one long table:
- A) Merge  B) Split  C) Append  D) Unpivot
- **Answer: C.**

**Q3 (Medium).** To add customer city to an orders table using CustomerID:
- A) Merge  B) Append  C) Group By  D) Freeze Panes
- **Answer: A.**

**Q4 (Medium).** Columns Jan, Feb, Mar should become rows under a Month column. Use:
- A) Pivot chart  B) Sort  C) Append  D) Unpivot
- **Answer: D.**

**Q5 (Easy).** After the source file changes, you:
- A) rebuild the query  B) press Refresh  C) retype the data  D) delete the steps
- **Answer: B.**

**Q6 (Hard).** Measures in a Power BI data model are written in:
- A) DAX  B) HTML  C) M only  D) CSS
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, page 28: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Power Query documentation: https://learn.microsoft.com/power-query/
- DAX reference: https://learn.microsoft.com/dax/$n$),
    ('word-ppt', 'presentations', 'Presentations: exam notes', $n$> **Exam focus:** About **4 of the 100 questions** come from presentation software (PowerPoint). Most asked: **slide-show keys** (F5, Shift + F5, Esc, B, W), **views** (Normal, Slide Sorter, Presenter View), **Slide Master**, **transition vs animation**, **Custom Slide Show**, **Rehearse Timings** and **file extensions**.

## 1. Understand the topic
A **presentation program** shows information as a series of **slides** for a talk, class or meeting. **Microsoft PowerPoint** (part of MS Office) is the most used. Others: **LibreOffice / OpenOffice Impress**, **Google Slides**, **Apple Keynote**, Prezi.

```
 Presentation (.pptx)
   └── Slides
         └── Layout: placeholders for title, text, picture, chart
               └── Objects: text boxes, shapes, pictures, SmartArt, charts, video
```

- A **slide** is one page of the presentation.
- A **placeholder** is a **dotted box** on a new slide that holds a title, text, picture or other content; click it and type.
- A **slide layout** is the arrangement of placeholders (Title Slide, Title and Content, Two Content, Comparison, Section Header, Title Only, Blank, Picture with Caption).
- A **theme** is a matching set of colours, fonts and effects applied to all slides (Design tab).
- A **template** (.potx) is a ready-made presentation with design and sometimes sample content.
- **Speaker notes** are text for the presenter, typed in the **Notes pane**; the audience does not see them.

Good slide design: one idea per slide, few words (the **6 × 6 rule**: about six bullets of six words), large readable fonts (titles 32–44 pt, text 24–28 pt), high contrast, and pictures that support the point.

## 2. Ribbon tabs
| Tab | Main commands |
| --- | --- |
| **File** (Backstage) | **New, Open, Save, Save As, Print** (Full Page Slides, Notes Pages, **Handouts**, Outline), Export (PDF, video), Share |
| **Home** | **New Slide**, Layout, Reset, Section, Font, Paragraph, Drawing (shapes), Arrange, Find, Replace |
| **Insert** | Table, Pictures, Screenshot, Photo Album, Shapes, Icons, SmartArt, Chart, Hyperlink, **Action**, Text Box, Header & Footer, WordArt, **Slide Number**, Date & Time, Video, Audio, Screen Recording |
| **Design** | **Themes**, Variants, **Slide Size** (4:3 or 16:9, orientation), Format Background |
| **Transitions** | Transition effects, Effect Options, Sound, Duration, **Apply To All**, Advance Slide (On Mouse Click / After time) |
| **Animations** | Entrance, Emphasis, Exit, Motion Paths, **Animation Pane**, Trigger, **Animation Painter**, Start (On Click / With Previous / After Previous), Duration, Delay |
| **Slide Show** | **From Beginning**, **From Current Slide**, Present Online, **Custom Slide Show**, Set Up Slide Show, **Hide Slide**, **Rehearse Timings**, Record Slide Show, Use Presenter View |
| **Review** | Spelling, Thesaurus, Comments, Compare |
| **View** | **Normal, Outline View, Slide Sorter, Notes Page, Reading View**, **Slide Master**, Handout Master, Notes Master, Ruler, Gridlines, Guides, Zoom |

## 3. Views
| View | What it shows and when to use it |
| --- | --- |
| **Normal** | **Default editing view**: one large slide, **thumbnails** of other slides on the left, Notes pane below |
| **Outline View** | Only the text (titles and bullets) of all slides; good for writing content |
| **Slide Sorter** | **All slides as small pictures**; **drag to reorder**, delete, duplicate or hide slides |
| **Notes Page** | One slide with its speaker notes below, as it would print |
| **Reading View** | Plays the show inside the PowerPoint window |
| **Slide Show** | Full-screen show for the audience |
| **Presenter View** | The speaker sees **notes, next slide and a timer** on one screen while the audience sees only the slide on the **second display** (projector) |

## 4. Masters
- The **Slide Master** (View, Slide Master) is the top slide that **controls the design of all slides**: fonts, colours, background, placeholders and repeated items. Put a **logo once on the Slide Master** and it appears on **every slide**.
- Each layout has its own **layout master** under the Slide Master.
- **Handout Master** controls printed handouts (1, 2, 3, 4, 6 or 9 slides per page; **3 per page gives lines for notes**).
- **Notes Master** controls printed notes pages.

## 5. Transitions and animations
| Transition | Animation |
| --- | --- |
| Effect **between slides**, when one slide changes to the next | **Movement of text or an object inside one slide** |
| Transitions tab | Animations tab |
| Examples: Fade, Push, Wipe, Split, Morph, Cut | Entrance (Appear, Fly In), **Emphasis** (Pulse, Spin, Grow/Shrink), **Exit** (Disappear, Fly Out), **Motion Paths** (moves along a line or curve) |
| **Apply To All** gives one transition to every slide | **Animation Painter** copies an animation to another object |

- **Advance Slide**: On Mouse Click, or **After** a set time (automatic).
- **Animation Pane** lists every animation in order; you can reorder, time and set triggers.
- **Morph** transition smoothly moves objects between two similar slides.

## 6. Slide-show features
- **Custom Slide Show** (Slide Show tab) saves a **chosen set of slides**, for example only slides 2, 5 and 9, for one audience. Two kinds: **Basic** (a list of slides) and **Hyperlinked** (opened from a link in the main show).
- **Hide Slide** keeps a slide in the file but skips it during the show.
- **Rehearse Timings** records **how long you spend on each slide** while practising; the saved timings can run the show by themselves.
- **Record Slide Show** records narration, ink and timings.
- **Set Up Slide Show**: Presented by a speaker (full screen), Browsed by an individual (window), **Browsed at a kiosk** (full screen, loops, **restarts after 5 minutes of no activity**); **Loop continuously until Esc**.
- **Action buttons** and **hyperlinks** jump to another slide, file or website.
- **Sections** group slides into named parts.
- **Photo Album** (Insert) makes a presentation from many pictures at once.
- **Export → Create a Video** saves the show as an MP4 video; **Save as PDF** for sharing.

## 7. Shortcut keys
| Keys | Action |
| --- | --- |
| **Ctrl + N** | New presentation |
| **Ctrl + M** | **New slide** |
| **Ctrl + D** | Duplicate the selected slide or object |
| Ctrl + O / S / P | Open / save / print |
| **F5** | Start the show **from the first slide** |
| **Shift + F5** | Start the show **from the current slide** |
| Alt + F5 | Start in Presenter View |
| **Esc** | **End the slide show** |
| **B** or full stop | **Black screen** (press again to return) |
| **W** or comma | **White screen** |
| N, Enter, Space, → , Page Down | Next slide or animation |
| P, Backspace, ←, Page Up | Previous slide |
| Number + Enter | Go to that slide number |
| Ctrl + P (during show) | Pen (laser pointer: Ctrl + L) |
| Ctrl + H | Hide the pointer |
| F7 | Spelling |
| Ctrl + Shift + C / V | Copy / paste formatting |

## 8. File types
| Extension | File |
| --- | --- |
| **.pptx** | Presentation (default from PowerPoint 2007, including 2016) |
| .ppt | PowerPoint 97–2003 presentation |
| **.ppsx** | PowerPoint Show: **opens directly as a slide show** |
| **.potx** | **Template** |
| .pptm | Macro-enabled presentation |
| **.odp** | OpenDocument presentation (Impress) |
| .key | Apple Keynote |

**Picture formats used on slides:** **JPEG** (photos, small, lossy), **PNG** (lossless, **supports transparency**), **GIF** (256 colours, **simple animation**), **BMP** (uncompressed, large), **SVG** (vector, scales without losing quality), TIFF (high quality, print).

## 9. Asked in past papers
- The dotted boxes on a new slide are **placeholders**.
- **Esc** ends a slide show; **F5** starts it from the first slide; **Shift + F5** from the current slide.
- **Ctrl + N** makes a new presentation; **Ctrl + M** adds a new slide; Ctrl + D duplicates a slide.
- New, Open, Save and Print are on the **File** tab.
- To show only slides 2, 5 and 9, use **Custom Slide Show**; its two kinds are **basic and hyperlinked**.
- **B** turns the screen black during a show; W white.
- **Apply To All** gives the same transition to every slide.
- **Normal** view edits one slide and shows thumbnails of the others.
- The default extension in PowerPoint 2016 is **.pptx**.
- Movement of text or a picture inside a slide is an **animation**.
- A logo placed once on the **Slide Master** shows on every slide.
- **Slide Size** is on the **Design** tab.
- **Rehearse Timings** records how long you take on each slide.
- **Presenter View** shows notes to the speaker while the audience sees only the slide.
- **Slide Sorter** shows all slides as small pictures to reorder them.

## 10. Easily confused
| These | The deciding difference |
| --- | --- |
| **Transition vs animation** | Between slides vs inside one slide |
| **Ctrl + N vs Ctrl + M** | New presentation vs new slide |
| **F5 vs Shift + F5** | From the first slide vs from the current slide |
| **B vs W** | Black screen vs white screen |
| **Normal vs Slide Sorter** | Edit one slide vs see and reorder all slides |
| **Slide Master vs theme** | Controls placeholders, logo and layout of every slide vs a set of colours, fonts and effects |
| **Template vs theme** | A whole starting presentation (.potx) vs only the look |
| **Hide Slide vs delete slide** | Skipped in the show but kept vs removed |
| **.pptx vs .ppsx** | Opens for editing vs opens straight into the show |
| **Notes Page vs Presenter View** | Printed notes vs live notes on the speaker's screen |
| **Rehearse Timings vs Record Slide Show** | Times only vs times plus narration and ink |

> **Trap:** Slide Size is on **Design**, not Layout or Slide Show. Header & Footer and Slide Number are on **Insert**.

## 11. Memory aids
- **M for More slides** (Ctrl + M); **N for New file** (Ctrl + N).
- **F5 = From start; Shift = Same slide.**
- **B = Blackout, W = Whiteout.**
- **Master = Make it on every slide** (logo, footer, font).
- **TA rule**: **T**ransition **T**ravels between slides; **A**nimation **A**cts inside a slide.

## 12. One-minute revision
1. .pptx default; .ppsx opens as a show; .potx template.
2. Placeholders are the dotted boxes on a new slide.
3. Ctrl + M new slide; Ctrl + N new presentation; Ctrl + D duplicate.
4. F5 from beginning; Shift + F5 from current; Esc ends.
5. B black, W white during the show.
6. Normal view edits; Slide Sorter reorders; Presenter View shows notes on a second screen.
7. Slide Master puts a logo on every slide.
8. Transition = between slides; Animation = inside a slide.
9. Custom Slide Show = chosen slides; Rehearse Timings = time per slide.
10. Slide Size is on Design; Apply To All is on Transitions.

## 13. Practice questions
**Q1 (Easy).** Which key starts a slide show from the first slide?
- A) F7  B) F5  C) Shift + F5  D) Esc
- **Answer: B.** Shift + F5 starts from the current slide.

**Q2 (Easy).** Which keys add a new slide?
- A) Ctrl + N  B) Ctrl + S  C) Ctrl + M  D) Ctrl + D
- **Answer: C.** Ctrl + N makes a new presentation.

**Q3 (Easy).** The effect seen when one slide changes to the next is a:
- A) Animation  B) Transition  C) Theme  D) Layout
- **Answer: B.**

**Q4 (Medium).** Where should a college logo be placed so it appears on every slide automatically?
- A) The first slide  B) Notes Master  C) Slide Master  D) Handout Master
- **Answer: C.**

**Q5 (Medium).** Which view shows all slides as thumbnails so they can be dragged into a new order?
- A) Normal  B) Notes Page  C) Reading View  D) Slide Sorter
- **Answer: D.**

**Q6 (Medium).** During a slide show, which key blacks out the screen?
- A) W  B) B  C) Esc  D) H
- **Answer: B.** W makes it white.

**Q7 (Medium).** Which extension opens a file directly as a slide show?
- A) .pptx  B) .potx  C) .ppsx  D) .odp
- **Answer: C.**

**Q8 (Medium).** A teacher wants to show only slides 3, 7 and 10 to one class without deleting others. Use:
- A) Hide Slide on all slides  B) Custom Slide Show  C) Slide Sorter  D) Rehearse Timings
- **Answer: B.**

**Q9 (Hard).** Which feature records how long the presenter spends on each slide during practice?
- A) Record Slide Show  B) Rehearse Timings  C) Set Up Slide Show  D) Animation Pane
- **Answer: B.**

**Q10 (Hard).** Which tab has the Slide Size command?
- A) Home  B) Design  C) Slide Show  D) View
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 18-20 (presentation scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- PowerPoint keyboard shortcuts: https://support.microsoft.com/office/use-keyboard-shortcuts-to-deliver-powerpoint-presentations-1524ffce-bd2a-45f4-9a7f-f18b992b93a0
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('word-ppt', 'word', 'MS Word: exam notes', $n$> **Exam focus:** About **9 of the 100 questions** come from MS Word, more than from any other topic. The 2022 and 2024 papers asked mostly **shortcut keys**, **which tab holds a command**, **mail merge**, **table tools**, **file extensions** and **text selection**.

## 1. Understand the topic
A **word processor** is software for typing, editing, formatting, saving and printing documents such as letters, reports and forms. **Microsoft Word** is part of Microsoft Office (Microsoft 365). Free alternatives are **LibreOffice Writer**, **OpenOffice Writer** and **Google Docs**. Apple's word processor is **Pages**. **WordStar** (1978) was the first word processor to sell widely on microcomputers; MS Word came in 1983.

Word's screen has a **Title bar** (file name), the **Quick Access Toolbar** (Save, Undo, Redo), the **Ribbon** (tabs, each split into groups of commands), the **Ruler** (margins, indents, tab stops), the **document area** with a blinking **insertion point (cursor)**, and the **Status bar** (page number, word count, view buttons, zoom slider).

```
 File | Home | Insert | Design | Layout | References | Mailings | Review | View
```

Every exam question about "which tab" is answered from this ribbon. **Contextual tabs** such as **Table Design**, **Layout (table)** and **Picture Format** appear only while a table or picture is selected.

**Formatting happens at three levels:**
- **Character formatting**: font, size, bold, italic, underline, colour, highlight, superscript, subscript, case. Applies to selected text.
- **Paragraph formatting**: alignment, indent, line spacing, spacing before and after, bullets, borders, shading. Applies to the whole paragraph the cursor is in.
- **Page (section) formatting**: margins, orientation, paper size, columns, headers and footers, page numbers. Applies to the whole section.

## 2. Ribbon tabs and what they hold
| Tab | Main commands asked in the exam |
| --- | --- |
| **File** (Backstage view) | New, Open, Save, Save As, Print, Share, Export (PDF), Protect Document, Options |
| **Home** | Clipboard (Cut, Copy, Paste, **Format Painter**), Font, Paragraph, **Styles**, Find, Replace |
| **Insert** | Cover Page, Blank Page, **Page Break**, Table, Pictures, Shapes, SmartArt, Chart, **Hyperlink**, Bookmark, **Header, Footer, Page Number**, Text Box, WordArt, **Drop Cap**, Symbol, Equation |
| **Design** | Themes, Colours, Fonts, **Watermark**, Page Colour, **Page Borders** |
| **Layout** (Page Layout) | **Margins**, **Orientation**, Size, **Columns**, **Breaks**, Line Numbers, Hyphenation, Indent, Spacing |
| **References** | **Table of Contents**, **Footnote**, **Endnote**, Citations, Bibliography, Caption, Index |
| **Mailings** | Envelopes, Labels, **Start Mail Merge**, Select Recipients, Insert Merge Field, Finish & Merge |
| **Review** | **Spelling & Grammar**, Thesaurus, Word Count, **Comments**, **Track Changes**, Accept, Reject, Compare, Protect |
| **View** | **Read Mode, Print Layout, Web Layout, Outline, Draft**, Ruler, Gridlines, Navigation Pane, Zoom, **Macros** |

> **Remember:** Header, Footer and Page Number are on **Insert**. Watermark and Page Borders are on **Design** (on **Page Layout** in Word 2010). Table of Contents and footnotes are on **References**. Spelling, comments and Track Changes are on **Review**. Macros are on **View**.

## 3. Shortcut keys (the most asked area)
| Keys | Action |
| --- | --- |
| Ctrl + N / O / S / W | New / open / save / close document |
| **F12** | Save As |
| Ctrl + P | Print (Ctrl + F2 is Print Preview) |
| Ctrl + Z / Y | Undo / redo (or repeat) |
| Ctrl + X / C / V | Cut / copy / paste |
| Ctrl + A | Select all |
| **Ctrl + F** | Find (Navigation pane) |
| **Ctrl + H** | Replace |
| Ctrl + G or F5 | Go To |
| Ctrl + B / I / U | Bold / italic / underline |
| **Ctrl + L / E / R / J** | Align left / centre / right / justify |
| Ctrl + D | Font dialog box |
| Ctrl + ] / Ctrl + [ | Font size up / down by 1 point |
| Ctrl + Shift + > / < | Font size up / down by one step |
| **Ctrl + =** | Subscript (H₂O) |
| **Ctrl + Shift + +** | Superscript (x²) |
| **Shift + F3** | Change case (lower, Capitalise, UPPER) |
| **Ctrl + Shift + A** | All Caps |
| Ctrl + 1 / 2 / 5 | Line spacing single / double / 1.5 |
| Ctrl + M / Ctrl + Shift + M | Increase / decrease indent |
| **Ctrl + Enter** | Page break |
| Shift + Enter | Line break (new line, same paragraph) |
| Ctrl + Shift + Enter | Column break |
| **Ctrl + K** | Insert hyperlink |
| **F7** | Spelling and grammar |
| Shift + F7 | Thesaurus |
| **Ctrl + F1** | Hide or show the ribbon |
| **Shift + F5** | Go back to the last edit |
| Ctrl + Shift + E | Track Changes on or off |
| Alt + Ctrl + M | New comment |
| **Ctrl + Delete** | Delete the next word |
| **Ctrl + Backspace** | Delete the previous word |
| Ctrl + Home / End | Start / end of the document |
| Home / End | Start / end of the line |
| F4 | Repeat the last action |
| F1 | Help |
| Alt + F4 | Close Word |

> **Trap:** In Word, **Ctrl + E is Centre**, not Exit; **Ctrl + R is Right align**, not Refresh; **Ctrl + D opens the Font box**, not Delete. **Ctrl + H** is Replace, not History.

## 4. Selecting text
| Action | What gets selected |
| --- | --- |
| **Double-click** a word | That word |
| **Triple-click** in a paragraph | The whole paragraph |
| Ctrl + click in a sentence | That sentence |
| Click once in the left margin | One line |
| Double-click in the left margin | The paragraph |
| Triple-click in the left margin (or Ctrl + A) | Whole document |
| Shift + arrow keys | Extend selection by a character or line |
| Ctrl + Shift + arrow | Extend selection by a word |
| Alt + drag | A vertical block of text |

## 5. Paragraphs, pages and sections
- **Alignment**: Left (the default in a new document), Centre, Right, **Justify** (both edges straight; Word adds space between words; the last line stays short).
- **Indent**: distance of a paragraph from the page margin. **First-line indent** moves only the first line in; **hanging indent** moves every line except the first. Set on the ruler or in the Paragraph box.
- **Paragraph spacing**: empty space **Before** and **After** a paragraph. **Line spacing**: space between lines inside it (1.0, 1.15, 1.5, 2.0).
- **Margins**: blank space around the page (Normal = 1 inch on all sides). **Gutter**: extra margin added for binding.
- **Orientation**: **Portrait** (taller than wide, the default) or **Landscape** (wider than tall). Layout, Orientation.
- **Page break** (Ctrl + Enter) starts a new page only. A **section break** (Next Page, Continuous, Even Page, Odd Page) lets one part of the file have its own orientation, margins, columns, headers or page numbering.
- **Columns**: newspaper-style columns from Layout, Columns. A column break pushes text to the next column.
- **Header and footer**: text repeated at the top or bottom of every page, such as a title, date or page number. Different First Page and Different Odd & Even Pages are options.
- **Drop Cap**: a large first letter that drops over several lines (Insert, Drop Cap). Options: Dropped or In margin.
- **Watermark**: faint text or a picture behind the page text, such as CONFIDENTIAL or DRAFT.
- **Styles**: named sets of formatting (Normal, Heading 1, Heading 2, Title). Using Heading styles lets Word build the **Table of Contents** and the Navigation Pane.

## 6. Tables
- Insert, Table: drag the grid, use **Insert Table** (columns × rows), **Draw Table**, **Convert Text to Table**, **Excel Spreadsheet** or **Quick Tables**.
- **Merge Cells** joins several cells into one. **Split Cells** divides one cell into several. **Split Table** breaks one table into two.
- **Insert Cells** box: Shift cells right, Shift cells down, Insert entire row, Insert entire column.
- **AutoFit Contents** sets column widths to fit the text; **AutoFit Window** stretches the table to the page width; **Fixed Column Width** keeps widths unchanged.
- **Repeat Header Rows** shows the heading row at the top of each page when a table runs onto more pages.
- Tab moves to the next cell; Tab in the last cell adds a new row.
- A table can **Sort** rows and do simple **Formula** sums such as =SUM(ABOVE).

## 7. Mail merge
Mail merge produces many personalised copies (letters, envelopes, labels, emails) from one document. It needs:
1. **Main document**: the common text, such as the letter.
2. **Data source**: the list of names, addresses and other details, for example an **Excel sheet**, Access table, Outlook contacts or a Word table.
3. **Merge fields**: placeholders such as «Name» and «City» showing where the data goes.

Steps on the **Mailings** tab: Start Mail Merge → Select Recipients → Insert Merge Field → Preview Results → Finish & Merge (edit individual documents, print or send emails).

> **Trap:** The file that holds the names and addresses is the **data source**, not the main document. Mail merge is on the **Mailings** tab, not Review.

## 8. Proofing, review and protection
- **Red wavy underline**: possible spelling mistake. **Blue** (older Word: green) **double underline**: grammar or style issue. Right-click to see suggestions. **F7** runs Spelling & Grammar (Review, Proofing).
- **AutoCorrect** fixes common typing mistakes as you type, such as "teh" to "the".
- **Thesaurus** (Shift + F7) gives synonyms. **Word Count** is on Review and on the status bar.
- **Track Changes** (Ctrl + Shift + E) records every insertion, deletion and format change so another person can **Accept** or **Reject** it. **Comments** add notes in the margin without changing the text.
- **Compare** shows the differences between two versions of a document.
- **Protect Document / Restrict Editing** limits what others may change. **Encrypt with Password** (File, Info) stops others opening the file.
- **Digital signature**: proof of who signed the document and that it has not changed since.

## 9. Objects, linking and other features
- **OLE (Object Linking and Embedding)** places an object from another program, such as an Excel chart, in a Word file. An **embedded** object is copied into the document and edited inside it; a **linked** object stays connected to its source file and updates when the source changes.
- **SmartArt** makes diagrams such as lists, processes and hierarchies. **WordArt** makes decorative text. **Text Box** holds text that can be placed anywhere.
- **Picture Format** tab (appears when a picture is selected): Corrections, Colour, **Artistic Effects**, Crop, Wrap Text, Picture Styles.
- **Text wrapping**: In Line with Text (default), Square, Tight, Through, Top and Bottom, Behind Text, In Front of Text.
- **Hyperlink** (Ctrl + K) links to a web page, a file, an email address or a **Bookmark** inside the document.
- **Macro**: a recorded set of commands replayed with one click or key. Recorded from View, Macros. A document that holds macros is saved as **.docm**.
- **Templates** are ready-made starting documents such as resumes and letters (File, New).
- **Find and Replace** can match case, whole words, wildcards and formatting.

## 10. Views and file types
| View | Use |
| --- | --- |
| **Print Layout** | Default. Shows pages exactly as they will print |
| **Read Mode** | Full-screen reading, no editing tools |
| **Web Layout** | How the document looks as a web page |
| **Outline** | Shows headings levels; move whole sections |
| **Draft** | Plain text only; headers, footers and pictures hidden |

| Extension | File |
| --- | --- |
| **.docx** | Word document (default since Word 2007) |
| **.doc** | Word 97–2003 document |
| **.dotx** | Word template |
| **.docm** | Macro-enabled document |
| **.dotm** | Macro-enabled template |
| .rtf | Rich Text Format (opens in most word processors) |
| .txt | Plain text, no formatting |
| .pdf | Portable Document Format (File, Export or Save As) |
| .odt | OpenDocument text (LibreOffice Writer) |

## 11. Asked in past papers
- Double-click selects a word; **three clicks** select the paragraph.
- A new blank document is **left aligned**; Ctrl + L brings left alignment back.
- **Ctrl + Enter** adds a page break; Shift + Enter only starts a new line.
- **Ctrl + F** opens the search (Navigation pane); **Ctrl + H** opens Replace.
- **Ctrl + U** underlines; Ctrl + D opens the Font box.
- **Landscape** is wider than tall; change it under Layout, Orientation.
- **Spelling & Grammar** is on the **Review** tab (F7). A **red wavy line** marks a possible spelling mistake.
- **Format Painter** copies formatting; double-click it to apply many times and press Esc to stop.
- An Excel chart placed in Word that can still be edited in Excel uses **OLE**.
- In mail merge, the file with names and addresses is the **data source**; **Start Mail Merge** is on the **Mailings** tab.
- Print Layout, Web Layout, Outline and Draft are on the **View** tab.
- **AutoFit Contents** fits column widths to the text; **Merge Cells** joins cells; Insert Cells can **shift cells right**.
- A large first letter over several lines is a **Drop Cap**.
- A recorded set of commands is a **Macro**; a template is **.dotx**.
- **Justify** makes both edges straight; **Subscript** writes the 2 in H₂O.
- **Ctrl + F1** hides the ribbon; **Ctrl + Shift + A** gives All Caps; **Shift + F5** goes to the last edit.
- **Paragraph spacing** adds space above or below a paragraph; an **indent** moves its edge in from the margin; the **gutter** is extra margin for binding.
- **Table of Contents** is on **References**; Header, Footer and Page Number are on **Insert**.
- **Artistic Effects** is on the **Picture Format** tab.
- **Ctrl + Delete** deletes the next word; **Ctrl + Backspace** the previous word.
- Apple's word processor is **Pages**; **WordStar** was the first widely sold one.
- **Track Changes** lets another person accept or reject each edit.

## 12. Easily confused
| These | The deciding difference |
| --- | --- |
| **Save vs Save As** | Save keeps the same name and place; Save As (F12) asks for a new name, place or format |
| **Page break vs section break** | Page break only starts a new page; a section break lets the new part have its own layout |
| **Indent vs margin** | Indent belongs to one paragraph; margin belongs to the whole page |
| **Line spacing vs paragraph spacing** | Between lines inside a paragraph vs before and after the paragraph |
| **Footnote vs endnote** | Bottom of the same page vs end of the document or section |
| **Header vs footer** | Top of every page vs bottom of every page |
| **Superscript vs subscript** | Above the line (x², Ctrl + Shift + +) vs below the line (H₂O, Ctrl + =) |
| **Linked vs embedded object** | Linked updates from the source file; embedded is a copy stored in the document |
| **Track Changes vs Comments** | Records edits to accept or reject vs notes that do not change the text |
| **Template vs theme** | A ready-made starting document (.dotx) vs a set of colours, fonts and effects |
| **Ctrl + Delete vs Ctrl + Backspace** | Deletes the next word vs the previous word |
| **AutoFit Contents vs AutoFit Window** | Fit columns to the text vs stretch the table to the page |

## 13. Memory aids
- **L-E-R-J** = Left, cEntre, Right, Justify (Ctrl + L, E, R, J).
- **"H for Hunt and replace"**: Ctrl + H replaces; Ctrl + F just finds.
- **F7 checks, F12 saves as**: the two F-keys most asked.
- **Mail merge = Main + Data + Fields** (M-D-F).
- **Insert puts things on the page** (pictures, tables, header, page number); **References points to sources** (contents, footnotes, citations); **Review is for checking** (spelling, comments, track changes).

## 14. One-minute revision
1. .docx is the default Word format; .dotx is a template; .docm has macros.
2. Ctrl + E centres; Ctrl + J justifies; Ctrl + H replaces; F12 is Save As.
3. Ctrl + Enter is a page break; Shift + Enter is a line break.
4. Double-click selects a word, triple-click a paragraph.
5. Section breaks allow mixed orientation or headers in one file.
6. Header, Footer, Page Number, Drop Cap and Hyperlink are on Insert.
7. Table of Contents and footnotes are on References; it uses heading styles.
8. Mail merge = main document + data source + merge fields, on Mailings.
9. Red wavy line = spelling; F7 = Spelling & Grammar on Review.
10. OLE puts a live Excel object in Word; Format Painter copies formatting.

## 15. Practice questions
**Q1 (Easy).** Which keys centre the selected paragraph?
- A) Ctrl + C  B) Ctrl + E  C) Ctrl + R  D) Ctrl + J
- **Answer: B.** Ctrl + C copies, Ctrl + R aligns right, Ctrl + J justifies.

**Q2 (Easy).** Which tab holds Header, Footer and Page Number?
- A) Home  B) Layout  C) Insert  D) References
- **Answer: C.** They are in the Header & Footer group of Insert.

**Q3 (Easy).** In mail merge, the Excel list of names and addresses is called the:
- A) Main document  B) Data source  C) Template  D) Merge field
- **Answer: B.** The main document holds the common text.

**Q4 (Medium).** One page of a report must be landscape and the rest portrait. What must be inserted around that page?
- A) Page breaks  B) Column breaks  C) Section breaks  D) Line breaks
- **Answer: C.** Only a section can have its own orientation.

**Q5 (Medium).** Which keys give the 2 in H₂O?
- A) Ctrl + Shift + +  B) Ctrl + =  C) Shift + F3  D) Ctrl + 2
- **Answer: B.** Ctrl + = is subscript; Ctrl + Shift + + is superscript; Ctrl + 2 sets double spacing.

**Q6 (Medium).** A Table of Contents is built automatically from:
- A) Bookmarks  B) Heading styles  C) Footnotes  D) Comments
- **Answer: B.** It is inserted from the References tab.

**Q7 (Medium).** How many clicks inside a paragraph select the whole paragraph?
- A) One  B) Two  C) Three  D) Four
- **Answer: C.** Two clicks select a word.

**Q8 (Medium).** Which view hides headers, footers and pictures and shows plain text?
- A) Print Layout  B) Web Layout  C) Draft  D) Read Mode
- **Answer: C.** Print Layout is the default and shows everything.

**Q9 (Hard).** An Excel chart is pasted into Word so that it changes whenever the Excel file changes. This is:
- A) An embedded object  B) A linked object  C) A picture  D) A SmartArt graphic
- **Answer: B.** An embedded object is a separate copy and does not update.

**Q10 (Hard).** Which key combination deletes the whole word to the left of the cursor?
- A) Ctrl + Delete  B) Shift + Delete  C) Ctrl + Backspace  D) Alt + Backspace
- **Answer: C.** Ctrl + Delete removes the word to the right.

## Sources
- DGT COPA CTS 3.0, pages 16-20 (Word processing scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Microsoft Word keyboard shortcuts: https://support.microsoft.com/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2
- Facts asked in the MPESB COPA papers of 2022 and 2024, checked against Microsoft's help pages.$n$)
  ) as t(subject_slug, topic_slug, title, body) loop
    select t.id into v_topic from topics t join subjects s on s.id = t.subject_id
      where s.slug = r.subject_slug and t.slug = r.topic_slug;
    if v_topic is null then raise exception 'unknown topic % / %', r.subject_slug, r.topic_slug; end if;
    update notes set body = r.body where topic_id = v_topic and title = r.title and official;
    if found then v_upd := v_upd + 1;
    else
      insert into notes (topic_id, title, body, difficulty) values (v_topic, r.title, r.body, 2);
      v_new := v_new + 1;
    end if;
  end loop;
  raise notice 'notes: added %, updated %', v_new, v_upd;
end
$q$;
select s.slug, t.slug as topic, n.title, n.official, n.status, char_length(n.body) as chars
from notes n join topics t on t.id = n.topic_id join subjects s on s.id = t.subject_id
where n.title like '%: exam notes' and n.official order by s.slug, t.sort_order;
