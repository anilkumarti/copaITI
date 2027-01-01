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
    ('ai-tools', 'basics', 'AI tools: exam notes', $n$> **Exam focus:** AI tools are **not in the official exam syllabus**, so expect **0 questions** in the written test. This note is for **general awareness and your work as a trainer**: what AI is, its main branches, common tools, how to write good prompts, India's AI mission, and how to use AI safely.

## 1. Understand the topic
**Artificial intelligence (AI)** is the ability of computer systems to do tasks that normally need human intelligence: understanding language, recognising images, making decisions, creating content.

```
 Artificial intelligence
   └── Machine learning (learns patterns from data)
         └── Deep learning (many-layered neural networks)
               └── Generative AI (creates new text, images, audio, code)
```

- The term **"artificial intelligence"** was coined by **John McCarthy** at the **Dartmouth conference, 1956**. He is called the father of AI.
- **Alan Turing** proposed the **Turing Test** (1950): can a machine's answers pass as a human's?
- **Narrow (weak) AI** does one kind of task (all AI today); **general AI (AGI)** would match humans at everything.

## 2. Branches and terms
| Term | Meaning |
| --- | --- |
| **Machine learning (ML)** | Computers learn patterns from data instead of fixed rules |
| **Supervised learning** | Learns from **labelled** examples (emails marked spam / not spam) |
| **Unsupervised learning** | Finds groups in **unlabelled** data |
| **Reinforcement learning** | Learns by **rewards and penalties** (games, robots) |
| **Neural network** | Layers of connected "neurons" loosely modelled on the brain |
| **Deep learning** | Neural networks with many layers |
| **NLP** | Natural Language Processing: understanding and writing human language |
| **Computer vision** | Understanding images and video (face recognition) |
| **LLM** | Large Language Model, trained on huge amounts of text to predict and write text |
| **Generative AI** | AI that creates new content |
| **Prompt** | The instruction you give an AI tool |
| **Hallucination** | A confident but **false** answer made up by the AI |
| **Bias** | Unfair results caused by unbalanced training data |
| **Chatbot** | A program that chats in text or voice |

## 3. Common tools
| Task | Examples |
| --- | --- |
| Chat, writing, explaining | ChatGPT (OpenAI), Gemini (Google), Claude (Anthropic), Microsoft Copilot |
| Indian language AI | **Bhashini** (government translation platform), Sarvam AI, Krutrim |
| Images | DALL-E, Midjourney, Adobe Firefly |
| Code help | GitHub Copilot, AI features in code editors |
| In office tools | Copilot in Word, Excel, PowerPoint; Gemini in Google Docs |
| Voice assistants | Google Assistant, Siri, Alexa |
| Everyday AI | Spam filters, maps traffic, recommendations, face unlock |

## 4. Writing good prompts
A good prompt gives **role, task, context, format and limits**.

```
 Role:    You are a COPA instructor.
 Task:    Make 5 MCQs on Excel charts.
 Context: For ITI first-year students, simple English.
 Format:  Four options each, answer and one-line reason.
 Limit:   Only facts from Microsoft Excel 365.
```

- Be specific; give examples; ask for step-by-step answers; ask it to say when it is not sure.
- **Iterate**: improve the prompt after seeing the answer.
- **Always check** facts, numbers and code before using them.

## 5. Using AI responsibly
- **Never paste** passwords, Aadhaar numbers, bank details or students' personal data into public AI tools.
- AI can be **wrong (hallucinate)** or **biased**; verify with trusted sources.
- Respect **copyright**; say when AI helped with your work; follow your institute's rules.
- **Deepfakes** (fake videos and voices) are used in fraud; check before trusting or sharing.
- India: **IndiaAI Mission** (approved **March 2024**, about ₹10,372 crore) for computing power, datasets and Indian-language models; **Digital Personal Data Protection Act, 2023** protects personal data.

## 6. Asked in past papers
- None: AI tools are not part of the official written syllabus.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **AI vs ML** | The whole field vs learning from data |
| **ML vs deep learning** | Any learning method vs many-layered neural networks |
| **Supervised vs unsupervised** | Labelled data vs unlabelled data |
| **LLM vs chatbot** | The model vs the app you chat with |
| **Generative vs predictive AI** | Creates new content vs forecasts or classifies |
| **Narrow AI vs AGI** | One kind of task (today) vs human-level at everything |
| **Hallucination vs bias** | Made-up facts vs unfair patterns |

> **Trap:** An AI answer that **sounds confident** can still be **wrong**. Confidence is not proof.

## 8. Memory aids
- **"AI ⊃ ML ⊃ DL ⊃ GenAI"**: each is inside the one before.
- **"McCarthy named it, 1956; Turing tested it, 1950."**
- **"RTCFL: Role, Task, Context, Format, Limit."**
- **"Check before you copy."**

## 9. One-minute revision
1. AI: machines doing tasks that need human intelligence.
2. John McCarthy coined "AI" in 1956; Turing Test 1950.
3. ML learns from data; deep learning uses deep neural networks.
4. Supervised (labelled), unsupervised (unlabelled), reinforcement (rewards).
5. NLP = language; computer vision = images.
6. LLMs power chatbots like ChatGPT, Gemini, Claude, Copilot.
7. Hallucination = confident false answer.
8. Good prompt: role, task, context, format, limits.
9. Never share personal data with public AI tools.
10. IndiaAI Mission (2024); Bhashini for Indian languages.

## 10. Practice questions
**Q1 (Easy).** Who coined the term "artificial intelligence"?
- A) Alan Turing  B) John McCarthy  C) Charles Babbage  D) Bill Gates
- **Answer: B.**

**Q2 (Easy).** The instruction given to an AI tool is called a:
- A) Prompt  B) Cookie  C) Macro  D) Patch
- **Answer: A.**

**Q3 (Easy).** Which branch of AI deals with human language?
- A) Computer vision  B) NLP  C) Robotics  D) Expert systems
- **Answer: B.**

**Q4 (Medium).** A confident but false answer from an AI tool is a:
- A) Bias  B) Hallucination  C) Virus  D) Bug report
- **Answer: B.**

**Q5 (Medium).** Learning from labelled examples is:
- A) Unsupervised learning  B) Supervised learning  C) Reinforcement learning  D) Clustering
- **Answer: B.**

**Q6 (Medium).** Learning by rewards and penalties is:
- A) Supervised  B) Unsupervised  C) Reinforcement  D) Transfer
- **Answer: C.**

**Q7 (Medium).** What does LLM stand for?
- A) Large Language Model  B) Low Level Machine  C) Linked Logic Module  D) Long Learning Memory
- **Answer: A.**

**Q8 (Medium).** Which Indian government platform provides AI translation between Indian languages?
- A) DigiLocker  B) Bhashini  C) UMANG  D) GeM
- **Answer: B.**

**Q9 (Hard).** Which statement is correct?
- A) Deep learning is wider than AI  B) Machine learning is part of AI  C) AI is part of deep learning  D) They are unrelated
- **Answer: B.**

**Q10 (Hard).** Which should never be pasted into a public AI chatbot?
- A) A general question on Excel  B) A student's Aadhaar number  C) A request for quiz ideas  D) A grammar check of a notice
- **Answer: B.**

## Sources
- IndiaAI Mission, Ministry of Electronics and IT: https://indiaai.gov.in/
- Bhashini: https://bhashini.gov.in/
- Dartmouth Summer Research Project on AI (1956) proposal, J. McCarthy et al.$n$),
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
| KB<small>Kilobyte</small> | 1,024 bytes |
| MB<small>Megabyte</small> | 1,024 KB |
| GB<small>Gigabyte</small> | 1,024 MB (about a billion bytes) |
| TB<small>Terabyte</small> | 1,024 GB |
| PB<small>Petabyte</small> | 1,024 TB |

| Memory | What it does |
| --- | --- |
| **RAM**<small>Random Access Memory</small> | Main working memory; **volatile** (cleared when power goes off) |
| **ROM**<small>Read Only Memory</small> | Holds start-up instructions; **non-volatile** |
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
| VLC<small>VideoLAN Client</small> | Playing audio and video |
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
- **"! @ # $ %"** sit on 1 to 5; `^ & *` on 6 to 8.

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
| **URL**<small>Uniform Resource Locator</small> | Address of a page, e.g. https://www.mp.gov.in/about |
| **Domain name** | The name part, e.g. mp.gov.in |
| **IP address**<small>Internet Protocol address</small> | Number of a device on a network, e.g. 192.168.1.1 |
| **DNS**<small>Domain Name System</small> | Turns a domain name into an IP address |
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
| **TCP/IP**<small>Transmission Control Protocol / Internet Protocol</small> | Basic rules of the internet |
| **HTTP / HTTPS**<small>HyperText Transfer Protocol / HyperText Transfer Protocol Secure</small> | Opening web pages; **HTTPS is secure** (padlock in the address bar) |
| FTP<small>File Transfer Protocol</small> | Transferring files |
| **SMTP**<small>Simple Mail Transfer Protocol</small> | **Sending** email |
| POP3 / IMAP<small>Post Office Protocol version 3 / Internet Message Access Protocol</small> | Receiving email |
| VoIP<small>Voice over Internet Protocol</small> | Voice calls over the internet (WhatsApp calls) |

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
| **UPI**<small>Unified Payments Interface</small> | Instant bank payments by phone (by NPCI) |
| **DigiLocker** | Keeps official documents online (mark sheets, driving licence) |
| **UMANG**<small>Unified Mobile Application for New-age Governance</small> | One app for many government services |
| **IRCTC**<small>Indian Railway Catering and Tourism Corporation</small> | Railway tickets online |
| e-Hospital, CoWIN | Hospital and vaccination services |
| BHIM<small>Bharat Interface for Money</small> | UPI payment app of NPCI |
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

**OpenStack** is free, **open-source** software for building your own (private or public) **IaaS** cloud. Main parts:

| Component | Job |
| --- | --- |
| **Nova** | Compute: creates and runs virtual machines |
| **Swift** | Object storage |
| Cinder | Block storage (virtual disks) |
| Neutron | Networking |
| **Keystone** | Identity: users, logins and permissions |
| Glance | VM images |
| **Horizon** | Web dashboard |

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
| **YARN**<small>Yet Another Resource Negotiator</small> | Manages resources and schedules jobs |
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
    ('cloud-sdlc', 'sdlc', 'SDLC: exam notes', $n$> **Exam focus:** SDLC gives **under 1 of the 100 questions**. Learn **the phases in order**, **the main models (Waterfall, V-model, Spiral, Agile)**, **types and levels of testing**, and **Agile terms (sprint, Scrum)**.

## 1. Understand the topic
**SDLC** = **Software Development Life Cycle**: the planned set of stages used to build software that meets its needs, on time and within budget.

```
 Planning → Requirements → Design → Coding → Testing → Deployment → Maintenance
     ▲                                                                  │
     └──────────────────── feedback and new needs ◀─────────────────────┘
```

| Phase | What happens | Output |
| --- | --- | --- |
| **1. Planning / feasibility** | Is it worth doing? Cost, time, technical feasibility | Feasibility report |
| **2. Requirement analysis** | Collect what users need | **SRS** (Software Requirement Specification) |
| **3. Design** | Plan the structure: screens, database, modules (HLD and LLD) | Design documents, DFDs, ER diagrams |
| **4. Coding (implementation)** | Write the programs | Source code |
| **5. Testing** | Find and fix defects | Test reports |
| **6. Deployment** | Install and release to users | Working system |
| **7. Maintenance** | Fix bugs, update, improve after release | New versions |

- **Maintenance** usually takes the **longest time and the most cost** over the life of software.
- A **DFD** (Data Flow Diagram) shows how data moves; an **ER diagram** shows database entities and relationships; a **flowchart** shows steps of logic.

## 2. SDLC models
| Model | How it works | Best for |
| --- | --- | --- |
| **Waterfall** | Phases **one after another**; each finishes before the next; hard to go back | Small projects with **clear, fixed** needs |
| **V-model** | Waterfall with a **testing phase matched to each development phase** (verification and validation) | Safety-critical systems |
| **Iterative / Incremental** | Build in small parts, each adding features | Large projects that can be released in parts |
| **Spiral** | Repeated loops with **risk analysis** in each (Barry Boehm, 1986) | **Large, high-risk** projects |
| **Prototype** | Build a quick working model first to clarify needs | Unclear requirements |
| **Agile** | Short cycles (**sprints**), working software often, customer feedback, welcomes change | Changing needs; most modern software |
| RAD | Rapid Application Development: fast prototypes and reuse | Quick delivery |
| Big Bang | Little planning; just code | Tiny or student projects |

- Waterfall was described by **Winston Royce (1970)**.
- The **Agile Manifesto** was written in **2001**: individuals and interactions, working software, customer collaboration, responding to change.

## 3. Agile and Scrum terms
| Term | Meaning |
| --- | --- |
| **Sprint** | A fixed short cycle, usually **1-4 weeks** |
| **Scrum** | The most used Agile framework |
| **Product backlog** | The list of all wanted features |
| **Product Owner** | Decides priorities for the customer |
| **Scrum Master** | Helps the team follow Scrum and removes blocks |
| **Daily stand-up** | 15-minute daily meeting |
| **User story** | A need written as "As a ..., I want ..., so that ..." |
| Kanban | Board with columns To do, Doing, Done |
| **DevOps** | Development + Operations working together with automation (**CI/CD**: continuous integration and delivery) |

## 4. Testing
**Levels of testing**
| Level | Tests |
| --- | --- |
| **Unit testing** | **Single modules** or functions (done by developers) |
| **Integration testing** | Modules **working together** |
| **System testing** | The **whole system** against the SRS |
| **Acceptance testing (UAT)** | By the **customer** before accepting: **alpha** (at the developer's site) and **beta** (by real users at their site) |

**Types of testing**
| Type | Meaning |
| --- | --- |
| **Black box** | Tests **inputs and outputs** without looking at the code |
| **White box** (glass box) | Tests the **internal code** and paths |
| Grey box | A mix |
| **Regression testing** | Re-tests old features after a change |
| Performance / load testing | Speed under many users |
| Smoke testing | Quick check that the main functions work |

- **Verification**: "Are we building the product **right**?" (reviews). **Validation**: "Are we building the **right product**?" (testing with users).
- **Bug / defect**: an error in software. **Debugging**: finding and fixing it.

## 5. Asked in past papers
- No SDLC question has been asked yet; it is in the CTS 3.0 syllabus.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **Waterfall vs Agile** | Fixed steps once vs short repeated sprints |
| **Spiral vs Waterfall** | Risk analysis in loops vs straight line |
| **Alpha vs beta testing** | At the developer's site vs real users at their site |
| **Black box vs white box** | Inputs and outputs vs internal code |
| **Unit vs integration testing** | One module vs modules together |
| **Verification vs validation** | Built right vs right thing built |
| **SRS vs design document** | What the software must do vs how it will be built |
| **Scrum Master vs Product Owner** | Guides the process vs sets priorities |

> **Trap:** In the Waterfall model you **cannot easily go back** to an earlier phase. If requirements may change, the answer is usually **Agile** (or Prototype).

## 7. Memory aids
- **"Please Read Documents Carefully To Deliver More"**: Planning, Requirements, Design, Coding, Testing, Deployment, Maintenance.
- **"Waterfall flows one way; Agile goes round in sprints."**
- **"Spiral spins on Risk."**
- **"Black box: can't see inside. White box: see the code."**
- **"Verification: built right? Validation: right built?"**

## 8. One-minute revision
1. SDLC = Software Development Life Cycle.
2. Phases: planning, requirements (SRS), design, coding, testing, deployment, maintenance.
3. Maintenance costs the most over time.
4. Waterfall: one after another; clear fixed needs.
5. V-model: a test phase for each development phase.
6. Spiral: risk analysis in loops; Prototype: model first.
7. Agile: sprints of 1-4 weeks; Scrum, backlog, stand-up.
8. Testing levels: unit, integration, system, acceptance.
9. Alpha at the developer's site; beta with real users.
10. Black box vs white box; verification vs validation.

## 9. Practice questions
**Q1 (Easy).** What does SDLC stand for?
- A) System Data Life Cycle  B) Software Development Life Cycle  C) Software Design Logic Chart  D) Standard Development Line Code
- **Answer: B.**

**Q2 (Easy).** Which phase comes right after requirement analysis?
- A) Coding  B) Design  C) Testing  D) Maintenance
- **Answer: B.**

**Q3 (Easy).** In Agile, a short fixed work cycle is a:
- A) Phase  B) Sprint  C) Loop  D) Stage
- **Answer: B.**

**Q4 (Medium).** Which model does each phase fully before the next and is hard to go back in?
- A) Agile  B) Spiral  C) Waterfall  D) Prototype
- **Answer: C.**

**Q5 (Medium).** Which model focuses on risk analysis in each loop?
- A) Waterfall  B) Spiral  C) V-model  D) Big Bang
- **Answer: B.**

**Q6 (Medium).** Testing a single function or module is:
- A) System testing  B) Unit testing  C) Acceptance testing  D) Beta testing
- **Answer: B.**

**Q7 (Medium).** Testing without looking at the internal code is:
- A) White box  B) Black box  C) Unit  D) Glass box
- **Answer: B.**

**Q8 (Medium).** What document records what the software must do?
- A) SRS  B) DFD  C) Test report  D) Source code
- **Answer: A.**

**Q9 (Hard).** Testing by real users at their own site before final release is:
- A) Alpha testing  B) Beta testing  C) Unit testing  D) Smoke testing
- **Answer: B.**

**Q10 (Hard).** Which phase usually takes the most cost over the life of software?
- A) Design  B) Coding  C) Testing  D) Maintenance
- **Answer: D.**

## Sources
- Manifesto for Agile Software Development (2001): https://agilemanifesto.org/
- The Scrum Guide: https://scrumguides.org/
- DGT COPA CTS 3.0 (SDLC module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'bios-uefi-cmos-post', 'BIOS, UEFI, CMOS and POST: exam notes', $n$> **Exam focus:** This topic gives **under 1 of the 100 questions**. The papers asked **where the BIOS is stored (flash ROM)** and **which program checks the hardware at start-up (BIOS, through POST)**. Also learn **CMOS and its battery**, **beep codes**, **UEFI vs legacy BIOS** and **the boot order**.

## 1. Understand the topic
When you press the power button, a small program in a chip on the motherboard starts the computer before the operating system loads.

```
 Power on → SMPS sends "Power Good" → CPU runs BIOS/UEFI from flash ROM
   → POST checks hardware → settings read from CMOS
   → boot device found (boot order) → boot loader → operating system
```

- **Cold boot**: starting from power off (power button). **Warm boot**: restart without switching off (**Ctrl + Alt + Del**, Restart).

## 2. BIOS
**BIOS** = **Basic Input Output System**.
- It is **firmware** stored in a **flash ROM (EEPROM) chip** on the motherboard, so it stays without power and can be **updated (flashed)**.
- Jobs: run **POST**, set up basic devices, read settings, find a boot device and hand over to the **boot loader**.
- Makers: **AMI**, **Award**, **Phoenix**, Insyde.
- **BIOS setup** is opened by a key at start-up: usually **Del**, **F2**, F10 or Esc (it depends on the maker).
- Settings: date and time, **boot order**, passwords, enabling devices, virtualisation, fan speeds.

## 3. POST
**POST** = **Power On Self Test**: the BIOS checks the CPU, RAM, graphics and keyboard before loading the OS.

- **One short beep** usually means POST passed.
- Other **beep codes** report a fault (they differ by maker). Common: repeated long beeps = **RAM problem**; one long and two or three short = **graphics card problem**.
- Newer boards show **POST codes** on a small display or debug LEDs.
- Errors such as "Keyboard error, press F1 to continue" or "CMOS checksum error" appear on screen.

## 4. CMOS and the battery
**CMOS** = **Complementary Metal Oxide Semiconductor**.
- A small memory that **stores the BIOS settings** (date, time, boot order).
- It is kept alive by a **coin cell battery**, usually **CR2032 (3 volts, lithium)**.
- **Signs of a dead CMOS battery**: the **date and time reset** every start, "CMOS checksum error" or "CMOS battery low" messages, settings lost.
- **Clearing CMOS** (a jumper or removing the battery for a minute) resets settings to default and removes a forgotten BIOS password.
- The **RTC** (real-time clock) keeps time with the same battery.

## 5. UEFI
**UEFI** = **Unified Extensible Firmware Interface**: the modern replacement for BIOS.

| Legacy BIOS | UEFI |
| --- | --- |
| 16-bit, text screens, keyboard only | 32/64-bit, graphical, mouse works |
| **MBR** disks: up to **2 TB**, 4 primary partitions | **GPT** disks: very large drives, up to 128 partitions |
| Slower boot | **Faster boot** |
| No Secure Boot | **Secure Boot**: only signed boot loaders run (stops boot malware) |

- **Windows 11 needs UEFI with Secure Boot and TPM 2.0** (Trusted Platform Module).
- **CSM** (Compatibility Support Module) lets UEFI boot old BIOS-style systems.

## 6. Boot order and flashing
- **Boot order (boot sequence)** is the list of devices checked for an OS: for example, USB, then SSD, then network (PXE). To install Windows from a pen drive, put USB first, or use the **one-time boot menu** (F12, F11 or Esc).
- **Flashing the BIOS** updates it from the maker's file. A power cut during flashing can **brick** the board; use a UPS. Some boards have **dual BIOS**.
- The **MBR** (Master Boot Record) is the first sector of a disk and holds the boot loader and partition table.

Try it: follow the computer from the power button to the login screen. Compare UEFI with legacy BIOS.

{{tool:boot}}

## 7. Asked in past papers
- The BIOS is stored in **flash ROM** on a modern motherboard.
- The **BIOS** checks the hardware (through **POST**) before the operating system starts.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **BIOS vs CMOS** | The program (in flash ROM) vs the memory that keeps its settings |
| **BIOS vs POST** | The firmware vs the self-test it runs |
| **BIOS vs UEFI** | Old, MBR, 2 TB vs new, GPT, Secure Boot |
| **MBR vs GPT** | 2 TB, 4 partitions vs huge disks, 128 partitions |
| **Cold vs warm boot** | From power off vs restart |
| **Clear CMOS vs flash BIOS** | Resets settings vs updates the firmware |

> **Trap:** The CMOS battery does **not** power the computer or store the BIOS program. It only keeps the **settings and clock** alive.

## 9. Memory aids
- **"BIOS Boots, POST Checks, CMOS Remembers."**
- **"Time keeps resetting? Change the coin cell (CR2032)."**
- **"UEFI: Unified, Extensible, Fast, Secure."**
- **"Del or F2 to enter setup; F12 for the boot menu."**

## 10. One-minute revision
1. BIOS = Basic Input Output System; firmware in flash ROM.
2. POST = Power On Self Test; one short beep = OK.
3. Beep codes show RAM or graphics faults.
4. CMOS stores settings; CR2032 3 V coin battery.
5. Dead battery: date and time reset, CMOS errors.
6. Clearing CMOS resets settings and BIOS passwords.
7. UEFI: GPT, Secure Boot, faster, mouse support.
8. Windows 11 needs UEFI, Secure Boot, TPM 2.0.
9. Boot order decides which drive starts first.
10. Cold boot from off; warm boot = restart.

## 11. Practice questions
**Q1 (Easy).** What does BIOS stand for?
- A) Basic Input Output System  B) Binary Integrated Operating System  C) Basic Internal Operating Software  D) Boot Input Output Setup
- **Answer: A.**

**Q2 (Easy).** Which program checks the hardware when the computer is switched on, before the OS starts?
- A) Device Manager  B) BIOS  C) Task Manager  D) Antivirus
- **Answer: B.** It runs POST.

**Q3 (Easy).** In which chip is the BIOS stored on a modern motherboard?
- A) RAM  B) Flash ROM  C) Cache  D) Hard disk
- **Answer: B.**

**Q4 (Medium).** What does POST stand for?
- A) Power On Self Test  B) Program Operating System Test  C) Power Output System Test  D) Primary Online Start Test
- **Answer: A.**

**Q5 (Medium).** The date and time reset every time a PC starts. What should be replaced?
- A) SMPS  B) CMOS battery  C) RAM  D) Hard disk
- **Answer: B.**

**Q6 (Medium).** Which battery is usually used for CMOS?
- A) AA 1.5 V  B) CR2032 3 V  C) 9 V  D) 12 V lead-acid
- **Answer: B.**

**Q7 (Medium).** Which firmware supports Secure Boot and GPT disks?
- A) Legacy BIOS  B) UEFI  C) CMOS  D) POST
- **Answer: B.**

**Q8 (Medium).** What is a restart without switching off called?
- A) Cold boot  B) Warm boot  C) Hard boot  D) Safe boot
- **Answer: B.**

**Q9 (Hard).** An MBR disk can be used up to about:
- A) 32 GB  B) 2 TB  C) 16 TB  D) No limit
- **Answer: B.**

**Q10 (Hard).** A user forgot the BIOS setup password. What is the usual fix?
- A) Format the hard disk  B) Clear the CMOS  C) Reinstall Windows  D) Replace the SMPS
- **Answer: B.**

## Sources
- UEFI Forum specifications: https://uefi.org/specifications
- Microsoft, Windows 11 system requirements: https://www.microsoft.com/windows/windows-11-specifications
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('computer-hardware', 'cpu', 'CPU: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** is on the CPU. The papers asked **which part tells the ALU what to do (control unit)** and **which unit runs instructions (core)**. Also learn **registers**, **clock speed (GHz)**, **cache levels** and **the machine cycle**.

## 1. Understand the topic
The **CPU** (**Central Processing Unit**) is the **brain of the computer**. It carries out the instructions of programs. On a PC it is a single chip called the **microprocessor**, fitted into the **socket** on the motherboard under a **heat sink and fan**.

```
            ┌──────────────── CPU ────────────────┐
 Input ──▶  │  Control Unit  ──directs──▶  ALU     │ ──▶ Output
            │        ▲                    ▲        │
            │        └── Registers, Cache ┘        │
            └──────────────────────────────────────┘
                         ▲ buses ▼
                     Main memory (RAM)
```

## 2. Parts of the CPU
| Part | Job |
| --- | --- |
| **ALU** (Arithmetic Logic Unit) | Does **arithmetic** (+ − × ÷) and **logic** (compare: >, <, =; AND, OR) |
| **CU** (Control Unit) | **Reads and decodes instructions** and **tells the ALU, memory and devices what to do**; it does not calculate |
| **Registers** | The **fastest, smallest** storage, inside the CPU |
| **Cache** | Fast memory between the registers and RAM |
| Clock | Sends timing pulses that keep every step in step |

**Important registers**
| Register | Holds |
| --- | --- |
| **PC** (Program Counter) | Address of the **next instruction** |
| **IR** (Instruction Register) | The instruction being carried out now |
| **MAR** (Memory Address Register) | Address to read or write in memory |
| **MDR / MBR** (Memory Data / Buffer Register) | Data going to or coming from memory |
| **Accumulator (AC)** | Results of ALU work |

## 3. Machine cycle
```
 Fetch ──▶ Decode ──▶ Execute ──▶ Store ──┐
   ▲                                       │
   └───────────────────────────────────────┘
```

- **Fetch**: get the instruction from memory (address in the PC).
- **Decode**: the control unit works out what it means.
- **Execute**: the ALU or other part does it.
- **Store**: write the result back.

Try it: step through one full machine cycle.

{{tool:cycle}}

## 4. Performance terms
| Term | Meaning |
| --- | --- |
| **Clock speed** | Cycles per second, in **GHz** (1 GHz = 1 billion cycles a second) |
| **Core** | A **complete processing unit** that runs instructions; dual-core = 2, **quad-core = 4**, octa-core = 8 |
| **Thread** | A stream of instructions; **Hyper-Threading** (Intel) lets one core run 2 threads |
| **Cache L1, L2, L3** | L1 is smallest and fastest (in each core); L3 is largest and shared |
| **Word size** | 32-bit or **64-bit**: bits handled at once; a 64-bit CPU can use far more RAM |
| **MIPS** | Million instructions per second |
| **TDP**<small>Thermal Design Power</small> | Heat the cooler must remove, in watts |
| Overclocking | Running above the rated speed (more heat) |

**Buses** carry signals: **data bus** (data, two-way), **address bus** (addresses, one-way from the CPU), **control bus** (control signals).

## 5. CISC and RISC; makers
| CISC | RISC |
| --- | --- |
| Complex Instruction Set Computer | Reduced Instruction Set Computer |
| Many complex instructions | Few simple instructions, each in about one cycle |
| **Intel and AMD x86** PCs | **ARM** in phones and tablets; Apple M chips |

| Maker | Processors |
| --- | --- |
| **Intel** | Core i3, i5, i7, i9; Core Ultra; Celeron, Pentium; Xeon (servers) |
| **AMD**<small>Advanced Micro Devices</small> | Ryzen 3, 5, 7, 9; Threadripper; EPYC (servers) |
| ARM-based | Qualcomm Snapdragon, MediaTek, Apple M series |

- **Intel 4004** (1971) was the first microprocessor; 8086 (1978) began the **x86** family.
- India's own processors: **SHAKTI** (IIT Madras) and **AJIT** (IIT Bombay).
- **GPU** (Graphics Processing Unit) handles graphics and AI work with thousands of small cores.

Try it: read the job and tap the part that does it.

{{tool:parts}}

## 6. Asked in past papers
- The **control unit** tells the ALU what to do.
- A **core** is the unit that performs calculations and runs instructions; a quad-core CPU has four.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **ALU vs CU** | Calculates and compares vs directs and decodes |
| **Register vs cache** | Inside the CPU, fastest, tiny vs between CPU and RAM |
| **L1 vs L3 cache** | Smallest and fastest vs largest and shared |
| **Core vs thread** | Physical unit vs a stream of work |
| **PC vs IR** | Next instruction's address vs current instruction |
| **CISC vs RISC** | x86 PCs vs ARM phones |
| **CPU vs GPU** | Few strong cores vs thousands of small cores |
| **Data bus vs address bus** | Two-way data vs one-way addresses |

> **Trap:** The control unit does **no calculation**. If the question asks which part adds or compares, the answer is the **ALU**.

## 8. Memory aids
- **"CU is the Conductor, ALU is the orchestra."**
- **"Fetch, Decode, Execute, Store: FDES."**
- **"PC Points to the next instruction."**
- **"L1 is Little and Lightning-fast."**

## 9. One-minute revision
1. CPU = brain; ALU + CU + registers.
2. ALU: arithmetic and logic; CU: reads, decodes, directs.
3. Registers are the fastest memory; PC holds the next address.
4. Machine cycle: fetch, decode, execute, store.
5. Clock speed in GHz.
6. Cores: dual 2, quad 4, octa 8.
7. Cache L1 < L2 < L3 in size; L1 fastest.
8. CISC = x86 (Intel, AMD); RISC = ARM.
9. Intel 4004 (1971) first microprocessor.
10. Buses: data, address, control.

## 10. Practice questions
**Q1 (Easy).** Which part of the CPU tells the ALU what to do?
- A) Register  B) Control unit  C) Cache  D) Clock
- **Answer: B.**

**Q2 (Easy).** Which part of the CPU does addition and comparison?
- A) CU  B) ALU  C) MAR  D) Bus
- **Answer: B.**

**Q3 (Easy).** How many cores does a quad-core processor have?
- A) 2  B) 4  C) 6  D) 8
- **Answer: B.**

**Q4 (Medium).** Which is the fastest memory in a computer?
- A) RAM  B) Cache  C) Registers  D) SSD
- **Answer: C.**

**Q5 (Medium).** Which register holds the address of the next instruction?
- A) Accumulator  B) Program Counter  C) MDR  D) IR
- **Answer: B.**

**Q6 (Medium).** In which unit is processor clock speed measured today?
- A) MB  B) GHz  C) dpi  D) rpm
- **Answer: B.**

**Q7 (Medium).** What is the correct order of the machine cycle?
- A) Decode, fetch, execute  B) Fetch, decode, execute  C) Execute, fetch, decode  D) Fetch, execute, decode
- **Answer: B.**

**Q8 (Medium).** Which unit of a processor performs the calculations and runs instructions?
- A) Core  B) Socket  C) Heat sink  D) Chipset
- **Answer: A.**

**Q9 (Hard).** ARM processors in mobile phones follow which design?
- A) CISC  B) RISC  C) EPIC  D) VLIW
- **Answer: B.**

**Q10 (Hard).** Which bus carries signals in one direction only, from the CPU?
- A) Data bus  B) Address bus  C) USB  D) PCIe
- **Answer: B.**

## Sources
- Intel processor specifications: https://www.intel.com/content/www/us/en/products/details/processors.html
- NCERT Computer Science Class 11, Computer System chapter: https://ncert.nic.in/textbook.php
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('computer-hardware', 'data-representation-logic-gates', 'Number systems and logic gates: exam notes', $n$> **Exam focus:** About **1 to 2 of the 100 questions** are on number systems, data units, codes and logic gates. The papers asked **decimal 73 to octal (111)**, **binary addition (1 + 1 = 10; 110 + 1011 = 10001)**, **nibbles in a byte (2)**, **bytes in a gigabyte (about a billion)** and **Unicode**. Practise conversions until they take under a minute.

## 1. Understand the topic
A computer stores everything as **bits**: **0 and 1** (off and on). Number systems, codes and logic gates all describe how those bits are grouped and used.

| System | Base | Digits | Example |
| --- | --- | --- | --- |
| **Binary** | 2 | 0, 1 | 1011₂ |
| **Octal** | 8 | 0-7 | 17₈ |
| **Decimal** | 10 | 0-9 | 25₁₀ |
| **Hexadecimal** | 16 | 0-9, **A=10, B=11, C=12, D=13, E=14, F=15** | 2F₁₆ |

## 2. Data units
| Unit | Size |
| --- | --- |
| **Bit** | 0 or 1 (binary digit) |
| **Nibble** | **4 bits** |
| **Byte** | **8 bits** = **2 nibbles** (one character) |
| Word | Bits the CPU handles at once (32 or 64) |
| **KB**<small>Kilobyte</small> | 1024 bytes (about a thousand) |
| **MB**<small>Megabyte</small> | 1024 KB (about a **million** bytes) |
| **GB**<small>Gigabyte</small> | 1024 MB (about a **billion** bytes) |
| **TB**<small>Terabyte</small> | 1024 GB (about a **trillion** bytes) |
| PB, EB, ZB, YB | Each 1024 times the one before |

- Order: **bit < nibble < byte < KB < MB < GB < TB < PB < EB < ZB < YB**.
- Network speeds use bits (Mbps); file sizes use bytes (MB). 1 byte = 8 bits.

## 3. Conversions
**Decimal to any base: divide repeatedly, read remainders from the bottom up.**
```
 73 ÷ 8 = 9  r 1
  9 ÷ 8 = 1  r 1
  1 ÷ 8 = 0  r 1      → 73₁₀ = 111₈

 25 ÷ 2 = 12 r 1
 12 ÷ 2 = 6  r 0
  6 ÷ 2 = 3  r 0
  3 ÷ 2 = 1  r 1
  1 ÷ 2 = 0  r 1      → 25₁₀ = 11001₂
```

**Any base to decimal: multiply each digit by its place value and add.**
- 1011₂ = 8 + 0 + 2 + 1 = **11**
- 111₈ = 64 + 8 + 1 = **73**
- 2F₁₆ = 2 × 16 + 15 = **47**

**Binary place values:** 128, 64, 32, 16, 8, 4, 2, 1.

**Binary ↔ octal: groups of 3 bits. Binary ↔ hex: groups of 4 bits.**
```
 1001001₂ → 001 001 001 → 1 1 1  → 111₈   (= 73)
 10101111₂ → 1010 1111  → A F    → AF₁₆   (= 175)
```

Try it: type any number to see it in all four bases, with the working.

{{tool:numconv}}

## 4. Binary arithmetic
| Sum | Result |
| --- | --- |
| 0 + 0 | 0 |
| 0 + 1 | 1 |
| **1 + 1** | **10** (0, carry 1) |
| 1 + 1 + 1 | 11 (1, carry 1) |

```
   0110   (6)
 + 1011   (11)
 ------
  10001   (17)
```

- Subtraction: 1010 − 0011 = **0111** (10 − 3 = 7).
- **1's complement**: flip every bit (1010 → 0101).
- **2's complement**: 1's complement + 1 (1010 → 0110). Computers use 2's complement for negative numbers.
- Largest number in n bits = 2ⁿ − 1 (8 bits: 255). n bits give **2ⁿ** different values.

## 5. Character codes
| Code | Bits | Characters | Note |
| --- | --- | --- | --- |
| **ASCII** | 7 | **128** | American Standard Code for Information Interchange; **A = 65, a = 97, 0 = 48** |
| Extended ASCII | 8 | 256 | |
| **EBCDIC** | 8 | 256 | Extended Binary Coded Decimal Interchange Code; **IBM mainframes** |
| **Unicode** | 8 to 32 (UTF-8, UTF-16) | Over 1 lakh | **Almost all languages**, including **Hindi** and emoji |
| **BCD** | 4 per decimal digit | 0-9 | Binary Coded Decimal: 25 = 0010 0101 |

## 6. Logic gates
| Gate | Output is 1 when | Expression |
| --- | --- | --- |
| **AND** | **All** inputs are 1 | A·B |
| **OR** | **Any** input is 1 | A + B |
| **NOT** | Input is 0 (it inverts; one input) | A' (A bar) |
| **NAND** | Not all inputs are 1 (AND then NOT) | (A·B)' |
| **NOR** | All inputs are 0 (OR then NOT) | (A + B)' |
| **XOR** | Inputs are **different** | A ⊕ B |
| **XNOR** | Inputs are **the same** | (A ⊕ B)' |

**Truth table (two inputs)**
| A | B | AND | OR | NAND | NOR | XOR | XNOR |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 1 | 1 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 | 0 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 0 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 | 1 |

- **NAND and NOR are universal gates**: any circuit can be built from either alone.
- A gate with n inputs has **2ⁿ rows** in its truth table.
- **Half adder** adds 2 bits (Sum = XOR, Carry = AND); a **full adder** adds 3 bits.
- **De Morgan's laws**: (A·B)' = A' + B' and (A + B)' = A'·B'. Boolean algebra is named after **George Boole**.

## 7. Asked in past papers
- Decimal **73 = 111 in octal**.
- In binary, **1 + 1 = 10**; **110 + 1011 = 10001**.
- **2 nibbles** make a byte.
- A gigabyte is about **one billion** bytes.
- **Unicode** covers the letters of almost all languages.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **Bit vs byte** | One 0/1 vs 8 bits |
| **Nibble vs byte** | 4 bits vs 8 bits |
| **Octal vs hex grouping** | 3 bits vs 4 bits |
| **ASCII vs Unicode** | 128 English characters vs nearly all languages |
| **ASCII vs EBCDIC** | PCs (7-bit) vs IBM mainframes (8-bit) |
| **NAND vs NOR** | 0 only when all are 1 vs 1 only when all are 0 |
| **XOR vs XNOR** | 1 when different vs 1 when same |
| **1's vs 2's complement** | Flip bits vs flip bits and add 1 |

> **Trap:** In binary, **10 means two**, not ten. And **1 + 1 + 1 = 11** (three).

## 9. Memory aids
- **"Nibble is a small bite: half a byte."**
- **"Octal 3, Hex 4"**: bits per group.
- **"AND is strict (all), OR is easy (any)."**
- **"XOR = eXclusive: one or the other, not both."**
- **"NAND and NOR can build everything."**
- **"ASCII A is 65, small a is 97."**

## 10. One-minute revision
1. Bases: binary 2, octal 8, decimal 10, hex 16 (A-F = 10-15).
2. Nibble 4 bits; byte 8 bits; KB, MB, GB, TB each ×1024.
3. Decimal to base: divide, remainders bottom up.
4. Binary to octal: groups of 3; to hex: groups of 4.
5. 1 + 1 = 10; 1 + 1 + 1 = 11.
6. 2's complement = flip + 1.
7. ASCII 7-bit, 128 characters; Unicode for all languages; EBCDIC for IBM.
8. AND all, OR any, NOT inverts.
9. NAND and NOR are universal gates.
10. XOR: 1 when inputs differ.

## 11. Practice questions
**Q1 (Easy).** How many bits make a nibble?
- A) 2  B) 4  C) 8  D) 16
- **Answer: B.**

**Q2 (Easy).** What is 1 + 1 in binary?
- A) 2  B) 11  C) 10  D) 01
- **Answer: C.**

**Q3 (Easy).** Which code covers the letters of almost all languages?
- A) ASCII  B) EBCDIC  C) Unicode  D) BCD
- **Answer: C.**

**Q4 (Medium).** What is decimal 73 in octal?
- A) 111  B) 101  C) 117  D) 91
- **Answer: A.** 73 = 64 + 8 + 1.

**Q5 (Medium).** What is the sum of binary 110 and 1011?
- A) 10001  B) 10101  C) 11001  D) 1111
- **Answer: A.** 6 + 11 = 17 = 10001.

**Q6 (Medium).** What is binary 11001 in decimal?
- A) 19  B) 25  C) 27  D) 21
- **Answer: B.** 16 + 8 + 1.

**Q7 (Medium).** Which gate gives 1 only when both inputs are 1?
- A) OR  B) AND  C) XOR  D) NOR
- **Answer: B.**

**Q8 (Medium).** Which are called universal gates?
- A) AND and OR  B) NAND and NOR  C) XOR and XNOR  D) NOT and AND
- **Answer: B.**

**Q9 (Hard).** What is hexadecimal 2F in decimal?
- A) 32  B) 45  C) 47  D) 215
- **Answer: C.** 2 × 16 + 15.

**Q10 (Hard).** What is the 2's complement of 1010?
- A) 0101  B) 0110  C) 1011  D) 1001
- **Answer: B.** Flip to 0101, then add 1.

## Sources
- The Unicode Standard: https://home.unicode.org/
- NCERT Computer Science Class 11, chapter on encoding and number systems: https://ncert.nic.in/textbook.php
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('computer-hardware', 'fundamentals', 'Computer fundamentals: exam notes', $n$> **Exam focus:** About **2 of the 100 questions** test hardware basics: **the parts of a computer and the IPO cycle**, **types of computer** (analog, digital, hybrid; super, mainframe, mini, micro), **generations** and **Indian supercomputers** (the papers asked **PARAM by C-DAC**).

## 1. Understand the topic
A **computer** is an electronic machine that takes **input**, **processes** it by a stored program, **stores** it and gives **output**. Hardware is the part you can touch; software is the set of programs.

```
 Input ──▶ [ CPU: Control Unit + ALU + registers ] ──▶ Output
                  ▲                │
                  └──── Memory ◀───┘ (primary: RAM, ROM; secondary: SSD, HDD)
```

- **IPO cycle**: Input → Process → Output (with Storage, it is **IPOS**).
- **Von Neumann architecture** (stored-program design, 1945): program and data are kept in the **same memory**.
- **GIGO**: Garbage In, Garbage Out (wrong input gives wrong output).
- **Charles Babbage** is the **father of the computer** (Difference Engine, **Analytical Engine**); **Ada Lovelace** was the first programmer.

## 2. Characteristics
| Feature | Meaning |
| --- | --- |
| Speed | Millions of instructions per second (MIPS); times in nanoseconds |
| Accuracy | Errors come from wrong data or programs, not the machine |
| Diligence | Works for hours without tiredness |
| Versatility | Does many kinds of work |
| Storage | Keeps huge amounts of data |
| No IQ | Cannot think or decide on its own |

## 3. Types by working
| Type | Works with | Example |
| --- | --- | --- |
| **Analog** | **Continuous** quantities (voltage, temperature, speed) | Speedometer, thermometer, seismograph |
| **Digital** | **Discrete** values, **0 and 1** | PC, laptop, calculator |
| **Hybrid** | Both | ICU patient monitor, petrol pump, aircraft systems |

## 4. Types by size and power
| Type | Features | Examples |
| --- | --- | --- |
| **Supercomputer** | Fastest; measured in **FLOPS**; weather, nuclear, space research | **PARAM** (C-DAC), **Pratyush**, **Mihir**; Frontier, El Capitan (USA) |
| **Mainframe** | Many users at once; banks, railways, census | IBM zSeries |
| **Minicomputer** | Mid-size; a department or small firm | PDP-11 |
| **Microcomputer** | Uses a **microprocessor**; one user | Desktop, laptop, tablet, smartphone |
| Workstation | Powerful single-user machine | Design and graphics |
| Server | Gives services to other computers | Web, file, mail servers |

**Indian supercomputers**
| Name | Fact |
| --- | --- |
| **PARAM 8000** | **India's first supercomputer, 1991**, by **C-DAC** Pune (led by **Vijay Bhatkar**) |
| PARAM Siddhi-AI, PARAM Rudra | Later PARAM machines under the **National Supercomputing Mission** (2015) |
| **Pratyush** | IITM Pune, weather and climate (2018) |
| **Mihir** | NCMRWF Noida, weather (2018) |
| Anupam | BARC series |

- **C-DAC** = Centre for Development of Advanced Computing, **Pune** (1988).

## 5. Generations
| Gen | Years (about) | Technology | Language | Examples |
| --- | --- | --- | --- | --- |
| **1st** | 1940-56 | **Vacuum tubes** | Machine language | **ENIAC**, EDVAC, UNIVAC |
| **2nd** | 1956-63 | **Transistors** | Assembly; early FORTRAN, COBOL | IBM 1401 |
| **3rd** | 1964-71 | **Integrated circuits (IC)** | High-level languages | IBM 360 |
| **4th** | 1971-now | **Microprocessor (VLSI)** | C, C++, GUIs | PCs; Intel 4004 (1971) |
| **5th** | Present and future | **Artificial intelligence (ULSI)** | Python, natural language | AI systems, robots |

- **ENIAC** (1946) was the first general-purpose electronic digital computer.
- The transistor was invented at **Bell Labs (1947)**; the IC by **Jack Kilby** (1958).
- **Intel 4004** (1971) was the first microprocessor.

## 6. Hardware, software and firmware
| Term | Meaning | Example |
| --- | --- | --- |
| **Hardware** | Physical parts | Keyboard, CPU, RAM |
| **Software** | Programs | Windows, MS Word |
| **Firmware** | Software stored permanently in hardware (ROM) | BIOS |
| **Peripheral** | A device connected outside the main unit | Printer, scanner |
| Liveware / humanware | People using the computer | Users |

Try it: watch the IPO cycle and the machine cycle work out one sum.

{{tool:cycle}}

## 7. Asked in past papers
- **PARAM** is the series of supercomputers made by **C-DAC**; **PARAM 8000 (1991)** was India's first supercomputer.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **Analog vs digital** | Continuous vs 0 and 1 |
| **Mainframe vs supercomputer** | Many users, business records vs fastest calculations |
| **Transistor vs IC** | 2nd generation vs 3rd generation |
| **IC vs microprocessor** | 3rd vs 4th generation |
| **Firmware vs software** | Stored in ROM vs installed on a drive |
| **ENIAC vs UNIVAC** | First general-purpose electronic (1946) vs first commercial (1951) |
| **PARAM vs Pratyush** | C-DAC series vs IITM weather machine |

> **Trap:** Supercomputer speed is measured in **FLOPS** (floating-point operations per second), not MIPS or GHz.

## 9. Memory aids
- Generations: **"Very Tired Insects Make Art"**: Vacuum tube, Transistor, IC, Microprocessor, AI.
- **"PARAM from Pune"**: C-DAC Pune, 1991.
- **"Analog flows, digital counts."**

## 10. One-minute revision
1. IPO: input, process, output; plus storage.
2. Babbage: father of the computer; Ada Lovelace: first programmer.
3. Analog = continuous; digital = 0/1; hybrid = both (ICU monitor).
4. Super > mainframe > mini > micro.
5. Supercomputer speed in FLOPS.
6. PARAM 8000 (1991) by C-DAC Pune; Pratyush and Mihir for weather.
7. Generations: vacuum tube, transistor, IC, microprocessor, AI.
8. ENIAC 1946; Intel 4004 1971.
9. Firmware = software in ROM (BIOS).
10. GIGO: garbage in, garbage out.

## 11. Practice questions
**Q1 (Easy).** Which series of supercomputers was made by C-DAC?
- A) Cray  B) PARAM  C) Summit  D) Tianhe
- **Answer: B.**

**Q2 (Easy).** Who is called the father of the computer?
- A) Alan Turing  B) Charles Babbage  C) John von Neumann  D) Bill Gates
- **Answer: B.**

**Q3 (Easy).** A computer that works with continuous quantities such as temperature is:
- A) Digital  B) Analog  C) Micro  D) Mainframe
- **Answer: B.**

**Q4 (Medium).** Which technology was used in second-generation computers?
- A) Vacuum tubes  B) Transistors  C) ICs  D) Microprocessors
- **Answer: B.**

**Q5 (Medium).** An ICU monitor that measures body signals and shows numbers is a:
- A) Analog computer  B) Digital computer  C) Hybrid computer  D) Supercomputer
- **Answer: C.**

**Q6 (Medium).** Supercomputer speed is measured in:
- A) MIPS  B) FLOPS  C) PPM  D) BPS
- **Answer: B.**

**Q7 (Medium).** In which year was India's first supercomputer, PARAM 8000, built?
- A) 1981  B) 1991  C) 2001  D) 1998
- **Answer: B.**

**Q8 (Medium).** BIOS stored in ROM is an example of:
- A) Application software  B) Firmware  C) Freeware  D) Shareware
- **Answer: B.**

**Q9 (Hard).** Which was the first general-purpose electronic digital computer?
- A) UNIVAC  B) ENIAC  C) IBM 360  D) EDSAC
- **Answer: B.**

**Q10 (Hard).** Banks and railways that need many users at once mainly use:
- A) Microcomputers  B) Mainframes  C) Analog computers  D) Workstations
- **Answer: B.**

## Sources
- C-DAC, PARAM supercomputers: https://www.cdac.in/index.aspx?id=hpc
- National Supercomputing Mission: https://nsmindia.in/
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('computer-hardware', 'input-devices', 'Input devices: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** is on input devices. The papers asked **where MICR is used (bank cheques)** and **its main drawback (costly machines)**. Learn **MICR vs OMR vs OCR**, **barcode and QR readers**, **biometric devices** and **keyboard and mouse facts**.

## 1. Understand the topic
An **input device** sends data or commands **into** the computer. It changes what we do (press, point, speak, show) into **digital signals**.

| Group | Devices |
| --- | --- |
| Typing | Keyboard |
| Pointing | Mouse, touchpad, trackball, joystick, light pen, stylus, touch screen |
| Scanning and reading | Scanner, **MICR**, **OMR**, **OCR**, barcode reader, QR scanner |
| Audio and video | Microphone, webcam, digital camera |
| Identity | **Biometric** devices (fingerprint, iris, face) |
| Others | Graphics tablet (digitizer), sensors, smart card reader |

## 2. Keyboard
- The common layout is **QWERTY** (first six letters of the top row), designed by **Christopher Sholes**. Others: Dvorak, AZERTY (French).
- A standard keyboard has about **104 keys** (Indian Windows keyboards may have 105).
- Key groups: **alphanumeric**, **function keys F1-F12**, **numeric keypad**, **cursor (arrow) keys**, **modifier keys** (Shift, Ctrl, Alt), toggle keys (**Caps Lock, Num Lock, Scroll Lock**).
- Home row keys: **A S D F** and **J K L ;** (F and J have small bumps).
- Connection: **USB**, **PS/2** (purple port, old), wireless (Bluetooth or a USB receiver).
- Indian scripts: **InScript** keyboard layout (Government of India standard).

## 3. Pointing devices
| Device | Fact |
| --- | --- |
| **Mouse** | Invented by **Douglas Engelbart** (1960s); **optical/laser** mice use light, old mice used a ball |
| Mouse actions | Click, double-click, right-click (context menu), drag, scroll |
| Mouse resolution | **DPI** (dots per inch) or CPI: higher = more sensitive |
| **Touchpad** | Laptop pointing surface |
| **Trackball** | A ball on top rolled by the thumb; the body stays still |
| **Joystick** | Games, flight simulators, cranes |
| **Light pen** | Points directly on a screen (old CRT) |
| **Stylus / digitizer** | Drawing tablets, CAD |
| **Touch screen** | Both input and output; **resistive** (pressure) or **capacitive** (finger's charge, phones) |

## 4. Reading machines
| Device | Full form | Reads | Used for |
| --- | --- | --- | --- |
| **MICR** | **Magnetic Ink Character Recognition** | Characters printed in **magnetic ink** (E-13B font) | **Bank cheques**: cheque number, bank code, account |
| **OMR** | **Optical Mark Recognition (Reader)** | **Filled bubbles or marks** | **Exam answer sheets**, surveys |
| **OCR** | **Optical Character Recognition** | **Printed or typed text** from an image, into editable text | Digitising books, scanning documents |
| **Barcode reader** | | Black and white **bars** (1-D) | Shops, libraries (UPC, EAN codes) |
| **QR code scanner** | Quick Response code | **2-D square** codes | UPI payments, tickets |
| **RFID reader** | Radio Frequency Identification | Tags by radio, no line of sight | **FASTag** on highways |
| **Smart card reader** | | Chip cards | ATM/debit cards, metro cards |

**MICR in detail**
- **Advantages:** fast, accurate, hard to forge, can be read even if overwritten or stamped.
- **Disadvantages:** **readers and magnetic ink printers are expensive**, and only a few characters (digits and 4 symbols) can be used.
- Cheques in India have a 9-digit MICR code (city, bank, branch).

## 5. Scanners, biometrics and others
| Device | Fact |
| --- | --- |
| **Flatbed scanner** | Paper lies on glass; resolution in **DPI** |
| Sheet-fed / handheld scanner | Paper is fed in / moved by hand |
| **Biometric devices** | Fingerprint, **iris**, face, voice; used in **Aadhaar** authentication and attendance |
| **Webcam** | Video input; resolution 720p, 1080p |
| **Microphone** | Sound input; used with speech recognition |
| Digital camera | Image sensor (CCD or CMOS); resolution in megapixels |
| Graphics tablet | Drawing with a pen for designers |
| Sensors | Temperature, motion, light: inputs for IoT |

Try it: is each device for input, output or both?

{{tool:io}}

## 6. Asked in past papers
- **MICR** is mostly used on **bank cheques**.
- The main disadvantage of MICR is that **the machines are expensive** (and only a few characters are allowed).

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **MICR vs OMR vs OCR** | Magnetic ink on cheques vs filled bubbles vs printed text into editable text |
| **Barcode vs QR code** | 1-D bars vs 2-D square, holds more |
| **Barcode vs RFID** | Needs line of sight vs radio, no line of sight |
| **Trackball vs mouse** | Body stays still vs whole device moves |
| **Resistive vs capacitive touch** | Pressure, works with any object vs finger's charge |
| **Scanner vs OCR** | Makes an image vs turns the image into text |
| **Caps Lock vs Shift** | Stays on vs works while held |

> **Trap:** A **touch screen** is both an **input and output** device. So are a modem and a headset with microphone.

## 8. Memory aids
- **"MICR = Money (cheques), OMR = Marks (bubbles), OCR = Characters (text)."**
- **"QWERTY: the first six letters on the top row."**
- **"FASTag is RFID."**
- **"F and J have bumps for your index fingers."**

## 9. One-minute revision
1. Input devices turn actions into digital signals.
2. Keyboard: QWERTY, about 104 keys, F1-F12, toggle keys.
3. Mouse: Douglas Engelbart; sensitivity in DPI.
4. MICR: bank cheques, magnetic ink, costly readers.
5. OMR: answer sheets with bubbles.
6. OCR: printed text to editable text.
7. Barcode 1-D; QR 2-D (UPI).
8. RFID: FASTag, no line of sight.
9. Biometric: fingerprint, iris, face (Aadhaar).
10. Touch screen: input and output; capacitive in phones.

## 10. Practice questions
**Q1 (Easy).** In which place is MICR mostly used?
- A) Answer sheets  B) Bank cheques  C) Libraries  D) Shops
- **Answer: B.**

**Q2 (Easy).** Which device reads filled bubbles on exam answer sheets?
- A) OCR  B) MICR  C) OMR  D) Barcode reader
- **Answer: C.**

**Q3 (Easy).** Who invented the computer mouse?
- A) Charles Babbage  B) Douglas Engelbart  C) Tim Berners-Lee  D) Steve Jobs
- **Answer: B.**

**Q4 (Medium).** What is the main disadvantage of MICR?
- A) It is slow  B) The machines are expensive  C) It is easy to forge  D) It cannot read numbers
- **Answer: B.**

**Q5 (Medium).** Which technology turns a scanned page of printed text into editable text?
- A) OMR  B) OCR  C) MICR  D) RFID
- **Answer: B.**

**Q6 (Medium).** FASTag on Indian highways uses:
- A) Barcode  B) QR code  C) RFID  D) MICR
- **Answer: C.**

**Q7 (Medium).** Which touch screen works by sensing the electric charge of a finger?
- A) Resistive  B) Capacitive  C) Infrared  D) Optical
- **Answer: B.**

**Q8 (Medium).** Which device is used mainly for games and flight simulators?
- A) Light pen  B) Joystick  C) Trackball  D) Digitizer
- **Answer: B.**

**Q9 (Hard).** Which of these is both an input and an output device?
- A) Scanner  B) Touch screen  C) Printer  D) Microphone
- **Answer: B.**

**Q10 (Hard).** Which code can store more data and is used for UPI payments?
- A) 1-D barcode  B) QR code  C) MICR line  D) Morse code
- **Answer: B.**

## Sources
- Reserve Bank of India, cheque standards (CTS-2010): https://www.rbi.org.in/
- NCERT Computer Science Class 11, Computer System chapter: https://ncert.nic.in/textbook.php
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('computer-hardware', 'laptops-mobile', 'Laptops and mobiles: exam notes', $n$> **Exam focus:** Laptops and mobiles give **under 1 of the 100 questions**. Learn **how a laptop differs from a desktop**, **battery types and care**, **mobile operating systems**, **SoC** and **wireless terms (Bluetooth, NFC, 5G)**.

## 1. Understand the topic
A **laptop** (notebook) packs the screen, keyboard, touchpad, battery and motherboard into one portable unit. **Mobiles** (smartphones and tablets) go further: almost everything sits on one **SoC** chip.

| Laptop | Desktop |
| --- | --- |
| Portable, runs on a battery | Fixed, needs mains power |
| Parts are small and often **soldered** (CPU, sometimes RAM) | Parts are standard and easy to upgrade |
| **SO-DIMM** RAM, M.2 or 2.5-inch drives | DIMM RAM, 3.5-inch drives |
| Power **adapter** (charger) changes AC to DC outside | SMPS inside the cabinet |
| Costlier to repair | Cheaper to repair |

## 2. Laptop parts
| Part | Fact |
| --- | --- |
| Display | LCD/LED or OLED; **hinges** and a display cable (eDP) through the hinge |
| **Touchpad** | Pointing device; gestures (two-finger scroll) |
| Keyboard | Often with an **Fn key** for brightness, volume, Wi-Fi |
| Battery | **Lithium-ion (Li-ion)** or **lithium-polymer (Li-Po)** |
| Charger | Rated in **watts**; output usually 19-20 V DC; **USB-C PD** in newer laptops |
| Webcam, microphones | In the screen frame |
| Cooling | Small fan and **heat pipes** |
| Kinds | **Ultrabook** (thin), 2-in-1 / convertible (touch, folds), Chromebook |

**Battery care**
- Avoid heat; do not keep it at **100% on the charger all day** for months.
- Battery capacity is in **mAh** or **Wh**; life falls after many **charge cycles**.
- A **swollen battery** is dangerous: stop using it and replace it.
- Old nickel batteries (NiCd) had a **memory effect**; lithium batteries do not.

## 3. Mobile devices
| Term | Meaning |
| --- | --- |
| **SoC** | **System on a Chip**: CPU, GPU, modem and more on one chip (Snapdragon, MediaTek Dimensity, Apple A series) |
| **ARM**<small>Advanced RISC Machines</small> | The RISC design used in almost all phone processors |
| **Mobile OS** | **Android** (Google, Linux kernel, 2008) and **iOS** (Apple, iPhone 2007); **iPadOS** for iPads |
| App stores | Google Play Store; Apple App Store |
| **IMEI**<small>International Mobile Equipment Identity</small> | **15-digit** number that identifies a phone; dial `*#06#` to see it |
| SIM / eSIM<small>Subscriber Identity Module / Embedded SIM</small> | Card or built-in chip that identifies you to the mobile network |
| Storage | Internal flash (UFS), microSD card |
| Screen | Capacitive touch; AMOLED or LCD |
| Sensors | **Accelerometer** (tilt), **gyroscope** (rotation), proximity (turns screen off in calls), ambient light, GPS, fingerprint |

## 4. Wireless terms
| Term | Fact |
| --- | --- |
| **Bluetooth** | Short range (about 10 m); earphones, watches; a PAN |
| **Wi-Fi** | Wireless LAN (802.11); Wi-Fi 6 / 6E / 7 |
| **NFC** | Near Field Communication: a few cm; tap-to-pay, card reading |
| **Hotspot / tethering** | Sharing a phone's mobile data with other devices |
| **GPS**<small>Global Positioning System</small> | Location from satellites; India's own system is **NavIC** (IRNSS) |
| Generations | **4G LTE**; **5G** (launched in India on **1 October 2022**) |
| Airplane mode | Turns off all radios |

Try it: laptop or desktop, and the mobile terms.

{{tool:laptop}}

## 5. Asked in past papers
- No question so far has been only about laptops and mobiles.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **SO-DIMM vs DIMM** | Laptop RAM vs desktop RAM |
| **Adapter vs SMPS** | Laptop's external charger vs desktop's internal supply |
| **Android vs iOS** | Google, open source, many makers vs Apple only |
| **Bluetooth vs NFC** | About 10 m vs a few cm |
| **IMEI vs SIM number** | Identifies the phone vs the subscriber |
| **Accelerometer vs gyroscope** | Tilt and movement vs rotation |
| **SoC vs CPU** | Whole system on one chip vs only the processor |

> **Trap:** Lithium-ion batteries have **no memory effect**. You do not need to drain them fully before charging; deep discharges actually wear them out faster.

## 7. Memory aids
- **"Star hash zero six hash shows the IMEI."**
- **"NFC = Near: just tap."**
- **"SO-DIMM = Small Outline for Small laptops."**
- **"SoC = the whole computer on one chip."**

## 8. One-minute revision
1. Laptops: portable, battery, SO-DIMM, external adapter.
2. Batteries: Li-ion or Li-Po; capacity in mAh or Wh.
3. Avoid heat; replace swollen batteries.
4. Fn key controls brightness, volume, Wi-Fi.
5. SoC holds CPU, GPU and modem; ARM design.
6. Android (Google, Linux kernel) and iOS (Apple).
7. IMEI: 15 digits; `*#06#`.
8. Bluetooth about 10 m; NFC a few cm.
9. NavIC is India's navigation system.
10. 5G launched in India on 1 October 2022.

## 9. Practice questions
**Q1 (Easy).** Which RAM module is used in laptops?
- A) DIMM  B) SO-DIMM  C) SIMM  D) RIMM
- **Answer: B.**

**Q2 (Easy).** Which battery type is used in most laptops and phones?
- A) Lead-acid  B) Lithium-ion  C) Nickel-cadmium  D) Zinc-carbon
- **Answer: B.**

**Q3 (Easy).** Which code shows a phone's IMEI?
- A) *#06#  B) *123#  C) #99#  D) *#21#
- **Answer: A.**

**Q4 (Medium).** What does SoC stand for?
- A) System on a Chip  B) Speed of CPU  C) Software of Control  D) Serial over Cable
- **Answer: A.**

**Q5 (Medium).** Android is built on which kernel?
- A) Windows NT  B) Linux  C) Unix BSD  D) DOS
- **Answer: B.**

**Q6 (Medium).** Which wireless technology is used for tap-to-pay at a few centimetres?
- A) Bluetooth  B) Wi-Fi  C) NFC  D) GPS
- **Answer: C.**

**Q7 (Medium).** Which sensor turns the screen off when the phone is held to the ear?
- A) Gyroscope  B) Proximity sensor  C) Accelerometer  D) Light sensor
- **Answer: B.**

**Q8 (Medium).** How many digits does an IMEI number have?
- A) 10  B) 12  C) 15  D) 16
- **Answer: C.**

**Q9 (Hard).** What is India's own satellite navigation system called?
- A) GLONASS  B) Galileo  C) NavIC  D) BeiDou
- **Answer: C.**

**Q10 (Hard).** A laptop battery has swollen. What should be done?
- A) Keep using it on the charger  B) Press it flat  C) Stop using it and replace it  D) Put it in a fridge
- **Answer: C.**

## Sources
- Department of Telecommunications, 5G launch (1 October 2022): https://dot.gov.in/
- ISRO, NavIC: https://www.isro.gov.in/IRNSS_Programme.html
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'memory', 'Memory: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** is on memory. Expect **RAM vs ROM**, **SRAM vs DRAM**, **types of ROM**, **cache**, **the memory hierarchy** and **DDR**. (The general science paper also asked that **DDR = Double Data Rate**.)

## 1. Understand the topic
**Memory** holds data and instructions. The CPU can work directly only with **primary memory**; **secondary storage** keeps data for the long term.

```
        Registers      fastest, smallest, costliest per byte
          Cache
       RAM (main)
     SSD / Hard disk
 Optical, tape, cloud  slowest, largest, cheapest per byte
```

| Primary memory | Secondary storage |
| --- | --- |
| RAM, ROM, cache | HDD, SSD, pen drive, DVD |
| CPU reaches it directly | Data must be loaded into RAM first |
| Fast, smaller, costlier | Slower, larger, cheaper |
| RAM is volatile | Non-volatile |

- **Volatile** = loses its data when power goes off (RAM). **Non-volatile** = keeps data (ROM, SSD).

## 2. RAM
**RAM** = **Random Access Memory**: the main working memory. Programs and open files sit here while you use them. More RAM lets more programs run smoothly.

| SRAM (Static RAM) | DRAM (Dynamic RAM) |
| --- | --- |
| Made of flip-flops (about 6 transistors per bit) | One transistor and one **capacitor** per bit |
| **No refresh** needed | Must be **refreshed** thousands of times a second |
| **Faster**, costlier, less dense | Slower, cheaper, more dense |
| Used for **cache** | Used for **main memory** |

**SDRAM and DDR**
| Type | Fact |
| --- | --- |
| SDRAM<small>Synchronous Dynamic RAM</small> | Synchronous DRAM: works in step with the system clock |
| **DDR** | **Double Data Rate**: transfers data **twice per clock cycle** (on the rising and falling edges) |
| DDR2, DDR3, DDR4, **DDR5** | Each generation is faster and uses less voltage; slots are keyed so they do not mix |
| SO-DIMM<small>Small Outline Dual In-line Memory Module</small> | Smaller memory module for **laptops** |
| DIMM<small>Dual In-line Memory Module</small> | Memory module for **desktops** (older: SIMM) |
| GDDR<small>Graphics Double Data Rate</small> | Graphics memory on graphics cards |
| LPDDR<small>Low Power Double Data Rate</small> | Low-power DDR for phones and laptops |

## 3. ROM
**ROM** = **Read Only Memory**: **non-volatile**; holds **firmware** such as the **BIOS/UEFI** start-up program.

| Type | Full form | Can it be changed? |
| --- | --- | --- |
| **ROM / MROM** | Mask ROM | Written at the factory, never changed |
| **PROM** | Programmable ROM | Written **once** by the user (one-time programmable) |
| **EPROM** | Erasable PROM | Erased with **ultraviolet (UV) light**, then rewritten |
| **EEPROM** | Electrically Erasable PROM | Erased **electrically**, byte by byte |
| **Flash** | A fast kind of EEPROM | Erased in blocks; used for **BIOS chips**, pen drives, SSDs |

## 4. Cache and other memory terms
- **Cache** is small, very fast SRAM between the CPU and RAM. It keeps data the CPU used recently. Levels **L1, L2, L3**.
- **Cache hit** = data found in cache; **cache miss** = it must come from RAM.
- **Virtual memory** uses part of the disk (Windows **page file**, Linux **swap**) as extra RAM when RAM is full. It is much slower.
- **Buffer** holds data briefly while it moves between devices (printer buffer).
- **Access time** is measured in **nanoseconds (ns)**; lower is faster.
- **CMOS** memory keeps BIOS settings, powered by a small **coin battery** (CR2032).

Try it: sort memory into volatile and non-volatile, then put it in order of speed.

{{tool:memory}}

## 5. Asked in past papers
- **DDR** stands for **Double Data Rate**.
- RAM is volatile; ROM keeps its contents without power.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **RAM vs ROM** | Volatile working memory vs non-volatile firmware |
| **SRAM vs DRAM** | Cache, no refresh, fast vs main memory, refreshed, cheaper |
| **EPROM vs EEPROM** | Erased by UV light vs erased electrically |
| **PROM vs EPROM** | Written once vs erasable and rewritable |
| **Cache vs virtual memory** | Fast SRAM near the CPU vs slow disk space used as RAM |
| **DIMM vs SO-DIMM** | Desktop vs laptop |
| **Primary vs secondary** | CPU reaches directly vs must be loaded first |

> **Trap:** "Random access" does not mean the data is random. It means **any location can be reached in the same time**, unlike tape, which is **sequential access**.

## 7. Memory aids
- **"Static Stays (no refresh), Dynamic Drains (needs refresh)."**
- **"EPROM sees the light (UV); EEPROM gets a shock (electric)."**
- **"RAM Runs, ROM Remains."**
- **"DDR = Double Data Rate: twice per tick."**

## 8. One-minute revision
1. Primary: RAM, ROM, cache; secondary: HDD, SSD, DVD.
2. RAM volatile; ROM non-volatile.
3. SRAM = cache, no refresh; DRAM = main memory, refreshed.
4. DDR = Double Data Rate; DDR5 is the newest desktop type.
5. DIMM for desktops; SO-DIMM for laptops.
6. ROM types: PROM (once), EPROM (UV), EEPROM (electric), flash.
7. BIOS is stored in flash ROM.
8. Hierarchy: registers > cache > RAM > disk in speed.
9. Virtual memory = disk used as RAM (page file, swap).
10. Access time in nanoseconds.

## 9. Practice questions
**Q1 (Easy).** Which memory loses its data when the power goes off?
- A) ROM  B) RAM  C) SSD  D) DVD
- **Answer: B.**

**Q2 (Easy).** What does DDR stand for?
- A) Dual Data RAM  B) Double Data Rate  C) Direct Drive Read  D) Dynamic Data Register
- **Answer: B.**

**Q3 (Easy).** Which type of RAM is used for cache?
- A) DRAM  B) SRAM  C) EPROM  D) Flash
- **Answer: B.**

**Q4 (Medium).** Which memory chip is erased with ultraviolet light?
- A) PROM  B) EPROM  C) EEPROM  D) DRAM
- **Answer: B.**

**Q5 (Medium).** Which memory must be refreshed many times a second?
- A) SRAM  B) DRAM  C) ROM  D) Cache
- **Answer: B.**

**Q6 (Medium).** A laptop uses which kind of memory module?
- A) DIMM  B) SO-DIMM  C) SIMM  D) RIMM
- **Answer: B.**

**Q7 (Medium).** Which is the correct order from fastest to slowest?
- A) RAM, cache, registers  B) Registers, cache, RAM  C) Cache, registers, RAM  D) RAM, registers, cache
- **Answer: B.**

**Q8 (Medium).** Disk space used as extra RAM is called:
- A) Cache  B) Virtual memory  C) Buffer  D) ROM
- **Answer: B.**

**Q9 (Hard).** A ROM that the user can write only once is:
- A) Mask ROM  B) PROM  C) EEPROM  D) Flash
- **Answer: B.**

**Q10 (Hard).** DDR memory moves data how many times per clock cycle?
- A) Once  B) Twice  C) Four times  D) Eight times
- **Answer: B.** On both the rising and falling edges of the clock.

## Sources
- JEDEC memory standards (DDR4, DDR5): https://www.jedec.org/standards-documents
- NCERT Computer Science Class 11, Computer System chapter: https://ncert.nic.in/textbook.php
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('computer-hardware', 'motherboard', 'Motherboard: exam notes', $n$> **Exam focus:** The motherboard gives **under 1 of the 100 questions**. Expect **which part sits where** (CPU socket, RAM slots, chipset, CMOS battery), **form factors (ATX, Micro-ATX)**, **expansion slots** and **front-panel connectors**.

## 1. Understand the topic
The **motherboard** (**mainboard**, **system board**) is the main **printed circuit board (PCB)**. Every other part plugs into it, and it carries signals between them through **buses**.

```
 ┌───────────────────── Motherboard (ATX) ─────────────────────┐
 │ [Back panel I/O]   [CPU socket + cooler]   [RAM slots x4]   │
 │ [VRM]              [M.2 slot]              [24-pin power]    │
 │ [PCIe x16 slot]    [Chipset under heatsink] [SATA ports]     │
 │ [PCIe x1 slot]     [CMOS battery] [BIOS chip] [Front panel]  │
 └──────────────────────────────────────────────────────────────┘
```

## 2. Main parts
| Part | Job |
| --- | --- |
| **CPU socket**<small>Central Processing Unit socket</small> | Holds the processor: **LGA** (pins on the board, Intel and newer AMD AM5) or **PGA** (pins on the CPU, older AMD AM4) |
| **RAM slots (DIMM)** | Hold memory; fill **matching colours** for **dual channel** |
| **Chipset** | Controls data between CPU, memory and devices; once **northbridge** (fast: RAM, graphics) and **southbridge** (slow: USB, SATA); today mostly a single **PCH** (Platform Controller Hub) |
| **VRM** | Voltage regulator module: steady power for the CPU |
| **BIOS/UEFI chip**<small>Basic Input/Output System / Unified Extensible Firmware Interface chip</small> | Flash ROM holding firmware |
| **CMOS battery**<small>Complementary Metal-Oxide-Semiconductor battery</small> | CR2032 coin cell for settings and clock |
| **PCIe slots**<small>Peripheral Component Interconnect Express slots</small> | Graphics cards (x16), network and sound cards (x1) |
| **M.2 slots** | NVMe SSDs |
| **SATA ports**<small>Serial Advanced Technology Attachment ports</small> | Hard disks, SSDs, DVD drives |
| **24-pin and 8-pin power** | From the SMPS to the board and CPU |
| **Back panel I/O** | USB, HDMI, LAN (RJ-45), audio jacks |
| **Front panel header** | Power switch, reset switch, power LED, HDD LED |
| Fan headers | CPU fan (CPU_FAN), case fans |
| Jumpers | Small pins to change settings, such as **Clear CMOS** |

- An **onboard (integrated)** device is built into the board: sound, LAN, sometimes graphics.
- The **Front Side Bus (FSB)** linked the CPU and northbridge in older boards.

## 3. Form factors
| Form factor | Size | Use |
| --- | --- | --- |
| **ATX**<small>Advanced Technology eXtended</small> | 12 × 9.6 inches (305 × 244 mm) | Standard desktops; up to 7 slots |
| **Micro-ATX (mATX)** | 9.6 × 9.6 inches | Smaller desktops; up to 4 slots |
| **Mini-ITX**<small>Mini Information Technology eXtended</small> | 6.7 × 6.7 inches | Very small PCs; 1 slot |
| E-ATX<small>Extended ATX</small> | Larger than ATX | Workstations |
| AT<small>Advanced Technology</small> | Old | Replaced by ATX (Intel, **1995**) |

- **ATX** = **Advanced Technology eXtended**. It brought **soft power-off** (the OS can switch off the PC) and the back I/O panel.

## 4. Makers and choosing a board
- Makers: **ASUS, Gigabyte, MSI, ASRock, Intel**.
- The CPU, socket and **chipset must match** (an Intel LGA 1700 CPU needs an LGA 1700 board).
- The board decides the **RAM type** (DDR4 or DDR5) and **maximum RAM**.
- **BIOS updates** may be needed for newer CPUs.

Try it: read the job and tap the part that does it.

{{tool:parts}}

## 5. Asked in past papers
- No question so far has been only about the motherboard. Questions about its parts (BIOS chip, CMOS battery, slots, ports) come up under those topics.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **Northbridge vs southbridge** | Fast devices (RAM, graphics) vs slow devices (USB, SATA) |
| **LGA vs PGA** | Pins on the board vs pins on the CPU |
| **ATX vs Micro-ATX** | 12 × 9.6 in, 7 slots vs 9.6 × 9.6 in, 4 slots |
| **PCIe x16 vs x1** | Graphics card vs small cards |
| **Chipset vs CPU** | Traffic controller vs processor |
| **Onboard vs add-on card** | Built in vs fitted in a slot |
| **Jumper vs header** | Setting pins vs connector pins |

> **Trap:** The motherboard is also called the **system board** or **mainboard**, not the "main memory".

## 7. Memory aids
- **"North is near the CPU (fast), South serves slow devices."**
- **"LGA: Lands on the CPU, pins on the board."**
- **"ATX = Advanced Technology eXtended, 1995."**
- **"Same colour slots = dual channel."**

## 8. One-minute revision
1. Motherboard = mainboard = system board (PCB).
2. CPU socket: LGA (Intel, AM5) or PGA (old AMD).
3. Chipset: northbridge + southbridge, now PCH.
4. RAM in DIMM slots; matching colours for dual channel.
5. PCIe x16 for graphics; M.2 for NVMe SSDs.
6. SATA ports for drives; 24-pin + 8-pin power.
7. Front panel: power switch, reset, LEDs.
8. ATX 12 × 9.6 in; Micro-ATX 9.6 × 9.6; Mini-ITX 6.7 × 6.7.
9. Clear CMOS jumper resets settings.
10. CPU, socket and chipset must match.

## 9. Practice questions
**Q1 (Easy).** The main circuit board of a computer is the:
- A) Daughterboard  B) Motherboard  C) Keyboard  D) Dashboard
- **Answer: B.**

**Q2 (Easy).** Which slot is used for a graphics card?
- A) PCIe x16  B) DIMM  C) SATA  D) M.2 only
- **Answer: A.**

**Q3 (Easy).** Which is the standard desktop motherboard form factor?
- A) ATX  B) PCB  C) BGA  D) DDR
- **Answer: A.**

**Q4 (Medium).** In older boards, which chip handled fast links to RAM and graphics?
- A) Southbridge  B) Northbridge  C) BIOS  D) VRM
- **Answer: B.**

**Q5 (Medium).** Which socket type has the pins on the motherboard?
- A) PGA  B) LGA  C) ZIF  D) DIP
- **Answer: B.**

**Q6 (Medium).** What are the dimensions of a Micro-ATX board?
- A) 12 × 9.6 in  B) 9.6 × 9.6 in  C) 6.7 × 6.7 in  D) 13 × 12 in
- **Answer: B.**

**Q7 (Medium).** Where do the power switch and reset switch wires from the case connect?
- A) SATA port  B) Front panel header  C) PCIe slot  D) Fan header
- **Answer: B.**

**Q8 (Medium).** A sound card built into the motherboard is called:
- A) Add-on  B) Onboard  C) External  D) Plug-in
- **Answer: B.**

**Q9 (Hard).** RAM sticks in matching-colour slots run in:
- A) Single channel  B) Dual channel  C) Parity mode  D) ECC mode
- **Answer: B.**

**Q10 (Hard).** Which part gives steady power to the CPU on the motherboard?
- A) PCH  B) VRM  C) RTC  D) BIOS
- **Answer: B.**

## Sources
- Intel ATX specification: https://www.intel.com/content/www/us/en/content-details/336521/atx-version-3-multi-rail-desktop-platform-power-supply-design-guide.html
- NCERT Computer Science Class 11, Computer System chapter: https://ncert.nic.in/textbook.php
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'network-hardware', 'Network hardware: exam notes', $n$> **Exam focus:** This topic gives **under 1 of the 100 questions** on its own; the networking subject covers devices in more depth. Learn **NIC and MAC address**, **cable types and categories**, **RJ-45 crimping (T-568A/B)**, **straight vs crossover cables** and **cable testers**.

## 1. Understand the topic
**Network hardware** is the physical equipment that joins computers: cards, cables, connectors and boxes such as switches and routers.

```
 PC (NIC) ──Cat 6 cable (RJ-45)──▶ Switch ──▶ Router ──▶ Modem / ONT ──▶ ISP (internet)
                                       ▲
                     Laptop ── Wi-Fi ── Access point
```

## 2. NIC and MAC address
- **NIC** = **Network Interface Card** (network adapter, LAN card). Most motherboards have one **onboard** with an **RJ-45** port; Wi-Fi adapters are wireless NICs.
- Every NIC has a **MAC address** (Media Access Control): a **48-bit** (6-byte) hardware address written in **hexadecimal**, such as `3C-52-82-1A-7F-09`. The first half identifies the maker (OUI).
- See it in Windows with **`ipconfig /all`** (Physical Address) or `getmac`.
- **IP address** = logical address (can change); **MAC** = physical address (burned in).
- Link lights on the port: green = link, blinking = activity.

## 3. Cables
| Cable | Fact |
| --- | --- |
| **Twisted pair (UTP)** | 4 pairs (8 wires) twisted to cut interference; **100 m** maximum per run; RJ-45 |
| STP | Shielded twisted pair for noisy places |
| **Coaxial** | Copper core with a shield; cable TV; **BNC** or F connector |
| **Optical fibre** | Light through glass; fastest, longest, immune to electrical noise; **single-mode** (long distance, laser) and **multi-mode** (short, LED) |

**Twisted pair categories**
| Category | Speed |
| --- | --- |
| Cat 5 | 100 Mbps |
| **Cat 5e** | **1 Gbps** |
| **Cat 6** | 1 Gbps (10 Gbps up to about 55 m) |
| Cat 6a | 10 Gbps up to 100 m |
| Cat 7 / Cat 8 | 10 Gbps / 25-40 Gbps (short data-centre links) |

## 4. Crimping an RJ-45 cable
**Colour order T-568B** (pins 1 to 8): **white-orange, orange, white-green, blue, white-blue, green, white-brown, brown**.
**T-568A**: white-green, green, white-orange, blue, white-blue, orange, white-brown, brown (orange and green pairs swap).

| Cable | Ends | Joins |
| --- | --- | --- |
| **Straight-through** | **Same** standard on both ends (B-B) | **Different devices**: PC to switch, switch to router |
| **Crossover** | **A on one end, B on the other** | **Same devices**: PC to PC, switch to switch |
| Rollover (console) | Order reversed | PC to a router's console port |

- Modern ports with **Auto-MDIX** work with either cable.
- Tools: **crimping tool**, **wire stripper**, **punch-down tool** (for patch panels and wall jacks), **LAN cable tester** (lights 1-8 on both ends).

## 5. Network devices (quick table)
| Device | Layer | Job |
| --- | --- | --- |
| **Hub** | 1 (physical) | Sends data to **every** port |
| **Repeater** | 1 | Boosts the signal over distance |
| **Switch** | 2 (data link) | Sends data only to the right port using **MAC addresses** |
| **Bridge** | 2 | Joins two LAN segments |
| **Router** | 3 (network) | Joins **different networks**, uses **IP addresses** |
| **Modem** | | Modulates and demodulates: digital ↔ analog (phone/cable lines) |
| **ONT / ONU**<small>Optical Network Terminal / Optical Network Unit</small> | | Fibre modem for FTTH broadband |
| **Access point** | 2 | Gives Wi-Fi to a wired network |
| **Gateway** | Up to 7 | Joins networks with **different protocols** |
| **Firewall** | | Allows or blocks traffic by rules |
| **Patch panel** | | Neat termination point for many cables in a rack |

- **PoE** (Power over Ethernet) sends power through the LAN cable to cameras and access points.

Try it: read a MAC address, put the crimping steps in order, and test yourself.

{{tool:nic}}

## 6. Asked in past papers
- No hardware-only question so far; device questions appear in the networking subject.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **MAC vs IP address** | Physical, 48-bit, fixed vs logical, can change |
| **Straight vs crossover** | Different devices vs same devices |
| **T-568A vs T-568B** | Green pair first vs orange pair first |
| **Hub vs switch** | Everyone gets the data vs only the right port |
| **Switch vs router** | MAC, one network vs IP, between networks |
| **Single-mode vs multi-mode fibre** | Long distance, laser vs short, LED |
| **Crimper vs punch-down tool** | RJ-45 plugs vs patch panels and keystone jacks |
| **Cat 5e vs Cat 6a** | 1 Gbps vs 10 Gbps at 100 m |

> **Trap:** A twisted-pair Ethernet run must be **100 metres or less**. Longer runs need a switch in between, or fibre.

## 8. Memory aids
- **"B is for Brown at the end, Orange at the start: WO-O-WG-B-WB-G-WBr-Br."**
- **"Same devices cross, different devices go straight."**
- **"Hub shouts, switch whispers, router directs."**
- **"MAC is 48 bits, written in hex."**

## 9. One-minute revision
1. NIC connects a PC to a network.
2. MAC address: 48-bit, hex, physical; ipconfig /all shows it.
3. UTP: 4 pairs, 100 m max, RJ-45.
4. Cat 5e 1 Gbps; Cat 6a 10 Gbps.
5. Fibre: fastest; single-mode long, multi-mode short.
6. T-568B: WO, O, WG, B, WB, G, WBr, Br.
7. Straight = different devices; crossover = same devices.
8. Tools: crimper, stripper, punch-down, cable tester.
9. Hub layer 1; switch layer 2 (MAC); router layer 3 (IP).
10. Modem: digital to analog and back.

## 10. Practice questions
**Q1 (Easy).** What does NIC stand for?
- A) Network Interface Card  B) New Internet Connection  C) Network Internal Cable  D) Node Interface Chip
- **Answer: A.**

**Q2 (Easy).** Which connector is used on an Ethernet cable?
- A) RJ-11  B) RJ-45  C) BNC  D) VGA
- **Answer: B.**

**Q3 (Easy).** How long is a MAC address?
- A) 32 bits  B) 48 bits  C) 64 bits  D) 128 bits
- **Answer: B.**

**Q4 (Medium).** Which cable joins a PC directly to another PC (without Auto-MDIX)?
- A) Straight-through  B) Crossover  C) Rollover  D) Coaxial
- **Answer: B.**

**Q5 (Medium).** What is the maximum length of one twisted-pair Ethernet run?
- A) 10 m  B) 50 m  C) 100 m  D) 500 m
- **Answer: C.**

**Q6 (Medium).** Which tool fixes an RJ-45 plug onto a cable?
- A) Punch-down tool  B) Crimping tool  C) Soldering iron  D) Multimeter
- **Answer: B.**

**Q7 (Medium).** Which device forwards data using MAC addresses?
- A) Hub  B) Switch  C) Repeater  D) Modem
- **Answer: B.**

**Q8 (Medium).** In T-568B, which colour is pin 1?
- A) White-green  B) White-orange  C) Blue  D) Brown
- **Answer: B.**

**Q9 (Hard).** Which fibre type is used for long distances with a laser source?
- A) Multi-mode  B) Single-mode  C) Coaxial  D) STP
- **Answer: B.**

**Q10 (Hard).** Which Windows command shows the MAC (physical) address?
- A) ping  B) ipconfig /all  C) tracert  D) chkdsk
- **Answer: B.**

## Sources
- IEEE 802.3 Ethernet standards: https://standards.ieee.org/ieee/802.3/10422/
- DGT COPA CTS 3.0 (networking module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'output-devices', 'Output devices: exam notes', $n$> **Exam focus:** Output devices give **under 1 of the 100 questions**, but the facts repeat. The papers asked **CRT = Cathode Ray Tube**, **PPI = pixels per inch** and **PostScript** (a page description language for printers). Also learn **impact vs non-impact printers**, **printer speed units** and **display types**.

## 1. Understand the topic
An **output device** shows or gives the results of processing to the user.

| Kind | Devices |
| --- | --- |
| **Soft copy** (on screen, temporary) | Monitor, projector |
| **Hard copy** (on paper, permanent) | Printer, plotter |
| Sound | Speakers, headphones |
| Others | 3-D printer, braille embosser |

## 2. Monitors and displays
| Type | Full form | Fact |
| --- | --- | --- |
| **CRT** | **Cathode Ray Tube** | Old, bulky; an **electron beam** lights **phosphor** dots on the glass |
| **LCD** | Liquid Crystal Display | Liquid crystals need a **backlight** |
| **LED** | Light Emitting Diode | LCD with an LED backlight; thin, less power |
| **OLED** | Organic LED | Each pixel makes its own light; **true black**, no backlight; phones |
| Plasma | | Old large TVs |

**Display terms**
| Term | Meaning |
| --- | --- |
| **Pixel** | Smallest dot of a picture (picture element) |
| **Resolution** | Pixels across × down: **HD 1280×720**, **Full HD 1920×1080**, **4K 3840×2160** |
| **PPI** | **Pixels per inch**: sharpness of a screen |
| **Refresh rate** | Times the screen redraws per second, in **Hz** (60, 120, 144 Hz) |
| Response time | How fast a pixel changes colour, in ms |
| Aspect ratio | Width : height, usually **16:9** |
| Screen size | Measured **diagonally** in inches |
| Colour | **RGB** (red, green, blue) for screens |
| Graphics standards | VGA 640×480; SVGA 800×600; XGA 1024×768 |

## 3. Printers
| Impact printers | Non-impact printers |
| --- | --- |
| Strike the paper through a ribbon | No striking: ink, toner or heat |
| Noisy, cheaper to run, **carbon copies** possible | Quiet, better quality |
| **Dot matrix**, **daisy wheel**, **line printer** | **Inkjet**, **laser**, **thermal** |

| Printer | How it works | Speed unit |
| --- | --- | --- |
| **Dot matrix** | Pins (9 or 24) strike an inked ribbon | **CPS** (characters per second) |
| Daisy wheel | A wheel of letter shapes; letter quality, no graphics | CPS |
| **Line printer** | Prints a whole line at once (drum or chain) | **LPM** (lines per minute) |
| **Inkjet** | Sprays tiny drops of ink | **PPM** (pages per minute) |
| **Laser** | **Toner** powder fused by heat onto paper; uses a **drum** | **PPM** |
| **Thermal** | Heat on special paper | Bills, ATM slips, receipts |
| **Plotter** | Pens draw lines | Large maps, engineering drawings (CAD) |
| **3-D printer** | Builds objects layer by layer (additive manufacturing) | |

- **Print quality**: **DPI** (dots per inch).
- **Printer colours**: **CMYK** (Cyan, Magenta, Yellow, Black).
- **Page description languages**: **PostScript** (Adobe) and **PCL** (Printer Command Language, HP).
- Printer connections: USB, Wi-Fi, Ethernet; old printers used the **parallel (LPT)** port.
- A **print spooler** queues print jobs so the computer can keep working.

## 4. Other output devices
| Device | Fact |
| --- | --- |
| **Projector** | Shows the screen on a wall; brightness in **lumens**; DLP or LCD types |
| Speakers, headphones | Sound through the **sound card** (green 3.5 mm jack) |
| Braille embosser | Raised dots for blind readers |
| Haptic devices | Output by touch or vibration |

Try it: is each device for input, output or both?

{{tool:io}}

## 5. Asked in past papers
- **CRT** stands for **Cathode Ray Tube**.
- **PostScript** is a language that describes a page to a printer.
- **PPI** gives the number of pixels in one inch of a screen; **PPM** is pages per minute for printers.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **PPI vs DPI vs PPM** | Screen pixels per inch vs print dots per inch vs printer pages per minute |
| **CPS vs LPM** | Dot matrix speed vs line printer speed |
| **Impact vs non-impact** | Strikes a ribbon vs ink, toner or heat |
| **Laser vs inkjet** | Toner and drum vs liquid ink drops |
| **LCD vs OLED** | Needs a backlight vs pixels make light |
| **RGB vs CMYK** | Screen colours vs printer colours |
| **Printer vs plotter** | Pages vs large drawings with pens |
| **Soft copy vs hard copy** | On screen vs on paper |

> **Trap:** An **LED monitor** is really an **LCD** with an LED backlight. **OLED** is the one where each pixel makes its own light.

## 7. Memory aids
- **"Dot matrix Dots and strikes; Laser Loves toner."**
- **"Screens mix RGB light; printers mix CMYK ink."**
- **"PPI Pixels, DPI Dots, PPM Pages."**
- **"Plotter Plots plans."**

## 8. One-minute revision
1. Soft copy on screen; hard copy on paper.
2. CRT = Cathode Ray Tube; LCD needs backlight; OLED self-lit.
3. Resolution: Full HD 1920×1080; 4K 3840×2160.
4. PPI = pixels per inch; refresh rate in Hz.
5. Impact: dot matrix, daisy wheel, line; non-impact: inkjet, laser, thermal.
6. Dot matrix in CPS; line printer in LPM; laser and inkjet in PPM.
7. Laser uses toner and a drum.
8. Print quality in DPI; colours CMYK.
9. PostScript (Adobe) and PCL (HP) describe pages.
10. Plotter for large drawings; thermal for receipts.

## 9. Practice questions
**Q1 (Easy).** What does CRT stand for?
- A) Colour Ray Tube  B) Cathode Ray Tube  C) Central Raster Terminal  D) Crystal Ray Technology
- **Answer: B.**

**Q2 (Easy).** Which is an impact printer?
- A) Laser  B) Inkjet  C) Dot matrix  D) Thermal
- **Answer: C.**

**Q3 (Easy).** Which printer uses toner?
- A) Inkjet  B) Laser  C) Daisy wheel  D) Thermal
- **Answer: B.**

**Q4 (Medium).** Which unit gives the number of pixels in one inch of a screen?
- A) PPM  B) PPI  C) CPS  D) Hz
- **Answer: B.**

**Q5 (Medium).** Which language describes a page to a printer?
- A) HTML  B) PostScript  C) SQL  D) COBOL
- **Answer: B.**

**Q6 (Medium).** The speed of a dot matrix printer is measured in:
- A) PPM  B) CPS  C) DPI  D) rpm
- **Answer: B.**

**Q7 (Medium).** Which device is best for large engineering drawings?
- A) Inkjet printer  B) Plotter  C) Thermal printer  D) Projector
- **Answer: B.**

**Q8 (Medium).** Which display does not need a backlight?
- A) LCD  B) LED-backlit LCD  C) OLED  D) TFT
- **Answer: C.**

**Q9 (Hard).** What is the resolution of Full HD?
- A) 1280×720  B) 1920×1080  C) 2560×1440  D) 3840×2160
- **Answer: B.**

**Q10 (Hard).** Printers mix which colours?
- A) RGB  B) CMYK  C) HSV  D) YUV
- **Answer: B.**

## Sources
- Adobe, PostScript language: https://www.adobe.com/products/postscript.html
- NCERT Computer Science Class 11, Computer System chapter: https://ncert.nic.in/textbook.php
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('computer-hardware', 'pc-assembly', 'PC assembly: exam notes', $n$> **Exam focus:** PC assembly gives **under 1 of the 100 questions**, but it is the core of the COPA practical. Expect **the order of steps**, **anti-static precautions**, **thermal paste**, **standoffs**, **which cable goes where** and **what to check if the PC does not start**.

## 1. Understand the topic
**Assembling** a PC means fitting the parts into the **cabinet (case)** and connecting them so the computer starts and passes **POST**.

**Parts list:** cabinet, **SMPS**, motherboard, **CPU** and **cooler**, **RAM**, **SSD/HDD**, graphics card (optional), keyboard, mouse, monitor, cables.

**Before you start**
- Work on a clean, dry, **non-conductive** table with good light.
- Switch off and **unplug** mains power.
- Wear an **anti-static wrist strap** clipped to bare metal of the case (or touch the metal case first).
- Keep parts in their **anti-static bags** until fitted. Hold boards by the **edges**.
- Tools: **Phillips (+) screwdriver**, cable ties, thermal paste, torch.

## 2. Assembly steps (usual order)
1. **Prepare the case**: open the side panels; fit the SMPS (fan facing out or down to a vent).
2. **Fit the CPU** on the motherboard (outside the case): lift the socket lever, match the **golden triangle** (pin 1) mark, place it gently with **zero force** (**ZIF** socket), close the lever.
3. **Apply thermal paste** (a pea-sized dot) if the cooler has none, then fit the **cooler/heat sink** and connect its fan to **CPU_FAN**.
4. **Fit the RAM**: open the clips, match the **notch**, press straight down until both clips click.
5. **Fit the M.2 SSD** if any (at about 30°, then screw it flat).
6. **Fit the I/O shield** in the case, then the **standoffs** (brass spacers) where the board's holes are.
7. **Mount the motherboard** on the standoffs and screw it in.
8. **Fit drives** (2.5 or 3.5 inch) in their bays; connect **SATA data** to the board and **SATA power** from the SMPS.
9. **Fit the graphics card** in the PCIe x16 slot; screw the bracket; connect PCIe power if needed.
10. **Connect power**: **24-pin ATX** to the board, **4/8-pin EPS** to the CPU.
11. **Front panel**: power switch, reset switch, power LED (+/−), HDD LED, front USB and audio headers (see the board manual).
12. **Tidy cables** with ties for airflow; close the case.
13. Connect monitor, keyboard, mouse and power; switch on; enter **BIOS setup** (Del or F2) to check that the CPU, RAM and drives are detected.
14. Install the **operating system** and then the **drivers** (chipset first, then graphics, sound, LAN).

Try it: put the steps in the usual order.

{{tool:assembly}}

## 3. Key points
| Point | Why |
| --- | --- |
| **Thermal paste** (thermal compound) | Fills tiny gaps between CPU and heat sink so heat flows out |
| **Standoffs** | Keep the board off the metal case so it does not **short-circuit** |
| **Anti-static strap** | **ESD** (electrostatic discharge) can kill chips without a visible spark |
| Notches and keys | RAM, CPU and connectors fit only one way; never force them |
| Airflow | Front fans pull cool air in; rear and top fans push hot air out |
| Monitor cable | Plug into the **graphics card** if one is fitted, not the board's port |

## 4. First-start problems
| Symptom | Check |
| --- | --- |
| Nothing happens | Mains switch, SMPS switch on the back, **front panel power switch wires** |
| Fans spin, no display | RAM seated? Monitor cable on the right port? CPU power (8-pin) connected? |
| Continuous long beeps | **RAM** not seated |
| CPU overheats and shuts down | Cooler not tight, no thermal paste, fan not connected |
| Drive not detected | SATA data and power cables, BIOS settings |
| Restarts again and again | Short circuit (missing standoff), weak SMPS, overheating |

## 5. Asked in past papers
- No question so far has been only about assembly. Questions on anti-static straps, SMPS and BIOS come up under those topics.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **Thermal paste vs heat sink** | Fills gaps vs carries heat away |
| **Standoff vs screw** | Spacer under the board vs fixes the board |
| **24-pin vs 8-pin** | Motherboard vs CPU power |
| **SATA data vs SATA power** | 7-pin to the board vs 15-pin from the SMPS |
| **CPU_FAN vs case fan header** | CPU cooler (checked at start) vs cabinet fans |
| **Chipset driver vs graphics driver** | Install first vs after |

> **Trap:** Install the CPU, cooler and RAM on the motherboard **before** putting it into the case. It is easier and safer.

## 7. Memory aids
- **"Triangle to triangle"** for the CPU.
- **"Pea of paste, not a plate."**
- **"Standoffs stand the board off the metal."**
- **"Strap first, touch later."**

## 8. One-minute revision
1. Unplug, work on a dry table, wear an anti-static strap.
2. CPU: match the triangle; ZIF socket, no force.
3. Pea-sized thermal paste; cooler fan to CPU_FAN.
4. RAM: match the notch; clips click.
5. Standoffs stop short circuits.
6. 24-pin to board; 8-pin to CPU; SATA data + power to drives.
7. Front panel: power, reset, LEDs.
8. Check detection in BIOS; then OS; then drivers (chipset first).
9. Long beeps usually = RAM.
10. Monitor cable to the graphics card if fitted.

## 9. Practice questions
**Q1 (Easy).** Why is an anti-static wrist strap worn during assembly?
- A) To keep hands clean  B) To protect parts from static electricity  C) To hold screws  D) To measure voltage
- **Answer: B.**

**Q2 (Easy).** What is applied between the CPU and the heat sink?
- A) Glue  B) Thermal paste  C) Oil  D) Tape
- **Answer: B.**

**Q3 (Easy).** Which tool is most used in PC assembly?
- A) Hammer  B) Phillips screwdriver  C) Soldering iron  D) Spanner
- **Answer: B.**

**Q4 (Medium).** What do standoffs do?
- A) Cool the CPU  B) Keep the motherboard from touching the metal case  C) Hold the RAM  D) Connect the SMPS
- **Answer: B.**

**Q5 (Medium).** How is the CPU lined up in its socket?
- A) By colour  B) By the triangle (pin 1) mark  C) By size only  D) Any way
- **Answer: B.**

**Q6 (Medium).** Which connector powers the CPU?
- A) 24-pin ATX  B) 4/8-pin EPS  C) SATA power  D) Molex
- **Answer: B.**

**Q7 (Medium).** After assembly, where do you first check that RAM and drives are detected?
- A) Word  B) BIOS/UEFI setup  C) Control Panel  D) Browser
- **Answer: B.**

**Q8 (Medium).** A new PC gives continuous long beeps. What should be checked first?
- A) Mouse  B) RAM  C) Speaker  D) Printer
- **Answer: B.**

**Q9 (Hard).** Which driver is usually installed first after the OS?
- A) Printer  B) Chipset  C) Graphics  D) Webcam
- **Answer: B.**

**Q10 (Hard).** The monitor shows nothing although a graphics card is fitted and fans spin. What is a likely cause?
- A) The monitor cable is in the motherboard's video port  B) The keyboard is unplugged  C) The DVD drive is empty  D) The mouse is wireless
- **Answer: A.**

## Sources
- Intel, how to build a PC: https://www.intel.com/content/www/us/en/gaming/resources/how-to-build-a-gaming-pc.html
- DGT COPA CTS 3.0 (computer hardware module and practicals): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'ports-connectors', 'Ports and connectors: exam notes', $n$> **Exam focus:** Ports give **under 1 of the 100 questions**. The papers asked **which port takes a pen drive (USB)**. Learn **what each port connects**, **USB versions and speeds**, **video ports** and **the network jack (RJ-45)**.

## 1. Understand the topic
A **port** is a socket on the computer where a device's cable plugs in. A **connector** is the plug on the cable.

- **Serial** ports send bits one after another; **parallel** ports send several bits at once. Modern fast ports (USB, SATA, PCIe) are all serial.
- **Male** connectors have pins; **female** connectors have holes.
- **Hot-swappable** (hot-pluggable) ports can be plugged in while the computer is on: USB, HDMI, SATA (with support).

## 2. USB
**USB** = **Universal Serial Bus** (1996). One port type for pen drives, keyboards, mice, printers, phones and more; it also gives power.

| Version | Speed | Common name |
| --- | --- | --- |
| USB 1.1 | 12 Mbps | Full speed |
| **USB 2.0** | **480 Mbps** | High speed (black inside) |
| **USB 3.0** (3.2 Gen 1) | **5 Gbps** | SuperSpeed (**blue** inside) |
| USB 3.2 Gen 2 | 10 Gbps | |
| USB4 | 40 Gbps (USB4 v2: 80) | Uses the Type-C connector |

| Connector | Fact |
| --- | --- |
| **Type-A** | Flat rectangle on computers |
| Type-B | Square-ish; printers |
| Micro-USB | Older phones |
| **Type-C** | Small, **reversible**; phones and laptops; carries data, video and power (USB Power Delivery) |

- One USB host controller can support up to **127 devices** (with hubs).
- **Thunderbolt** (Intel and Apple) uses the Type-C shape at 40 Gbps or more.

## 3. Video and audio ports
| Port | Carries | Note |
| --- | --- | --- |
| **VGA**<small>Video Graphics Array</small> | **Analog video** | Blue, **15-pin** D-sub (3 rows); older monitors and projectors |
| **DVI**<small>Digital Visual Interface</small> | Digital (and sometimes analog) video | White; no audio |
| **HDMI**<small>High-Definition Multimedia Interface</small> | **Digital video + audio** | TVs, monitors, projectors |
| **DisplayPort** | Digital video + audio | Monitors; high refresh rates |
| **Audio 3.5 mm jacks** | Sound | **Green = speakers/headphones out**, **pink = microphone**, **blue = line in** |
| S/PDIF<small>Sony/Philips Digital Interface</small> | Digital audio | Optical (Toslink) or coaxial |

## 4. Network, storage and old ports
| Port | Connects | Note |
| --- | --- | --- |
| **RJ-45**<small>Registered Jack 45</small> | **Ethernet network cable** | 8 pins; LAN |
| **RJ-11**<small>Registered Jack 11</small> | **Telephone line**, DSL modem | 4 or 6 pins; smaller than RJ-45 |
| **SATA**<small>Serial Advanced Technology Attachment</small> | Hard disks, SSDs, DVD drives | 7-pin data; 15-pin power |
| eSATA | External SATA drives | |
| **PS/2**<small>Personal System/2</small> | Old keyboard (**purple**) and mouse (**green**) | 6-pin round |
| **Serial (COM)** | Old modems, devices | 9-pin male **DB-9** |
| **Parallel (LPT)** | Old printers | 25-pin female **DB-25** |
| Firewire (IEEE 1394) | Old video cameras | Apple |
| Card reader slot | SD cards | |

**Inside the PC (expansion slots)**
- **PCIe** (PCI Express) slots: x1, x4, **x16 (graphics cards)**.
- **M.2** slot for NVMe SSDs and Wi-Fi cards.
- Older: PCI, **AGP** (old graphics), ISA.

## 5. Wireless connections
| Type | Range and use |
| --- | --- |
| **Bluetooth** | About 10 m; earphones, mice; a **PAN** |
| **Wi-Fi** | Wireless LAN (IEEE 802.11) |
| **NFC**<small>Near Field Communication</small> | A few cm; tap-to-pay |
| **IrDA** (infrared) | Line of sight; old remotes and phones |

Try it: read the description and tap the port.

{{tool:portid}}

## 6. Asked in past papers
- A pen drive goes into the **USB** port. (VGA is for a monitor; RJ-45 is for a network cable.)

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **VGA vs HDMI** | Analog video only vs digital video and audio |
| **RJ-45 vs RJ-11** | Network (8 pins) vs telephone (4 or 6 pins) |
| **USB 2.0 vs 3.0** | 480 Mbps, black vs 5 Gbps, blue |
| **Type-A vs Type-C** | Flat, one way vs small, reversible |
| **Serial vs parallel port** | DB-9 male vs DB-25 female |
| **PS/2 purple vs green** | Keyboard vs mouse |
| **Green vs pink audio jack** | Speakers out vs microphone in |

> **Trap:** In USB, the **S** stands for **Serial**, not "System" or "Speed": Universal **Serial** Bus.

## 8. Memory aids
- **"VGA: old, blue, analog."**
- **"RJ-45 for the LAN, RJ-11 for the phone (11 is smaller)."**
- **"Pink for the mic (lips), green for the ears."**
- **"Purple keyboard, green mouse."**
- **"USB 3 is blue, USB 2 is black."**

## 9. One-minute revision
1. USB = Universal Serial Bus; hot-swappable; up to 127 devices.
2. USB 2.0 480 Mbps; 3.0 5 Gbps (blue); USB4 40 Gbps.
3. Type-C is reversible and carries power and video.
4. VGA analog 15-pin; HDMI digital video + audio.
5. RJ-45 Ethernet; RJ-11 telephone.
6. SATA for drives; PCIe x16 for graphics cards.
7. PS/2 purple keyboard, green mouse.
8. Serial DB-9; parallel DB-25 (old printers).
9. Audio: green out, pink mic, blue line in.
10. Bluetooth about 10 m; NFC a few cm.

## 10. Practice questions
**Q1 (Easy).** Into which port is a pen drive inserted?
- A) VGA  B) USB  C) RJ-45  D) PS/2
- **Answer: B.**

**Q2 (Easy).** What does USB stand for?
- A) Universal System Bus  B) Universal Serial Bus  C) Unified Storage Bus  D) Ultra Speed Bus
- **Answer: B.**

**Q3 (Easy).** Which port carries both digital video and audio to a TV?
- A) VGA  B) HDMI  C) PS/2  D) RJ-11
- **Answer: B.**

**Q4 (Medium).** An Ethernet LAN cable uses which connector?
- A) RJ-11  B) RJ-45  C) DB-9  D) BNC only
- **Answer: B.**

**Q5 (Medium).** What is the speed of USB 2.0?
- A) 12 Mbps  B) 480 Mbps  C) 5 Gbps  D) 10 Gbps
- **Answer: B.**

**Q6 (Medium).** Which USB connector can be plugged in either way up?
- A) Type-A  B) Type-B  C) Type-C  D) Micro-B
- **Answer: C.**

**Q7 (Medium).** A pink 3.5 mm jack is for:
- A) Speakers  B) Microphone  C) Line in  D) Network
- **Answer: B.**

**Q8 (Medium).** Which port carries only analog video?
- A) HDMI  B) DisplayPort  C) VGA  D) USB-C
- **Answer: C.**

**Q9 (Hard).** Old parallel printer ports used which connector?
- A) DB-9  B) DB-25  C) RJ-45  D) DIN-6
- **Answer: B.**

**Q10 (Hard).** Which slot is used for a modern graphics card?
- A) PCIe x16  B) PCIe x1  C) ISA  D) SATA
- **Answer: A.**

## Sources
- USB Implementers Forum: https://www.usb.org/
- HDMI Licensing Administrator: https://www.hdmi.org/
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('computer-hardware', 'power-smps-ups', 'Power supply, SMPS and UPS: exam notes', $n$> **Exam focus:** Power supply gives **under 1 of the 100 questions**. The papers asked **what the SMPS does (turns AC into DC voltages)**. Learn **SMPS output voltages and wire colours**, **online vs offline UPS**, **VA and watts** and **surge protection**.

## 1. Understand the topic
Mains power in India is **AC (alternating current) at 230 V, 50 Hz**. Computer chips need low, steady **DC (direct current)**. The **SMPS** inside the cabinet makes that DC; a **UPS** outside keeps power flowing during a cut.

```
 Mains 230 V AC ─▶ Stabiliser / Surge protector ─▶ UPS ─▶ SMPS ─▶ +12 V, +5 V, +3.3 V DC ─▶ motherboard, drives
```

## 2. SMPS
**SMPS** = **Switched Mode Power Supply**. It **converts AC into the DC voltages** a PC needs by switching very fast, so it is **small, light and efficient** compared with an old linear transformer supply.

| Output | Wire colour | Powers |
| --- | --- | --- |
| **+12 V** | **Yellow** | CPU (through the 4/8-pin EPS), graphics card, fans, drive motors |
| **+5 V** | **Red** | USB, older chips, drives |
| **+3.3 V** | **Orange** | RAM, chipset, M.2 |
| −12 V | Blue | Old serial ports |
| Ground | **Black** | Return path |
| **PS_ON** | **Green** | Turns the SMPS on when shorted to ground |
| Power Good | Grey | Tells the board power is stable |
| +5 V standby | Purple | Keeps wake-up features alive when "off" |

**Connectors**
| Connector | Goes to |
| --- | --- |
| **24-pin ATX** | Main motherboard power (older: 20-pin) |
| **4 or 8-pin EPS / ATX12V** | CPU power |
| **6 or 8-pin PCIe** (and 12V-2x6 / 12VHPWR) | Graphics card |
| **SATA power (15-pin)** | SSDs, hard disks, DVD drives |
| Molex (4-pin) | Old drives and fans |

- Rated in **watts** (450 W, 650 W). **80 PLUS** ratings (Bronze, Silver, Gold, Platinum, Titanium) show efficiency.
- **Paper-clip test**: joining the **green wire to a black wire** on the 24-pin plug starts an SMPS on the bench to check its fan.
- The SMPS fan also cools the cabinet. Never open an SMPS: its **capacitors hold a dangerous charge** after unplugging.

## 3. UPS
**UPS** = **Uninterruptible Power Supply**: gives **battery power during a cut**, so you can save work and shut down safely. Batteries are usually **sealed lead-acid (SMF), 12 V**.

| Type | How it works | Switch-over |
| --- | --- | --- |
| **Offline (standby)** | Mains goes straight to the PC; the inverter starts only when power fails | A few milliseconds (**transfer time**) |
| **Line-interactive** | Like offline, plus **AVR** (automatic voltage regulation) for low or high voltage | Short |
| **Online (double conversion)** | AC → DC (charges battery) → AC **all the time** | **Zero**: best protection, for servers and hospitals |

- UPS size is in **VA** (volt-amperes); **watts = VA × power factor** (a 600 VA UPS with power factor 0.6 gives about 360 W).
- **Backup time** depends on battery size and load.
- An **inverter** is for home backup over longer times; a UPS switches faster.

## 4. Other power devices and problems
| Device | Job |
| --- | --- |
| **Surge protector / spike buster** | Blocks sudden **voltage spikes** (lightning, switching) |
| **Voltage stabiliser** | Keeps voltage steady during low or high supply |
| **CVT** (constant voltage transformer) | Steady voltage for sensitive equipment |
| Earthing | Sends leakage current safely to the ground |

| Problem | Meaning |
| --- | --- |
| **Blackout** | Total power loss |
| **Brownout** (sag) | Voltage drops low for a while |
| **Spike / surge** | Sudden very high voltage |
| Noise | Electrical interference on the line |

Try it: match the SMPS wire colours, size a UPS for a lab desk, and name each power device.

{{tool:power}}

## 5. Asked in past papers
- The **SMPS** turns **AC into DC voltages**; a **UPS** gives power during a cut.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **SMPS vs UPS** | AC to DC inside the PC vs backup during a cut, outside |
| **Online vs offline UPS** | Always on the inverter, zero switch-over vs switches when power fails |
| **VA vs watts** | Apparent power vs real power (VA × power factor) |
| **Surge protector vs stabiliser** | Blocks spikes vs evens out low or high voltage |
| **Blackout vs brownout** | No power vs low voltage |
| **Yellow vs red wire** | +12 V vs +5 V |
| **24-pin vs 8-pin EPS** | Motherboard vs CPU |

> **Trap:** The SMPS does **not** store power. If the mains fails, a PC without a UPS shuts down at once.

## 7. Memory aids
- **"Yellow 12, Red 5, Orange 3.3, Black ground, Green go."**
- **"Online = always on the battery path; offline = waits for failure."**
- **"Watts = VA × PF."**

## 8. One-minute revision
1. India's mains: 230 V AC, 50 Hz.
2. SMPS = Switched Mode Power Supply: AC to DC.
3. Outputs +12 V (yellow), +5 V (red), +3.3 V (orange).
4. 24-pin ATX to motherboard; 8-pin EPS to CPU; SATA power to drives.
5. Green PS_ON + black ground starts an SMPS.
6. UPS = Uninterruptible Power Supply.
7. Online UPS: zero transfer time; offline: short switch-over.
8. UPS rated in VA; watts = VA × power factor.
9. Surge protector blocks spikes; stabiliser evens voltage.
10. Blackout = no power; brownout = low voltage.

## 9. Practice questions
**Q1 (Easy).** What does the SMPS in a computer do?
- A) Stores backup power  B) Turns AC into DC voltages  C) Cools the CPU  D) Boosts the internet
- **Answer: B.**

**Q2 (Easy).** What does UPS stand for?
- A) Universal Power System  B) Uninterruptible Power Supply  C) Unit Power Switch  D) Ultra Power Source
- **Answer: B.**

**Q3 (Easy).** Which wire colour carries +12 V in a PC power supply?
- A) Red  B) Orange  C) Yellow  D) Black
- **Answer: C.**

**Q4 (Medium).** Which UPS has zero switch-over time?
- A) Offline  B) Standby  C) Online (double conversion)  D) Line-interactive
- **Answer: C.**

**Q5 (Medium).** The main motherboard power connector has how many pins?
- A) 4  B) 8  C) 15  D) 24
- **Answer: D.**

**Q6 (Medium).** UPS capacity is usually given in:
- A) Hz  B) VA  C) rpm  D) dB
- **Answer: B.**

**Q7 (Medium).** A sudden very high voltage on the line is a:
- A) Brownout  B) Blackout  C) Spike or surge  D) Sag
- **Answer: C.**

**Q8 (Medium).** Which wire is joined to ground to switch on an SMPS for testing?
- A) Red  B) Green (PS_ON)  C) Yellow  D) Purple
- **Answer: B.**

**Q9 (Hard).** A 1000 VA UPS has a power factor of 0.6. About how many watts can it supply?
- A) 1000 W  B) 600 W  C) 1600 W  D) 400 W
- **Answer: B.** 1000 × 0.6.

**Q10 (Hard).** Which connector powers a SATA SSD?
- A) 4-pin Molex  B) 15-pin SATA power  C) 24-pin ATX  D) 6-pin PCIe
- **Answer: B.**

## Sources
- Intel ATX power supply design guide: https://www.intel.com/content/www/us/en/content-details/336521/atx-version-3-multi-rail-desktop-platform-power-supply-design-guide.html
- Bureau of Indian Standards (230 V, 50 Hz supply): https://www.bis.gov.in/
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('computer-hardware', 'preventive-maintenance', 'Preventive maintenance: exam notes', $n$> **Exam focus:** Preventive maintenance gives **under 1 of the 100 questions**. Learn **what preventive maintenance means**, **how to clean each part**, **software upkeep (updates, backups, disk tools)** and **the 3-2-1 backup rule**.

## 1. Understand the topic
**Preventive maintenance** is regular care done **before** a fault happens, so that the computer lasts longer, runs faster and loses no data. **Corrective (breakdown) maintenance** is repair **after** a fault.

| Preventive | Corrective |
| --- | --- |
| Planned, on a schedule | After a failure |
| Cleaning, updates, backups, checks | Replacing failed parts, recovering data |
| Less downtime and cost | More downtime and cost |

**Enemies of a computer:** **dust**, **heat**, moisture, **power problems** (spikes, cuts), **static**, **malware**, rough handling.

## 2. Hardware care
| Part | How to clean or care |
| --- | --- |
| Inside the cabinet | **Compressed air** or a blower; hold fans still while blowing; do it with power **unplugged** |
| CPU cooler<small>Central Processing Unit cooler</small> | Clean dust from fins; replace **thermal paste** every few years or if temperatures rise |
| Keyboard | Turn over and tap; compressed air; wipe keys with **isopropyl alcohol (IPA)** |
| Mouse | Wipe the sensor and feet |
| **Monitor screen** | **Lint-free (microfibre) cloth**, slightly damp; **never spray liquid directly** on the screen; no ammonia cleaners |
| Contacts (RAM, cards) | Clean gold contacts with IPA or a pencil eraser |
| Optical drive | Lens-cleaning disc |
| Printer | Clean heads (inkjet tool), remove paper dust, use proper paper |
| Cables | Check for cuts, loose plugs; tidy for airflow |

- Use **isopropyl alcohol**, not water or household cleaners, on electronics.
- Do not use a household **vacuum cleaner** inside a PC: it builds up static.
- Keep the PC off the floor, in a **cool, dry, dust-free** place with space around vents.
- Use a **UPS**, **surge protector** and proper **earthing**.

## 3. Software care
| Task | Tool (Windows) |
| --- | --- |
| **OS and driver updates** | Windows Update, Device Manager |
| **Antivirus updates and scans** | Windows Security (Defender) |
| Free disk space | **Disk Cleanup**, Storage Sense |
| **Defragment** an HDD (not SSD) | **Optimize Drives** (defrag) |
| Check disk errors | **chkdsk** (`chkdsk C: /f`), Error checking |
| Repair system files | **sfc /scannow** |
| Remove unused programs and start-up items | Settings → Apps; **Task Manager → Startup** |
| Restore points | **System Restore** |
| **Backups** | File History, Windows Backup, external drive, cloud |

## 4. Backups
| Type | Copies |
| --- | --- |
| **Full** | Everything, each time (slow, simplest to restore) |
| **Incremental** | Only what changed since the **last backup of any kind** (fastest; restore needs every piece) |
| **Differential** | Everything changed since the **last full backup** |

- **3-2-1 rule**: **3 copies** of data, on **2 different media**, with **1 copy off-site** (or in the cloud).
- Test that backups can actually be restored.

## 5. A simple maintenance schedule
| How often | Task |
| --- | --- |
| Daily | Shut down properly; save work; keep the antivirus on |
| Weekly | Antivirus scan; empty temporary files; back up work |
| Monthly | Updates; Disk Cleanup; check disk health |
| Every 3-6 months | Clean dust inside; check fans and cables |
| Yearly | Thermal paste check; replace UPS batteries when weak (often 2-3 years) |

Keep a **maintenance log** of what was done and when.

Try it: pick a backup type and a day the disk fails, and see which backups you must restore.

{{tool:maint}}

## 6. Asked in past papers
- No question so far has been only about maintenance.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **Preventive vs corrective** | Before a fault vs after a fault |
| **Incremental vs differential** | Since the last backup vs since the last full backup |
| **Disk Cleanup vs defrag** | Deletes junk files vs rearranges file pieces |
| **chkdsk vs sfc** | Disk errors vs Windows system files |
| **IPA vs water** | Safe for electronics, dries fast vs can short circuits |
| **HDD vs SSD upkeep** | Defrag helps vs never defrag (TRIM) |

> **Trap:** **Never spray cleaner directly on a monitor** or inside a PC. Spray the cloth, and only with power off.

## 8. Memory aids
- **"Prevent, don't repair."**
- **"3-2-1: three copies, two media, one away."**
- **"Dust, heat, water: the three enemies."**
- **"Incremental = since last any; Differential = since last full."**

## 9. One-minute revision
1. Preventive = before faults; corrective = after.
2. Enemies: dust, heat, moisture, power problems, static, malware.
3. Compressed air inside; power unplugged; hold fans.
4. Screens: microfibre cloth, no direct spray.
5. Isopropyl alcohol for contacts and keys.
6. Updates, antivirus, Disk Cleanup, defrag (HDD only).
7. chkdsk for disk errors; sfc /scannow for system files.
8. Full, incremental, differential backups.
9. 3-2-1 backup rule.
10. Keep a maintenance log.

## 10. Practice questions
**Q1 (Easy).** Maintenance done before a fault happens is called:
- A) Corrective  B) Preventive  C) Breakdown  D) Emergency
- **Answer: B.**

**Q2 (Easy).** What is best for cleaning dust inside a cabinet?
- A) Wet cloth  B) Compressed air  C) Household vacuum  D) Water spray
- **Answer: B.**

**Q3 (Easy).** Which liquid is used to clean electronic contacts?
- A) Water  B) Isopropyl alcohol  C) Petrol  D) Soap solution
- **Answer: B.**

**Q4 (Medium).** How should a monitor screen be cleaned?
- A) Spray cleaner directly  B) Microfibre cloth, slightly damp  C) Paper towel and ammonia  D) Sandpaper
- **Answer: B.**

**Q5 (Medium).** Which Windows command checks a disk for errors?
- A) ipconfig  B) chkdsk  C) ping  D) format
- **Answer: B.**

**Q6 (Medium).** Which backup copies only data changed since the last full backup?
- A) Full  B) Incremental  C) Differential  D) Mirror
- **Answer: C.**

**Q7 (Medium).** In the 3-2-1 rule, the "1" means:
- A) One full backup  B) One copy off-site  C) One hard disk  D) One day
- **Answer: B.**

**Q8 (Medium).** Which drive should not be defragmented?
- A) HDD  B) SSD  C) External HDD  D) Floppy
- **Answer: B.**

**Q9 (Hard).** Which command repairs damaged Windows system files?
- A) sfc /scannow  B) chkdsk /r  C) defrag C:  D) tracert
- **Answer: A.**

**Q10 (Hard).** Why is a household vacuum cleaner avoided inside a PC?
- A) It is too slow  B) It can build up static electricity  C) It removes thermal paste  D) It cools parts too much
- **Answer: B.**

## Sources
- Microsoft, Back up your Windows PC: https://support.microsoft.com/windows/back-up-your-windows-pc-87a81f8a-78fa-456e-b521-ac0560e32338
- CISA, data backup options: https://www.cisa.gov/resources-tools/resources/data-backup-options
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
    ('computer-hardware', 'safety-first-aid-ewaste', 'Safety, first aid and e-waste: exam notes', $n$> **Exam focus:** Safety gives **under 1 of the 100 questions**. The papers asked **why a technician wears an anti-static wrist strap (to protect parts from static)**. Learn **electrical safety**, **fire classes and extinguishers**, **first aid for shock and burns**, **ergonomics** and **e-waste rules**.

## 1. Understand the topic
A COPA lab mixes **electricity, heat, heavy equipment and chemicals**. Safety protects **people**, **equipment** and the **environment**.

| Hazard | Example |
| --- | --- |
| Electrical | Shock from mains, SMPS capacitors, CRT monitors |
| **ESD** (electrostatic discharge) | Static from the body kills chips |
| Fire | Overloaded sockets, short circuits, batteries |
| Physical | Lifting heavy UPS, sharp case edges, cables on the floor |
| Chemical | Toner dust, battery acid, cleaning solvents |
| Health | Bad posture, eye strain |

## 2. Electrical safety and ESD
- **Switch off and unplug** before opening a PC. Pressing the power button once after unplugging drains leftover charge.
- **Never open an SMPS or CRT monitor**: their **capacitors hold dangerous charge** long after unplugging.
- Use **earthed (3-pin)** sockets; do not overload extension boards.
- Do not touch electrical parts with **wet hands**; keep liquids away.
- Remove watches and rings when working inside equipment.
- **ESD**: a static spark of a few thousand volts can damage chips without you feeling it. Use an **anti-static wrist strap** clipped to bare metal, an **ESD mat**, and **anti-static bags**; hold boards by their edges.
- Low humidity (dry air) increases static.

## 3. Fire safety
| Class (Indian/European) | Fuel | Extinguisher |
| --- | --- | --- |
| **A** | Ordinary solids: paper, wood, cloth | Water, foam, ABC powder |
| **B** | Flammable liquids: petrol, oil | Foam, CO₂, dry powder |
| **C** | Flammable gases: LPG | Dry powder |
| D | Metals | Special dry powder |
| **Electrical** (Class C in the USA; "E" in some charts) | Live electrical equipment | **CO₂** or dry powder; **never water or foam** |
| K / F | Cooking oil | Wet chemical |

- **PASS** method: **Pull** the pin, **Aim** at the base of the fire, **Squeeze** the handle, **Sweep** side to side.
- First **cut the power** if it is safe. Fire service in India: **101**; national emergency number **112**.

## 4. First aid
| Situation | What to do |
| --- | --- |
| **Electric shock** | **Do not touch** the person while they are in contact; **switch off the supply** or push them away with a **dry non-conducting object** (wooden stick); check breathing; start **CPR** if needed; call **108** (ambulance) |
| **Burns** | Cool under **running water for 10-20 minutes**; do not apply ice, butter or toothpaste; cover with a clean cloth |
| Cuts | Press with a clean cloth to stop bleeding; clean; bandage |
| Fainting | Lay flat, raise the legs, loosen tight clothes, fresh air |
| Eye contact with chemicals | Rinse with clean water for 15 minutes |

- **CPR**: **30 chest compressions to 2 rescue breaths**, about 100-120 compressions a minute.
- Keep a **first-aid box** in every lab and know where it is.

## 5. Ergonomics (healthy computer use)
- Top of the monitor at or slightly below **eye level**, about **an arm's length** (50-70 cm) away.
- Feet flat, knees and elbows at about **90°**, wrists straight, back supported.
- **20-20-20 rule**: every 20 minutes, look at something 20 feet away for 20 seconds.
- Risks of poor posture: **RSI** (repetitive strain injury), **carpal tunnel syndrome**, back pain, **computer vision syndrome**.

## 6. E-waste
**E-waste** is discarded electrical and electronic equipment: old PCs, monitors, phones, batteries, cables.

- It contains **toxic substances**: **lead** (CRT glass, solder), **mercury** (old screens, lamps), **cadmium** (batteries), brominated flame retardants. It also contains valuable gold, copper and silver.
- **Never burn** or dump it with household rubbish; give it to an **authorised recycler** or collection centre.
- India's rules: **E-Waste (Management) Rules, 2022** (in force from 1 April 2023, replacing the 2016 rules), under the Environment Ministry and the **CPCB** (Central Pollution Control Board).
- **EPR** (**Extended Producer Responsibility**): makers must collect back and recycle their products.
- The **3 Rs**: **Reduce, Reuse, Recycle**. Wipe data before giving away a device.
- The **crossed-out wheelie bin** symbol means "do not throw in normal waste".
- India's first e-waste clinic was set up in **Bhopal** (2019).

Try it: choose the right extinguisher, put the electric-shock steps in order, and check what is safe.

{{tool:safety}}

## 7. Asked in past papers
- A technician wears an **anti-static wrist strap** **to protect parts from static**; the strap sends the charge to earth.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **Wrist strap vs rubber gloves** | Protects parts from static vs protects you from shock |
| **CO₂ vs water extinguisher** | Electrical fires vs paper and wood |
| **Class A vs B** | Solids vs liquids |
| **108 vs 101 vs 112** | Ambulance vs fire vs national emergency |
| **Burn: water vs ice** | Cool running water vs ice (harms skin) |
| **Reuse vs recycle** | Use again as it is vs break down into materials |
| **E-waste rules 2016 vs 2022** | Old rules vs current rules with EPR targets |

> **Trap:** In an electric shock, **pulling the person with bare hands** makes you a second victim. Cut the power or use a dry wooden stick first.

## 9. Memory aids
- **"PASS: Pull, Aim, Squeeze, Sweep."**
- **"Strap saves the chip, not you."**
- **"Water on wiring? Never."**
- **"Cool a burn for twenty."**
- **"Lead, Mercury, Cadmium: the toxic three of e-waste."**

## 10. One-minute revision
1. Unplug before opening; never open SMPS or CRT.
2. ESD: wrist strap, mat, anti-static bags.
3. Electrical fires: CO₂ or dry powder, never water.
4. PASS method for extinguishers.
5. Shock: cut power, use a dry stick, CPR, call 108.
6. Burns: cool running water 10-20 minutes.
7. CPR: 30 compressions to 2 breaths.
8. Ergonomics: eye level, arm's length, 20-20-20 rule.
9. E-waste: lead, mercury, cadmium; authorised recyclers.
10. E-Waste (Management) Rules 2022; EPR; 3 Rs.

## 11. Practice questions
**Q1 (Easy).** Why does a technician wear an anti-static wrist strap?
- A) For comfort  B) To protect parts from static  C) To measure voltage  D) To avoid cuts
- **Answer: B.**

**Q2 (Easy).** Which extinguisher is used on an electrical fire?
- A) Water  B) CO₂  C) Foam  D) Wet chemical
- **Answer: B.**

**Q3 (Easy).** What is the ambulance number in India?
- A) 100  B) 101  C) 108  D) 1930
- **Answer: C.**

**Q4 (Medium).** What is the first step when someone gets an electric shock?
- A) Pull them with your hands  B) Pour water on them  C) Switch off the supply or use a dry wooden stick  D) Give them a drink
- **Answer: C.**

**Q5 (Medium).** What does the S at the end of PASS stand for?
- A) Spray  B) Sweep  C) Stop  D) Shake
- **Answer: B.**

**Q6 (Medium).** How should a minor burn be treated first?
- A) Ice  B) Butter  C) Cool running water  D) Toothpaste
- **Answer: C.**

**Q7 (Medium).** Which toxic metal is found in old CRT glass and solder?
- A) Gold  B) Lead  C) Copper  D) Aluminium
- **Answer: B.**

**Q8 (Medium).** EPR in e-waste rules means:
- A) Electronic Product Recycling  B) Extended Producer Responsibility  C) Energy Power Reduction  D) E-waste Processing Rule
- **Answer: B.**

**Q9 (Hard).** In the 20-20-20 rule, how long should you look away?
- A) 20 minutes  B) 20 seconds  C) 2 minutes  D) 20 feet
- **Answer: B.** Every 20 minutes, look 20 feet away for 20 seconds.

**Q10 (Hard).** India's current e-waste rules are the:
- A) E-Waste Rules 2011  B) E-Waste (Management) Rules 2016  C) E-Waste (Management) Rules 2022  D) IT Act 2000
- **Answer: C.**

## Sources
- E-Waste (Management) Rules, 2022, Ministry of Environment, Forest and Climate Change: https://moef.gov.in/
- Central Pollution Control Board, e-waste: https://cpcb.nic.in/e-waste/
- DGT COPA CTS 3.0 (safety module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('computer-hardware', 'storage-devices', 'Storage devices: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** is on storage. The papers asked **NAND flash cell types** (**TLC stores 3 bits** per cell). Also learn **HDD parts**, **SSD types (SATA, NVMe, M.2)**, **CD/DVD/Blu-ray capacities** and **file systems**.

## 1. Understand the topic
**Secondary storage** keeps data permanently (**non-volatile**). It is slower than RAM but much larger and cheaper.

| Kind | How it stores | Examples |
| --- | --- | --- |
| **Magnetic** | Magnetised spots | Hard disk (HDD), magnetic tape, floppy (old) |
| **Optical** | Laser reads pits and lands | CD, DVD, Blu-ray |
| **Solid state (flash)** | Electric charge in NAND cells, no moving parts | SSD, pen drive, memory card |

- **Sequential access**: read in order (tape). **Direct/random access**: jump to any place (disk, SSD).

## 2. Hard disk drive (HDD)
```
 Platter (spinning disk) → divided into tracks (circles)
 Track → divided into sectors (usually 512 bytes or 4 KB)
 Same track on all platters → a cylinder
 Read/write head on an actuator arm floats over the surface
```

| Term | Meaning |
| --- | --- |
| **Platter** | Metal or glass disk with a magnetic coat |
| **Spindle speed** | 5400 or **7200 rpm** (desktops); 10,000-15,000 rpm (servers) |
| **Seek time** | Time to move the head to the track |
| **Rotational latency** | Time for the sector to come under the head |
| Access time | Seek time + latency |
| Interface | **SATA** today; **IDE/PATA** (40-pin ribbon cable) in old PCs |
| Form factor | 3.5-inch (desktop), 2.5-inch (laptop) |

- **Formatting**: low-level (tracks, sectors at the factory) and high-level (file system by the OS).
- **Fragmentation** scatters file parts; **defragmentation** puts them together (for HDDs only; not needed for SSDs).
- The first hard disk was **IBM 350 RAMAC (1956)**, about 5 MB.

## 3. Solid state drive (SSD) and flash
| Type | Fact |
| --- | --- |
| **SATA SSD**<small>Serial ATA Solid State Drive</small> | 2.5-inch, up to about **600 MB/s** |
| **NVMe SSD**<small>Non-Volatile Memory Express Solid State Drive</small> | Uses **PCIe** lanes; several **GB/s** |
| **M.2** | A small **form factor** (slot); can be SATA or NVMe |
| Pen drive | USB flash drive |
| SD, microSD card | Cameras, phones |

**NAND flash cells**
| Cell | Bits per cell | Speed and life |
| --- | --- | --- |
| **SLC**<small>Single-Level Cell</small> | **1** | Fastest, longest life, costliest |
| **MLC**<small>Multi-Level Cell</small> | **2** | |
| **TLC**<small>Triple-Level Cell</small> | **3** | Common in consumer SSDs |
| **QLC**<small>Quad-Level Cell</small> | **4** | Cheapest, slowest, shortest life |

- **TRIM** tells the SSD which blocks are free; **wear levelling** spreads writes evenly.
- SSD advantages: fast start-up, silent, shock-proof, less power. Drawbacks: costlier per GB, limited write cycles.

## 4. Optical discs
| Disc | Capacity | Laser |
| --- | --- | --- |
| **CD**<small>Compact Disc</small> | **700 MB** (80 minutes audio) | Infrared, 780 nm |
| **DVD**<small>Digital Versatile Disc</small> | **4.7 GB** single layer; 8.5 GB dual layer | Red, 650 nm |
| **Blu-ray** | **25 GB** single layer; 50 GB dual layer | **Blue-violet, 405 nm** |

- **ROM** = read only; **-R** = write once; **-RW** / RE = rewritable.
- Shorter laser wavelength → smaller pits → more data.

## 5. Other storage terms
| Term | Meaning |
| --- | --- |
| **RAID**<small>Redundant Array of Independent Disks</small> | Several disks working as one: RAID 0 (striping, speed), RAID 1 (mirroring, safety), RAID 5 (striping with parity) |
| **NAS** | Network Attached Storage: a file server on the network |
| **SAN** | Storage Area Network for data centres |
| Cloud storage | Google Drive, OneDrive, DigiLocker |
| Magnetic tape | Cheap long-term backup; sequential access |
| **File systems** | **FAT32** (max **4 GB per file**), **NTFS** (Windows), **exFAT** (pen drives), ext4 (Linux) |
| **Partition** | A logical part of a disk (C:, D:); MBR (up to 2 TB, 4 primary) or **GPT** (larger disks, with UEFI) |

Try it: name the storage, compare the drives, and put the discs in order of capacity.

{{tool:storage}}

## 6. Asked in past papers
- **TLC** NAND flash stores **three bits** in each cell (SLC 1, MLC 2, TLC 3, QLC 4).

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **HDD vs SSD** | Spinning platters vs flash chips, no moving parts |
| **SATA SSD vs NVMe** | About 600 MB/s vs several GB/s over PCIe |
| **M.2 vs NVMe** | A slot shape vs a protocol |
| **Track vs sector** | Circle vs a slice of the circle |
| **Seek time vs latency** | Moving the head vs waiting for the spin |
| **CD vs DVD vs Blu-ray** | 700 MB vs 4.7 GB vs 25 GB |
| **SLC vs QLC** | 1 bit, fastest, longest life vs 4 bits, cheapest |
| **RAID 0 vs RAID 1** | Speed (no safety) vs a mirror copy |
| **FAT32 vs NTFS** | 4 GB file limit vs large files and permissions |

> **Trap:** Do **not** defragment an SSD. It gives no speed gain and uses up its write life.

## 8. Memory aids
- **"S-M-T-Q = 1-2-3-4"**: Single, Multi, Triple, Quad bits per cell.
- **"CD 7, DVD 4.7, Blu 25"** (700 MB, 4.7 GB, 25 GB).
- **"Blue is short, so Blu-ray holds more."**
- **"RAID 1 = 1 copy more (mirror)."**

## 9. One-minute revision
1. Magnetic (HDD, tape), optical (CD, DVD), solid state (SSD, pen drive).
2. HDD: platters, tracks, sectors, cylinders, heads; 7200 rpm.
3. Access time = seek time + rotational latency.
4. SSD: no moving parts; SATA (600 MB/s) or NVMe (PCIe).
5. SLC 1, MLC 2, TLC 3, QLC 4 bits per cell.
6. CD 700 MB; DVD 4.7 GB; Blu-ray 25 GB (405 nm blue laser).
7. R = write once; RW = rewritable.
8. RAID 0 striping; RAID 1 mirroring.
9. FAT32 max 4 GB file; NTFS for Windows.
10. Tape: sequential, cheap backup.

## 10. Practice questions
**Q1 (Easy).** Which storage device has no moving parts?
- A) HDD  B) SSD  C) DVD drive  D) Tape drive
- **Answer: B.**

**Q2 (Easy).** What is the usual capacity of a single-layer DVD?
- A) 700 MB  B) 4.7 GB  C) 25 GB  D) 1.44 MB
- **Answer: B.**

**Q3 (Easy).** Which storage gives only sequential access?
- A) SSD  B) Hard disk  C) Magnetic tape  D) Pen drive
- **Answer: C.**

**Q4 (Medium).** Which type of NAND flash stores three bits in each cell?
- A) SLC  B) MLC  C) TLC  D) QLC
- **Answer: C.**

**Q5 (Medium).** Concentric circles on a hard disk platter are called:
- A) Sectors  B) Tracks  C) Clusters  D) Cylinders
- **Answer: B.**

**Q6 (Medium).** Which laser colour does Blu-ray use?
- A) Red  B) Infrared  C) Blue-violet  D) Green
- **Answer: C.**

**Q7 (Medium).** What is the largest single file that FAT32 can hold?
- A) 2 GB  B) 4 GB  C) 16 GB  D) No limit
- **Answer: B.**

**Q8 (Medium).** NVMe SSDs connect through:
- A) IDE  B) PCIe  C) VGA  D) PS/2
- **Answer: B.**

**Q9 (Hard).** RAID 1 is also called:
- A) Striping  B) Mirroring  C) Parity  D) Spanning
- **Answer: B.**

**Q10 (Hard).** Access time of a hard disk is:
- A) Seek time + rotational latency  B) Only seek time  C) Spindle speed × tracks  D) Transfer rate ÷ sectors
- **Answer: A.**

## Sources
- SNIA, solid state storage basics: https://www.snia.org/education/what-is-flash-memory
- Blu-ray Disc Association, format specifications: https://blu-raydisc.info/
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('computer-hardware', 'tools-lab-equipment', 'Tools and lab equipment: exam notes', $n$> **Exam focus:** Tools give **under 1 of the 100 questions**. Learn **which tool does which job**, **how to use a multimeter** (voltage, continuity, resistance), and **the safety tools** of a hardware lab.

## 1. Understand the topic
A computer hardware lab needs tools to **open, fit, test and repair** PCs and networks, and equipment to keep people and parts **safe**.

## 2. Hand tools
| Tool | Job |
| --- | --- |
| **Phillips (+) screwdriver** | Most PC screws (No. 1 and No. 2 sizes) |
| Flat (−) screwdriver | Slotted screws, prying gently |
| Torx (star) screwdriver | Laptops, hard disks |
| **Precision screwdriver set** | Small screws in laptops and phones |
| **Nut driver** | Hex nuts and standoffs |
| **Tweezers** | Picking up small screws and jumpers |
| **Part retriever** (3-prong pick-up tool) | Grabs screws dropped inside the case |
| **Needle-nose pliers** | Holding and bending small parts |
| **Wire cutter / stripper** | Cutting and removing cable insulation |
| **Spudger / plastic pry tool** | Opening laptop and phone cases without scratches |
| Flashlight (torch) | Seeing inside the cabinet |
| Cable ties | Tidy cables |

## 3. Testing equipment
| Tool | Job |
| --- | --- |
| **Multimeter** (digital: DMM) | Measures **voltage (V)**, **current (A)** and **resistance (Ω)**; checks **continuity** (beeps when a wire is unbroken) |
| **PSU tester**<small>Power Supply Unit tester</small> | Checks the SMPS output voltages quickly |
| **POST card** (diagnostic card) | Shows POST codes when a PC will not start |
| **Loopback plug** | Tests a port by sending its output back to its input (network, serial) |
| **LAN cable tester**<small>Local Area Network cable tester</small> | Checks the 8 wires of a network cable (lights 1-8) |
| **Tone generator and probe** (fox and hound) | Traces a cable through walls or a bundle |
| Wi-Fi analyser | Finds signal strength and crowded channels |
| Thermal camera / temperature probe | Finds hot spots |

**Using a multimeter**
- **Black lead** in **COM**; **red lead** in **VΩ** (or the A socket for current).
- Choose **DC volts** (V with a straight line) for PC supplies; **AC volts** (V~) for mains.
- **Voltage** is measured **across** (parallel); **current** is measured **in series**.
- **Resistance and continuity** are checked **with power off**.
- Start on a **higher range** if the meter is not auto-ranging.

## 4. Network tools
| Tool | Job |
| --- | --- |
| **Crimping tool** | Fixes **RJ-45** (and RJ-11) plugs on cables |
| **Punch-down tool** | Presses wires into patch panels and keystone jacks |
| **Cable stripper** | Removes outer insulation without cutting wires |
| Cable tester | Checks wiring order and breaks |
| Fibre splicer | Joins optical fibres (in big networks) |

## 5. Soldering and safety equipment
| Item | Job |
| --- | --- |
| **Soldering iron** (25-60 W) | Joins components with **solder** (tin-lead or lead-free) |
| **Desoldering pump / wick** | Removes solder |
| Flux | Helps solder flow |
| **Anti-static wrist strap** | Grounds the technician to stop **ESD** |
| **Anti-static (ESD) mat** | Safe work surface |
| **Anti-static bags** | Store boards and RAM |
| Safety goggles, gloves | Protect eyes and hands |
| **Fire extinguisher (CO₂ or Class C)** | Electrical fires; **never water** |
| First-aid box | Cuts and burns |

## 6. Software tools
- **Diagnostic tools**: Windows Memory Diagnostic, chkdsk, **Device Manager**, Event Viewer.
- **Bootable USB** with OS installers and recovery tools.
- **Benchmark and monitoring**: CPU-Z, HWMonitor (temperatures and voltages).

Try it: set the multimeter dial and touch the probes on different things, then name the tool for each job.

{{tool:tools}}

## 7. Asked in past papers
- No question so far has been only about tools. The anti-static strap appears under safety.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **Crimper vs punch-down tool** | RJ-45 plugs vs patch panels |
| **Multimeter vs PSU tester** | Measures any circuit vs only SMPS outputs |
| **Cable tester vs tone probe** | Checks wiring vs finds where a cable runs |
| **Loopback plug vs POST card** | Tests a port vs shows start-up codes |
| **Voltage vs current measuring** | Across (parallel) vs in series |
| **Wrist strap vs ESD mat** | Grounds the person vs grounds the work surface |
| **CO₂ vs water extinguisher** | Safe on electrical fires vs dangerous |

> **Trap:** Never measure **resistance or continuity on a powered circuit**. Switch off and unplug first, or the meter (and the circuit) can be damaged.

## 9. Memory aids
- **"Black to COM, Red to the reading."**
- **"Volts across, Amps along (in series)."**
- **"Crimp the plug, punch the panel."**
- **"Fox (tone) and hound (probe) find the cable."**

## 10. One-minute revision
1. Phillips screwdriver for most PC screws; Torx for laptops and disks.
2. Part retriever for dropped screws; spudger for opening cases.
3. Multimeter: volts, amps, ohms, continuity.
4. Black lead in COM; red in VΩ.
5. DC volts for PCs; AC volts for mains.
6. Resistance and continuity with power off.
7. Crimper for RJ-45; punch-down for patch panels.
8. Loopback plug tests ports; POST card shows codes.
9. ESD strap, mat and bags protect parts.
10. CO₂ extinguisher for electrical fires, never water.

## 11. Practice questions
**Q1 (Easy).** Which screwdriver fits most screws in a desktop PC?
- A) Flat  B) Phillips  C) Torx  D) Allen
- **Answer: B.**

**Q2 (Easy).** Which instrument measures voltage, current and resistance?
- A) Thermometer  B) Multimeter  C) Barometer  D) Oscilloscope only
- **Answer: B.**

**Q3 (Easy).** Which tool fixes an RJ-45 plug to a cable?
- A) Crimping tool  B) Soldering iron  C) Tweezers  D) Nut driver
- **Answer: A.**

**Q4 (Medium).** Which tool picks up a screw dropped inside a cabinet?
- A) Spudger  B) Part retriever  C) Punch-down tool  D) Multimeter
- **Answer: B.**

**Q5 (Medium).** Which multimeter setting checks whether a wire is unbroken?
- A) AC volts  B) Continuity  C) Current  D) Frequency
- **Answer: B.**

**Q6 (Medium).** Which device tests a port by sending its signal back to it?
- A) Loopback plug  B) POST card  C) Tone probe  D) PSU tester
- **Answer: A.**

**Q7 (Medium).** Which tool presses network wires into a patch panel?
- A) Crimper  B) Punch-down tool  C) Wire stripper  D) Pliers
- **Answer: B.**

**Q8 (Medium).** Which fire extinguisher is used on electrical fires?
- A) Water  B) CO₂  C) Foam only  D) Sand bucket only
- **Answer: B.**

**Q9 (Hard).** How is current measured with a multimeter?
- A) Across the load  B) In series with the load  C) With power off  D) On the resistance setting
- **Answer: B.**

**Q10 (Hard).** Which tool helps find one cable among many in a wall?
- A) Loopback plug  B) Tone generator and probe  C) PSU tester  D) Crimper
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, list of tools and equipment: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Fluke, how to use a digital multimeter: https://www.fluke.com/en-in/learn/blog/digital-multimeters/how-to-use-a-digital-multimeter$n$),
    ('computer-hardware', 'troubleshooting', 'Troubleshooting: exam notes', $n$> **Exam focus:** Troubleshooting gives **under 1 of the 100 questions**. The papers asked that troubleshooting is **iterative** (the steps repeat until the fault is gone). Learn **the six-step method**, **common symptoms and causes**, and **Windows tools for fixing problems**.

## 1. Understand the topic
**Troubleshooting** is a step-by-step way to **find the cause of a fault and fix it**. Good technicians do not guess: they test one idea at a time.

**The six-step method (CompTIA model)**
1. **Identify the problem**: ask the user, note error messages, ask "what changed?", back up data.
2. **Establish a theory** of probable cause (start with the **simple and obvious**).
3. **Test the theory**: if it is wrong, form a **new theory** and test again.
4. **Plan and carry out** the fix.
5. **Verify** the whole system works, and take steps to **prevent** it happening again.
6. **Document** the problem, the cause and the fix.

- The process is **iterative**: test, check the result, try the next cause, until it is solved.
- Work **from the simple to the complex**: power cable before motherboard.
- **Change one thing at a time**, so you know what fixed it.
- **Swap test**: replace a doubtful part with a known good one.

## 2. Start-up problems
| Symptom | Likely cause | Check or fix |
| --- | --- | --- |
| **Dead: no lights, no fan** | No power | Plug, socket, SMPS switch, power cable, SMPS itself (paper-clip or PSU tester), front panel switch wires |
| Fans spin, **no display**, no beep | RAM, CPU, graphics, monitor | Reseat RAM; check monitor cable and input; try one RAM stick |
| **Beep codes** | POST found a fault | Look up the board's code (long repeated beeps = RAM) |
| "**No boot device**" / "Operating system not found" | Wrong boot order, failed drive, loose cable | BIOS boot order, SATA cables, drive health |
| Date and time reset | **CMOS battery** weak | Replace the CR2032 |
| Restarts or shuts down by itself | **Overheating**, weak SMPS, malware | Clean dust, check fans and thermal paste, test the SMPS |
| **Blue screen (BSOD)** | Driver or RAM fault, bad update | Note the stop code; update or roll back drivers; Windows Memory Diagnostic |

## 3. Performance and device problems
| Symptom | Likely cause | Check or fix |
| --- | --- | --- |
| **Slow computer** | Too many start-up programs, low RAM, full disk, malware | Task Manager → Startup; Disk Cleanup; antivirus scan; add RAM; move to SSD |
| Freezing | Heat, RAM, failing disk | Temperatures; memory test; chkdsk |
| **Clicking noise** from an HDD | Failing hard disk | **Back up at once** and replace |
| Device not working | Missing or wrong **driver** | **Device Manager** (a yellow ! means a driver problem) |
| No sound | Muted, wrong output device, driver | Volume mixer; playback device; driver |
| Printer not printing | Offline, paper jam, stuck queue | Restart the **print spooler**; clear the queue; check cables |
| Keyboard types wrong characters | Wrong language layout, Num Lock | Language settings; toggle keys |
| Display flickers | Loose cable, wrong refresh rate | Reseat cable; set refresh rate |

## 4. Network problems
| Symptom | Check |
| --- | --- |
| No internet | Cable and link lights; Wi-Fi on? **Restart the modem/router** |
| IP starts with **169.254** | No DHCP address (APIPA): router or cable problem; `ipconfig /release` and `/renew` |
| Sites by IP work but not by name | **DNS** problem; `ipconfig /flushdns`; try another DNS |
| Testing steps | **`ping 127.0.0.1`** (own network stack) → ping the gateway → ping a website; **`tracert`** shows where it stops |

## 5. Windows tools
| Tool | Use |
| --- | --- |
| **Task Manager** (Ctrl + Shift + Esc) | End frozen programs; CPU, memory, disk use; start-up apps |
| **Device Manager** | Drivers: update, roll back, disable |
| **Event Viewer** | Logs of errors and warnings |
| **Safe Mode** | Starts with minimum drivers, to remove bad software or drivers |
| **System Restore** | Returns system settings to an earlier restore point (files stay) |
| **System File Checker** (`sfc /scannow`) | Repairs Windows files |
| **chkdsk** | Finds and fixes disk errors |
| Windows Memory Diagnostic | Tests RAM |
| msconfig | Start-up and boot options |
| Reset this PC | Reinstalls Windows (keep or remove files) |

Try it: read the symptom and tap the likely cause.

{{tool:fix}}

## 6. Asked in past papers
- Repeating the same steps until the fault is gone makes troubleshooting **iterative**.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **Identify vs establish a theory** | Gather facts vs guess the likely cause |
| **Verify vs document** | Check it works vs write it down (last step) |
| **Safe Mode vs System Restore** | Minimal start-up vs go back to a restore point |
| **Device Manager vs Task Manager** | Drivers and hardware vs running programs |
| **chkdsk vs sfc** | Disk errors vs system files |
| **169.254 address vs DNS problem** | No DHCP address vs names not resolving |
| **No power vs no display** | Nothing lights up vs fans spin but the screen stays blank |

> **Trap:** The **last** step of troubleshooting is **documenting** the problem and the fix, not just "verifying".

## 8. Memory aids
- **"I Explore Tests, Plan, Verify, Document"**: Identify, Establish, Test, Plan, Verify, Document.
- **"Simple first: is it plugged in?"**
- **"One change at a time."**
- **"169.254 = I could not find the router."**

## 9. One-minute revision
1. Six steps: identify, theory, test, plan and fix, verify, document.
2. Troubleshooting is iterative; go simple to complex.
3. Change one thing at a time; swap with known good parts.
4. Dead PC: check power first; SMPS test.
5. No display: reseat RAM, check monitor cable.
6. Date reset: CMOS battery.
7. Random shutdowns: overheating or weak SMPS.
8. Yellow ! in Device Manager = driver problem.
9. 169.254 = no DHCP; ping 127.0.0.1 tests your own stack.
10. Safe Mode, System Restore, sfc, chkdsk, Event Viewer.

## 10. Practice questions
**Q1 (Easy).** Troubleshooting steps are repeated until the fault is gone. This process is:
- A) Linear  B) Iterative  C) Random  D) Recursive
- **Answer: B.**

**Q2 (Easy).** What is the first step of troubleshooting?
- A) Replace the motherboard  B) Identify the problem  C) Document the fix  D) Reinstall Windows
- **Answer: B.**

**Q3 (Easy).** A PC shows no lights and no fan when switched on. What is checked first?
- A) RAM  B) Power cable and socket  C) Graphics driver  D) Antivirus
- **Answer: B.**

**Q4 (Medium).** What is the last step of the troubleshooting method?
- A) Test the theory  B) Verify  C) Document  D) Identify
- **Answer: C.**

**Q5 (Medium).** A yellow exclamation mark in Device Manager usually means:
- A) Virus  B) Driver problem  C) Full disk  D) Overheating
- **Answer: B.**

**Q6 (Medium).** The PC's date and time reset at every start. What is the likely cause?
- A) SMPS  B) CMOS battery  C) Hard disk  D) Keyboard
- **Answer: B.**

**Q7 (Medium).** A computer's IP address starts with 169.254. What does it mean?
- A) It has internet  B) It did not get an address from DHCP  C) DNS works  D) It is a server
- **Answer: B.**

**Q8 (Medium).** Which mode starts Windows with only the basic drivers?
- A) Sleep  B) Safe Mode  C) Hibernate  D) Tablet mode
- **Answer: B.**

**Q9 (Hard).** A hard disk makes a clicking sound. What should be done first?
- A) Defragment it  B) Back up the data at once  C) Format it  D) Ignore it
- **Answer: B.**

**Q10 (Hard).** Which command tests the computer's own network software?
- A) ping 127.0.0.1  B) ipconfig /flushdns  C) tracert 8.8.8.8  D) chkdsk
- **Answer: A.**

## Sources
- CompTIA A+ troubleshooting methodology: https://www.comptia.org/certifications/a
- Microsoft, Windows troubleshooting: https://support.microsoft.com/windows
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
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
| **43A** | A company **fails to protect sensitive personal data** | Compensation (the DPDP Act 2023 removes 43A once its data-protection rules take full effect) |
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
| NCIIPC<small>National Critical Information Infrastructure Protection Centre</small> | Protects critical information infrastructure (power, banking) |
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
| **SQL injection**<small>Structured Query Language injection</small> | Typing database commands into a website form to read or change its data |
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
    ('ecommerce', 'basics', 'E-commerce: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** is on e-commerce and digital payments. Expect **types of e-commerce (B2B, B2C, C2C...)**, **payment methods (UPI, NEFT, RTGS, IMPS)**, **who runs UPI (NPCI)**, **ONDC and GeM**, and **online safety terms**.

## 1. Understand the topic
**E-commerce** (electronic commerce) is **buying and selling goods and services over the internet**. **E-business** is wider: it also covers running the business online (supply chain, customer service).

| Advantages | Disadvantages |
| --- | --- |
| Open **24 × 7**, reaches anywhere | No touch or trial before buying |
| Lower costs, no shop rent | Fraud and privacy risks |
| Easy price comparison | Needs internet and digital skills |
| Wide choice, home delivery | Delivery delays, returns |

## 2. Types of e-commerce
| Model | Full form | Example |
| --- | --- | --- |
| **B2B** | Business to Business | **IndiaMART**, Udaan; a factory buying parts |
| **B2C** | Business to Consumer | **Amazon**, Flipkart, Nykaa |
| **C2C** | Consumer to Consumer | **OLX**, Quikr, eBay |
| **C2B** | Consumer to Business | A freelancer selling work to a company; a photographer selling to stock sites |
| **B2G** | Business to Government | Companies selling on **GeM** |
| **G2C** | Government to Citizen | Paying taxes, booking IRCTC tickets, DigiLocker |
| G2B | Government to Business | GST portal |

**Other terms**
| Term | Meaning |
| --- | --- |
| **M-commerce** | Commerce on **mobile** phones (apps, UPI) |
| **Marketplace model** | A platform where many sellers sell (Amazon, Flipkart) |
| Inventory model | The company owns and sells its own stock |
| **Dropshipping** | The seller never holds stock; the maker ships directly |
| **D2C** | Direct to Consumer brands selling on their own sites |
| Social commerce | Selling through social media (WhatsApp, Instagram) |
| Quick commerce | 10-minute grocery delivery (Blinkit, Zepto) |
| **COD** | Cash on Delivery |
| Shopping cart, checkout | Basket of items; final payment step |

## 3. Digital payments in India
| Method | Key facts |
| --- | --- |
| **UPI** (Unified Payments Interface) | Launched **2016** by **NPCI**; instant, 24 × 7 bank-to-bank transfer using a **UPI ID (VPA)** like `name@bank` and a **UPI PIN**; apps: BHIM, PhonePe, Google Pay, Paytm |
| **IMPS** | Immediate Payment Service (NPCI, 2010): instant, 24 × 7 |
| **NEFT** | National Electronic Funds Transfer (RBI): **in half-hourly batches**, **24 × 7 since December 2019**, no minimum amount |
| **RTGS** | Real Time Gross Settlement (RBI): **one by one, in real time**, for **₹2 lakh and above** |
| **RuPay** | India's own card network (NPCI, 2012) |
| **AePS** | Aadhaar Enabled Payment System: cash and payments using Aadhaar and fingerprint |
| **BBPS** | Bharat Bill Payment System for bills |
| **e-RUPI** | Prepaid digital voucher for a set purpose (2021) |
| **Digital Rupee (e₹)** | RBI's central bank digital currency (pilot 2022) |
| Wallets | Paytm Wallet, Amazon Pay (prepaid balance) |
| Net banking, cards | Debit, credit; card networks Visa, Mastercard, RuPay |

- **NPCI** = **National Payments Corporation of India** (set up **2008**, Mumbai) runs UPI, IMPS, RuPay, AePS, BHIM and **FASTag (NETC)**.
- **BHIM** = Bharat Interface for Money (2016).
- **IFSC** is the 11-character code of a bank branch, needed for NEFT and RTGS.
- A **payment gateway** (Razorpay, PayU, CCAvenue) links a website to banks and cards.

**How an online order is processed:** customer places the order → payment is **authorised** (the bank checks and holds the amount) → seller confirms and packs → shipped with a **tracking number** → delivered → payment is **settled** (money actually moves to the seller, usually a day or more later).

| Term | Means |
| --- | --- |
| **Authorisation** | The bank approves and blocks the amount on the card |
| **Settlement** | The blocked money is actually transferred to the seller |
| **Refund** | The **seller** returns the money (e.g. after a return) |
| **Chargeback** | The **customer's bank** reverses the payment after a dispute |

## 4. Government platforms
| Platform | Job |
| --- | --- |
| **ONDC** (Open Network for Digital Commerce) | Government-backed **open network** so any buyer app can buy from any seller app (2022) |
| **GeM** (Government e-Marketplace) | Online buying by **government departments** (2016) |
| GST portal<small>Goods and Services Tax portal</small> | Tax returns and invoices |
| **IRCTC**<small>Indian Railway Catering and Tourism Corporation</small> | Railway tickets (one of India's biggest e-commerce sites) |

## 5. Security and law
- **HTTPS** and the **padlock** show an encrypted connection (**SSL/TLS** certificate).
- **OTP** (one-time password) and **two-factor authentication** add safety.
- Cards follow **PCI DSS** security rules; card details are **tokenised** in India (from October 2022).
- **Phishing**: fake sites or messages that steal details. **Never share OTP, PIN or CVV**; UPI PIN is needed only to **pay**, never to **receive** money.
- Report fraud: helpline **1930** or **cybercrime.gov.in**.
- Laws: **IT Act 2000** (legal electronic contracts), **Consumer Protection (E-Commerce) Rules, 2020**, DPDP Act 2023.

## 6. Asked in past papers
- No e-commerce question so far; it is in the CTS 3.0 syllabus, and digital payment facts often appear in general awareness.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **B2C vs C2C** | Company sells to you (Amazon) vs people sell to each other (OLX) |
| **B2B vs B2G** | Business buyers vs government buyers (GeM) |
| **NEFT vs RTGS** | Half-hourly batches, any amount vs real time, ₹2 lakh and above |
| **UPI vs IMPS** | UPI ID, apps vs account number and IFSC |
| **NPCI vs RBI** | Runs UPI, RuPay, IMPS vs runs NEFT, RTGS and regulates |
| **ONDC vs GeM** | Open network for everyone vs government buying |
| **E-commerce vs e-business** | Buying and selling online vs all business processes online |
| **Wallet vs UPI** | Prepaid balance vs direct from the bank account |

> **Trap:** You **never** need to enter your UPI PIN to **receive** money. A request asking for your PIN to "receive" a payment is fraud.

## 8. Memory aids
- **"B2C = Big shop to Customer; C2C = Citizen to Citizen."**
- **"RTGS = Real Time, Gross, Serious amounts (₹2 lakh+)."**
- **"NPCI runs the UPI family: UPI, IMPS, RuPay, BHIM, FASTag."**
- **"Share nothing: no OTP, no PIN, no CVV."**

## 9. One-minute revision
1. E-commerce = buying and selling online.
2. B2B (IndiaMART), B2C (Amazon), C2C (OLX), B2G (GeM), G2C (IRCTC).
3. M-commerce on mobiles; COD = cash on delivery.
4. UPI: NPCI, 2016, UPI ID and PIN; BHIM app.
5. NEFT batches, 24 × 7 since 2019; RTGS real time, ₹2 lakh minimum.
6. IMPS instant 24 × 7; RuPay is India's card network.
7. NPCI set up in 2008; runs UPI, IMPS, RuPay, AePS, FASTag.
8. ONDC: open network; GeM: government buying.
9. HTTPS padlock, OTP, tokenisation keep payments safe.
10. Fraud helpline 1930.

## 10. Practice questions
**Q1 (Easy).** Selling an old phone to another person on OLX is:
- A) B2B  B) B2C  C) C2C  D) G2C
- **Answer: C.**

**Q2 (Easy).** Which organisation runs UPI?
- A) RBI  B) SBI  C) NPCI  D) SEBI
- **Answer: C.**

**Q3 (Easy).** Buying a book from Amazon is which model?
- A) B2C  B) C2C  C) B2B  D) C2B
- **Answer: A.**

**Q4 (Medium).** What is the minimum amount for an RTGS transfer?
- A) ₹1  B) ₹50,000  C) ₹2 lakh  D) ₹10 lakh
- **Answer: C.**

**Q5 (Medium).** Which system settles transfers in half-hourly batches?
- A) RTGS  B) NEFT  C) UPI  D) IMPS
- **Answer: B.**

**Q6 (Medium).** Government departments buy goods online through:
- A) ONDC  B) GeM  C) IRCTC  D) BHIM
- **Answer: B.**

**Q7 (Medium).** In which year was UPI launched?
- A) 2010  B) 2014  C) 2016  D) 2019
- **Answer: C.**

**Q8 (Medium).** Buying through mobile phone apps is called:
- A) E-business  B) M-commerce  C) Dropshipping  D) Barter
- **Answer: B.**

**Q9 (Hard).** India's own card payment network is:
- A) Visa  B) RuPay  C) Mastercard  D) Maestro
- **Answer: B.**

**Q10 (Hard).** What is ONDC?
- A) A bank  B) An open network for digital commerce  C) A credit card  D) A tax portal
- **Answer: B.**

## Sources
- NPCI, UPI product overview: https://www.npci.org.in/what-we-do/upi/product-overview
- RBI, NEFT and RTGS FAQs: https://www.rbi.org.in/Scripts/FAQView.aspx?Id=60
- ONDC: https://ondc.org/
- DGT COPA CTS 3.0 (e-commerce module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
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
| GST<small>Goods and Services Tax</small> | Started **1 July 2017** (101st Amendment) |
| Demonetisation of ₹500 and ₹1000 notes | 8 November 2016 |
| UPI<small>Unified Payments Interface</small> | Launched 2016 by NPCI |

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
| Districts / divisions | **55 / 10** (2024) |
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
3. Second largest state by area; 55 districts (2024).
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
**Static vs dynamic pages:** a **static** page is the same for every visitor (plain HTML files); a **dynamic** page is built by the server each time (PHP, a database), so it can change per user.

**Ways to build a site:**
- **WYSIWYG editors** ("What You See Is What You Get"): design on screen and the code is written for you, e.g. **Adobe Dreamweaver**, **KompoZer**.
- **CMS** (Content Management System): add and edit pages from a browser without coding, e.g. **WordPress** (most used), **Joomla**, **Drupal**.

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
    ('java', 'basics', 'Java basics: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** is on Java basics. The papers asked **which variable names are valid** (`total_marks`) and **compiler vs interpreter** (a compiler changes the whole program before it runs). Also learn **JDK, JRE, JVM**, **bytecode**, **data types and their sizes** and **the main method**.

## 1. Understand the topic
**Java** is a **high-level, object-oriented** language.

- Created by **James Gosling** at **Sun Microsystems**; released in **1995**. First named **Oak**. Owned by **Oracle** since 2010.
- Motto: **"Write Once, Run Anywhere" (WORA)**: compiled Java runs on any machine that has a JVM. This is **platform independence**.
- Used for Android apps, banking and enterprise software, web servers.
- Source files end in **.java**; compiled files end in **.class**.

## 2. Compiler, interpreter and the JVM
| Translator | How it works | Examples |
| --- | --- | --- |
| **Compiler** | Changes the **whole source code** into machine code **before** it runs; lists all errors together | C, C++ |
| **Interpreter** | Translates and runs **line by line**; stops at the first error | Python, JavaScript |
| **Assembler** | Changes **assembly** language into machine code | |

**Java uses both:**
```
 Hello.java ──javac (compiler)──▶ Hello.class (bytecode) ──java (JVM)──▶ runs on any OS
```

| Part | Full form | Contains |
| --- | --- | --- |
| **JVM** | Java Virtual Machine | Runs **bytecode**; one for each OS; has the **JIT** (Just-In-Time) compiler |
| **JRE** | Java Runtime Environment | JVM + libraries: enough to **run** Java |
| **JDK** | Java Development Kit | JRE + tools (**javac**, java, javadoc, jar): needed to **write** Java |

- **JDK ⊃ JRE ⊃ JVM**.
- **Bytecode** is the intermediate code in .class files; it is not machine code for any one CPU.

## 3. First program
```
public class Hello {                       // class name = file name (Hello.java)
    public static void main(String[] args) {   // program starts here
        System.out.println("Hello COPA");      // prints and moves to a new line
    }
}
```
- Compile: `javac Hello.java`. Run: `java Hello`.
- Every statement ends with a **semicolon**; blocks use **curly brackets { }**.
- **Case sensitive**: `System` not `system`.
- `System.out.print()` prints without a new line.
- Comments: `//`, `/* */`, and `/** */` for documentation (javadoc).

## 4. Identifiers (names)
- May use **letters, digits, underscore (_) and dollar ($)**.
- **Cannot start with a digit**; no spaces or hyphens; cannot be a **keyword** (`class`, `int`, `public`, `static`...).
- Valid: `total_marks`, `_count`, `$price`, `marks2`. Invalid: `2marks`, `total-marks`, `total marks`, `int`.
- Conventions: classes in **PascalCase** (`StudentRecord`); variables and methods in **camelCase** (`totalMarks`); constants in **UPPER_CASE** (`MAX_SIZE`).

## 5. Data types
**8 primitive types**
| Type | Size | Example |
| --- | --- | --- |
| `byte` | 1 byte (8 bits) | −128 to 127 |
| `short` | 2 bytes | |
| **`int`** | **4 bytes** | `int age = 20;` |
| `long` | 8 bytes | `long big = 9000000000L;` |
| `float` | 4 bytes | `float f = 3.5f;` |
| **`double`** | 8 bytes | `double pi = 3.14;` (default for decimals) |
| **`char`** | **2 bytes** (Unicode) | `char c = 'A';` (single quotes) |
| `boolean` | true / false | `boolean ok = true;` |

- **Non-primitive (reference)** types: **String** (double quotes), arrays, classes.
- **Constants** use `final`: `final double PI = 3.14;`.
- **Type casting**: widening is automatic (int → double); narrowing needs a cast: `int x = (int) 9.7;` gives 9.

## 6. Operators and control statements
| Operator | Note |
| --- | --- |
| `+ - * / %` | `7 / 2` → **3** with ints (whole number); `7 % 2` → 1 |
| `++`, `--` | `x++` uses then adds (post); `++x` adds then uses (pre) |
| `==`, `!=`, `>`, `<` | Comparison |
| `&&`, `!` | AND, NOT (OR is written with two vertical bars) |
| `? :` | Ternary |
| `+` with a String | Joins: `"Age " + 20` → "Age 20" |

- **if / else if / else**, **switch** (with `case`, `break`, `default`).
- Loops: **for**, **while**, **do-while** (runs at least once), **enhanced for** (`for (int m : marks)`).
- `break` leaves a loop; `continue` skips to the next turn.
- Arrays: `int[] marks = {82, 75, 91};` index from **0**; `marks.length` gives 3.
- Input: `Scanner sc = new Scanner(System.in); int n = sc.nextInt();` (import `java.util.Scanner`).

## 7. Asked in past papers
- **`total_marks`** is a valid variable name in C and Java (no digit at the start, no space or hyphen).
- A **compiler** changes the whole source code into machine code before it runs; an interpreter goes line by line.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **Compiler vs interpreter** | Whole program first vs line by line |
| **JDK vs JRE vs JVM** | Write and run vs run only vs the engine that runs bytecode |
| **.java vs .class** | Source code vs bytecode |
| **char vs String** | 'A', single quotes, 2 bytes vs "A", double quotes, an object |
| **int vs double** | Whole numbers, 4 bytes vs decimals, 8 bytes |
| **print vs println** | Same line vs new line after |
| **x++ vs ++x** | Use then add vs add then use |
| **while vs do-while** | May run zero times vs at least once |
| **Java vs JavaScript** | Compiled, object-oriented language vs browser scripting language |

> **Trap:** In Java, `char` is **2 bytes** (Unicode), not 1 byte as in C.

## 9. Memory aids
- **"Gosling, Sun, 1995, first called Oak."**
- **"Write Once, Run Anywhere: thanks to the JVM."**
- **"JDK is the Kitchen (to cook), JRE the Restaurant (to eat), JVM the stove."**
- **"Names: no number first, no space, no hyphen."**

## 10. One-minute revision
1. Java: James Gosling, Sun Microsystems, 1995 (Oak); now Oracle.
2. Platform independent: Write Once, Run Anywhere.
3. javac compiles .java into .class bytecode; JVM runs it.
4. JDK ⊃ JRE ⊃ JVM.
5. Program starts at public static void main(String[] args).
6. Names: letters, digits, _ and $; no digit first; not a keyword.
7. 8 primitives: byte, short, int, long, float, double, char, boolean.
8. int 4 bytes; double 8; char 2 (Unicode).
9. 7 / 2 = 3 with ints.
10. Compiler: whole program first; interpreter: line by line.

## 11. Practice questions
**Q1 (Easy).** Who created Java?
- A) Guido van Rossum  B) James Gosling  C) Dennis Ritchie  D) Brendan Eich
- **Answer: B.**

**Q2 (Easy).** Which is a valid variable name in Java?
- A) 2total  B) total-marks  C) total_marks  D) total marks
- **Answer: C.**

**Q3 (Easy).** Which program changes the whole source code into machine code before it runs?
- A) Interpreter  B) Compiler  C) Loader  D) Linker
- **Answer: B.**

**Q4 (Medium).** What does the Java compiler produce?
- A) Machine code for one CPU  B) Bytecode (.class)  C) HTML  D) An .exe only
- **Answer: B.**

**Q5 (Medium).** Which runs Java bytecode?
- A) JDK  B) JVM  C) javac  D) IDE
- **Answer: B.**

**Q6 (Medium).** What was Java first called?
- A) Green  B) Oak  C) Pine  D) Coffee
- **Answer: B.**

**Q7 (Medium).** How many bytes does an int use in Java?
- A) 1  B) 2  C) 4  D) 8
- **Answer: C.**

**Q8 (Medium).** What does `7 / 2` give when both are int?
- A) 3.5  B) 3  C) 4  D) 1
- **Answer: B.**

**Q9 (Hard).** Which is needed to write and compile Java programs?
- A) JVM only  B) JRE only  C) JDK  D) A browser
- **Answer: C.**

**Q10 (Hard).** How many bytes does a char use in Java?
- A) 1  B) 2  C) 4  D) 8
- **Answer: B.** Java uses Unicode characters.

## Sources
- Oracle, The Java Tutorials: https://docs.oracle.com/javase/tutorial/
- Oracle, primitive data types: https://docs.oracle.com/javase/tutorial/java/nutsandbolts/datatypes.html
- DGT COPA CTS 3.0 (Java module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('java', 'oop', 'Java OOP: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** is on object-oriented programming in Java. Expect **the four pillars (encapsulation, inheritance, polymorphism, abstraction)**, **class vs object**, **constructors**, **overloading vs overriding**, **access modifiers** and **interfaces**.

## 1. Understand the topic
**Object-oriented programming (OOP)** builds programs from **objects**: things that hold **data (fields)** and **behaviour (methods)**.

- A **class** is a **blueprint**; an **object** is a real thing made from it (an **instance**).
- Example: class `Student` (blueprint) → objects `asha`, `ravi`.

```
class Student {
    String name;          // field (attribute)
    int marks;
    void show() {         // method (behaviour)
        System.out.println(name + " " + marks);
    }
}
Student asha = new Student();   // new creates an object
asha.name = "Asha";
asha.show();
```

**Four pillars of OOP**
| Pillar | Meaning | In Java |
| --- | --- | --- |
| **Encapsulation** | **Wrap data and methods together** and **hide** data | `private` fields with public **getters and setters** |
| **Inheritance** | A class **gets** fields and methods of another (**reuse**) | **`extends`** |
| **Polymorphism** | **One name, many forms** | **Overloading** (compile time) and **overriding** (run time) |
| **Abstraction** | Show **what** it does, hide **how** | **abstract classes** and **interfaces** |

## 2. Constructors
A **constructor** sets up a new object.
- Has the **same name as the class** and **no return type** (not even void).
- Runs **automatically** when `new` is used.
- If you write none, Java gives a **default constructor**.
- Constructors can be **overloaded** (different parameters).

```
class Student {
    String name;
    Student(String n) { name = n; }       // parameterised constructor
}
Student s = new Student("Asha");
```
- **`this`** refers to the current object (`this.name = name;`).
- **`super`** refers to the parent class (`super()` calls the parent's constructor).

## 3. Inheritance
```
class Person { String name; }
class Student extends Person { int marks; }   // Student IS-A Person
```

| Type | Supported with classes? |
| --- | --- |
| Single (A → B) | Yes |
| Multilevel (A → B → C) | Yes |
| Hierarchical (A → B, A → C) | Yes |
| **Multiple** (B and C → D) | **No** for classes; **yes through interfaces** |

- Every class inherits from **`Object`** (the root class).
- A **`final`** class cannot be inherited; a final method cannot be overridden; a final variable is a constant.

## 4. Polymorphism
| Overloading | Overriding |
| --- | --- |
| Same method name, **different parameters** | Same name **and same parameters** |
| In the **same class** | In a **child class** |
| **Compile-time** (static) polymorphism | **Run-time** (dynamic) polymorphism |
| `add(int, int)` and `add(double, double)` | Child's `show()` replaces parent's `show()` |

## 5. Abstraction: abstract classes and interfaces
| Abstract class | Interface |
| --- | --- |
| `abstract class Shape` | `interface Printable` |
| Can have normal and **abstract** (bodyless) methods | Methods are abstract by default (Java 8+ allows default and static methods) |
| Can have fields and constructors | Only constants (public static final) |
| A class **extends one** | A class can **implement many** |
| **Cannot create objects** of it | Cannot create objects of it |

## 6. Access modifiers
| Modifier | Same class | Same package | Subclass (other package) | Everywhere |
| --- | --- | --- | --- | --- |
| **private** | Yes | No | No | No |
| default (none) | Yes | Yes | No | No |
| **protected** | Yes | Yes | Yes | No |
| **public** | Yes | Yes | Yes | Yes |

- **`static`** members belong to the **class**, not each object (shared); `main` is static so it runs without an object.
- A **package** groups classes (`java.util`, `java.io`); `import` brings them in.

## 7. Exceptions and other terms
- **Exception handling**: `try`, `catch`, `finally`, `throw` (throw one exception), `throws` (declare it in a method).
- **Checked** exceptions (IOException) must be handled; **unchecked** ones (ArithmeticException for divide by zero, NullPointerException, ArrayIndexOutOfBoundsException) need not be.
- **Garbage collection**: Java frees memory of unused objects **automatically**.
- **Wrapper classes**: Integer, Double, Character (objects for primitives).

## 8. Asked in past papers
- No OOP-only question has been asked yet; these are the standard question types for this topic.

## 9. Easily confused
| These | The deciding difference |
| --- | --- |
| **Class vs object** | Blueprint vs real instance |
| **Overloading vs overriding** | Different parameters, same class, compile time vs same parameters, child class, run time |
| **extends vs implements** | Inherit a class vs use an interface |
| **Abstract class vs interface** | One, can have fields and constructors vs many, constants only |
| **private vs protected** | Own class only vs package and subclasses |
| **this vs super** | Current object vs parent class |
| **Constructor vs method** | Class name, no return type, runs with new vs any name, has a return type |
| **throw vs throws** | Throws an exception vs declares one |
| **final vs finally** | Cannot change vs block that always runs |

> **Trap:** Java does **not** allow multiple inheritance of **classes** (to avoid the "diamond problem"). It is done with **interfaces**.

## 10. Memory aids
- **"A PIE"**: Abstraction, Polymorphism, Inheritance, Encapsulation.
- **"Overload = same class, more Loads of parameters; Override = child Overrules parent."**
- **"Class is the cutter, object is the cookie."**
- **"Constructor: class name, no return, runs on new."**

## 11. One-minute revision
1. Class = blueprint; object = instance made with new.
2. Four pillars: encapsulation, inheritance, polymorphism, abstraction.
3. Encapsulation: private fields + getters and setters.
4. Inheritance: extends; no multiple inheritance of classes.
5. Overloading: compile time; overriding: run time.
6. Abstract class: extends one; interface: implements many.
7. Constructor: same name as the class, no return type.
8. this = current object; super = parent.
9. private < default < protected < public.
10. static belongs to the class; garbage collection is automatic.

## 12. Practice questions
**Q1 (Easy).** A blueprint from which objects are made is a:
- A) Method  B) Class  C) Package  D) Variable
- **Answer: B.**

**Q2 (Easy).** Which keyword is used to inherit a class?
- A) implements  B) extends  C) inherits  D) super
- **Answer: B.**

**Q3 (Easy).** Which keyword creates an object?
- A) class  B) new  C) this  D) create
- **Answer: B.**

**Q4 (Medium).** Hiding data with private fields and public getters and setters is:
- A) Inheritance  B) Encapsulation  C) Polymorphism  D) Recursion
- **Answer: B.**

**Q5 (Medium).** Two methods in one class have the same name but different parameters. This is:
- A) Overriding  B) Overloading  C) Inheritance  D) Abstraction
- **Answer: B.**

**Q6 (Medium).** Which statement about a constructor is true?
- A) It returns int  B) It has the same name as the class and no return type  C) It must be static  D) It is called by hand only
- **Answer: B.**

**Q7 (Medium).** Which access modifier makes a member visible only inside its own class?
- A) public  B) protected  C) private  D) default
- **Answer: C.**

**Q8 (Medium).** How does Java achieve multiple inheritance?
- A) Through classes  B) Through interfaces  C) Through packages  D) It cannot at all
- **Answer: B.**

**Q9 (Hard).** Method overriding is an example of:
- A) Compile-time polymorphism  B) Run-time polymorphism  C) Encapsulation  D) Abstraction only
- **Answer: B.**

**Q10 (Hard).** Which keyword refers to the parent class?
- A) this  B) super  C) parent  D) base
- **Answer: B.**

## Sources
- Oracle, Object-Oriented Programming Concepts: https://docs.oracle.com/javase/tutorial/java/concepts/
- Oracle, controlling access to members of a class: https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html
- DGT COPA CTS 3.0 (Java module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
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

**Dice roll:** `Math.floor(Math.random() * 6) + 1` gives a whole number from 1 to 6.

**Date object:** `let d = new Date();` then `d.getFullYear()` (e.g. 2026), `d.getDate()` (day of month 1–31), `d.getDay()` (weekday, **0 = Sunday**), **`d.getMonth()` counts from 0** (January = 0, December = 11), `d.getHours()`.

**Number conversion:** `parseInt("42px")` 42, `parseFloat("3.5")` 3.5, `Number("7")` 7; `NaN` means "Not a Number".

**Git and GitHub (version control):** **Git** is a tool on your computer that saves versions of code; **GitHub** is a website that stores Git projects online for sharing. Common commands: `git init` (start), `git add` (stage), `git commit -m "msg"` (save a version), `git push` (upload), `git pull` (download changes), `git clone` (copy a project).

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
| LPG<small>Liquefied Petroleum Gas</small> | Mainly butane and propane; a smell (ethyl mercaptan) is added to detect leaks |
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
    ('networking', 'commands-troubleshooting', 'Network commands, sharing and troubleshooting: exam notes', $n$> **Exam focus:** Usually **0 to 1 of the 100 questions** (estimate from the 2024 papers) come from network commands and sharing, and the practical exam uses them every day. Most asked: **what ipconfig, ping, tracert, netstat, nslookup, arp, hostname and getmac show**, **Linux equivalents** (ifconfig, ip addr, traceroute), **what 169.254.x.x and "Request timed out" mean**, and **sharing files and printers** in Windows (workgroup, domain, SMB, Samba).

## 1. Understand the topic

When a network does not work, a technician checks it **layer by layer**: cable and link light → IP address → gateway → DNS → the website. Windows commands are typed in **Command Prompt (cmd)**; Linux commands in the **terminal**.

## 2. Windows network commands

| Command | What it does |
| --- | --- |
| **ipconfig** | Shows the **IP address, subnet mask and default gateway** |
| **ipconfig /all** | Adds the **MAC (physical) address**, DHCP server, DNS servers and lease times |
| **ipconfig /release** then **/renew** | **Gives up** the DHCP address, then **asks for a new one** |
| **ipconfig /flushdns** | **Clears the saved DNS answers** (DNS cache) |
| **ping** host | Tests if another computer **answers**, using **ICMP echo**; shows reply time and TTL |
| **ping -t** | Keeps pinging **until stopped with Ctrl + C** |
| **ping -n 10** | Sends 10 pings (Windows sends 4 by default) |
| **tracert** host | Lists **every router (hop) on the way** to a host |
| **pathping** host | Traces the route, then **measures packet loss at each router** |
| **netstat -a / -an** | Lists **active TCP connections and listening ports** |
| **nslookup** name | **Asks a DNS server** for a name's IP address |
| **arp -a** | Shows the **ARP cache**: IP addresses and their MAC addresses |
| **getmac** | Shows the MAC address of each network card |
| **hostname** | Shows the **computer's name** |
| **route print** | Shows the routing table |
| **nbtstat** | Shows NetBIOS name information |
| `net use Z: \\PC\Share` | Maps a shared folder to drive Z: |
| **net share** | Lists the folders this PC is sharing |

## 3. Linux equivalents

| Windows | Linux |
| --- | --- |
| ipconfig | **ifconfig** (old) or **ip addr** (modern) |
| tracert | **traceroute** |
| ping (4 times) | ping (**keeps going until Ctrl + C**; use `-c 4` for 4) |
| nslookup | nslookup or **dig** |
| netstat | netstat or **ss** |
| route print | **ip route** |

## 4. Reading the results

| What you see | What it means | What to do |
| --- | --- | --- |
| Address **169.254.x.x** | **APIPA**: the PC **did not get an address from DHCP** | Check the cable, switch and DHCP server; ipconfig /renew |
| **"Request timed out"** | **No reply came back within the time limit** (host off, firewall, broken link) | Check the host and firewall |
| **"Destination host unreachable"** | A router (or your PC) has **no route** to that network | Check the gateway and addresses |
| Can ping **8.8.8.8** but **cannot open sites by name** | **DNS problem** | Check DNS settings; ipconfig /flushdns; nslookup |
| **"Connected, no internet"** | Wi-Fi/LAN link is fine, but **the router has no internet** | Check the ISP line or router |
| Two PCs show an **IP address conflict** | Both were given the **same IP address** | Use DHCP or change one static address |
| Link light **off** on the NIC or switch port | **No physical connection** | Check the cable and port |
| **ping 127.0.0.1** fails | The **TCP/IP software** on the PC itself is faulty | Reset or reinstall the network stack |

**Troubleshooting order (bottom-up):** ping 127.0.0.1 (own stack) → ping own IP → ping default gateway → ping an outside IP → ping a name (DNS).

Try it: run the commands in a practice prompt and tap a line to see what it means. Then pick the next command for each problem.

{{tool:terminal}}

## 5. Sharing files and printers in Windows

- **Workgroup**: a **peer-to-peer** group; each PC keeps its own user accounts; no central server.
- **Domain**: user accounts and logins are controlled centrally by a **domain controller** running **Active Directory**.
- **Network discovery**: the setting that lets this PC **see other computers and be seen**.
- **Network profile**: choose **Public** (hidden, safer) on station or café Wi-Fi; **Private** at home or in the lab.
- **Share a folder:** right-click → Properties → **Sharing** tab → Advanced Sharing.
- **Share permissions** (Read, Change, Full Control) and **NTFS permissions** both apply; the user gets the **more restrictive** of the two.
- A share name ending in **$** (for example Data$) is a **hidden share**: it does not show when browsing.
- Open a share with a **UNC path**: `\\Computer\Share` (for example `\\LAB1\Reports` in the Run box).
- **Mapping a network drive** = giving a shared folder a drive letter such as Z:.
- Windows file and printer sharing uses **SMB** (Server Message Block), port 445.
- **Samba** lets **Linux or UNIX share files and printers with Windows** using SMB.
- **Printer sharing**: the PC the printer is attached to must be **switched on** and sharing it; or use a **network printer** with its own IP.

## 6. Exam insights
**Troubleshoot from the bottom up** (the order examiners expect):
1. **Cable and lights**: is the link LED on? (Physical)
2. **`ipconfig`**: is there an IP? **169.254.x.x = no DHCP**; 0.0.0.0 = no link.
3. **`ping 127.0.0.1`**: the computer's own TCP/IP stack works.
4. **`ping` the default gateway**: the local network works.
5. **`ping 8.8.8.8`**: the internet works (by IP).
6. **`ping google.com` / `nslookup google.com`**: **DNS** works. If step 5 works but this fails, the problem is DNS.
7. **`tracert`**: where along the path the packets stop.

| Symptom | Command that proves it | Fix |
| --- | --- | --- |
| New IP needed from DHCP | `ipconfig /release` then `/renew` | |
| Website opens by IP but not by name | `nslookup`, `ipconfig /flushdns` | Fix DNS server setting |
| "Request timed out" | `ping`, `tracert` | Firewall, cable or route |
| Which programs use which ports | `netstat -ano` | |
| MAC of the gateway | `arp -a` | |

> **Trap:** `ping` uses **ICMP**, not TCP or UDP, so it has **no port number**. A firewall can block ping while the website still works.

## 7. Asked in past papers

- Software that lets Linux or UNIX share files and printers with Windows → **Samba**.

## 8. Easily confused

- **ping vs tracert**: ping = "are you there?"; tracert = "**which routers** are on the way?"
- **tracert vs pathping**: pathping adds **packet loss at each hop**.
- **ipconfig vs ifconfig**: Windows vs Linux.
- **arp -a vs getmac**: arp -a shows **other** devices' MACs it has learned; getmac shows **your own**.
- **Workgroup vs domain**: no central control vs central domain controller.
- **169.254 vs 127.0.0.1**: DHCP failed vs loopback.

## 9. Memory aids

- "**I** **P**ing **T**he **N**et **N**ow": **I**pconfig, **P**ing, **T**racert, **N**etstat, **N**slookup, the five most asked.
- **nslookup** = **n**ame **s**erver **lookup**.
- **UNC** starts with **two backslashes**: "two doors to another PC".

## 10. One-minute revision

- ipconfig (/all, /release, /renew, /flushdns); ping (ICMP, -t); tracert; pathping; netstat; nslookup; arp -a; getmac; hostname.
- Linux: ifconfig / ip addr, traceroute, dig.
- 169.254 = no DHCP; timed out = no reply; IP OK but no names = DNS.
- Workgroup = P2P; domain = domain controller (Active Directory).
- `\\PC\Share`; map drive; $ = hidden share; SMB; Samba for Linux.

## 11. Practice questions

**Q1 (Easy).** Which Windows command shows the IP address, subnet mask and default gateway?
- A) ping  B) ipconfig  C) tracert  D) hostname
- **Answer: B.**

**Q2 (Easy).** Which command tests whether another computer answers on the network?
- A) ping  B) netstat  C) getmac  D) nslookup
- **Answer: A.**

**Q3 (Easy).** Which command shows the computer's name?
- A) ipconfig  B) hostname  C) arp -a  D) route print
- **Answer: B.**

**Q4 (Medium).** A PC can ping 8.8.8.8 but cannot open any website by name. What is most likely wrong?
- A) The cable  B) The network card  C) DNS  D) The monitor
- **Answer: C.**

**Q5 (Medium).** Which command lists every router a packet passes through?
- A) ping  B) tracert  C) ipconfig  D) arp
- **Answer: B.**

**Q6 (Medium).** Which pair of commands gives up the DHCP address and asks for a new one?
- A) ipconfig /all and /flushdns  B) ipconfig /release and /renew  C) ping -t and -n  D) netstat -a and -n
- **Answer: B.**

**Q7 (Medium).** What does a $ at the end of a Windows share name do?
- A) Makes it read-only  B) Hides it from network browsing  C) Encrypts it  D) Charges for access
- **Answer: B.**

**Q8 (Hard).** In a Windows domain, logins are checked centrally by the:
- A) DHCP server  B) Domain controller  C) DNS cache  D) Workgroup leader
- **Answer: B.**

**Q9 (Medium).** `ping 8.8.8.8` works but `ping google.com` fails. What is the most likely problem?
- A) Network cable  B) DNS  C) Network card  D) Default gateway
- **Answer: B.** Reaching an IP shows the network and internet work; only name lookup fails.

**Q10 (Hard).** Which command shows open connections and the process IDs using them in Windows?
- A) `ipconfig /all`  B) `netstat -ano`  C) `arp -a`  D) `tracert`
- **Answer: B.**

## Sources

- Microsoft Learn, Windows commands reference (ipconfig, ping, tracert, netstat, nslookup): https://learn.microsoft.com/windows-server/administration/windows-commands/windows-commands
- Samba project: https://www.samba.org
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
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
| ONT / ONU<small>Optical Network Terminal / Optical Network Unit</small> | 1 | Fibre box at home that converts light to Ethernet (FTTH) |
| Patch panel | 1 | Ends fixed building cables in a rack, so short patch cords can link them to a switch |

> **Trap:** A **hub** sends data to **all** ports; a **switch** sends it **only** to the right port. A **router** connects **different networks**; a **switch** connects devices **inside one network**.

Try it: read the job and tap the device that does it.

{{tool:devices}}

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

- A twisted-pair Ethernet cable ends in an **RJ-45** connector (**8 pins**, 4 pairs). A telephone line uses **RJ-11** (smaller: 6 positions, usually 2 or 4 contacts, 6P2C / 6P4C).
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

## 9. Exam insights
**Choose the device by the question's key word:**

| Key word in the question | Device | Layer |
| --- | --- | --- |
| "Regenerates / amplifies the signal" | **Repeater** | 1 |
| "Sends to all ports", "multiport repeater" | **Hub** | 1 |
| "Uses MAC address table", "sends to one port" | **Switch** | 2 |
| "Joins two LAN segments", "filters by MAC" | **Bridge** | 2 |
| "Joins different networks", "uses IP / best path" | **Router** | 3 |
| "Different protocols", "translates" | **Gateway** | All (up to 7) |
| "Bridge + router" | **Brouter** | 2 and 3 |
| "Digital ↔ analog over phone line" | **Modem** | 1 |
| "Wireless devices join a wired LAN" | **Access point** | 2 |

**Domains (asked as "which device breaks…"):**
- A **hub** = 1 collision domain and 1 broadcast domain for all its ports.
- A **switch** gives **each port its own collision domain**, but all ports are still **one broadcast domain** (unless VLANs are used).
- A **router** gives **each interface its own broadcast domain**.

**Your home "router"** is really several devices in one box: router + switch (the LAN ports) + Wi-Fi access point + DHCP server + firewall + NAT, and often a modem or ONT.

> **Trap:** A **layer-3 switch** can route, but a question asking "which device connects two different networks" still wants **router**.

## 10. Asked in past papers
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

## 11. Easily confused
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

## 12. Memory aids
- **"Hubs Shout, Switches Whisper, Routers Read maps"**: hub to all, switch to one, router by IP.
- **Layer by letters**: **R**epeater and hub **1**; **B**ridge and **S**witch **2**; **R**outer **3**; **G**ateway **all**.
- **RJ-45 = 4 pairs, 8 pins, LAN**; **RJ-11 = 1 phone line**.
- **75 ohm = TV**; **50 ohm = old Ethernet**.
- **S-L-E** for 10G fibre: **S**hort, **L**ong (10 km), **E**xtended (40 km).

## 13. One-minute revision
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

## 14. Practice questions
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

**Q11 (Medium).** A 24-port switch with no VLANs has how many broadcast domains?
- A) 1  B) 2  C) 12  D) 24
- **Answer: A.** Each port is its own collision domain, but a switch forwards broadcasts to every port.

**Q12 (Hard).** Which device joins networks that use different protocols and translates between them?
- A) Bridge  B) Repeater  C) Gateway  D) Hub
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 11-13 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE 802 LAN/MAN standards: https://www.ieee802.org
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('networking', 'email-communication', 'Email and online communication: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** (estimate from the 2024 papers) comes from email and online communication. Most asked: **parts of an email address** (the @ sign, user name, domain), **To, CC and BCC**, **attachments, drafts, forward and Reply All**, **SMTP, POP3 and IMAP**, **spam and netiquette**, and online tools such as **VoIP, video conferencing, DigiLocker and UMANG**.

## 1. Understand the topic

**Email (electronic mail)** sends messages and files from one person to another over the internet. It is **asynchronous**: the receiver reads it later. **Chat** and **video calls** are **real-time (synchronous)**.

**Email address:** `ravi.kumar@example.com`

- `ravi.kumar` = **user name** (mailbox);
- **@** = "at"; **every email address must have exactly one @**;
- `example.com` = **domain name of the mail server**.

**Ray Tomlinson** sent the first network email in **1971** on ARPANET and **chose the @ sign**.

## 2. Parts of an email

| Field or part | Meaning |
| --- | --- |
| **From** | Sender's address |
| **To** | Main receivers |
| **CC** (**Carbon Copy**) | Extra receivers; **everyone can see these addresses** |
| **BCC** (**Blind Carbon Copy**) | Hidden receivers: **others cannot see BCC addresses**; only the sender knows. Use it to mail 50 parents without showing their addresses to each other |
| **Subject** | A **short line telling what the message is about** |
| **Body** | The message itself |
| **Attachment** | A **file sent along with the email** (paper-clip icon). Gmail allows **25 MB** directly; bigger files go as a Drive link |
| **Signature** | Text **added automatically at the end** (name, post, phone) |

## 3. Email folders and actions

| Term | Meaning |
| --- | --- |
| **Inbox** | Received mail |
| **Outbox** | Mail waiting to be sent |
| **Sent** | Copies of mail you sent |
| **Drafts** | **Written and saved but not yet sent** |
| **Spam / Junk** | **Unwanted bulk mail**, filtered automatically |
| **Trash / Bin** | Deleted mail (kept for a while) |
| **Reply** | Answer only the sender |
| **Reply All** | Answer **the sender and everyone in To and CC** |
| **Forward** | Send a received email, **with its attachments**, to **a new person** |
| **Archive** | Remove from the inbox without deleting |

**"Delivery failed" / bounced mail** usually means the **receiver's address is wrong** or the mailbox is full.

## 4. Email protocols

| Protocol | Job | Port |
| --- | --- | --- |
| **SMTP**<small>Simple Mail Transfer Protocol</small> | **Sends** mail from the client to the server and between servers | 25 (587 for clients) |
| **POP3**<small>Post Office Protocol version 3</small> | **Downloads** mail to one device; usually **deletes it from the server** | 110 (995 secure) |
| **IMAP**<small>Internet Message Access Protocol</small> | **Keeps mail on the server** and **syncs folders and read status on every device** | 143 (993 secure) |
| **MIME**<small>Multipurpose Internet Mail Extensions</small> | Lets email carry **attachments, pictures and non-English text** (such as Hindi) | n/a |

A **DNS MX record** names the **mail server** for a domain.

Try it: follow one email from sender to receiver. Compare IMAP, POP3 and webmail.

{{tool:email}}

## 5. Ways to use email

- **Webmail**: read and send mail **inside a web browser** without installing anything: **Gmail, Outlook.com, Yahoo Mail, Rediffmail**.
- **Email client**: a program installed on the computer: **Microsoft Outlook, Mozilla Thunderbird**, Apple Mail.

## 6. Netiquette (email and online manners)

- Writing **IN CAPITAL LETTERS** is taken as **shouting**.
- Always fill in a clear **subject**; keep messages short; check before **Reply All**.
- Don't forward chain mails or open attachments from unknown senders (**phishing, viruses**).
- Use **BCC** for large groups to protect privacy.

## 7. Online communication tools

| Tool | What it is | Examples |
| --- | --- | --- |
| **Instant messaging / chat** | Real-time text | WhatsApp, Telegram, Google Chat |
| **VoIP** (**Voice over Internet Protocol**) | **Phone calls over the internet** | WhatsApp call, Skype |
| **Video conferencing** | Live meeting with video | **Zoom**, **Google Meet**, Microsoft Teams, Jitsi |
| **Social networking** | Sharing posts and contacts | Facebook, Instagram, X (microblogging) |
| **Professional networking** | **Work contacts and job search** | **LinkedIn** |
| **Blog / wiki** | Online journal / pages many users edit | Blogger, Wikipedia |
| **Forum** | Topic-wise discussion board | Online help forums |

**Government of India online services** (Digital India):

- **DigiLocker**: a government service to **store and share official documents** (Aadhaar, marksheets, licence) digitally.
- **UMANG** (Unified Mobile Application for New-age Governance): **one app giving many government services**.
- **e-Hospital, e-Sign, BHIM UPI, MyGov** are other Digital India services.

## 8. Exam insights
**How one email travels:** your app sends it with **SMTP** to your mail server → that server looks up the **MX record** of the receiver's domain → delivers with SMTP to the receiver's server → the receiver reads it with **IMAP** (synced on all devices) or **POP3** (downloaded, usually removed from the server).

| Task | Protocol | Port |
| --- | --- | --- |
| Send / relay mail | SMTP | 25 (587 for apps, with login) |
| Read, keep on server, sync | IMAP | 143 (993 secure) |
| Download to one device | POP3 | 110 (995 secure) |
| Attachments, Hindi text | MIME | (a format, not a protocol with a port) |

**Spotting a fake (phishing) email:** sender address does not match the company, urgent threats ("account blocked in 24 hours"), links whose real address differs from the text, requests for **OTP, PIN or password**, unexpected attachments (.exe, .zip, macro-enabled .docm). Anti-spoofing checks that mail servers use: **SPF, DKIM and DMARC**.

> **Trap:** **Reply All** goes to everyone in To and CC, but **not to BCC** recipients. **Forward** sends the message, with attachments, to new people.

## 9. Asked in past papers

- Protocol that lets an email program **download** messages from the server → **POP3**.
- Character that must be in every email address → **@**.

## 10. Easily confused

- **CC vs BCC**: CC addresses are **visible to all**; BCC addresses are **hidden**.
- **Reply All vs Forward**: Reply All goes to the **same people**; Forward goes to a **new person** with attachments.
- **POP3 vs IMAP**: POP3 **downloads** to one device; IMAP **stays on the server**, synced.
- **SMTP vs POP3**: **S**MTP **S**ends; POP3 receives.
- **Drafts vs Outbox**: Drafts = not sent yet by choice; Outbox = waiting to go.
- **Webmail vs email client**: browser vs installed program.

## 11. Memory aids

- "**BCC = Be Careful, Concealed**": hidden addresses.
- "**SMTP = Send Mail To People**".
- **POP** = pick up your post and take it home; **IMAP** = I **M**anage **A**ll **P**laces (every device in sync).
- CAPITALS = shouting.

## 12. One-minute revision

- user@domain; one @; Ray Tomlinson chose @ (1971).
- To, CC (visible), BCC (hidden), Subject, Attachment (Gmail 25 MB), Signature.
- Drafts = saved not sent; Forward = to new person with attachments; Reply All = sender + all.
- SMTP sends (25); POP3 downloads (110); IMAP syncs (143); MIME = attachments and Hindi text; MX record = mail server.
- VoIP = calls over internet; Zoom/Meet = video; LinkedIn = jobs; DigiLocker = documents; UMANG = many govt services.

## 13. Practice questions

**Q1 (Easy).** Which character must be in every email address?
- A) #  B) &  C) @  D) %
- **Answer: C.**

**Q2 (Easy).** A file sent along with an email is called a/an:
- A) Signature  B) Attachment  C) Draft  D) Subject
- **Answer: B.**

**Q3 (Easy).** In email, what does CC stand for?
- A) Central Copy  B) Carbon Copy  C) Common Contact  D) Copy Control
- **Answer: B.**

**Q4 (Medium).** A teacher mails 40 parents and does not want them to see each other's addresses. Which field should hold the addresses?
- A) To  B) CC  C) BCC  D) Subject
- **Answer: C.**

**Q5 (Medium).** Which protocol keeps mail on the server so a phone and a laptop show the same inbox?
- A) POP3  B) SMTP  C) IMAP  D) FTP
- **Answer: C.**

**Q6 (Medium).** An email written and saved but not yet sent is kept in:
- A) Inbox  B) Sent  C) Drafts  D) Spam
- **Answer: C.**

**Q7 (Medium).** What does VoIP stand for?
- A) Video over Internet Protocol  B) Voice over Internet Protocol  C) Voice of Indian Post  D) Virtual Office IP
- **Answer: B.**

**Q8 (Hard).** Which standard lets an email carry pictures, attachments and Hindi text?
- A) SMTP  B) MIME  C) POP3  D) HTML
- **Answer: B.**

**Q9 (Medium).** Which DNS record tells servers where to deliver email for a domain?
- A) A  B) CNAME  C) MX  D) PTR
- **Answer: C.**

**Q10 (Hard).** Which three checks help mail servers detect spoofed senders?
- A) SPF, DKIM, DMARC  B) SMTP, POP3, IMAP  C) MIME, HTML, CSS  D) TCP, UDP, IP
- **Answer: A.**

## Sources

- RFC 5321 (SMTP), RFC 1939 (POP3), RFC 9051 (IMAP), RFC 2045 (MIME).
- DigiLocker: https://www.digilocker.gov.in ; UMANG: https://web.umang.gov.in
- Gmail Help, attachment size limits: https://support.google.com/mail/answer/6584
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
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

Try it: step through what happens when you open a website.

{{tool:journey}}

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

## 8. Exam insights
**What a URL is made of** (`https://www.example.co.in:443/notes/page.html?id=7#top`):

| Part | Name |
| --- | --- |
| `https` | **Scheme / protocol** |
| `www` | Subdomain (host name) |
| `example` | Second-level domain |
| `.co.in` | **TLD** (country code .in with second level .co) |
| `:443` | Port (usually hidden) |
| `/notes/page.html` | Path |
| `?id=7` | Query string |
| `#top` | Fragment (a place in the page) |

**How DNS finds an address:** your PC asks its **resolver** (often the ISP's or 8.8.8.8) → the resolver asks a **root server** → the **TLD server** (.in) → the domain's **authoritative server**, which gives the IP. The answer is **cached** for its TTL, so the next lookup is quick.

**Common DNS records:** **A** (name → IPv4), **AAAA** (name → IPv6), **CNAME** (alias), **MX** (mail server), **NS** (name server), **PTR** (IP → name, reverse), **TXT** (text, used for SPF and verification).

> **Trap:** The **internet** is the network of networks; the **web (WWW)** is one service on it. Email, FTP and video calls use the internet without being "the web".

## 9. Asked in past papers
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

## 10. Easily confused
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

## 11. Memory aids
- **"Send Mail To People" = SMTP sends**; **"POP it down" = POP3 downloads**; **"IMAP In Many Apps Parallel"** keeps mail synced.
- **BCC = Blind**: receivers are blind to each other.
- **Ports ladder**: 20-21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS.
- **69 ARPANET, 89 Web, 95 India.**

## 12. One-minute revision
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

## 13. Practice questions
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

**Q11 (Medium).** Which DNS record maps a name to an IPv6 address?
- A) A  B) AAAA  C) MX  D) CNAME
- **Answer: B.**

**Q12 (Hard).** In `https://shop.example.com/cart?id=5`, what is `?id=5`?
- A) The port  B) The path  C) The query string  D) The fragment
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0 (internet and email scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IANA port numbers: https://www.iana.org/assignments/service-names-port-numbers
- ICANN: https://www.icann.org · Internet Society: https://www.internetsociety.org
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('networking', 'ip-addressing', 'IP addressing and subnetting: exam notes', $n$> **Exam focus:** About **1 to 2 of the 100 questions** (estimate from the 2024 papers) come from IP addressing. Most asked: **IPv4 is 32 bits, IPv6 is 128 bits**, **address classes and their ranges**, **default subnet masks**, **private addresses**, **IPv6 format** (8 groups of 4 hex digits, colons), **MAC address** (48 bits), and simple **subnetting** (hosts in a /24, /26, /28).

## 1. Understand the topic

Every device on a network needs an address so data can find it.

- **IP address**: a **logical** address, set by software or DHCP; it **can change** when the device moves. Used by **routers** (Network layer).
- **MAC address**: a **physical (hardware)** address **burned into the network card**; **48 bits**, written as 12 hex digits such as `00-1A-2B-3C-4D-5E`. Used by **switches** (Data Link layer).

**Static IP** = typed in by hand, stays the same (servers, printers). **Dynamic IP** = given by **DHCP** for a lease period.

## 2. IPv4

- **32 bits**, written as **4 numbers (octets) separated by dots**: **dotted decimal**, for example `192.168.1.10`.
- Each octet is **8 bits**, so each number is **0 to 255**.
- About **4.3 billion** (2³²) addresses in all, which is why they ran out.

**Binary place values for one octet:** 128 64 32 16 8 4 2 1. Example: `11000000` = 128 + 64 = **192**.

## 3. Address classes

| Class | First octet | Default mask | Prefix | Use |
| --- | --- | --- | --- | --- |
| **A** | **1–126** | 255.0.0.0 | /8 | Very large networks |
| **B** | **128–191** | 255.255.0.0 | /16 | Medium networks |
| **C** | **192–223** | **255.255.255.0** | **/24** | Small networks |
| **D** | 224–239 | none | | **Multicast** |
| **E** | 240–255 | none | | **Experimental / reserved** |

**127.x.x.x** is the **loopback** range (127.0.0.1 = this computer, "localhost"), so Class A stops at 126.

## 4. Special addresses

| Address | Meaning |
| --- | --- |
| **Private ranges** (not used on the internet) | **10.0.0.0–10.255.255.255**, **172.16.0.0–172.31.255.255**, **192.168.0.0–192.168.255.255** |
| **127.0.0.1** | Loopback (test your own network software) |
| **169.254.x.x** | **APIPA / link-local**: the PC **could not reach a DHCP server** and gave itself an address |
| **0.0.0.0** | "This network"; **0.0.0.0/0** in a routing table is the **default route** |
| **255.255.255.255** | Limited broadcast to every host on the local network |

**Public IP** = unique on the whole internet, given by the ISP. **NAT** (Network Address Translation) on the router lets **many private addresses share one public address**. **PAT** (NAT overload) tells them apart by **port numbers**. **Port forwarding** lets outside users reach one inside server.

## 5. Subnet mask, network and gateway

The **subnet mask** (also 32 bits) shows which part of the address is the **network** and which is the **host**. The 1-bits mark the network part.

- `255.255.255.0` = 24 ones = **/24** (CIDR or slash notation).
- **Network address**: all host bits 0 (for 192.168.1.25/24 → **192.168.1.0**). It cannot be given to a PC.
- **Broadcast address**: all host bits 1 (→ **192.168.1.255**).
- **Default gateway**: the address of the **router on your own network**; a PC sends all traffic for **other networks** to it.

**CIDR** (Classless Inter-Domain Routing) writes the mask as a slash number and ignores the old classes.

## 6. Subnetting quick rules

- **Usable hosts = 2^(host bits) − 2** (minus the network and broadcast addresses).
- Host bits = 32 − prefix.

| Prefix | Mask | Host bits | Usable hosts | Block size |
| --- | --- | --- | --- | --- |
| /24 | 255.255.255.0 | 8 | **254** | 256 |
| /25 | 255.255.255.128 | 7 | 126 | 128 |
| /26 | 255.255.255.192 | 6 | **62** | 64 |
| /27 | 255.255.255.224 | 5 | 30 | 32 |
| /28 | 255.255.255.240 | 4 | **14** | 16 |
| /29 | 255.255.255.248 | 3 | 6 | 8 |
| /30 | 255.255.255.252 | 2 | **2** (router-to-router link) | 4 |

**Example:** which network is 192.168.5.70/26 in? Block size 64: networks start at 0, 64, 128, 192. 70 is between 64 and 127, so the network is **192.168.5.64** and the broadcast is 192.168.5.127.

**Valid masks** only use the octet values **0, 128, 192, 224, 240, 248, 252, 254, 255**, with all 255s first.

Try it: type any address with a prefix, such as `192.168.5.70/26`, and check your own working.

{{tool:subnet}}

## 7. IPv6

- **128 bits**, written as **8 groups of 4 hexadecimal digits separated by colons**: `2001:0db8:0000:0000:0000:0000:0000:0001`.
- Short form: drop leading zeros in a group, and replace **one** run of all-zero groups with **`::`** → `2001:db8::1`.
- **::1** = IPv6 loopback. **FE80::/10** = **link-local**. Addresses starting **2000::/3** are global (public).
- IPv6 has **no broadcast**; it uses **multicast** and **anycast** instead.
- **SLAAC** lets a device make its own address from the router's advertised prefix, without DHCP.
- **Dual stack** = running IPv4 and IPv6 together.
- Introduced because **IPv4 addresses were running out**; it also has built-in IPsec and simpler headers.

## 8. Exam insights
**How subnetting questions are solved in four steps** (no binary needed):
1. Host bits = 32 − prefix. Usable hosts = 2^(host bits) − 2.
2. **Block size** = 256 − the last mask octet that is not 0 or 255 (for /26: 256 − 192 = **64**).
3. Networks start at multiples of the block size: 0, 64, 128, 192.
4. The address falls in one block: its start is the **network**, the next block's start − 1 is the **broadcast**, everything between is usable.

**Worked example:** 172.16.45.200/27 → mask 255.255.255.224, block 32 → blocks 192–223 → network **172.16.45.192**, broadcast **172.16.45.223**, usable **.193 to .222** (30 hosts).

**Reverse question:** "Smallest subnet for 50 hosts?" Find the smallest 2ⁿ − 2 that is 50 or more: 2⁶ − 2 = 62, so 6 host bits → **/26**.

| Question wording | What it really asks |
| --- | --- |
| "How many hosts / usable addresses" | 2ⁿ − 2 |
| "How many addresses / IPs in the block" | 2ⁿ (no −2) |
| "How many subnets from a /24 using /27" | 2^(27 − 24) = **8** |
| "Which is a valid host address" | Not the network, not the broadcast, inside the range |

> **Trap:** Class is decided **only by the first octet**. 172.32.1.1 is Class B but **public**; only 172.16–172.31 is private.

> **Remember:** A PC with 169.254.x.x is not "on the internet with a strange IP": it **failed to get an address from DHCP**. Check the cable or the DHCP server first.

## 9. Asked in past papers

- Hex digits in each IPv6 group → **4**; how the 8 groups are separated → **colons**.
- Bits in an IPv4 subnet mask → **32**.
- Default subnet mask for Class C → **255.255.255.0**.

## 10. Easily confused

- **IP vs MAC**: IP = logical, 32/128 bits, can change; MAC = physical, **48 bits**, fixed in the NIC.
- **IPv4 vs IPv6**: 32 vs **128** bits; dots vs **colons**; decimal vs **hex**; has broadcast vs **no broadcast**.
- **127 vs 169.254**: 127.0.0.1 = loopback; 169.254 = **DHCP failed**.
- **Network vs broadcast address**: host bits all 0 vs all 1; neither can be given to a PC.
- **Class C range**: starts at **192**, not 191 (191 is still Class B).

## 11. Memory aids

- Class first octets: **A 1, B 128, C 192, D 224, E 240**: from 128, add 64, then 32, then 16.
- Private ranges: "**10**, **172.16 to 31**, **192.168**".
- **Hosts = 2ⁿ − 2.** "Two are always reserved: the network's name and its loudspeaker (broadcast)."
- IPv6: **8 × 16 = 128**. IPv4: **4 × 8 = 32**.

## 12. One-minute revision

- IPv4 = 32 bits, 4 octets, 0–255, dotted decimal. IPv6 = 128 bits, 8 groups of 4 hex, colons, `::` once.
- A 1–126 /8; B 128–191 /16; C 192–223 /24; D multicast; E experimental.
- Private: 10/8, 172.16–31, 192.168. Loopback 127.0.0.1. APIPA 169.254.
- Default gateway = your router. NAT shares one public IP.
- /24 = 254 hosts; /26 = 62; /28 = 14; /30 = 2.

## 13. Practice questions

**Q1 (Easy).** How many bits are in an IPv4 address?
- A) 16  B) 32  C) 64  D) 128
- **Answer: B.**

**Q2 (Easy).** Which of these is a private IP address?
- A) 8.8.8.8  B) 192.168.10.5  C) 172.32.0.1  D) 100.1.1.1
- **Answer: B.** 172.32 is outside 172.16–172.31.

**Q3 (Easy).** The address 10.0.0.1 belongs to which class?
- A) Class A  B) Class B  C) Class C  D) Class D
- **Answer: A.**

**Q4 (Medium).** A computer shows the address 169.254.20.7. What does this mean?
- A) It has a public address  B) It could not get an address from DHCP  C) It is the loopback address  D) It is a multicast address
- **Answer: B.**

**Q5 (Medium).** How many usable host addresses are in a /27 network?
- A) 32  B) 30  C) 62  D) 14
- **Answer: B.** 2⁵ − 2 = 30.

**Q6 (Medium).** What is the short form of 2001:0db8:0000:0000:0000:0000:0000:0005?
- A) 2001:db8::5  B) 2001::db8::5  C) 2001:db8:5  D) 21:db8::5
- **Answer: A.** `::` may appear only once.

**Q7 (Medium).** How long is a MAC address?
- A) 32 bits  B) 48 bits  C) 64 bits  D) 128 bits
- **Answer: B.**

**Q8 (Hard).** The host 10.1.1.130/25 is in which network?
- A) 10.1.1.0  B) 10.1.1.64  C) 10.1.1.128  D) 10.1.1.192
- **Answer: C.** Block size 128: networks start at 0 and 128.

**Q9 (Medium).** How many usable host addresses does a /27 subnet have?
- A) 32  B) 30  C) 62  D) 14
- **Answer: B.** 5 host bits: 2⁵ − 2 = 30.

**Q10 (Hard).** What is the broadcast address of 192.168.10.100/28?
- A) 192.168.10.111  B) 192.168.10.127  C) 192.168.10.96  D) 192.168.10.255
- **Answer: A.** Block 16: the block is 96–111, so 96 is the network and 111 the broadcast.

## Sources

- RFC 791 (IPv4), RFC 1918 (private addresses), RFC 4632 (CIDR), RFC 8200 (IPv6), RFC 5952 (IPv6 text format).
- IANA IPv4 special-purpose address registry: https://www.iana.org/assignments/iana-ipv4-special-registry
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('networking', 'network-basics', 'Network basics and topologies: exam notes', $n$> **Exam focus:** About **2 of the 100 questions** (estimate from the 2024 papers) come from network basics. Most asked: **topologies** (bus, star, ring, mesh, tree) and their weak points, **peer-to-peer vs client–server**, **LAN, MAN, WAN and PAN**, **intranet, extranet and VPN**, and **Ethernet basics** (IEEE 802.3, Xerox PARC, CSMA/CD).

## 1. Understand the topic

A **computer network** is two or more computers joined so they can **share data, files, printers and an internet connection**. Every network needs:

- **nodes** (computers, printers, phones);
- a **medium** to carry signals (cable or radio);
- **devices** to join the nodes (switch, router, access point);
- **protocols**, the rules both sides follow (TCP/IP).

**Why networks are used:** resource sharing (one printer for the lab), file sharing, communication (email, chat), central backup, and sharing one internet line.

## 2. Network types by size

| Type | Full form | Covers | Example |
| --- | --- | --- | --- |
| **PAN** | Personal Area Network | A few metres around one person | Phone + Bluetooth earphones + smartwatch |
| **LAN** | Local Area Network | One room, building or campus | ITI computer lab |
| **MAN** | Metropolitan Area Network | A city | Cable TV network, city-wide bank branches |
| **WAN** | Wide Area Network | Countries and continents | **The internet** (largest WAN) |

Others asked: **CAN** (Campus Area Network, often counted as a LAN), **SAN** (Storage Area Network, joins servers to storage), **WLAN** (wireless LAN).

## 3. Network models

| | Peer-to-peer (P2P) | Client–server |
| --- | --- | --- |
| Central server | **None** | **Yes**, a dedicated server |
| Role of each PC | **Every PC is both client and server** | Clients request, the server serves |
| Cost | Cheap | Costly (server hardware, software) |
| Security and backup | Each user manages their own | **Central**, easier to control |
| Best for | Home, small office (up to about 10 PCs) | Large offices, banks, schools |
| Windows name | **Workgroup** | **Domain** |

## 4. Topologies

**Topology** is the layout of a network. **Physical topology** = how cables actually run; **logical topology** = how data actually flows.

| Topology | Layout | Strength | Weakness |
| --- | --- | --- | --- |
| **Bus** | All PCs on **one main cable (backbone)** with a **terminator at each end** | Least cable, cheap | **A break in the backbone stops the whole network**; slows down as PCs are added |
| **Star** | Every PC on its own cable to a **central hub or switch** | Easy to add PCs; one cable fault affects one PC | **If the central device fails, all stop** |
| **Ring** | Each PC joined to the next in a **closed loop**; data goes one way | No collisions (token passing) | One break can stop the ring (unless it is a dual ring, like **FDDI**) |
| **Mesh** | Every PC joined to every other | **Most reliable**, many paths | Most cable and cost |
| **Tree** | **Several star networks joined to one bus backbone** | Easy to expand in levels | Backbone failure cuts off branches |
| **Hybrid** | A mix of two or more | Flexible | Complex |

**Full mesh formula:** links = **n(n − 1) / 2**. For 5 PCs: 5 × 4 / 2 = **10 links**. Each PC needs **n − 1** ports.

**Why terminators?** They **absorb the signal at the cable end so it does not reflect back** and corrupt data.

**Token passing:** in a token ring, a small frame called the **token** goes round; only the PC holding the token can send. Standard: **IEEE 802.5**.

Try it: pick a topology, then cut a cable or make the hub fail and see which PCs lose the network.

{{tool:topology}}

## 5. Ethernet in brief

- **Ethernet** is the standard for **wired LANs**, defined in **IEEE 802.3**.
- Developed at **Xerox PARC** in the 1970s by **Robert Metcalfe** and David Boggs.
- The original Ethernet shared one cable and used **CSMA/CD** (Carrier Sense Multiple Access with **Collision Detection**): listen, send, and if a collision happens, stop and retry after a random wait.
- **Wi-Fi uses CSMA/CA** (Collision **Avoidance**) instead, because a radio cannot listen while it sends.
- Modern Ethernet runs on a **star topology** with switches, full duplex, so collisions no longer happen.

## 6. Intranet, extranet, internet and VPN

| Term | Who can use it |
| --- | --- |
| **Internet** | Everyone in the world; public |
| **Intranet** | **Only the organisation's own staff**; a private network using internet technology (web pages, email) |
| **Extranet** | Part of an intranet **opened to chosen outsiders** such as suppliers, partners or dealers |
| **VPN** (Virtual Private Network) | Makes a **secure, encrypted tunnel over the public internet** so a remote user can work as if inside the office LAN |

## 7. Other basic terms

- **Node**: any device on the network. **Host**: a node with an IP address that sends or receives data.
- **Server**: a computer that provides a service (file, print, web, mail). **Client**: a computer that uses it.
- **Bandwidth**: the most data a link can carry per second, in **bps** (bits per second). 1 Gbps = 1000 Mbps.
- **Backbone**: the main high-speed cable or link that joins smaller networks.
- **Network interface card (NIC)**: the card that joins a computer to the network.

Try it: sort networks by size, model and who can use them, then pick the transmission mode.

{{tool:nettypes}}

## 8. Exam insights
**Counting questions on topologies** (asked often, with n devices):

| Topology | Cables or links | Failure effect |
| --- | --- | --- |
| **Full mesh** | **n(n − 1) / 2** links; each device needs **n − 1** ports | Very reliable |
| **Star** | **n** cables, all to the hub/switch | Centre fails → all fail; one cable fails → one PC |
| **Ring** | **n** links | One break can stop the ring (unless dual ring) |
| **Bus** | 1 backbone + n drop lines; **terminators** at both ends | Backbone break stops all |

Example: a full mesh of **6** computers needs 6 × 5 / 2 = **15** links.

**Client–server vs peer-to-peer at a glance:** central control, security and backups favour **client–server**; low cost and small size (up to about 10 PCs) favour **peer-to-peer**.

**Transmission modes with everyday examples:** simplex = **TV broadcast, keyboard to PC**; half-duplex = **walkie-talkie**; full-duplex = **phone call**.

> **Trap:** "Physical star, logical bus" is a **hub**-based network: it is wired as a star but every PC hears every signal, as on a bus.

## 9. Asked in past papers

- Which network model keeps files on a central computer that serves others → **client–server**.
- In which network is every computer both client and server → **peer-to-peer**.
- Why a bus needs terminators → **to stop signals reflecting back**.
- Data passing from one computer to the next in a closed loop → **ring**.
- Several star networks joined through one main cable → **tree**.
- IEEE 802.3 describes → **Ethernet**; Ethernet was developed at → **Xerox PARC**.

## 10. Easily confused

- **Tree vs hybrid**: a tree is specifically **stars on a bus**; hybrid is any mix.
- **Physical vs logical topology**: a hub-based star is **physically a star but logically a bus** (every PC hears every signal).
- **Intranet vs extranet**: intranet = staff only; extranet = staff **plus selected outsiders**.
- **CSMA/CD vs CSMA/CA**: **D** = Detect (wired Ethernet); **A** = Avoid (Wi-Fi).
- **MAN vs WAN**: MAN is one **city**; WAN crosses **countries**.

## 11. Memory aids

- Size order: **P-L-M-W** (Personal, Local, Metropolitan, Wide): "**P**lease **L**et **M**e **W**in".
- **Bus** = one road, a pothole stops all traffic. **Star** = a wheel hub, break the hub and all stop.
- **Mesh links** = n(n − 1) / 2, the same as handshakes in a room.

## 12. One-minute revision

- PAN < LAN < MAN < WAN; the internet is the largest WAN.
- P2P = no server, every PC is both; client–server = central server.
- Bus: backbone + terminators; Star: central switch; Ring: closed loop, token; Mesh: most reliable; Tree: stars on a bus.
- Ethernet = IEEE 802.3, Xerox PARC, CSMA/CD. Wi-Fi = 802.11, CSMA/CA.
- Intranet = inside only; extranet = plus partners; VPN = secure tunnel over the internet.

## 13. Practice questions

**Q1 (Easy).** Which network covers a single computer lab?
- A) WAN  B) MAN  C) LAN  D) PAN
- **Answer: C.** A LAN covers a room, building or campus.

**Q2 (Easy).** In which topology does every computer connect to a central switch?
- A) Bus  B) Star  C) Ring  D) Mesh
- **Answer: B.**

**Q3 (Easy).** Which is the largest WAN in the world?
- A) Intranet  B) The internet  C) Extranet  D) A city MAN
- **Answer: B.**

**Q4 (Medium).** How many links does a full mesh of 6 computers need?
- A) 12  B) 15  C) 30  D) 36
- **Answer: B.** 6 × 5 / 2 = 15.

**Q5 (Medium).** A company lets its dealers log in to part of its private network to place orders. This part is an:
- A) Intranet  B) Extranet  C) Internet  D) PAN
- **Answer: B.** Selected outsiders get access.

**Q6 (Medium).** What is the main weakness of a bus topology?
- A) It needs the most cable  B) A break in the main cable stops the network  C) Each PC needs many ports  D) It cannot use Ethernet
- **Answer: B.**

**Q7 (Medium).** Which access method did the original Ethernet use?
- A) Token passing  B) CSMA/CA  C) CSMA/CD  D) Polling
- **Answer: C.**

**Q8 (Hard).** A hub-based star network behaves logically like which topology?
- A) Ring  B) Bus  C) Mesh  D) Tree
- **Answer: B.** The hub repeats every signal to every PC, as on a shared bus.

**Q9 (Medium).** How many links does a full mesh of 6 devices need?
- A) 6  B) 12  C) 15  D) 30
- **Answer: C.** 6 × 5 / 2 = 15.

**Q10 (Hard).** Which topology needs terminators at both ends of the main cable?
- A) Star  B) Ring  C) Bus  D) Mesh
- **Answer: C.** Terminators stop the signal reflecting back along the bus.

## Sources

- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE 802.3 Ethernet working group: https://www.ieee802.org/3/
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

Try it: build a packet layer by layer, decode each header, then unwrap it at the server. Change the app to see which parts change.

{{tool:packet}}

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

Try it: tap a layer to see its data unit, devices, protocols and a common exam question.

{{tool:osi}}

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
| **HTTP**<small>HyperText Transfer Protocol</small> | Web pages | **80** |
| **HTTPS**<small>HyperText Transfer Protocol Secure</small> | Secure web (TLS) | **443** |
| **FTP**<small>File Transfer Protocol</small> | File transfer | **20** (data), **21** (control) |
| **SSH**<small>Secure Shell</small> | Secure remote login | **22** |
| **Telnet**<small>Teletype Network</small> | Remote login (not encrypted) | **23** |
| **SMTP**<small>Simple Mail Transfer Protocol</small> | **Sending** email | **25** |
| **DNS**<small>Domain Name System</small> | Names to IP addresses | **53** |
| **DHCP**<small>Dynamic Host Configuration Protocol</small> | **Gives IP addresses automatically** | 67/68 |
| TFTP<small>Trivial File Transfer Protocol</small> | Simple file transfer over UDP | 69 |
| **POP3**<small>Post Office Protocol version 3</small> | **Receiving** email (downloads) | **110** |
| NTP<small>Network Time Protocol</small> | Time synchronisation | 123 |
| **IMAP**<small>Internet Message Access Protocol</small> | Receiving email (kept on server) | **143** |
| SNMP<small>Simple Network Management Protocol</small> | Network management | 161 |
| RDP<small>Remote Desktop Protocol</small> | Windows Remote Desktop | 3389 |

- **ARP** (Address Resolution Protocol) finds the **MAC address for a known IP address**; RARP does the reverse.
- **ICMP** carries error and test messages; **ping** uses ICMP echo to test whether another computer answers; **tracert/traceroute** shows the route.
- **SLIP** (Serial Line Internet Protocol) sent IP over a **serial line**. **PPP** (Point-to-Point Protocol) **replaced it**, adding **error checking and login authentication** (PAP, CHAP).
- **RPC** (Remote Procedure Call): a program runs a procedure that actually executes on another computer.
- **Samba** lets Linux/UNIX share files and printers with Windows using the **SMB** protocol.
- **NAT** lets many private addresses share one public IP.
- Useful commands: **ipconfig** (Windows) / **ifconfig** or `ip a` (Linux) show your own address; **ipconfig /all** shows the MAC; **nslookup** queries DNS; **netstat** lists connections.

Try it: read the job and tap the protocol that does it.

{{tool:pick}}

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

## 9. Exam insights
**What happens when you open a website** (the whole model in one story):
1. **DNS** (Application, UDP 53) turns the name into an IP address.
2. **TCP** (Transport) opens a connection with the **three-way handshake: SYN → SYN-ACK → ACK**, to port **443**.
3. **TLS** encrypts the session (Presentation job; TLS 1.3 needs one round trip).
4. **IP** (Network) puts source and destination IP addresses on each packet; routers forward it hop by hop, and **TTL** drops by 1 at each router.
5. **ARP** finds the MAC address of the **default gateway**; Ethernet or Wi-Fi (Data Link) puts it in the frame, with an **FCS/CRC** for error checks.
6. The NIC sends **bits** as electrical, light or radio signals (Physical).

| If the question mentions… | The layer is |
| --- | --- |
| Port number, segment, flow control, TCP/UDP | **4 Transport** |
| IP address, routing, packet, router, TTL | **3 Network** |
| MAC address, frame, switch, CRC | **2 Data Link** |
| Encryption, compression, format translation | **6 Presentation** |
| Dialogue control, checkpoints, session setup | **5 Session** |
| Cable, voltage, hub, repeater, bits | **1 Physical** |

> **Trap:** The **IP address changes never** along the path, but the **MAC addresses change at every router**, because each hop is a new frame.

> **Remember:** TCP = **phone call** (connect first, every word confirmed). UDP = **post card** (just send it). Video calls, DNS lookups and online games use UDP because speed matters more than resending.

## 10. Asked in past papers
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

## 11. Easily confused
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

## 12. Memory aids
- **Please Do Not Throw Sausage Pizza Away** (1 → 7).
- **Bits → Frames → Packets → Segments → Data** ("Big Fat Pigs Sit Down").
- **Hub 1, Switch 2, Router 3**.
- **48 – 32 – 128**: MAC, IPv4, IPv6 bits.
- **Ports**: 20/21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS.

## 13. One-minute revision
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

## 14. Practice questions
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

**Q11 (Medium).** What is the correct order of the TCP three-way handshake?
- A) ACK, SYN, SYN-ACK  B) SYN, SYN-ACK, ACK  C) SYN, ACK, FIN  D) SYN-ACK, SYN, ACK
- **Answer: B.**

**Q12 (Hard).** As a packet crosses three routers, which address stays the same from source to destination?
- A) Source MAC  B) Destination MAC  C) Destination IP  D) All of them change
- **Answer: C.** MAC addresses are rewritten at every hop; the IP addresses stay (unless NAT is used).

## Sources
- DGT COPA CTS 3.0, pages 11-13 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IANA port number registry: https://www.iana.org/assignments/service-names-port-numbers
- RFC 1918 (private IPv4 addresses): https://www.rfc-editor.org/rfc/rfc1918
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('networking', 'protocols-ports', 'Protocols and port numbers: exam notes', $n$> **Exam focus:** About **1 to 2 of the 100 questions** (estimate from the 2024 papers) come from protocols and ports. Most asked: **TCP vs UDP**, **what each protocol does** (HTTP, FTP, SMTP, POP3, IMAP, DNS, DHCP, ARP, ICMP, Telnet, SSH), **well-known port numbers**, and older link protocols (**SLIP, PPP**) and **RPC**.

## 1. Understand the topic

A **protocol** is a set of rules for how two devices send and understand data. The internet uses the **TCP/IP suite**: many protocols, each doing one job.

A **port number** (0 to 65535) tells the computer **which program** should get the data. An **IP address finds the computer; the port finds the program on it.** IP address + port together make a **socket**, for example 192.168.1.10:80.

| Range | Name | Example |
| --- | --- | --- |
| **0–1023** | **Well-known ports** | 80 HTTP, 443 HTTPS |
| 1024–49151 | Registered ports | 3306 MySQL, 3389 RDP |
| 49152–65535 | Dynamic / private (temporary) | Used by your browser for one connection |

Try it: step through every protocol your PC uses to open one web page. Choose HTTP to see what is missing.

{{tool:journey}}

## 2. TCP and UDP (Transport layer)

| | **TCP** (Transmission Control Protocol) | **UDP** (User Datagram Protocol) |
| --- | --- | --- |
| Connection | **Connection-oriented**: sets up a connection first | **Connectionless**: just sends |
| Reliability | **Reliable**: acknowledgements, resends lost data, keeps order | **No guarantee**: no acknowledgements, no resend |
| Speed | Slower, more overhead (20-byte header) | **Faster**, low overhead (8-byte header) |
| Data unit | **Segment** | **Datagram** |
| Used by | Web (HTTP/HTTPS), email, FTP, SSH | **DNS queries, DHCP, video/voice streaming, online games, TFTP, SNMP** |

**TCP three-way handshake:** **SYN → SYN-ACK → ACK**. Closing uses **FIN** and ACK. **Flow control** (sliding window) stops a fast sender from flooding a slow receiver.

Try it: sort everyday apps into TCP or UDP, then match each protocol to its secure version.

{{tool:tcpudp}}

## 3. Important protocols and port numbers

| Protocol | Full form | Job | Port |
| --- | --- | --- | --- |
| **FTP** | File Transfer Protocol | **Upload and download files** | **20 (data), 21 (control)** |
| **SFTP** | SSH File Transfer Protocol | Secure file transfer over SSH | 22 |
| **TFTP** | Trivial FTP | Simple file transfer, no login (UDP) | 69 |
| **SSH** | Secure Shell | **Secure (encrypted) remote login** | **22** |
| **Telnet** | Teletype Network | Remote login, **not encrypted** | **23** |
| **SMTP** | Simple Mail Transfer Protocol | **Send** email | **25** (587 for clients) |
| **DNS** | Domain Name System | Domain name → IP address | **53** (UDP and TCP) |
| **DHCP** | Dynamic Host Configuration Protocol | **Gives IP addresses automatically** | 67 (server), 68 (client), UDP |
| **HTTP** | HyperText Transfer Protocol | Web pages | **80** |
| **POP3** | Post Office Protocol 3 | **Download** email to one device | **110** |
| **NTP** | Network Time Protocol | Sets the clock | 123 |
| **IMAP** | Internet Message Access Protocol | Read email **kept on the server**, synced on all devices | **143** |
| **SNMP** | Simple Network Management Protocol | Monitor and manage network devices | 161 |
| **HTTPS** | HTTP Secure (HTTP over TLS/SSL) | **Encrypted** web pages; padlock | **443** |
| **SMB** | Server Message Block | Windows file and printer sharing | 445 |
| **RDP** | Remote Desktop Protocol | Windows remote desktop | 3389 |

Protocols **without a port** (they work below the Transport layer):

- **IP** (Internet Protocol): addresses and routes packets (Network layer).
- **ARP** (Address Resolution Protocol): finds the **MAC address for a known IP address** on the LAN. **RARP** does the reverse (MAC → IP).
- **ICMP** (Internet Control Message Protocol): error and test messages; **used by ping and tracert**.

Try it: flip the cards until you know every port both ways (port → protocol and protocol → port).

{{tool:ports}}

## 4. Older and other protocols asked

- **SLIP** (Serial Line Internet Protocol): an early way to send IP packets over a **serial line** (dial-up modem). No error checking, no login.
- **PPP** (Point-to-Point Protocol): **replaced SLIP**; adds **error checking and authentication** (PAP, CHAP). PPPoE is used on broadband.
- **RPC** (Remote Procedure Call): a program **calls a procedure that actually runs on another computer**, as if it were local.
- **BOOTP**: the older protocol that DHCP grew out of.
- **Routing protocols**: **RIP** (counts hops, maximum 15), **OSPF** (link-state, inside one organisation), **BGP** (between ISPs; the routing protocol of the internet).
- **HTTP status codes:** **200** OK, **301** moved permanently, **404 not found**, **500** server error.
- **HTTP methods:** **GET** asks for a page (data in the URL); **POST** sends form data in the request body.

Try it: read the job and tap the protocol that does it.

{{tool:pick}}

## 5. Exam insights
**Learn ports in families, not as a list:**

| Family | Ports | Hook |
| --- | --- | --- |
| File transfer | **20/21 FTP**, **22 SFTP (via SSH)**, **69 TFTP (UDP)** | "21 = FTP's control desk, 20 = its data truck" |
| Remote login | **22 SSH** (secure), **23 Telnet** (plain text), **3389 RDP** | SSH is one less than Telnet and much safer |
| Email | **25 SMTP** send, **110 POP3**, **143 IMAP**; secure: **465/587**, **995**, **993** | "Send at 25, pop at 110, map at 143" |
| Web | **80 HTTP**, **443 HTTPS**, 8080 alternate HTTP | |
| Names and addresses | **53 DNS**, **67/68 DHCP** (UDP), **123 NTP** | |
| Management | **161/162 SNMP** (UDP), **389 LDAP**, **445 SMB** | |

- **Well-known ports: 0–1023**; registered: 1024–49151; dynamic (temporary client ports): 49152–65535.
- A **socket** = IP address + port, for example `142.250.1.1:443`.
- Protocols that need speed use **UDP**: DNS queries, DHCP, TFTP, SNMP, NTP, VoIP and video.

> **Trap:** **DNS uses both**: UDP 53 for normal lookups, TCP 53 for zone transfers and large replies. If an option says "DNS uses only TCP", it is wrong.

> **Remember:** Secure versions usually get a **new port**: HTTP 80 → HTTPS 443, POP3 110 → POP3S 995, IMAP 143 → IMAPS 993.

## 6. Asked in past papers

- Protocol made for uploading and downloading files → **FTP**.
- Transport protocol faster than TCP that does not confirm delivery → **UDP**.
- Early protocol for IP over a **serial line** → **SLIP**; its replacement with error checking and login → **PPP**.
- A program calling a procedure that runs on another computer → **RPC**.

## 7. Easily confused

- **SMTP vs POP3 vs IMAP**: SMTP **sends**; POP3 **downloads** (usually removes from server); IMAP **keeps on server** and syncs.
- **SSH vs Telnet**: both remote login; **SSH (22) is encrypted**, Telnet (23) is not.
- **HTTP vs HTTPS**: 80 vs **443**; the S means TLS encryption.
- **ARP vs DNS**: ARP: IP → **MAC**; DNS: **name → IP**.
- **FTP 20 vs 21**: **21 = control (commands)**, 20 = data.
- **DHCP vs DNS**: DHCP **gives** addresses; DNS **looks up** names.

## 8. Memory aids

- Ports in order: **20-21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS**. Say it as "**F**ile **S**ecure **T**elnet **S**end, **D**omain, **W**eb, **P**ost, **I**nbox, **S**ecure-web".
- **UDP = "U Don't get Proof"** of delivery.
- **POP** = post office: you **take the letter home**. **IMAP** = letter **stays in the office**, you read it there from any place.
- TCP handshake: "**SYN**, **SYN-ACK**, **ACK**" = "Hello? Hello, I hear you. Good, let's talk."

## 9. One-minute revision

- TCP: connection-oriented, reliable, segments, handshake. UDP: connectionless, fast, datagrams; DNS, DHCP, streaming.
- FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, HTTP 80, POP3 110, IMAP 143, HTTPS 443, RDP 3389.
- ARP: IP → MAC. ICMP: ping. DHCP: automatic IP. DNS: name → IP.
- SLIP → PPP (adds error check and login). RPC = run a procedure on another computer.
- Well-known ports: 0–1023. IP + port = socket.

## 10. Practice questions

**Q1 (Easy).** Which port does HTTPS use by default?
- A) 80  B) 21  C) 443  D) 25
- **Answer: C.**

**Q2 (Easy).** Which protocol gives IP addresses to computers automatically?
- A) DNS  B) DHCP  C) FTP  D) ARP
- **Answer: B.**

**Q3 (Easy).** Which protocol sends email from a client to a mail server?
- A) POP3  B) IMAP  C) SMTP  D) HTTP
- **Answer: C.**

**Q4 (Medium).** Which statement about UDP is true?
- A) It sets up a connection first  B) It resends lost data  C) It does not confirm delivery  D) It is used for email
- **Answer: C.**

**Q5 (Medium).** What is the correct order of the TCP three-way handshake?
- A) ACK, SYN, SYN-ACK  B) SYN, SYN-ACK, ACK  C) SYN, ACK, FIN  D) FIN, ACK, SYN
- **Answer: B.**

**Q6 (Medium).** Which protocol finds the MAC address that belongs to an IP address on a LAN?
- A) RARP  B) DNS  C) ARP  D) ICMP
- **Answer: C.**

**Q7 (Medium).** Telnet and SSH both give remote login. Why is SSH preferred?
- A) It is faster  B) It encrypts the session  C) It needs no password  D) It uses UDP
- **Answer: B.**

**Q8 (Hard).** Which port does FTP use for its control connection?
- A) 20  B) 21  C) 22  D) 69
- **Answer: B.** Port 20 carries the data.

**Q9 (Medium).** Which port does Remote Desktop Protocol (RDP) use?
- A) 22  B) 443  C) 3389  D) 8080
- **Answer: C.**

**Q10 (Hard).** Which pair of protocols both run over UDP?
- A) HTTP and FTP  B) DHCP and TFTP  C) SMTP and SSH  D) Telnet and IMAP
- **Answer: B.** DHCP (67/68) and TFTP (69) use UDP; the others use TCP.

## Sources

- IANA service name and port number registry: https://www.iana.org/assignments/service-names-port-numbers
- RFC 793 / RFC 9293 (TCP), RFC 768 (UDP), RFC 1661 (PPP), RFC 1055 (SLIP).
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('networking', 'transmission-media', 'Transmission media and cables: exam notes', $n$> **Exam focus:** About **1 to 2 of the 100 questions** (estimate from the 2024 papers) come from transmission media. Most asked: **guided vs unguided media**, **twisted pair categories** (Cat 5e, Cat 6), **coaxial cable types** (RG-58, RG-59), **optical fibre** (single-mode vs multimode, connectors LC/SC/ST), **connectors** (RJ-45, RJ-11, BNC) and **straight-through vs crossover** cables.

## 1. Understand the topic

A **transmission medium** is the path a signal travels on between two devices.

- **Guided (wired) media**: the signal follows a physical path: **twisted pair, coaxial cable, optical fibre**.
- **Unguided (wireless) media**: the signal travels through air or space: **radio waves, microwaves, infrared**.

Copper cables carry **electrical signals**; fibre carries **light**; wireless carries **electromagnetic waves**.

## 2. Twisted pair cable

Pairs of insulated copper wires are **twisted together to reduce crosstalk and electromagnetic interference (EMI)**. A LAN cable has **4 pairs (8 wires)** and uses an **RJ-45** connector; a telephone line uses **RJ-11**.

- **UTP** (Unshielded Twisted Pair): no shield; cheap; **most common LAN cable**.
- **STP** (Shielded Twisted Pair): has a foil or braid shield; better against interference; costlier.

| Category | Top speed (common use) | Notes |
| --- | --- | --- |
| Cat 3 | 10 Mbps | Old 10BASE-T Ethernet, telephones |
| Cat 5 | 100 Mbps | Fast Ethernet |
| **Cat 5e** | **1 Gbps** | "enhanced"; most common in labs |
| **Cat 6** | 1 Gbps (10 Gbps up to about 55 m) | 250 MHz |
| Cat 6a | 10 Gbps up to 100 m | 500 MHz |
| Cat 7 / Cat 8 | 10 Gbps / 25–40 Gbps | shielded, data centres |

**The 100 m rule:** one twisted-pair Ethernet run (switch to PC) should be at most **100 metres**. For longer runs use a **switch or repeater in between, or optical fibre**.

## 3. Coaxial cable

A **centre copper conductor**, then **insulation (dielectric)**, then a **braided metal shield**, then an **outer jacket**. The shield blocks interference.

| Cable | Impedance | Use |
| --- | --- | --- |
| **RG-58** | **50 ohm** | **Thin Ethernet (10BASE2)**, up to 185 m |
| RG-8 | 50 ohm | **Thick Ethernet (10BASE5)**, up to 500 m |
| **RG-59** | **75 ohm** | **Cable TV**, CCTV |
| RG-6 | 75 ohm | Cable TV, satellite dish, cable broadband |

Connector: **BNC** (Bayonet Neill–Concelman); a **T-connector** joined PCs on thin Ethernet, and a **terminator** closed each end.

## 4. Optical fibre

Data travels as **pulses of light** through a glass or plastic **core**, kept inside by **total internal reflection** at the **cladding**.

**Advantages:** highest bandwidth, longest distance, **immune to electrical interference**, hard to tap, light and thin. **Disadvantages:** costly, fragile, needs special tools to join (splicing).

| | Single-mode (SMF) | Multimode (MMF) |
| --- | --- | --- |
| Core | Very thin (about **9 µm**) | Thicker (**50 or 62.5 µm**) |
| Light source | **Laser** | **LED** or low-cost laser |
| Distance | **Long (many km)** | Short (up to about 2 km, often 300–550 m at high speed) |
| Use | ISP links, between cities, FTTH | Inside buildings, data centres |

**Fibre connectors:** **LC** (Lucent / little connector, small, push-pull), **SC** (square, push-pull), **ST** (round, bayonet twist). A **media converter** joins copper RJ-45 to fibre.

## 5. Ethernet naming

Read **10BASE-T** as **10** Mbps, **BASE**band, **T**wisted pair.

| Name | Speed | Medium | Max length |
| --- | --- | --- | --- |
| 10BASE5 | 10 Mbps | Thick coax | 500 m |
| 10BASE2 | 10 Mbps | Thin coax (RG-58) | 185 m (about 200) |
| 10BASE-T | 10 Mbps | Cat 3 UTP | 100 m |
| **100BASE-TX** | **100 Mbps (Fast Ethernet)** | Cat 5 UTP | 100 m |
| **1000BASE-T** | **1 Gbps (Gigabit)** | Cat 5e/6 UTP | 100 m |
| 1000BASE-SX / LX | 1 Gbps | Multimode / single-mode fibre | 550 m / 5 km |
| 10GBASE-SR / **LR** | 10 Gbps | Multimode / **single-mode fibre** | 300 m / **10 km** |

## 6. Making LAN cables (T568A and T568B)

| Pin | T568B colour | T568A colour |
| --- | --- | --- |
| 1 | White–orange | White–green |
| 2 | Orange | Green |
| 3 | White–green | White–orange |
| 4 | Blue | Blue |
| 5 | White–blue | White–blue |
| 6 | Green | Orange |
| 7 | White–brown | White–brown |
| 8 | Brown | Brown |

- **Straight-through cable**: **same standard on both ends** (B–B). Joins **unlike devices**: PC to switch, router to switch.
- **Crossover cable**: **T568A on one end, T568B on the other**. Joins **like devices**: PC to PC, switch to switch. (Pins 1↔3 and 2↔6 cross.)
- **Rollover (console) cable**: pins reversed 1↔8; joins a PC to the **console port** of a router or switch.
- In 10/100 Mbps Ethernet, **pins 1, 2, 3 and 6** carry data; Gigabit uses all 8.
- Tools: **crimping tool** (fixes RJ-45 plugs), **punch-down tool** (fixes wires into a patch panel or keystone jack), **cable tester**.
- Modern switch ports have **Auto-MDIX**, so either cable type usually works.

Try it: pick the right cable for each job, compare the cables side by side, and tap the T568B colours in pin order.

{{tool:cable}}

## 7. Unguided (wireless) media

| Medium | Range and use |
| --- | --- |
| **Radio waves** | All directions; pass through walls; Wi-Fi, FM radio, mobile phones |
| **Microwaves** | **Line of sight**; dish antennas on towers; satellite links |
| **Infrared** | Very short range, **cannot pass through walls**; TV remote |

## 8. Signal problems

- **Attenuation**: the signal **gets weaker with distance**; fixed with a **repeater**.
- **Crosstalk**: a signal leaking from one wire pair into another; reduced by **twisting**.
- **EMI / noise**: interference from motors, power lines; reduced by **shielding** or fibre.

## 9. Exam insights
**Pick the cable by the situation:**

| Situation | Best choice | Why |
| --- | --- | --- |
| Office LAN, under 100 m | **UTP Cat 6** | Cheap, easy, 1 Gbps (10 Gbps up to 55 m) |
| Near motors, lifts, heavy machines | **STP** or **fibre** | Shielding or no EMI at all |
| Between buildings, kilometres | **Single-mode fibre** | Low loss, very long reach |
| Inside a data centre, short runs | **Multimode fibre** or Cat 6a | Cheaper optics, high speed |
| Cable TV, CCTV | **Coaxial (RG-6 / RG-59)** | 75 Ω, carries video well |
| No cable possible, across a valley | **Microwave** (line of sight) | Wireless link between towers |

**Why each speed has a limit:** signals get weaker (**attenuation**), pick up noise (**EMI**) and leak into nearby pairs (**crosstalk**). Twisting the pairs, shielding and using light instead of electricity all fight these.

**Straight-through or crossover?** Different kinds of device (PC ↔ switch, switch ↔ router) → **straight-through** (both ends T568B). Same kind (PC ↔ PC, switch ↔ switch) → **crossover** (T568A at one end, T568B at the other). Modern ports with **Auto-MDIX** work with either.

> **Trap:** Fibre is immune to **electromagnetic interference**, but it is **not** immune to bending: a sharp bend loses light.

## 10. Asked in past papers

- Impedance of RG-59 → **75 ohm**; coax used in thin Ethernet (10BASE2) → **RG-58**.
- Ethernet standard carrying 10 Gbps over single-mode fibre up to 10 km → **10GBASE-LR**.
- Which is a fibre-optic connector → **LC**.

## 11. Easily confused

- **RJ-45 vs RJ-11**: RJ-45 = 8 pins, LAN; RJ-11 = 6 positions (usually 2 or 4 contacts: 6P2C / 6P4C), telephone.
- **RG-58 vs RG-59**: 58 = **50 ohm**, Ethernet; 59 = **75 ohm**, TV.
- **Single-mode vs multimode**: single = thin core, laser, **long**; multi = thick core, LED, short.
- **Straight vs crossover**: unlike devices → straight; like devices → crossover.
- **Attenuation vs crosstalk**: weakening vs leaking.

## 12. Memory aids

- "**Single** person goes **far** alone": single-mode = long distance.
- "**59** is for **TV**" (RG-59, 75 ohm). "**58** is for **Ethernet**" (50 ohm).
- **T568B** starts with **orange**: "**B**right **o**range first".
- **10BASE-T**: speed, BASE, medium (T = twisted, F = fibre, 2 ≈ 200 m, 5 = 500 m).

## 13. One-minute revision

- Guided: twisted pair, coax, fibre. Unguided: radio, microwave, infrared.
- UTP is the usual LAN cable; RJ-45; 100 m limit; Cat 5e/6 for gigabit.
- Coax: centre conductor, insulation, braided shield, jacket; BNC connector.
- Fibre: light, total internal reflection; SMF = laser, km; MMF = LED, short; LC/SC/ST.
- Straight = unlike devices; crossover = like devices; rollover = console.

## 14. Practice questions

**Q1 (Easy).** Which connector is used on a twisted pair LAN cable?
- A) RJ-11  B) RJ-45  C) BNC  D) LC
- **Answer: B.**

**Q2 (Easy).** Optical fibre carries data as:
- A) Electric current  B) Radio waves  C) Pulses of light  D) Sound waves
- **Answer: C.**

**Q3 (Easy).** Why are the wires in a twisted pair cable twisted?
- A) To make the cable stronger  B) To reduce crosstalk and interference  C) To carry light  D) To save copper
- **Answer: B.**

**Q4 (Medium).** What is the maximum recommended length of one UTP Ethernet run?
- A) 50 m  B) 100 m  C) 185 m  D) 500 m
- **Answer: B.**

**Q5 (Medium).** Which cable joins two computers directly, without a switch, when the ports lack Auto-MDIX?
- A) Straight-through  B) Crossover  C) Rollover  D) Coaxial
- **Answer: B.** Like devices need a crossover cable.

**Q6 (Medium).** Which fibre type uses a laser and carries signals over many kilometres?
- A) Multimode  B) Single-mode  C) Plastic fibre  D) Coaxial fibre
- **Answer: B.**

**Q7 (Medium).** In 100BASE-TX, what does "T" stand for?
- A) Thick coax  B) Twisted pair  C) Token  D) Terminator
- **Answer: B.**

**Q8 (Hard).** Microwave links between towers need:
- A) A coaxial backbone  B) A clear line of sight  C) A crossover cable  D) Infrared repeaters
- **Answer: B.**

**Q9 (Medium).** Which cable would you choose next to heavy electric motors in a workshop?
- A) Plain UTP  B) Optical fibre  C) Telephone cable  D) Any cable
- **Answer: B.** Fibre carries light, so motors cannot interfere with it (STP is the copper choice).

**Q10 (Hard).** Two PCs are joined directly without a switch, and the ports have no Auto-MDIX. Which cable is needed?
- A) Straight-through  B) Crossover  C) Rollover (console)  D) Coaxial
- **Answer: B.** Same kind of device at both ends.

## Sources

- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE 802.3 Ethernet working group: https://www.ieee802.org/3/
- ANSI/TIA-568 cabling standard (T568A and T568B wiring).
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('networking', 'wireless-mobile', 'Wireless and mobile networks: exam notes', $n$> **Exam focus:** Usually **0 to 1 of the 100 questions** (estimate from the 2024 papers) come from wireless and mobile networks, but the facts are short and easy marks. Most asked: **Wi-Fi is IEEE 802.11**, **SSID**, **Wi-Fi security (WEP, WPA, WPA2, WPA3)**, **2.4 GHz vs 5 GHz**, **Bluetooth** (piconet, 802.15), **hotspot and tethering**, and **mobile generations (1G to 5G)**.

## 1. Understand the topic

A **wireless network** sends data by **radio waves** instead of cables.

- **WLAN** (Wireless LAN), called **Wi-Fi**, follows the **IEEE 802.11** family.
- An **access point (AP)** or **Wi-Fi router** joins wireless devices to the wired LAN.
- The **SSID** (Service Set Identifier) is the **name of the wireless network** you see in the list.

**Modes:** **Infrastructure mode** = devices talk through an access point (normal). **Ad hoc mode** = devices talk **directly to each other without an access point**.

## 2. Wi-Fi standards

| Standard | Wi-Fi name | Band | Top speed (theory) | Year |
| --- | --- | --- | --- | --- |
| 802.11b | (Wi-Fi 1) | 2.4 GHz | 11 Mbps | 1999 |
| 802.11a | (Wi-Fi 2) | 5 GHz | 54 Mbps | 1999 |
| 802.11g | (Wi-Fi 3) | 2.4 GHz | 54 Mbps | 2003 |
| **802.11n** | **Wi-Fi 4** | 2.4 and 5 GHz | 600 Mbps; brought **MIMO** | 2009 |
| **802.11ac** | **Wi-Fi 5** | 5 GHz | about 3.5–6.9 Gbps | 2013 |
| **802.11ax** | **Wi-Fi 6 / 6E** | 2.4 and 5 GHz (**6E adds 6 GHz**) | about 9.6 Gbps | 2019–2021 |
| 802.11be | Wi-Fi 7 | 2.4, 5 and 6 GHz | about 46 Gbps | 2024 |

**MIMO** (Multiple Input, Multiple Output) = **several antennas send and receive at the same time** for more speed.

**2.4 GHz vs 5 GHz:** 2.4 GHz has **longer range and passes walls better** but is slower and crowded (only **channels 1, 6 and 11 do not overlap**). 5 GHz is **faster with shorter range**.

**Access method:** Wi-Fi uses **CSMA/CA** (collision avoidance); wired Ethernet used CSMA/CD.

## 3. Wi-Fi security

| Method | Full form | Status |
| --- | --- | --- |
| Open | No password | Unsafe |
| **WEP** | Wired Equivalent Privacy | **Broken; can be cracked in minutes; never use** |
| WPA | Wi-Fi Protected Access (TKIP) | Old, weak |
| **WPA2** | WPA2 with **AES** encryption | Still common and acceptable |
| **WPA3** | Latest (2018), SAE handshake | **Strongest** |

Other router settings:

- **WPS** (Wi-Fi Protected Setup): join a device by **pressing a button** or typing a PIN; convenient but risky, so often turned off.
- **MAC filtering**: allows **only listed MAC addresses** to join.
- **Hiding the SSID** (turning off SSID broadcast): the name **does not show in the list**; users must type it. It is weak protection.
- **Guest network**: separate Wi-Fi for visitors.

**Better coverage:** place the access point **high and central**, away from metal and microwaves. A **range extender (repeater)** receives the signal and re-sends it to reach far rooms. A **mesh Wi-Fi** system uses several units working as one network.

## 4. Bluetooth and other short-range wireless

| Technology | Standard and range | Use |
| --- | --- | --- |
| **Bluetooth** | **IEEE 802.15.1**, **2.4 GHz**, about 10 m (class 2) | Earphones, mouse, file sharing; forms a **PAN** |
| **Infrared (IrDA)** | Line of sight, under 1 m | TV remote, old phones |
| **NFC** | Near Field Communication, about 4 cm | Tap-to-pay, phone pairing |
| **Zigbee** | IEEE 802.15.4, low power | Smart home sensors |
| **Li-Fi** | Uses **visible light from LED lamps** | Fast, cannot pass walls |
| **RFID**<small>Radio Frequency Identification</small> | Radio tags | Library books, FASTag toll |

A **piconet** is a Bluetooth network of **one master and up to 7 active slaves**. Several piconets joined form a **scatternet**. Bluetooth was named after the Danish king **Harald Bluetooth**.

## 5. Hotspot and tethering

- **Hotspot**: a place or device that gives internet over Wi-Fi.
- **Mobile hotspot / tethering**: a phone **shares its mobile data** with a laptop over **Wi-Fi**, **USB** or **Bluetooth**.

## 6. Mobile network generations

| Generation | Key technology | Main feature |
| --- | --- | --- |
| **1G** (1980s) | AMPS | **Analog voice** only |
| **2G** (1991) | **GSM**, CDMA | **Digital voice, SMS**; GPRS and EDGE gave slow data |
| **3G** (2001) | UMTS, HSPA | **Mobile internet**, video calls |
| **4G** (2009) | **LTE** (Long Term Evolution), WiMAX | **All-IP high-speed data**, HD video, VoLTE |
| **5G** (2019; India from Oct 2022) | NR (New Radio) | **Very high speed, very low latency**, IoT, smart cities |

- **GSM** = **Global System for Mobile communications**; uses a **SIM** (Subscriber Identity Module).
- **CDMA** = Code Division Multiple Access.
- **VoLTE** = Voice over LTE (calls over the 4G data network).
- **IMEI** = the 15-digit number that identifies the phone handset.

Try it: sort Wi-Fi standards, short-range wireless and 1G to 5G, then put Wi-Fi security in order.

{{tool:wireless}}

## 7. Exam insights
**Wi-Fi generations to remember:**

| Name | Standard | Band | Year |
| --- | --- | --- | --- |
| Wi-Fi 4 | 802.11n | 2.4 and 5 GHz | 2009 |
| Wi-Fi 5 | **802.11ac** | 5 GHz | 2013 |
| Wi-Fi 6 / 6E | **802.11ax** | 2.4, 5 (6E adds 6 GHz) | 2019 / 2020 |
| Wi-Fi 7 | 802.11be | 2.4, 5 and 6 GHz | 2024 |

**2.4 GHz vs 5 GHz:** 2.4 GHz goes **further and through walls** but is slower and crowded (only 3 non-overlapping channels: **1, 6 and 11**); 5 GHz is **faster** with more channels but shorter range.

**Security, best to worst:** **WPA3** (SAE) > **WPA2** (AES) > WPA (TKIP) > **WEP** (broken). An **open network** has no encryption at all.

**Mobile generations, one line each:** 1G analog voice; **2G GSM** digital voice and SMS; 3G mobile internet; **4G LTE** all-IP, VoLTE calls; **5G** very high speed and low latency (launched in India in **October 2022**).

> **Trap:** Bluetooth is a **PAN** technology (about 10 m), on **2.4 GHz** like most Wi-Fi; it is not a kind of Wi-Fi.

## 8. Asked in past papers

- IEEE standard family for wireless LAN (Wi-Fi) → **802.11**.

## 9. Easily confused

- **802.11 vs 802.3 vs 802.15**: Wi-Fi vs **Ethernet** vs **Bluetooth/PAN**.
- **SSID vs password**: SSID is only the **network name**.
- **WEP vs WPA3**: WEP is the **weakest**, WPA3 the **strongest**.
- **Hotspot vs access point**: an access point extends a LAN; a phone hotspot shares mobile data.
- **Ad hoc vs infrastructure**: no AP vs through an AP.

## 10. Memory aids

- "**11 is in the air**" (802.11 = wireless); "**3 is on the wire**" (802.3 = Ethernet).
- Security, worst to best: **W-E-P is "Weak, Easy, Pickable"**, then WPA, WPA2, **WPA3**.
- Bluetooth piconet: **1 + 7 = 8** devices.
- "Wi-Fi **6E** = **6** GHz Extended".

## 11. One-minute revision

- Wi-Fi = IEEE 802.11; SSID = network name; AP joins wireless to wired.
- Wi-Fi 4 = 802.11n, Wi-Fi 5 = 802.11ac, Wi-Fi 6 = 802.11ax; 6E adds 6 GHz.
- 2.4 GHz: longer range, channels 1/6/11; 5 GHz: faster, shorter range.
- WEP broken; WPA2-AES fine; WPA3 strongest. WPS = push button.
- Bluetooth 802.15.1, 2.4 GHz, piconet 1 + 7. 4G = LTE; GSM uses SIM.

## 12. Practice questions

**Q1 (Easy).** What is an SSID?
- A) The Wi-Fi password  B) The name of a wireless network  C) The router's IP address  D) A type of antenna
- **Answer: B.**

**Q2 (Easy).** Which IEEE standard family covers Wi-Fi?
- A) 802.3  B) 802.5  C) 802.11  D) 802.15
- **Answer: C.**

**Q3 (Easy).** Which Wi-Fi security option is the strongest?
- A) WEP  B) WPA  C) WPA2  D) WPA3
- **Answer: D.**

**Q4 (Medium).** Compared with 2.4 GHz, the 5 GHz Wi-Fi band generally gives:
- A) Longer range and lower speed  B) Higher speed and shorter range  C) The same speed and range  D) No support for laptops
- **Answer: B.**

**Q5 (Medium).** A Bluetooth piconet has one master and how many active slaves at most?
- A) 3  B) 5  C) 7  D) 15
- **Answer: C.**

**Q6 (Medium).** A phone shares its mobile data with a laptop over USB. This is called:
- A) Roaming  B) Tethering  C) Bridging  D) Pairing
- **Answer: B.**

**Q7 (Medium).** Which mobile generation brought all-IP high-speed data through LTE?
- A) 2G  B) 3G  C) 4G  D) 1G
- **Answer: C.**

**Q8 (Hard).** Which access method do Wi-Fi networks use?
- A) CSMA/CD  B) CSMA/CA  C) Token passing  D) Polling
- **Answer: B.** A radio cannot detect collisions while sending, so it avoids them.

**Q9 (Medium).** Which Wi-Fi band reaches furthest through walls?
- A) 2.4 GHz  B) 5 GHz  C) 6 GHz  D) 60 GHz
- **Answer: A.** Lower frequencies travel further and pass obstacles better.

**Q10 (Hard).** Which Wi-Fi security uses SAE to protect the password exchange?
- A) WEP  B) WPA (TKIP)  C) WPA2  D) WPA3
- **Answer: D.**

## Sources

- IEEE 802.11 working group: https://www.ieee802.org/11/
- Wi-Fi Alliance, Wi-Fi generations and WPA3: https://www.wi-fi.org
- Bluetooth SIG, technology overview: https://www.bluetooth.com
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('os-hardware', 'dos', 'DOS commands: exam notes', $n$> **Exam focus:** DOS gives **under 1 of the 100 questions**, but the same commands appear in Windows Command Prompt questions. The papers asked **DOS = Disk Operating System**, **.BAT = batch file** and **MORE shows a long file one screen at a time**. Learn **internal vs external commands**, **wildcards** and **the start-up files**.

## 1. Understand the topic
**DOS** = **Disk Operating System**. **MS-DOS** (Microsoft, **1981**, for the IBM PC) is a **single-user, single-tasking** OS with a **CLI** (command line interface): you type commands at a prompt such as **`C:\\>`**.

- Microsoft bought **86-DOS (QDOS)** from Seattle Computer Products and sold it as **MS-DOS**; IBM's version was **PC-DOS**.
- Last stand-alone version: **MS-DOS 6.22** (1994). Windows **Command Prompt (cmd.exe)** keeps most DOS commands.
- DOS commands are **not case sensitive** (`DIR` = `dir`).
- File names in DOS followed the **8.3 rule**: up to 8 characters, a dot, and a 3-character extension (`REPORT.TXT`).

## 2. Internal and external commands
| Internal commands | External commands |
| --- | --- |
| Built into **COMMAND.COM** (loaded in memory) | Separate program files on disk (.COM or .EXE) |
| Work without any other file | Need their file to be present |
| `DIR`, `CD`, `MD`, `RD`, `COPY`, `DEL`, `REN`, `TYPE`, `CLS`, `DATE`, `TIME`, `VER`, `VOL`, `PATH`, `PROMPT`, `ECHO` | `FORMAT`, `CHKDSK`, `XCOPY`, `DISKCOPY`, `TREE`, `ATTRIB`, `MORE`, `SORT`, `FIND`, `EDIT`, `DELTREE`, `LABEL`, `SYS` |

## 3. Commands to know
| Command | Job |
| --- | --- |
| **`DIR`** | List files and folders; `DIR /P` page by page; `DIR /W` wide; `DIR /S` include subfolders |
| **`CD` (`CHDIR`)** | Change folder; `CD ..` up one level; `CD \\` to the root |
| **`MD` (`MKDIR`)** | Make a folder |
| **`RD` (`RMDIR`)** | Remove an **empty** folder |
| **`COPY`** | Copy files; `COPY CON file.txt` creates a file from the keyboard (end with **Ctrl + Z** or F6) |
| **`XCOPY`** | Copy folders with subfolders |
| **`DEL` / `ERASE`** | Delete files |
| **`REN`** | Rename |
| **`TYPE`** | Show the contents of a text file |
| **`MORE`** | Show text **one screen at a time** (`TYPE file.txt` piped into `MORE`, or `MORE < file.txt`) |
| **`CLS`** | Clear the screen |
| `DATE`, `TIME`, `VER`, `VOL` | Show or set date and time; DOS version; disk label and serial |
| **`FORMAT`** | Prepare a disk (erases it); `FORMAT A: /S` also makes it bootable |
| **`CHKDSK`** | Check a disk for errors |
| **`ATTRIB`** | Show or change attributes: **R** read-only, **H** hidden, **S** system, **A** archive (`ATTRIB +H file`) |
| `TREE` | Show the folder structure as a tree |
| `DISKCOPY` | Copy a whole floppy disk |
| `EDIT` | Text editor |
| `HELP` or `command /?` | Help |

## 4. Wildcards and redirection
| Symbol | Meaning | Example |
| --- | --- | --- |
| `*` | Any number of characters | `DEL *.TMP` |
| **`?`** | **One** character | `DIR FILE?.TXT` |
| `>` | Send output to a file (overwrite) | `DIR > LIST.TXT` |
| `>>` | Append output | |
| `<` | Take input from a file | `SORT < NAMES.TXT` |
| Pipe | Send one command's output into another (the vertical bar) | DIR piped into MORE |

- `*.*` means **all files**.

## 5. Files and start-up
| File | Job |
| --- | --- |
| **IO.SYS** and **MSDOS.SYS** | Hidden system files loaded at boot |
| **COMMAND.COM** | The **command interpreter**; holds the internal commands |
| **CONFIG.SYS** | Settings: device drivers and memory, read at start-up |
| **AUTOEXEC.BAT** | **Batch file that runs automatically** at start-up |

**Extensions**
| Extension | Type |
| --- | --- |
| **.BAT** | **Batch file**: a list of DOS commands run one after another |
| **.COM** / **.EXE** | Executable programs |
| .SYS | System files |
| .TXT | Text |

- Boot order of loading: **IO.SYS → MSDOS.SYS → CONFIG.SYS → COMMAND.COM → AUTOEXEC.BAT**.
- **Drive letters**: A: and B: were floppy drives; **C:** is the first hard disk partition.
- **Path**: `C:\COPA\NOTES\A.TXT`; `\\` separates folders (backslash); `..` = parent folder.

## 6. Asked in past papers
- DOS = **Disk Operating System**.
- A **.BAT** file is a **batch file**.
- **MORE** shows a long text file one screen at a time.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **Internal vs external** | In COMMAND.COM vs a separate file on disk |
| **COPY vs XCOPY** | Files vs folders with subfolders |
| **DEL vs RD** | Files vs empty folders |
| **TYPE vs MORE** | Shows the whole file vs one screen at a time |
| `*` vs `?` | Many characters vs one character |
| **CONFIG.SYS vs AUTOEXEC.BAT** | Settings and drivers vs commands run at start-up |
| **FORMAT vs CHKDSK** | Erases and prepares vs checks for errors |
| **MS-DOS vs Command Prompt** | Old OS vs a window inside Windows |

> **Trap:** `RD` removes only an **empty** folder. To remove a folder with files, old DOS used **DELTREE**; Windows uses `RD /S`.

## 8. Memory aids
- **"MD makes, CD changes, RD removes."**
- **"MORE = more pages, one screen at a time."**
- **"AUTOEXEC = AUTOmatically EXECuted."**
- **"Star for many, question mark for one."**
- **"BAT = a Batch of commands."**

## 9. One-minute revision
1. DOS = Disk Operating System; MS-DOS 1981; single-user, single-task, CLI.
2. Prompt C:\\>; commands not case sensitive.
3. 8.3 file names.
4. Internal (in COMMAND.COM): DIR, CD, MD, RD, COPY, DEL, REN, TYPE, CLS.
5. External (separate files): FORMAT, CHKDSK, XCOPY, ATTRIB, MORE, TREE.
6. MORE shows one screen at a time.
7. ATTRIB: R, H, S, A.
8. Wildcards: * many, ? one.
9. .BAT = batch file; AUTOEXEC.BAT runs at start-up.
10. CONFIG.SYS holds drivers and settings.

## 10. Practice questions
**Q1 (Easy).** What does DOS stand for?
- A) Data Operating System  B) Disk Operating System  C) Digital Output System  D) Direct Operating Software
- **Answer: B.**

**Q2 (Easy).** Which command clears the screen?
- A) CLR  B) CLS  C) CLEAR  D) DEL
- **Answer: B.**

**Q3 (Easy).** What kind of file has the extension .BAT?
- A) Backup file  B) Batch file  C) Binary file  D) Battery file
- **Answer: B.**

**Q4 (Medium).** Which command shows a long text file one screen at a time?
- A) TYPE  B) MORE  C) DIR  D) EDIT
- **Answer: B.**

**Q5 (Medium).** Which is an external DOS command?
- A) DIR  B) COPY  C) FORMAT  D) CLS
- **Answer: C.**

**Q6 (Medium).** Which file holds the internal commands?
- A) CONFIG.SYS  B) AUTOEXEC.BAT  C) COMMAND.COM  D) IO.SYS
- **Answer: C.**

**Q7 (Medium).** Which wildcard stands for exactly one character?
- A) *  B) ?  C) #  D) %
- **Answer: B.**

**Q8 (Medium).** Which batch file runs automatically when DOS starts?
- A) CONFIG.SYS  B) AUTOEXEC.BAT  C) START.BAT  D) BOOT.INI
- **Answer: B.**

**Q9 (Hard).** Which command makes a file hidden?
- A) ATTRIB +H  B) HIDE  C) REN /H  D) DIR /H
- **Answer: A.**

**Q10 (Hard).** `COPY CON note.txt` is used to:
- A) Copy a file to the console  B) Create a file by typing at the keyboard  C) Connect a printer  D) Copy a folder
- **Answer: B.** Finish with Ctrl + Z.

## Sources
- Microsoft, Windows commands reference: https://learn.microsoft.com/windows-server/administration/windows-commands/windows-commands
- DGT COPA CTS 3.0 (operating system module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('os-hardware', 'hardware', 'Computer hardware basics: exam notes', $n$> **Exam focus:** This topic gives **under 1 of the 100 questions** in the operating-system section. The papers asked that **separate areas of one disk shown as C: and D: are partitions**. Learn **how the OS sees hardware**: partitions, file systems, drivers, Device Manager and Disk Management. The full hardware detail is in the **Computer hardware** subject notes.

## 1. Understand the topic
The **operating system** is the layer that lets programs use the hardware. It sees each device through a **driver**, each disk through **partitions and file systems**, and shows hardware status in tools such as **Device Manager**.

```
 Application → Operating system (kernel + drivers) → Hardware
                    │
                    ├── Disk Management: partitions, drive letters, formats
                    └── Device Manager: devices and drivers
```

## 2. Partitions and drive letters
- A **partition** is a **separate section of a physical disk** that the OS shows as its own drive: one hard disk can appear as **C:** and **D:**.
- Uses: keep the OS (C:) apart from data (D:), install two operating systems (**dual boot**), make recovery partitions.
- A **volume** is a formatted partition with a drive letter.
- Windows tools: **Disk Management** (`diskmgmt.msc`, or Win + X menu) to create, delete, extend, shrink and format; **DiskPart** in the command line.

| Partition style | Limits |
| --- | --- |
| **MBR** (Master Boot Record) | Disks up to **2 TB**; up to **4 primary** partitions (or 3 primary + 1 **extended** with logical drives); used with legacy BIOS |
| **GPT** (GUID Partition Table) | Very large disks; up to **128** partitions in Windows; used with **UEFI** |

- **Primary partition**: can hold a bootable OS. **Active** partition: the one the BIOS boots from (MBR). **Extended** partition: holds **logical drives**.
- **Drive letters**: A: and B: were for floppies, so the first hard disk partition is **C:**.

## 3. Formatting and file systems
**Formatting** prepares a partition by writing a **file system**; it erases the data on it.

| File system | Used by | Note |
| --- | --- | --- |
| FAT32<small>File Allocation Table, 32-bit</small> | Old Windows, pen drives | Max **4 GB per file** |
| **NTFS**<small>New Technology File System</small> | **Windows** | Large files, permissions, encryption, compression |
| exFAT | Pen drives, SD cards | Large files, works on Windows and Mac |
| ext4 | Linux | |
| APFS<small>Apple File System</small> | macOS | |

- **Quick format** only clears the file table; **full format** also checks for bad sectors.
- **Cluster** (allocation unit): the smallest space a file can use.

## 4. Drivers and Device Manager
- A **device driver** is software that lets the OS talk to a device (printer, graphics card, Wi-Fi).
- **Plug and Play (PnP)**: Windows finds new hardware and installs a driver by itself.
- **Device Manager** (`devmgmt.msc`) lists every device:
  - **Yellow exclamation mark**: driver problem or the device is not working.
  - **Down arrow**: the device is **disabled**.
  - Options: **Update driver**, **Roll Back Driver** (go back to the previous driver), Disable, Uninstall, Scan for hardware changes.
- **System Information** (`msinfo32`) shows CPU, RAM, BIOS version; **dxdiag** shows graphics and sound details.
- **Task Manager → Performance** shows CPU, memory, disk and network use live.

## 5. Hardware basics the OS uses
| Part | OS view |
| --- | --- |
| CPU<small>Central Processing Unit</small> | Schedules processes on cores and threads |
| RAM<small>Random Access Memory</small> | Memory management; **virtual memory** (page file) when RAM is full |
| Storage | Partitions, file systems, drive letters |
| Input and output devices | Drivers; settings in Control Panel or Settings |
| BIOS / UEFI<small>Basic Input/Output System / Unified Extensible Firmware Interface</small> | Starts the hardware, then hands over to the OS boot loader |

- Speed order: **registers > cache > RAM > SSD > hard disk**.
- **32-bit** Windows can use only about **4 GB** of RAM; **64-bit** Windows can use far more.

Try it: follow the computer from the power button to the login screen. Compare UEFI with legacy BIOS.

{{tool:boot}}

## 6. Asked in past papers
- Separate areas of one hard disk shown as C: and D: are **partitions**.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **Partition vs volume** | A section of the disk vs a formatted section with a letter |
| **MBR vs GPT** | 2 TB, 4 primary partitions, BIOS vs huge disks, 128 partitions, UEFI |
| **Primary vs extended partition** | Can boot an OS vs holds logical drives |
| **Quick vs full format** | Clears the file table vs also checks for bad sectors |
| **FAT32 vs NTFS** | 4 GB file limit vs large files and permissions |
| **Disk Management vs Device Manager** | Partitions and formats vs devices and drivers |
| **Update vs roll back driver** | Newer driver vs previous driver |

> **Trap:** Partitioning or formatting **erases data** on that partition. Back up first.

## 8. Memory aids
- **"One disk, many rooms: partitions."**
- **"Yellow ! = driver trouble; down arrow = disabled."**
- **"MBR is the old 2 TB box; GPT is the big new one."**
- **"diskmgmt for disks, devmgmt for devices."**

## 9. One-minute revision
1. A partition is a section of a disk shown as its own drive (C:, D:).
2. Disk Management (diskmgmt.msc) or DiskPart manage partitions.
3. MBR: 2 TB, 4 primary; GPT: large disks, 128 partitions, UEFI.
4. Formatting writes a file system and erases data.
5. NTFS for Windows; FAT32 max 4 GB per file; exFAT for pen drives.
6. Drivers let the OS use devices; Plug and Play installs them.
7. Device Manager: yellow ! problem; down arrow disabled; roll back driver.
8. msinfo32 shows system details.
9. 32-bit Windows uses about 4 GB RAM.
10. The full hardware notes are in the Computer hardware subject.

## 10. Practice questions
**Q1 (Easy).** A hard disk appears as drives C: and D:. What are these separate areas called?
- A) Sectors  B) Partitions  C) Clusters  D) Tracks
- **Answer: B.**

**Q2 (Easy).** Software that lets the OS use a printer is a:
- A) Compiler  B) Driver  C) Browser  D) Codec
- **Answer: B.**

**Q3 (Easy).** Which Windows file system supports permissions and large files?
- A) FAT16  B) NTFS  C) FAT32  D) CDFS
- **Answer: B.**

**Q4 (Medium).** Which tool creates and formats partitions in Windows?
- A) Device Manager  B) Disk Management  C) Task Manager  D) Paint
- **Answer: B.**

**Q5 (Medium).** In Device Manager, a yellow exclamation mark means:
- A) Device disabled  B) Driver problem  C) Device is new  D) Device is fastest
- **Answer: B.**

**Q6 (Medium).** How many primary partitions can an MBR disk have?
- A) 2  B) 4  C) 8  D) 128
- **Answer: B.**

**Q7 (Medium).** What is the largest single file FAT32 can hold?
- A) 2 GB  B) 4 GB  C) 32 GB  D) No limit
- **Answer: B.**

**Q8 (Medium).** Which option returns to the previous driver after a bad update?
- A) Disable  B) Roll Back Driver  C) Uninstall  D) Scan for changes
- **Answer: B.**

**Q9 (Hard).** Which partition style is used with UEFI for very large disks?
- A) MBR  B) GPT  C) FAT  D) NTFS
- **Answer: B.**

**Q10 (Hard).** About how much RAM can 32-bit Windows use?
- A) 2 GB  B) 4 GB  C) 16 GB  D) 128 GB
- **Answer: B.**

## Sources
- Microsoft, Disk Management: https://learn.microsoft.com/windows-server/storage/disk-management/overview-of-disk-management
- Microsoft, Device Manager: https://support.microsoft.com/windows
- DGT COPA CTS 3.0 (operating system module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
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
| Paths use `/` | Paths use `\\` |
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
| `*` vs `?` | Any text vs one character |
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
    ('os-hardware', 'powershell', 'PowerShell: exam notes', $n$> **Exam focus:** PowerShell gives **under 1 of the 100 questions**. Learn **what PowerShell is**, **the Verb-Noun cmdlet pattern**, **common cmdlets and their aliases**, **variables with $**, **.ps1 scripts and execution policy**, and how it differs from Command Prompt.

## 1. Understand the topic
**PowerShell** is Microsoft's **command-line shell and scripting language** for automating Windows (and now Linux and macOS).

- First released in **2006** (Windows PowerShell 1.0), led by **Jeffrey Snover** (project name **Monad**).
- **Windows PowerShell 5.1** comes with Windows; **PowerShell 7** (open source, cross-platform, `pwsh`) is the newer edition.
- Built on **.NET**: commands pass **objects**, not just text. This is the big difference from Command Prompt and Linux shells.
- Scripts are saved as **.ps1** files.
- Open it from Start, **Win + X** menu, or **Windows Terminal**. The prompt looks like `PS C:\Users\Asha>`.
- **Not case sensitive**: `get-process` = `Get-Process`.

## 2. Cmdlets: Verb-Noun
PowerShell commands are called **cmdlets** ("command-lets") and are named **Verb-Noun**.

| Cmdlet | Alias (short name) | Job |
| --- | --- | --- |
| **`Get-Help`** | `help` | Help on a command (`Get-Help Get-Process -Examples`) |
| **`Get-Command`** | `gcm` | List available commands |
| **`Get-ChildItem`** | **`dir`, `ls`**, `gci` | List files and folders |
| **`Set-Location`** | **`cd`** | Change folder |
| `Get-Location` | `pwd` | Show current folder |
| `New-Item` | `ni` | Create a file or folder (`New-Item notes -ItemType Directory`) |
| **`Copy-Item`** | `copy`, `cp` | Copy |
| `Move-Item` | `move`, `mv` | Move |
| `Rename-Item` | `ren` | Rename |
| **`Remove-Item`** | `del`, `rm` | Delete |
| **`Get-Content`** | `type`, `cat` | Show a file's contents |
| `Set-Content` / `Add-Content` | | Write / append text to a file |
| `Clear-Host` | **`cls`**, `clear` | Clear the screen |
| **`Get-Process`** | `ps` | List running programs |
| `Stop-Process` | `kill` | End a program (`Stop-Process -Name notepad`) |
| **`Get-Service`** | | List Windows services; `Start-Service`, `Stop-Service`, `Restart-Service` |
| `Write-Output` / `Write-Host` | `echo` | Print text |
| `Get-Date` | | Date and time |
| `Test-Connection` | | Like ping |
| `Get-NetIPAddress` | | IP addresses (like ipconfig) |

- **Common verbs**: Get, Set, New, Remove, Start, Stop, Add, Clear, Test.
- **Parameters** start with a hyphen: `-Name`, `-Path`, `-Recurse`, `-Force`.
- **`Get-Alias`** lists the short names.
- **Tab** completes command and file names.

## 3. Pipeline, variables and scripts
- The **pipeline** (a vertical bar) passes **objects** from one cmdlet to the next. Example: `Get-Process`, piped into `Sort-Object CPU -Descending`, piped into `Select-Object -First 5` shows the five busiest programs.
- Useful pipeline cmdlets: **`Where-Object`** (filter), **`Sort-Object`**, **`Select-Object`**, `Measure-Object`, `Format-Table`, `Export-Csv`.
- **Variables start with `$`**: `$name = "Asha"`. Special: `$true`, `$false`, `$null`, `$_` (the current object in the pipeline).
- Comparison operators are words: **`-eq`, `-ne`, `-gt`, `-lt`, `-ge`, `-le`, `-like`** (not `==` or `>`).
- Comments start with **`#`**.
- Loops and decisions: `if`, `elseif`, `else`, `foreach`, `for`, `while`, `switch`.

**Running scripts**
- **Execution policy** controls whether scripts may run: **Restricted** (default on Windows client: no scripts), **RemoteSigned** (local scripts run; downloaded ones must be signed), AllSigned, Unrestricted, Bypass.
- Check it with **`Get-ExecutionPolicy`**; change it with `Set-ExecutionPolicy RemoteSigned` (as administrator).
- Run a script in the current folder with **`.\script.ps1`**.
- **PowerShell ISE** was the old script editor; **VS Code** is used now.

## 4. PowerShell vs Command Prompt
| Command Prompt (cmd.exe) | PowerShell |
| --- | --- |
| From MS-DOS days | 2006, built on .NET |
| Commands pass **text** | Cmdlets pass **objects** |
| `.bat` / `.cmd` batch files | **`.ps1`** scripts |
| `dir`, `cd`, `copy` | Same words work as **aliases** for Verb-Noun cmdlets |
| Limited scripting | Full scripting language, remote management |

## 5. Asked in past papers
- No PowerShell question has been asked yet; it is in the CTS 3.0 syllabus as part of operating systems.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **Cmdlet vs alias** | Full Verb-Noun name vs short name (`Get-ChildItem` vs `dir`) |
| **.ps1 vs .bat** | PowerShell script vs Command Prompt batch file |
| **`-eq` vs `=`** | Compares vs assigns |
| **Restricted vs RemoteSigned** | No scripts vs local scripts run |
| **Get-Content vs Set-Content** | Reads vs writes |
| **Windows PowerShell 5.1 vs PowerShell 7** | Built into Windows vs open source, cross-platform |
| **Write-Host vs Write-Output** | Only shows on screen vs sends to the pipeline |

> **Trap:** In PowerShell, `>` is **redirection to a file**, not "greater than". For comparison write **`-gt`**.

## 7. Memory aids
- **"Verb-Noun, like Get-Process: do what, to what."**
- **"Dollar for variables."**
- **"Words for comparing: -eq, -gt, -lt."**
- **"Restricted at first: scripts stay off."**
- **"Dot-slash to run a script here: .\script.ps1."**

## 8. One-minute revision
1. PowerShell: Microsoft shell and scripting language, 2006, Jeffrey Snover.
2. Built on .NET; passes objects.
3. Cmdlets named Verb-Noun.
4. Get-Help, Get-Command, Get-ChildItem (dir, ls), Set-Location (cd).
5. Copy-Item, Move-Item, Remove-Item, Get-Content.
6. Get-Process, Stop-Process, Get-Service.
7. Variables start with $; comments with #.
8. Comparisons: -eq, -ne, -gt, -lt.
9. Scripts are .ps1; default policy Restricted; Get-ExecutionPolicy.
10. PowerShell 7 is open source and cross-platform.

## 9. Practice questions
**Q1 (Easy).** PowerShell commands are called:
- A) Applets  B) Cmdlets  C) Macros  D) Batches
- **Answer: B.**

**Q2 (Easy).** What is the file extension of a PowerShell script?
- A) .bat  B) .ps1  C) .sh  D) .exe
- **Answer: B.**

**Q3 (Easy).** Which cmdlet shows help?
- A) Get-Help  B) Show-Help  C) Help-Me  D) Find-Command
- **Answer: A.**

**Q4 (Medium).** PowerShell cmdlet names follow which pattern?
- A) Noun-Verb  B) Verb-Noun  C) Verb only  D) Noun only
- **Answer: B.**

**Q5 (Medium).** Which cmdlet lists files and folders?
- A) Get-Process  B) Get-ChildItem  C) Get-Service  D) Set-Location
- **Answer: B.**

**Q6 (Medium).** PowerShell variables start with:
- A) #  B) @  C) $  D) %
- **Answer: C.**

**Q7 (Medium).** Which operator checks "greater than" in PowerShell?
- A) >  B) -gt  C) gt  D) =>
- **Answer: B.**

**Q8 (Medium).** Which cmdlet ends a running program?
- A) Remove-Item  B) Stop-Process  C) Clear-Host  D) Get-Process
- **Answer: B.**

**Q9 (Hard).** What is the default execution policy on Windows client PCs?
- A) Unrestricted  B) Restricted  C) Bypass  D) AllSigned
- **Answer: B.**

**Q10 (Hard).** What do PowerShell commands pass to each other through the pipeline?
- A) Plain text only  B) Objects  C) Files  D) Images
- **Answer: B.**

## Sources
- Microsoft Learn, What is PowerShell?: https://learn.microsoft.com/powershell/scripting/overview
- Microsoft Learn, about Execution Policies: https://learn.microsoft.com/powershell/module/microsoft.powershell.core/about/about_execution_policies
- DGT COPA CTS 3.0 (operating system module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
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
| **NTFS**<small>New Technology File System</small> | Default for Windows system drives; file permissions, encryption, compression, very large files |
| **FAT32**<small>File Allocation Table, 32-bit</small> | Works on almost every device; **a single file must be under 4 GB**; volume up to 2 TB in theory (Windows formats up to 32 GB) |
| **exFAT** | For pen drives and SD cards; no 4 GB file limit |
| FAT16<small>File Allocation Table, 16-bit</small> | Old; small partitions |
| ext4 | Linux |
| APFS / HFS+<small>Apple File System / Hierarchical File System Plus</small> | macOS |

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
    ('python', 'basics', 'Python basics: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** is on Python basics. Expect **who made Python**, **valid variable names**, **data types and `type()`**, operators (`//`, `%` and the power sign), **lists vs tuples vs dictionaries**, and **what a short line of code prints**.

## 1. Understand the topic
**Python** is a **high-level, interpreted, general-purpose** language known for simple, readable code.

- Created by **Guido van Rossum**; first released in **1991**. Named after the comedy show *Monty Python's Flying Circus*, not the snake.
- **Interpreted**: runs line by line (the interpreter is **CPython**). Files end in **.py**.
- **Dynamically typed**: no need to declare types; `x = 5` makes an int.
- **Indentation** (usually 4 spaces) marks blocks instead of curly brackets. Wrong indentation gives an **IndentationError**.
- **Case sensitive**: `Name` and `name` are different.
- Python 3 is current; Python 2 ended in 2020.
- Used for data science, AI, web (Django, Flask), automation and scripting.
- The interactive prompt is **`>>>`** (IDLE comes with Python).

## 2. Variables and names
- Rules: letters, digits and underscore; **cannot start with a digit**; no spaces or hyphens; cannot be a **keyword**.
- Valid: `total_marks`, `_count`, `marks2`. Invalid: `2marks`, `total-marks`, `total marks`, `class`.
- **Keywords** (35 in Python 3): `if`, `else`, `elif`, `for`, `while`, `def`, `return`, `class`, `import`, `True`, `False`, `None`, `and`, `or`, `not`, `in`, `is`, `lambda`, `try`, `except`, `pass`, `break`, `continue`...
- Many at once: `a, b = 5, 10`. Swap: `a, b = b, a`.
- Comments start with **`#`**. Triple quotes `""" """` make a **docstring** or multi-line string.

## 3. Data types
| Type | Example | `type()` shows |
| --- | --- | --- |
| Integer | `25` | `<class 'int'>` |
| Float | `3.14` | `float` |
| Complex | `2 + 3j` | `complex` |
| String | `"COPA"` or `'COPA'` | `str` |
| Boolean | `True`, `False` (capital T and F) | `bool` |
| **List** | `[1, 2, 3]` | `list` (**mutable**: can change) |
| **Tuple** | `(1, 2, 3)` | `tuple` (**immutable**: cannot change) |
| **Set** | `{1, 2, 3}` | `set` (no repeats, no order) |
| **Dictionary** | `{"name": "Asha", "age": 20}` | `dict` (**key : value** pairs) |
| None | `None` | `NoneType` |

- Conversion: `int("5")` → 5, `float(3)` → 3.0, `str(10)` → "10", `list("ab")` → ['a', 'b'].
- `len("COPA")` → 4.

## 4. Operators
| Operator | Meaning | Example → result |
| --- | --- | --- |
| `+ - *` | Add, subtract, multiply | `7 * 2` → 14 |
| `/` | Division, **always a float** | `7 / 2` → 3.5 |
| **`//`** | **Floor division** (whole part) | `7 // 2` → 3 |
| **`%`** | **Modulus** (remainder) | `7 % 2` → 1 |
| `**` (two stars) | **Power** | `2 ** 3` → 8 |
| `== != > < >= <=` | Comparison | `5 == 5` → True |
| `and or not` | Logical (words, not symbols) | `True and False` → False |
| `in`, `not in` | Membership | `"a" in "cat"` → True |
| `is` | Same object | |
| `+=`, `-=` | Update | `x += 1` |

- Order: `**` first, then `* / // %`, then `+ -`. So `2 + 3 * 2 ** 2` = 2 + 3 × 4 = **14**.
- Python has **no `++`** operator; write `x += 1`.

## 5. Input and output
```
name = input("Your name: ")    # input() always returns a string
age = int(input("Age: "))      # convert to a number
print("Hello", name)           # Hello Asha  (space between items)
print("A", "B", sep="-")       # A-B
print("No new line", end="")
print(f"{name} is {age}")      # f-string
```

## 6. Strings, lists and dictionaries
**Strings** are **immutable** and indexed from **0**; negative index counts from the end.
```
s = "PYTHON"
s[0]     → 'P'      s[-1]   → 'N'
s[0:3]   → 'PYT'    (slice: start included, end excluded)
s[::-1]  → 'NOHTYP' (reversed)
s.lower(), s.upper(), s.replace("P", "J"), s.split(","), s.strip()
"ab" * 3 → 'ababab'     "ab" + "cd" → 'abcd'
```

**Lists**
```
marks = [82, 75, 91]
marks.append(60)       # add at the end  → [82, 75, 91, 60]
marks.insert(0, 50)    # add at position 0
marks.remove(75)       # remove by value
marks.pop()            # remove and return the last item
marks.sort()           # sort in place
len(marks), max(marks), min(marks), sum(marks)
```

**Dictionaries**
```
d = {"name": "Asha", "age": 20}
d["name"]       → 'Asha'
d["city"] = "Indore"      # add a key
d.keys(), d.values(), d.items(), d.get("age")
```
Keys must be unique and immutable.

## 7. Errors
| Error | Cause |
| --- | --- |
| **SyntaxError** | Breaks the language rules (missing colon or bracket) |
| **IndentationError** | Wrong spaces at the start of a line |
| **NameError** | Using a variable that was never made |
| **TypeError** | Wrong type, e.g. `"5" + 2` |
| **ValueError** | Right type, wrong value, e.g. `int("abc")` |
| **ZeroDivisionError** | Dividing by 0 |
| **IndexError** | List index out of range |
| KeyError | Missing dictionary key |

## 8. Asked in past papers
- No Python-only question has been asked yet. The C/Java question on **valid variable names** (`total_marks` is valid; no digit at the start, no space or hyphen) follows the same rules in Python.

## 9. Easily confused
| These | The deciding difference |
| --- | --- |
| **List vs tuple** | `[ ]`, mutable vs `( )`, immutable |
| **Dictionary vs set** | Key : value pairs vs unique values only |
| **/ vs //** | 7 / 2 = 3.5 vs 7 // 2 = 3 |
| **% vs //** | Remainder vs whole quotient |
| **`=` vs `==`** | Assigns vs compares |
| **append vs insert** | At the end vs at a given position |
| **remove vs pop** | By value vs by position (last by default) |
| **SyntaxError vs runtime errors** | Before running vs while running |
| **Python vs Java** | Interpreted, indentation, dynamic types vs compiled to bytecode, braces, declared types |

> **Trap:** `input()` always returns a **string**. `input() + 5` gives a TypeError; use `int(input())`.

## 10. Memory aids
- **"Guido, 1991, Monty Python."**
- **"List can be Lengthened (mutable); Tuple is Tied (immutable)."**
- **"Double slash drops the decimal; percent keeps the remainder."**
- **"Index starts at zero, slice stops before the end."**

## 11. One-minute revision
1. Python: Guido van Rossum, 1991; interpreted; .py files.
2. Indentation marks blocks; case sensitive; # for comments.
3. Names: no digit at the start, no spaces, not a keyword.
4. Types: int, float, str, bool, list, tuple, set, dict, None.
5. / float division; // floor division; % remainder; `**` power.
6. input() returns a string.
7. Strings and tuples are immutable; lists and dicts are mutable.
8. s[0] first; s[-1] last; s[::-1] reverse.
9. append, insert, remove, pop, sort for lists.
10. Errors: Syntax, Indentation, Name, Type, Value, ZeroDivision, Index.

## 12. Practice questions
**Q1 (Easy).** Who created Python?
- A) Dennis Ritchie  B) Guido van Rossum  C) James Gosling  D) Bjarne Stroustrup
- **Answer: B.**

**Q2 (Easy).** Which symbol starts a comment in Python?
- A) //  B) #  C) /*  D) --
- **Answer: B.**

**Q3 (Easy).** Which is a valid variable name?
- A) 2marks  B) total-marks  C) total_marks  D) class
- **Answer: C.**

**Q4 (Medium).** What does `7 // 2` give?
- A) 3.5  B) 3  C) 1  D) 4
- **Answer: B.**

**Q5 (Medium).** What does `2 ** 3` give?
- A) 6  B) 8  C) 9  D) 5
- **Answer: B.**

**Q6 (Medium).** Which data type cannot be changed after it is made?
- A) List  B) Dictionary  C) Tuple  D) Set
- **Answer: C.**

**Q7 (Medium).** What does `"PYTHON"[-1]` give?
- A) 'P'  B) 'N'  C) 'O'  D) Error
- **Answer: B.**

**Q8 (Medium).** What type of value does `input()` return?
- A) int  B) float  C) str  D) bool
- **Answer: C.**

**Q9 (Hard).** What is the value of `2 + 3 * 2 ** 2`?
- A) 20  B) 14  C) 36  D) 100
- **Answer: B.** Power first (4), then 3 × 4 = 12, then + 2.

**Q10 (Hard).** `int("abc")` raises which error?
- A) TypeError  B) ValueError  C) NameError  D) SyntaxError
- **Answer: B.**

## Sources
- The Python Tutorial: https://docs.python.org/3/tutorial/
- Python keywords: https://docs.python.org/3/reference/lexical_analysis.html#keywords
- DGT COPA CTS 3.0 (Python module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.$n$),
    ('python', 'control-flow', 'Python control flow and functions: exam notes', $n$> **Exam focus:** About **1 of the 100 questions** is on Python control flow and functions. Expect **what a loop prints**, **`range()`**, **`break` vs `continue` vs `pass`**, **`def` and `return`**, **default arguments**, **`try`/`except`** and **modules (`import`)**.

## 1. Understand the topic
**Control flow** decides which lines run and how many times. Python uses a **colon (:)** at the end of the header line and **indentation** for the block.

```
if condition:        ← colon
    statement        ← indented block (4 spaces)
statement            ← back outside the block
```

## 2. Decisions: if, elif, else
```
marks = 72
if marks >= 75:
    grade = "A"
elif marks >= 60:     # "else if" is written elif
    grade = "B"
else:
    grade = "C"
# grade is "B"
```

- Short form (conditional expression): `result = "Pass" if marks >= 33 else "Fail"`.
- **match-case** (Python 3.10+) works like switch in other languages.
- Python has **no switch** statement and **no do-while** loop.

## 3. Loops
**for loop** goes over a sequence:
```
for i in range(5):        # 0 1 2 3 4
for i in range(2, 6):     # 2 3 4 5
for i in range(1, 10, 3): # 1 4 7
for i in range(5, 0, -1): # 5 4 3 2 1
for ch in "abc":          # a b c
for x in [10, 20]:        # 10 20
```

| `range()` | Gives |
| --- | --- |
| `range(stop)` | 0 up to stop − 1 |
| `range(start, stop)` | start up to stop − 1 (**stop is excluded**) |
| `range(start, stop, step)` | jumps by step; negative step counts down |

**while loop** repeats while a condition is true:
```
n = 1
while n <= 3:
    print(n)     # 1 2 3
    n += 1       # without this the loop never ends (infinite loop)
```

**Jump statements**
| Statement | Effect |
| --- | --- |
| **`break`** | **Leaves** the loop at once |
| **`continue`** | **Skips the rest of this turn** and goes to the next |
| **`pass`** | **Does nothing**; a placeholder where a statement is required |
| `else` on a loop | Runs when the loop ends **without** `break` |

```
for i in range(1, 6):
    if i == 3: continue
    if i == 5: break
    print(i)          # prints 1 2 4
```

## 4. Functions
```
def add(a, b=10):          # def + name + parameters; b has a default value
    """Return the sum."""   # docstring
    return a + b

add(5)        → 15     # b uses its default
add(5, 2)     → 7      # positional arguments
add(b=1, a=2) → 3      # keyword arguments
```

| Term | Meaning |
| --- | --- |
| **def** | Keyword that defines a function |
| **Parameter** | Name in the definition (`a`, `b`) |
| **Argument** | Value passed in the call (`5`, `2`) |
| **return** | Sends a value back; a function without return gives **None** |
| **Default argument** | Used when no value is passed; must come **after** the others |
| `*args` / `**kwargs` | Any number of positional / keyword arguments |
| **lambda** | Small one-line nameless function: `square = lambda x: x * x` |
| **Local / global** | Made inside a function vs outside; `global` keyword changes a global inside a function |
| **Recursion** | A function that calls itself (factorial) |

**Built-in functions:** `print()`, `input()`, `len()`, `type()`, `int()`, `range()`, `sum()`, `max()`, `min()`, `abs()`, `round()`, `sorted()`.

## 5. Modules and files
```
import math
math.sqrt(16)       → 4.0
math.pi             → 3.141592...
from random import randint
randint(1, 6)       → a number from 1 to 6 (both included)
```
- A **module** is a .py file; a **package** is a folder of modules. **pip** installs packages (`pip install numpy`).
- Common: `math`, `random`, `datetime`, `os`, `sys`; data science: **NumPy**, **pandas**, **Matplotlib**.

**Files**
```
with open("data.txt", "r") as f:   # "r" read, "w" write (overwrites), "a" append
    text = f.read()                # with closes the file by itself
```

## 6. Handling errors
```
try:
    x = int(input("Number: "))
    print(10 / x)
except ZeroDivisionError:
    print("Cannot divide by zero")
except ValueError:
    print("Not a number")
else:
    print("No error")     # runs only if no exception
finally:
    print("Always runs")
```
- **`raise`** throws an exception yourself.

## 7. Asked in past papers
- No Python control-flow question has been asked yet; these are the usual Class 11-12 level question types.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **break vs continue vs pass** | Leave the loop vs skip one turn vs do nothing |
| **for vs while** | Over a sequence, known count vs while a condition holds |
| **range(5) vs range(1, 5)** | 0-4 vs 1-4 |
| **Parameter vs argument** | In the definition vs in the call |
| **return vs print** | Gives a value back vs only shows it |
| **except vs finally** | Runs on an error vs always runs |
| **"w" vs "a" file mode** | Overwrites vs adds at the end |
| **import math vs from math import sqrt** | Use `math.sqrt` vs use `sqrt` directly |

> **Trap:** `range(1, 5)` stops at **4**. The stop value is never included.

## 9. Memory aids
- **"Break = exit, Continue = next, Pass = nothing."**
- **"range stops one short."**
- **"Colon then indent."**
- **"Try it, Except trouble, Else good, Finally always."**

## 10. One-minute revision
1. if, elif, else; colon and indentation.
2. No switch (use match-case in 3.10+) and no do-while.
3. range(start, stop, step); stop excluded.
4. while needs a changing condition, or it loops forever.
5. break leaves; continue skips; pass does nothing.
6. def name(parameters): ... return value.
7. Default arguments come last; no return gives None.
8. lambda = one-line function.
9. import math; pip installs packages.
10. try, except, else, finally; raise throws an error.

## 11. Practice questions
**Q1 (Easy).** Which keyword defines a function in Python?
- A) function  B) def  C) func  D) define
- **Answer: B.**

**Q2 (Easy).** What does `range(5)` give?
- A) 1 to 5  B) 0 to 5  C) 0 to 4  D) 1 to 4
- **Answer: C.**

**Q3 (Easy).** Which keyword is Python's "else if"?
- A) elseif  B) elif  C) else if  D) ef
- **Answer: B.**

**Q4 (Medium).** Which statement skips the rest of the current loop turn?
- A) break  B) continue  C) pass  D) return
- **Answer: B.**

**Q5 (Medium).** What does `list(range(2, 10, 3))` give?
- A) [2, 5, 8]  B) [2, 5, 8, 11]  C) [3, 6, 9]  D) [2, 4, 6, 8]
- **Answer: A.**

**Q6 (Medium).** What does a function return if it has no return statement?
- A) 0  B) None  C) False  D) An error
- **Answer: B.**

**Q7 (Medium).** Which statement is a placeholder that does nothing?
- A) pass  B) break  C) continue  D) skip
- **Answer: A.**

**Q8 (Medium).** In `try ... except ... finally`, which block always runs?
- A) try  B) except  C) else  D) finally
- **Answer: D.**

**Q9 (Hard).** What does this print? `for i in range(1, 6):` then `if i == 3: continue`, `if i == 5: break`, `print(i)`
- A) 1 2 3 4  B) 1 2 4  C) 1 2 4 5  D) 1 2
- **Answer: B.**

**Q10 (Hard).** For `def add(a, b=10): return a + b`, what is `add(5)`?
- A) 5  B) 10  C) 15  D) Error
- **Answer: C.** b takes its default value 10.

## Sources
- The Python Tutorial, control flow: https://docs.python.org/3/tutorial/controlflow.html
- The Python Tutorial, errors and exceptions: https://docs.python.org/3/tutorial/errors.html
- DGT COPA CTS 3.0 (Python module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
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
    ('spreadsheets', 'power-query', 'Power Query and Power BI: exam notes', $n$> **Exam focus:** Power Query and Power BI give **under 1 of the 100 questions**; they are new in the CTS 3.0 syllabus. Learn **what Power Query does (get and clean data)**, **where it is in Excel (Data → Get & Transform Data)**, **common transformations**, **the M language**, and **Power BI's parts and file type**.

## 1. Understand the topic
**Power Query** is a tool built into **Excel** (2016 and later) and **Power BI** that **gets data from many sources, cleans and reshapes it, and loads it** for analysis. This process is **ETL**: **Extract, Transform, Load**.

```
 Sources (Excel, CSV, web, database, folder)
        │  Get Data (Extract)
        ▼
 Power Query Editor: clean and reshape (Transform) → Applied Steps recorded
        │  Close & Load (Load)
        ▼
 Excel table / Data Model / Power BI report   ← Refresh repeats all steps on new data
```

- In Excel: **Data tab → Get & Transform Data → Get Data** (From File, From Database, From Web...). In older Excel 2010-2013 it was a free **add-in**.
- Every action is saved as a step in **Applied Steps**, so the cleaning can be **repeated with one Refresh**: no need to redo it each month.
- Behind the scenes, steps are written in the **M language** (Power Query Formula Language); view it in the **Advanced Editor**.

## 2. Common transformations
| Task | Power Query feature |
| --- | --- |
| Remove unwanted columns | Remove Columns / Choose Columns |
| Remove blank or repeated rows | Remove Rows → Remove Blank Rows / **Remove Duplicates** |
| Use the first row as headings | **Use First Row as Headers** |
| Fix data types | Change **Data Type** (text, whole number, date) |
| Split "Asha Sharma" into two columns | **Split Column** (by delimiter) |
| Join two columns | Merge Columns |
| Clean text | Trim, Clean, UPPERCASE, lowercase, Capitalize Each Word |
| Replace wrong values | **Replace Values** |
| Fill empty cells from above | **Fill Down** |
| Turn columns into rows | **Unpivot Columns** (and Pivot Column for the reverse) |
| Add a calculated column | **Add Column → Custom Column** / Column From Examples |
| Summarise | **Group By** |
| Join two tables side by side (like VLOOKUP) | **Merge Queries** |
| Stack tables one below another | **Append Queries** |
| Combine all files in a folder | Get Data → From **Folder** → Combine |

- **Merge vs Append**: Merge adds **columns** by matching a key (a join); Append adds **rows**.
- **Close & Load To...** chooses: table in a sheet, PivotTable, **Only Create Connection**, or the **Data Model**.

## 3. Power Pivot and the Data Model
- **Power Pivot** is an Excel add-in that builds a **Data Model**: several tables linked by **relationships**, holding millions of rows.
- Calculations in Power Pivot and Power BI use **DAX** (**Data Analysis Expressions**): `Total Sales = SUM(Sales[Amount])`.
- A **measure** is a calculation done on the fly (sum, average); a **calculated column** is stored row by row.

## 4. Power BI
**Power BI** is Microsoft's **business intelligence** tool for interactive **reports and dashboards**.

| Part | Job |
| --- | --- |
| **Power BI Desktop** | Free Windows app to build reports; files are **.pbix** |
| **Power BI Service** | Online (app.powerbi.com) to publish, share and make **dashboards** |
| Power BI Mobile | View reports on phones |

- Inside Desktop: **Power Query** (get and clean data) → **model** (relationships, DAX) → **report** (visuals).
- Three views: **Report**, **Data (Table)**, **Model**.
- **Visuals**: bar, column, line, pie, card (one number), table, matrix, map, **slicer** (filter buttons).
- A **report** has many pages; a **dashboard** (in the Service) is one page of pinned tiles.
- **Scheduled refresh** updates data automatically in the Service.

## 5. Asked in past papers
- No Power Query or Power BI question has been asked yet; they joined the syllabus with CTS 3.0.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **Power Query vs Power Pivot** | Gets and cleans data vs models and calculates |
| **M vs DAX** | Power Query steps vs calculations in models |
| **Merge vs Append** | Adds columns (join) vs adds rows (stack) |
| **Pivot vs Unpivot** | Rows into columns vs columns into rows |
| **Report vs dashboard** | Many pages, built in Desktop vs one page of tiles in the Service |
| **.pbix vs .xlsx** | Power BI file vs Excel workbook |
| **Refresh vs redo** | Repeats saved steps on new data vs doing it all again by hand |

> **Trap:** Power Query does **not** change the original source file. It cleans a **copy** of the data and loads the result.

## 7. Memory aids
- **"ETL: Extract, Transform, Load."**
- **"Merge marries tables side by side; Append adds below."**
- **"M for Mashup (Power Query), DAX for Data Analysis."**
- **".pbix = Power BI file; .xlsx = Excel file."**

## 8. One-minute revision
1. Power Query: get, clean, reshape and load data (ETL).
2. Excel: Data → Get & Transform Data → Get Data.
3. Applied Steps record every action; Refresh repeats them.
4. Language: M (Advanced Editor).
5. Transformations: remove duplicates, split column, fill down, unpivot, group by.
6. Merge = join columns; Append = stack rows.
7. Power Pivot builds a Data Model; DAX calculations.
8. Power BI Desktop (.pbix) builds reports; Service shares them.
9. Views: Report, Data, Model.
10. Slicers filter visuals; dashboards are one page of tiles.

## 9. Practice questions
**Q1 (Easy).** Which tool in Excel gets and cleans data from many sources?
- A) Goal Seek  B) Power Query  C) Macro Recorder  D) Format Painter
- **Answer: B.**

**Q2 (Easy).** In which Excel tab is Get & Transform Data found?
- A) Home  B) Insert  C) Data  D) Review
- **Answer: C.**

**Q3 (Easy).** What is the file extension of a Power BI Desktop file?
- A) .xlsx  B) .pbix  C) .pptx  D) .csv
- **Answer: B.**

**Q4 (Medium).** In ETL, what does T stand for?
- A) Table  B) Transform  C) Transfer  D) Test
- **Answer: B.**

**Q5 (Medium).** Which language records Power Query steps?
- A) DAX  B) M  C) SQL  D) VBA
- **Answer: B.**

**Q6 (Medium).** Which feature stacks one table below another?
- A) Merge Queries  B) Append Queries  C) Group By  D) Pivot Column
- **Answer: B.**

**Q7 (Medium).** Which feature turns month columns into rows?
- A) Pivot Column  B) Unpivot Columns  C) Transpose only  D) Fill Down
- **Answer: B.**

**Q8 (Medium).** Which language is used for measures in Power BI and Power Pivot?
- A) M  B) DAX  C) Python only  D) HTML
- **Answer: B.**

**Q9 (Hard).** Where are a query's recorded actions listed?
- A) Name Box  B) Applied Steps  C) Formula Auditing  D) Status bar
- **Answer: B.**

**Q10 (Hard).** Which Power BI visual adds filter buttons to a report?
- A) Card  B) Slicer  C) Matrix  D) Gauge
- **Answer: B.**

## Sources
- Microsoft, About Power Query in Excel: https://support.microsoft.com/office/about-power-query-in-excel-7104fbee-9e62-4cb9-a02e-5bfb1a6c536a
- Microsoft Learn, What is Power BI?: https://learn.microsoft.com/power-bi/fundamentals/power-bi-overview
- DGT COPA CTS 3.0 (spreadsheet module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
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
