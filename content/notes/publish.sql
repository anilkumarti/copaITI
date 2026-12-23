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
    ('basic-computer', 'fundamentals', 'Basic computer fundamentals: exam notes', $n$## Concept explanation
The general section asks **basic computer** questions: what a computer is, its parts and everyday software.

```
 Keyboard/Mouse -> CPU + Memory -> Monitor/Printer
                      |
                   Storage
```

## Important definitions
- **Hardware**: parts you can touch. **Software**: programs.
- **Operating system**: manages the computer.
- **File**: named collection of data.
- **Virus**: harmful program that copies itself.

## Important facts for the exam
| Full form | Term |
| --- | --- |
| Central Processing Unit | CPU |
| Random Access Memory | RAM |
| Read Only Memory | ROM |
| Universal Serial Bus | USB |
| Uninterruptible Power Supply | UPS |
| Personal Computer | PC |

- Extensions: .docx Word, .xlsx Excel, .pptx PowerPoint, .pdf PDF, .jpg image, .mp3 audio.

## Comparisons and differences
| System software | Application software |
| --- | --- |
| Windows, Linux | Word, browser |

| Input | Output |
| --- | --- |
| Keyboard, mouse | Monitor, printer |

## Practical example
To keep a letter: type it in Word, press **Ctrl + S**, name it and choose a folder.

## Important exam points
- The CPU is called the brain of the computer.
- A **GUI** uses icons and a mouse.
- Shut down properly to avoid losing files.

## Commonly confused
- **RAM vs hard disk**: temporary versus permanent.
- **Monitor vs CPU**: the screen is not the processor.

## Quick revision
1. CPU is the brain.
2. RAM is temporary.
3. OS is system software.
4. Ctrl + S saves.
5. Scan USB drives.

## Practice questions
**Q1 (Easy).** Which part is called the brain of the computer?
- A) CPU  B) Keyboard  C) Monitor  D) UPS
- **Answer: A.**

**Q2 (Easy).** USB stands for:
- A) Universal Storage Box  B) Universal Serial Bus  C) United System Board  D) User Serial Byte
- **Answer: B.**

**Q3 (Medium).** Which file extension usually holds audio?
- A) .pptx  B) .jpg  C) .xlsx  D) .mp3
- **Answer: D.**

**Q4 (Medium).** Which is application software?
- A) Web browser  B) Device driver  C) Linux kernel  D) BIOS firmware
- **Answer: A.**

**Q5 (Medium).** Which key combination saves a file in most programs?
- A) Ctrl + P  B) Ctrl + Z  C) Ctrl + S  D) Alt + F4
- **Answer: C.**

**Q6 (Hard).** An unsaved letter is lost in a power cut because it was only in:
- A) ROM  B) the hard disk  C) RAM  D) the printer
- **Answer: C.**

## Sources
- Exam scope: MPESB 2026 rulebook, page 63 (general section, Class 10 level: science and maths, general knowledge, reasoning, basic computer). The topic split is this app's own.$n$),
    ('basic-computer', 'networks-web', 'Basic networks and web: exam notes', $n$## Concept explanation
A **network** connects computers to share files, printers and the Internet. The **web** is the collection of pages you open in a browser.

```
 Your device -> router -> ISP -> Internet -> website
```

## Important definitions
- **Internet**: worldwide network of networks.
- **Website**: group of web pages. **Home page**: its first page.
- **Email**: electronic mail.
- **Wi-Fi**: wireless local network.

## Important facts for the exam
| Term | Full form |
| --- | --- |
| LAN | Local Area Network |
| WAN | Wide Area Network |
| WWW | World Wide Web |
| URL | Uniform Resource Locator |
| ISP | Internet Service Provider |
| HTTP | HyperText Transfer Protocol |

- An email address looks like name@domain.

## Comparisons and differences
| Browser | Search engine |
| --- | --- |
| Program that opens pages | Site that finds pages |
| Chrome, Firefox | Google Search, Bing |

## Practical example
To send a photo by email: compose, enter the address, add a subject, attach the file and press Send.

## Important exam points
- Do not open unknown attachments.
- Never share an OTP.
- Sign out on shared computers.
- **Bluetooth** links devices over short distances.

## Commonly confused
- **Internet vs intranet**: public versus private to an organisation.
- **Attachment vs link**: a file sent along versus an address to open.

## Quick revision
1. LAN is local, WAN is wide.
2. URL is a web address.
3. Browser opens pages.
4. Email has an @ sign.
5. Log out on shared PCs.

## Practice questions
**Q1 (Easy).** URL stands for:
- A) Uniform Resource Locator  B) User Routing Link  C) Unified Record List  D) Universal Read Line
- **Answer: A.**

**Q2 (Easy).** Which network covers only a building or lab?
- A) MAN  B) LAN  C) Internet  D) WAN
- **Answer: B.**

**Q3 (Medium).** The first page that opens on a website is usually the:
- A) search engine  B) footer  C) download page  D) home page
- **Answer: D.**

**Q4 (Medium).** A private network for one organisation using web technology is an:
- A) extranet of the public  B) ISP  C) intranet  D) Internet backbone
- **Answer: C.**

**Q5 (Medium).** Which of these is an email address?
- A) ravi@example.com  B) example/com  C) https://example.com  D) www.example.com
- **Answer: A.**

**Q6 (Hard).** Which is a wireless technology meant for very short range between devices?
- A) Optical fibre  B) DSL  C) Ethernet  D) Bluetooth
- **Answer: D.**

## Sources
- Exam scope: MPESB 2026 rulebook, page 63 (general section, Class 10 level: science and maths, general knowledge, reasoning, basic computer). The topic split is this app's own.$n$),
    ('cloud-sdlc', 'cloud', 'Cloud computing: exam notes', $n$## Concept explanation
**Cloud computing** provides computing resources over the Internet, on demand, paid as you use them.

```
  You manage more <----------------> Provider manages more
  On-premises   IaaS      PaaS      SaaS
```

## Important definitions
- **Virtualisation**: running several virtual machines on one physical machine.
- **Hypervisor**: software that creates and runs virtual machines.
- **Data centre**: building housing servers.
- **Scalability**: growing or shrinking capacity.

## Important facts for the exam
| Service model | You get | Example |
| --- | --- | --- |
| IaaS | Virtual machines, storage, network | Amazon EC2 |
| PaaS | Platform to build and run apps | Google App Engine |
| SaaS | Ready software | Gmail, Office 365 |

- NIST characteristics: on-demand self-service, broad network access, resource pooling, rapid elasticity, measured service.
- **OpenStack** is open-source software for building clouds.

## Comparisons and differences
| Deployment | Used by |
| --- | --- |
| Public | Anyone, shared provider |
| Private | One organisation |
| Community | Organisations with a shared concern |
| Hybrid | A mix of the above |

## Practical example
A school stores files in **Google Drive** (SaaS). Teachers open them from home; nobody maintains a server.

## Important exam points
- Pay-as-you-go turns capital cost into running cost.
- Cloud needs a network connection.
- Security is a **shared responsibility** of provider and user.

## Commonly confused
- **Cloud storage vs backup**: syncing is not always a backup.
- **PaaS vs IaaS**: you deploy code versus you manage the OS.

## Quick revision
1. IaaS, PaaS, SaaS.
2. Public, private, community, hybrid.
3. Elasticity scales on demand.
4. Hypervisor runs VMs.
5. OpenStack is open source.

## Practice questions
**Q1 (Easy).** Gmail is an example of:
- A) PaaS  B) LAN  C) IaaS  D) SaaS
- **Answer: D.**

**Q2 (Easy).** Which model offers virtual machines and storage?
- A) DaaS only  B) SaaS  C) PaaS  D) IaaS
- **Answer: D.**

**Q3 (Medium).** Which technology lets one physical server act as several computers?
- A) Virtualisation  B) Data compression  C) Defragmentation  D) Partition formatting
- **Answer: A.**

**Q4 (Medium).** A college keeps sensitive records on its own cloud and uses a public cloud for its website. This is:
- A) private only  B) community  C) hybrid  D) public only
- **Answer: C.**

**Q5 (Medium).** Adding servers automatically when traffic rises shows:
- A) defragmentation  B) phishing  C) rapid elasticity  D) encryption
- **Answer: C.**

**Q6 (Hard).** Developers upload code and the provider manages OS and runtime. This is:
- A) SaaS  B) PaaS  C) IaaS  D) on-premises
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, page 33 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- NIST definition of cloud computing (SP 800-145): https://csrc.nist.gov/pubs/sp/800/145/final$n$),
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
    ('cyber-security', 'it-act', 'IT Act 2000: exam notes', $n$## Concept explanation
The **Information Technology Act, 2000** gives legal recognition to electronic records and signatures and defines cyber offences. It came into force on **17 October 2000** and was substantially amended in **2008** (in force 27 October 2009).

```
 Legal recognition -> Offences and penalties -> Authorities
```

## Important definitions
- **Electronic record**: data generated, sent or stored electronically.
- **Digital signature**: signature using a key pair (section 3).
- **Certifying Authority**: issues signature certificates.
- **CCA**: Controller of Certifying Authorities.

## Important facts for the exam
| Section | Subject | Maximum jail term |
| --- | --- | --- |
| 43 | Damage to computers | compensation, not jail |
| 65 | Tampering with source code | 3 years |
| 66 | Computer related offences | 3 years |
| 66C | Identity theft | 3 years |
| 66D | Cheating by personation online | 3 years |
| 66E | Violation of privacy | 3 years |
| 66F | Cyber terrorism | life |
| 67 | Obscene material | 3 years on first conviction |

- **CERT-In** is given its role by section 70B.

## Comparisons and differences
| IT Act | DPDP Act, 2023 |
| --- | --- |
| Electronic records and cyber offences | Digital personal data protection |

| Section 43 | Section 66 |
| --- | --- |
| Civil: compensation | Criminal, when done dishonestly or fraudulently |

## Practical example
Someone uses another person's password to log in and send messages in their name: identity theft under **66C**, and personation cheating may fall under **66D**.

## Important exam points
- **Section 66A** was struck down by the Supreme Court in **2015** (Shreya Singhal case).
- Appeals under the Act go to **TDSAT** since 2017.
- Penalties have been amended over time: check the current text.

## Commonly confused
- **Digital vs electronic signature**: the 2008 amendment added the wider term electronic signature (section 3A).
- **66C vs 66D**: stealing identity versus cheating by pretending to be someone.

## Quick revision
1. Act of 2000, in force 17 October 2000.
2. Amended 2008.
3. 66F cyber terrorism: life.
4. 66A struck down.
5. 70B: CERT-In.

## Practice questions
**Q1 (Easy).** The IT Act, 2000 came into force on:
- A) 1 April 2023  B) 17 October 2000  C) 27 October 2009  D) 15 August 1947
- **Answer: B.**

**Q2 (Easy).** Which section deals with cyber terrorism?
- A) 66C  B) 67  C) 43  D) 66F
- **Answer: D.**

**Q3 (Medium).** Which section was struck down in 2015?
- A) 65  B) 66E  C) 66A  D) 70B
- **Answer: C.**

**Q4 (Medium).** Identity theft is covered by section:
- A) 65  B) 43A only  C) 66C  D) 66F
- **Answer: C.**

**Q5 (Medium).** Tampering with computer source code falls under:
- A) section 65  B) section 3  C) section 67  D) section 66F
- **Answer: A.**

**Q6 (Hard).** Which section gives CERT-In its national role?
- A) 3A  B) 66D  C) 72  D) 70B
- **Answer: D.**

## Sources
- IT Act, 2000 text: https://www.indiacode.nic.in/
- DGT COPA CTS 3.0, page 34 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf$n$),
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
    ('general-knowledge', 'india', 'India: polity, economy and science: exam notes', $n$## Concept explanation
This topic covers India's **Constitution and polity**, the **economy**, and national **science** achievements.

```
 Legislature (Parliament) - Executive (President, PM, Council) - Judiciary (Supreme Court)
```

## Important definitions
- **Constitution**: the supreme law.
- **Fundamental Rights**: rights that courts enforce (Part III).
- **Directive Principles**: guidance to the state (Part IV).
- **GDP**: value of goods and services produced in a year.

## Important facts for the exam
| Fact | Detail |
| --- | --- |
| Constitution adopted | 26 November 1949 |
| Came into force | 26 January 1950 |
| Drafting Committee chairman | Dr B. R. Ambedkar |
| First President | Dr Rajendra Prasad |
| First Prime Minister | Jawaharlal Nehru |
| RBI established | 1 April 1935 |
| GST introduced | 1 July 2017 |
| NITI Aayog formed | 1 January 2015 |

| Article | Subject |
| --- | --- |
| 14 | Equality before law |
| 17 | Abolition of untouchability |
| 21 | Life and personal liberty |
| 21A | Free education, ages 6 to 14 |
| 32 | Constitutional remedies |
| 51A | Fundamental Duties |
| 324 | Election Commission |

## Comparisons and differences
| Lok Sabha | Rajya Sabha |
| --- | --- |
| Lower house, directly elected | Upper house, mostly elected by state assemblies |
| Can be dissolved | Permanent; one third retire every 2 years |
| Minimum age 25 | Minimum age 30 |

| Fiscal policy | Monetary policy |
| --- | --- |
| Government: tax and spending | RBI: interest rates and money supply |

## Practical example
**Chandrayaan-3** landed near the Moon's south polar region on **23 August 2023**, now National Space Day. **Aditya-L1**, launched in September 2023, studies the Sun.

## Important exam points
- Voting age is **18** (61st Amendment).
- The President's minimum age is **35**.
- Dr Ambedkar called Article 32 the heart and soul of the Constitution.
- ISRO's headquarters is in **Bengaluru**.

## Commonly confused
- **Adopted vs in force**: 1949 versus 1950.
- **Rights vs Directive Principles**: enforceable versus guiding.

## Quick revision
1. Republic Day: 26 January 1950.
2. Article 21: life and liberty.
3. Article 32: remedies.
4. RBI: 1935.
5. GST: 2017.

## Practice questions
**Q1 (Easy).** The Constituent Assembly adopted the Constitution on:
- A) 26 November 1949  B) 26 January 1950  C) 15 August 1947  D) 2 October 1949
- **Answer: A.**

**Q2 (Easy).** Which Article abolishes untouchability?
- A) 32  B) 17  C) 21  D) 14
- **Answer: B.**

**Q3 (Medium).** The minimum age to be a member of the Rajya Sabha is:
- A) 18 years  B) 35 years  C) 25 years  D) 30 years
- **Answer: D.**

**Q4 (Medium).** Monetary policy in India is managed by the:
- A) Finance Commission  B) NITI Aayog  C) Reserve Bank of India  D) Election Commission
- **Answer: C.**

**Q5 (Medium).** Which mission was sent to study the Sun?
- A) Mangalyaan  B) Gaganyaan  C) Aditya-L1  D) Chandrayaan-3
- **Answer: C.**

**Q6 (Hard).** The right to education for children aged 6 to 14 is in Article:
- A) 21A  B) 51A  C) 45 only  D) 19
- **Answer: A.**

## Sources
- Constitution of India (Legislative Department): https://legislative.gov.in/constitution-of-india/
- Reserve Bank of India: https://www.rbi.org.in/
- ISRO: https://www.isro.gov.in/
- Exam scope: MPESB 2026 rulebook, page 63 (general section, Class 10 level: science and maths, general knowledge, reasoning, basic computer). The topic split is this app's own.$n$),
    ('general-knowledge', 'mp-history', 'Madhya Pradesh GK: exam notes', $n$## Concept explanation
**Madhya Pradesh** lies in the centre of India and is often called the heart of India. The present state was formed on **1 November 1956**; **Chhattisgarh** was separated from it on **1 November 2000**.

```
 North: Gwalior-Chambal   East: Baghelkhand
 Centre: Bhopal, Narmada valley
 West: Malwa              South: Satpura ranges
```

## Important definitions
- **Plateau**: raised flat land, such as the Malwa plateau.
- **Tiger reserve**: protected area for tigers.
- **World Heritage Site**: place listed by UNESCO.

## Important facts for the exam
| Item | Fact |
| --- | --- |
| Capital | Bhopal |
| High Court | Jabalpur (benches at Indore and Gwalior) |
| Area | about 3.08 lakh sq km, second after Rajasthan |
| Districts | 55 |
| Vidhan Sabha seats | 230 |
| Lok Sabha / Rajya Sabha | 29 / 11 |
| State animal | Barasingha |
| State bird | Dudhraj (paradise flycatcher) |
| State tree | Banyan |
| Tiger reserves | 9 (Madhav, 2025, is the ninth) |

- State flower: sources differ (**Palash** or white lily). Check the government notification.

## Comparisons and differences
| River | Origin | Note |
| --- | --- | --- |
| Narmada | Amarkantak | flows west |
| Son | Amarkantak region | joins the Ganga |
| Tapti | Multai | flows west |
| Chambal | Janapav near Mhow | joins the Yamuna |

| World Heritage Site | Known for |
| --- | --- |
| Khajuraho | temples |
| Sanchi | Buddhist stupa |
| Bhimbetka | rock shelter paintings |

## Practical example
Remember the three UNESCO sites as **KSB**: Khajuraho, Sanchi, Bhimbetka.

## Important exam points
- **Dhupgarh** at Pachmarhi is the highest peak.
- **Ujjain** hosts the Simhastha (Kumbh) on the Kshipra.
- **Ladli Laxmi** (2007) supports girl children; **Ladli Behna** (2023) pays monthly help to eligible women. Check the current amount before the exam.
- **Panna** is known for diamonds; **Malanjkhand** for copper.

## Commonly confused
- **Narmada vs Chambal**: flows west to the Arabian Sea versus north-east to the Yamuna.
- **Formation day vs separation**: 1956 versus 2000.

## Quick revision
1. Formed 1 November 1956.
2. Capital Bhopal, High Court Jabalpur.
3. 230 assembly seats.
4. Narmada rises at Amarkantak.
5. Khajuraho, Sanchi, Bhimbetka.

## Practice questions
**Q1 (Easy).** On which date was Madhya Pradesh formed?
- A) 1 November 2000  B) 15 August 1947  C) 26 January 1950  D) 1 November 1956
- **Answer: D.**

**Q2 (Easy).** The principal seat of the Madhya Pradesh High Court is at:
- A) Jabalpur  B) Gwalior  C) Indore  D) Bhopal
- **Answer: A.**

**Q3 (Medium).** The Narmada river rises at:
- A) Pachmarhi  B) Amarkantak  C) Janapav  D) Multai
- **Answer: B.**

**Q4 (Medium).** Which of these is NOT a UNESCO World Heritage Site in Madhya Pradesh?
- A) Sanchi stupa  B) Khajuraho temples  C) Ujjain Mahakal temple  D) Bhimbetka rock shelters
- **Answer: C.**

**Q5 (Medium).** Chhattisgarh was separated from Madhya Pradesh in:
- A) 1998  B) 2011  C) 1956  D) 2000
- **Answer: D.**

**Q6 (Hard).** Which district is known for diamond mining?
- A) Balaghat  B) Katni  C) Panna  D) Satna
- **Answer: C.**

## Sources
- Madhya Pradesh state profile (area, rank, rivers): https://mp.gov.in/state-profile
- State history: https://mp.gov.in/history
- National Tiger Conservation Authority: https://ntca.gov.in/tiger-reserves/
- UNESCO World Heritage list, India: https://whc.unesco.org/en/statesparties/in
- Exam scope: MPESB 2026 rulebook, page 63 (general section, Class 10 level: science and maths, general knowledge, reasoning, basic computer). The topic split is this app's own.$n$),
    ('html-css', 'css', 'CSS: exam notes', $n$## Concept explanation
**CSS** (Cascading Style Sheets) controls how HTML **looks**: colours, fonts, spacing and layout.

```
 selector { property: value; }
 p        { color: blue; font-size: 16px; }
```

## Important definitions
- **Selector**: chooses elements to style.
- **Declaration**: a property and value pair.
- **Cascade**: rules deciding which style wins.
- **Box model**: every element is a box.

```
 ┌ margin ─────────────────┐
 │ ┌ border ─────────────┐ │
 │ │ ┌ padding ────────┐ │ │
 │ │ │     content     │ │ │
 │ │ └─────────────────┘ │ │
 │ └─────────────────────┘ │
 └─────────────────────────┘
```

## Important facts for the exam
| Way to add CSS | Where |
| --- | --- |
| Inline | `style` attribute on one element |
| Internal | `<style>` inside the page |
| External | separate `.css` file linked with `<link>` |

| Selector | Example |
| --- | --- |
| Element | `p` |
| Class | `.note` |
| ID | `#top` |
| All | `*` |

- Specificity, strongest first: **inline, ID, class, element**.
- With equal specificity, the **later rule** wins.
- **Bootstrap** is a popular CSS framework.

## Comparisons and differences
| margin | padding |
| --- | --- |
| Space outside the border | Space inside the border |

| display: none | visibility: hidden |
| --- | --- |
| Takes no space | Hidden but keeps its space |

## Practical example
```
<link rel="stylesheet" href="style.css">

/* style.css */
.menu li { display: inline-block; padding: 8px; }
.menu li:hover { background-color: yellow; }
```
This turns a list into a horizontal navigation bar.

## Important exam points
- `color` sets text colour; `background-color` sets the background.
- `text-align`, `text-transform`, `font-family`, `font-weight`.
- Units: `px` fixed; `%`, `em`, `rem` relative.
- `position`: static (default), relative, absolute, fixed, sticky.
- A **media query** adapts the page to screen size.
- Comments are written `/* like this */`.

## Commonly confused
- **class vs id**: reusable versus unique on a page.
- **inline vs block**: flows in a line versus starts a new line.
- **absolute vs relative**: placed against a positioned ancestor versus offset from its own place.

## Quick revision
1. CSS styles HTML.
2. `.` for class, `#` for ID.
3. Inline beats ID beats class beats element.
4. Content, padding, border, margin.
5. External sheets serve many pages.
6. `display:none` removes from layout.
7. Media queries make pages responsive.

## Practice questions
**Q1 (Easy).** Which selects elements with class "box"?
- A) #box  B) box  C) .box  D) *box
- **Answer: C.**

**Q2 (Medium).** Space between content and border is:
- A) padding  B) margin  C) outline  D) gap
- **Answer: A.**

**Q3 (Medium).** A paragraph matches `p {color:red}` and `.a {color:blue}`. Its colour is:
- A) red  B) blue  C) black  D) purple
- **Answer: B.** A class is more specific than an element.

**Q4 (Easy).** The best way to style 20 pages the same way is:
- A) inline styles  B) internal style in each page  C) font tags  D) one external stylesheet
- **Answer: D.**

**Q5 (Medium).** A box has width 100px, padding 10px and border 5px, with default box-sizing. Its visible width is:
- A) 100px  B) 130px  C) 115px  D) 150px
- **Answer: B.** 100 + 20 + 10.

**Q6 (Hard).** Which keeps an element in place while the page scrolls?
- A) position: relative  B) float: left  C) position: fixed  D) display: block
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 30-32: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- MDN CSS reference: https://developer.mozilla.org/docs/Web/CSS$n$),
    ('html-css', 'html', 'HTML: exam notes', $n$## Concept explanation
**HTML** (HyperText Markup Language) describes the **structure** of a web page with **tags**. It is a markup language, not a programming language.

```
<!DOCTYPE html>
<html>
  <head><title>My page</title></head>
  <body>
    <h1>Hello</h1>
    <p>First paragraph.</p>
  </body>
</html>
```

## Important definitions
- **Element**: start tag, content and end tag.
- **Attribute**: extra information inside the start tag, such as `href`.
- **Void element**: has no end tag, such as `<br>`, `<img>`, `<input>`, `<hr>`.
- **Static page**: same content for everyone. **Dynamic page**: built or changed by programs.
- **CMS**: system to manage site content, such as WordPress or Joomla.

## Important facts for the exam
| Tag | Use |
| --- | --- |
| h1 to h6 | Headings, h1 largest |
| p, br, hr | Paragraph, line break, horizontal line |
| a | Link (`href`) |
| img | Image (`src`, `alt`) |
| ul, ol, li | Bulleted list, numbered list, item |
| table, tr, th, td | Table, row, header cell, data cell |
| form, input, select, textarea | Forms and controls |
| iframe | Page inside a page |

- Input types: text, password, checkbox, radio, submit, reset, email, number, date, file.
- `mailto:` in a link opens the mail program.

## Comparisons and differences
| GET | POST |
| --- | --- |
| Data visible in the URL | Data sent in the request body |
| Can be bookmarked | Not bookmarked |

| Checkbox | Radio button |
| --- | --- |
| Many choices | One from a group (same `name`) |

## Practical example
```
<a href="https://example.com" target="_blank">Open site</a>
<form action="/save" method="post">
  <input type="text" name="student">
  <input type="password" name="pin">
  <input type="submit" value="Send">
</form>
```

## Important exam points
- `colspan` merges cells across columns; `rowspan` across rows.
- `alt` describes an image if it cannot be seen.
- `target="_blank"` opens a new tab.
- `<marquee>` and `<frameset>` are **obsolete** in HTML5, though older syllabi mention them.
- HTML5 added `header`, `nav`, `section`, `article`, `footer`, `audio`, `video`.

## Commonly confused
- **head vs header**: page information versus visible top section.
- **title tag vs heading**: browser tab text versus on-page heading.
- **ol vs ul**: ordered versus unordered.

## Quick revision
1. HTML gives structure.
2. `<a href>` makes links.
3. `<img src alt>` shows images.
4. `tr` row, `td` cell.
5. Radio buttons share a name.
6. POST keeps data out of the URL.
7. `<br>` has no end tag.

## Practice questions
**Q1 (Easy).** Which tag creates a table row?
- A) td  B) th  C) tr  D) table
- **Answer: C.**

**Q2 (Easy).** Which attribute gives an image's file location?
- A) src  B) href  C) alt  D) link
- **Answer: A.**

**Q3 (Medium).** A numbered list uses:
- A) ul  B) ol  C) li only  D) dl
- **Answer: B.**

**Q4 (Medium).** To let users pick exactly one of three options, use:
- A) checkboxes  B) text boxes  C) password fields  D) radio buttons with one name
- **Answer: D.**

**Q5 (Medium).** A cell spanning two columns needs:
- A) rowspan="2"  B) colspan="2"  C) width="2"  D) span="col"
- **Answer: B.**

**Q6 (Hard).** Which tag is obsolete in HTML5?
- A) section  B) video  C) marquee  D) nav
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 30-31: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- HTML Living Standard: https://html.spec.whatwg.org/
- MDN HTML reference: https://developer.mozilla.org/docs/Web/HTML$n$),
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
    ('javascript', 'basics', 'JavaScript basics: exam notes', $n$## Concept explanation
**JavaScript** is a scripting language that makes web pages interactive. It runs in the browser and also on servers (Node.js). It was created by **Brendan Eich in 1995**. It is **not** Java.

```
<script>
  let name = "Asha";
  console.log("Hello " + name);
</script>
```

## Important definitions
- **Variable**: named storage, declared with `var`, `let` or `const`.
- **Function**: reusable block of code.
- **Array**: ordered list, index starts at **0**.
- **Object**: collection of key and value pairs.
- **Dynamic typing**: a variable's type can change.

## Important facts for the exam
| Declaration | Scope | Reassign |
| --- | --- | --- |
| var | function | yes |
| let | block | yes |
| const | block | no |

- Primitive types: number, string, boolean, undefined, null, bigint, symbol.
- `typeof null` returns `"object"`; `typeof []` returns `"object"`.
- **Pop-ups**: `alert()` shows a message, `confirm()` returns true or false, `prompt()` returns typed text or null.
- Array methods: `push` / `pop` (end), `unshift` / `shift` (start), `length`.

## Comparisons and differences
| `==` | `===` |
| --- | --- |
| Converts types first | Type and value must match |
| `5 == "5"` is true | `5 === "5"` is false |

## Practical example
```
let marks = [40, 75, 28];
for (let i = 0; i < marks.length; i++) {
  if (marks[i] >= 33) console.log("Pass");
  else console.log("Fail");
}
```
Output: Pass, Pass, Fail.

## Important exam points
- `"5" + 2` is `"52"`, but `"5" - 2` is `3`.
- `NaN` means "not a number" and is not equal to itself.
- `parseInt("42px")` gives 42.
- Errors are handled with `try`, `catch`, `finally`.
- `Math.floor`, `Math.ceil`, `Math.round`, `Math.random`.
- `new Date().getMonth()` counts from **0**.

## Commonly confused
- **undefined vs null**: not yet assigned versus deliberately empty.
- **= vs ==**: assignment versus comparison.
- **while vs do...while**: the second runs at least once.

## Quick revision
1. JavaScript is not Java.
2. const cannot be reassigned.
3. Arrays start at index 0.
4. Use === for strict comparison.
5. + joins strings.
6. confirm() returns a boolean.
7. try and catch handle errors.

## Practice questions
**Q1 (Easy).** Which declares a value that cannot be reassigned?
- A) var  B) let  C) const  D) static
- **Answer: C.**

**Q2 (Medium).** `"10" + 5` evaluates to:
- A) "105"  B) 15  C) "15"  D) an error
- **Answer: A.**

**Q3 (Medium).** For `let a = [1,2,3]; a.push(4); a.shift();` the array is:
- A) [1,2,3]  B) [2,3,4]  C) [1,2,4]  D) [4,1,2,3]
- **Answer: B.**

**Q4 (Easy).** Which box returns what the user types?
- A) alert  B) confirm  C) console  D) prompt
- **Answer: D.**

**Q5 (Medium).** `typeof undefined` returns:
- A) "null"  B) "object"  C) "undefined"  D) "empty"
- **Answer: C.**

**Q6 (Hard).** `for (let i=0;i<3;i++){} console.log(typeof i);` prints:
- A) "number"  B) "undefined"  C) "3"  D) "object"
- **Answer: B.** `i` exists only inside the loop.

## Sources
- DGT COPA CTS 3.0, pages 32-33: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- MDN JavaScript guide: https://developer.mozilla.org/docs/Web/JavaScript/Guide$n$),
    ('javascript', 'dom', 'DOM and events: exam notes', $n$## Concept explanation
The **DOM** (Document Object Model) is the browser's tree of the page. JavaScript reads and changes this tree, so the page updates without reloading.

```
 document
   └── html
        ├── head ── title
        └── body
             ├── h1
             └── button
```

## Important definitions
- **Node**: any item in the tree. **Element**: a node made from a tag.
- **Event**: something that happens, such as a click or key press.
- **Event handler / listener**: code run when the event happens.
- **Bubbling**: an event travels from the target up to its parents.

## Important facts for the exam
| Method | Returns |
| --- | --- |
| getElementById | One element |
| getElementsByClassName | Live collection |
| getElementsByTagName | Live collection |
| querySelector | First match of a CSS selector |
| querySelectorAll | All matches (static list) |

| Task | Code |
| --- | --- |
| Change text | `el.textContent = "Hi"` |
| Change HTML | `el.innerHTML = "<b>Hi</b>"` |
| Change style | `el.style.color = "red"` |
| Add class | `el.classList.add("on")` |
| Create and add | `createElement`, `appendChild` |
| Remove | `el.remove()` |

- Common events: `onclick`, `onchange`, `onmouseover`, `onkeydown`, `onsubmit`, `onload`.
- `setTimeout` runs once after a delay; `setInterval` repeats.

## Comparisons and differences
| textContent | innerHTML |
| --- | --- |
| Plain text | Parses HTML |
| Safe with user input | Risk of script injection (XSS) |

## Practical example
```
<p id="msg">Not clicked</p>
<button id="btn">Click</button>
<script>
  document.getElementById("btn").addEventListener("click", function () {
    document.getElementById("msg").textContent = "Clicked";
  });
</script>
```

## Important exam points
- `event.preventDefault()` stops the default action, such as form submission.
- `event.target` is the element where the event started.
- Times are in **milliseconds**.
- The script must run after the element exists.

## Commonly confused
- **window vs document**: the browser window versus the page in it.
- **getElementById**: no `#` in the argument. `querySelector` needs `#`.
- **id vs class lookup**: one element versus many.

## Quick revision
1. DOM is a tree of the page.
2. getElementById returns one element.
3. querySelector takes CSS selectors.
4. addEventListener attaches handlers.
5. textContent is safer than innerHTML.
6. preventDefault stops default behaviour.
7. 1000 ms is one second.

## Practice questions
**Q1 (Easy).** Which gets the element with id "total"?
- A) getElementById("#total")  B) getElementById("total")  C) getId("total")  D) querySelector("total")
- **Answer: B.**

**Q2 (Medium).** `querySelector(".item")` returns:
- A) every item  B) a number  C) the first matching element  D) the last match
- **Answer: C.**

**Q3 (Medium).** Which runs code every 2 seconds?
- A) setInterval(f, 2000)  B) setTimeout(f, 2000)  C) setInterval(f, 2)  D) wait(2)
- **Answer: A.**

**Q4 (Medium).** To show text typed by a user safely, set:
- A) innerHTML  B) outerHTML  C) document.write  D) textContent
- **Answer: D.**

**Q5 (Easy).** Which event fires when a button is pressed with the mouse?
- A) onload  B) onclick  C) onchange  D) onsubmit
- **Answer: B.**

**Q6 (Hard).** Clicking a button inside a div also runs the div's click listener because of:
- A) hoisting  B) closure  C) bubbling  D) casting
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 32-33: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- MDN DOM reference: https://developer.mozilla.org/docs/Web/API/Document_Object_Model$n$),
    ('maths-science', 'arithmetic', 'Arithmetic: exam notes', $n$## Concept explanation
Arithmetic in this exam is Class 10 level: percentage, ratio, average, profit and loss, interest, time-work and speed.

```
 Speed = Distance / Time
 SI    = P x R x T / 100
```

## Important definitions
- **CP / SP**: cost price and selling price.
- **Principal**: money lent.
- **Average**: sum divided by count.
- **LCM / HCF**: least common multiple, highest common factor.

## Important facts for the exam
| Topic | Formula |
| --- | --- |
| Profit % | profit / CP x 100 |
| Compound amount | P(1 + R/100) to the power T |
| km/h to m/s | multiply by 5/18 |
| Circle area | pi r squared |
| Rectangle perimeter | 2(l + b) |
| Two numbers | LCM x HCF = product |

- 1/4 = 25%, 1/8 = 12.5%, 1/3 = 33.33%.

## Comparisons and differences
| Simple interest | Compound interest |
| --- | --- |
| On principal only | On principal plus earlier interest |

## Practical example
A shirt costs 400 and sells for 500. Profit = 100, profit % = 100/400 x 100 = **25%**.

## Important exam points
- Profit and loss percentages are on **cost price**.
- A does a job in a days: one day's work is 1/a.
- A rise of 10% then a fall of 10% gives a **1% loss** overall.

## Commonly confused
- **Percent of vs percent more**.
- **Average speed** is total distance over total time, not the mean of speeds.

## Quick revision
1. SI = PRT/100.
2. Multiply by 5/18 for m/s.
3. Profit % on CP.
4. LCM x HCF = product.
5. Average = sum / count.

## Practice questions
**Q1 (Easy).** What is 15% of 240?
- A) 40  B) 24  C) 36  D) 30
- **Answer: C.**

**Q2 (Easy).** The simple interest on 5000 at 8% per year for 3 years is:
- A) 800  B) 1200  C) 1500  D) 400
- **Answer: B.**

**Q3 (Medium).** A speed of 72 km/h equals:
- A) 25 m/s  B) 30 m/s  C) 18 m/s  D) 20 m/s
- **Answer: D.**

**Q4 (Medium).** A does a job in 10 days and B in 15 days. Together they take:
- A) 6 days  B) 12.5 days  C) 5 days  D) 8 days
- **Answer: A.** 1/10 + 1/15 = 1/6.

**Q5 (Medium).** The average of 12, 18, 25 and 29 is:
- A) 24  B) 22  C) 20  D) 21
- **Answer: D.**

**Q6 (Hard).** The compound interest on 10000 at 10% per year for 2 years is:
- A) 1100  B) 2100  C) 12100  D) 2000
- **Answer: B.** Amount 12100 minus principal.

## Sources
- NCERT mathematics textbooks: https://ncert.nic.in/textbook.php
- Exam scope: MPESB 2026 rulebook, page 63 (general section, Class 10 level: science and maths, general knowledge, reasoning, basic computer). The topic split is this app's own.$n$),
    ('maths-science', 'science', 'General science: exam notes', $n$## Concept explanation
General science at Class 10 level covers **physics, chemistry and biology**.

```
 Physics: motion, electricity, light
 Chemistry: matter, acids and bases
 Biology: cells, body systems, health
```

## Important definitions
- **Force**: push or pull; unit newton.
- **Atom**: smallest unit of an element.
- **Cell**: basic unit of life.
- **pH**: measure of acidity.

## Important facts for the exam
| Quantity | SI unit |
| --- | --- |
| Force | newton |
| Energy, work | joule |
| Power | watt |
| Current | ampere |
| Voltage | volt |
| Resistance | ohm |
| Frequency | hertz |

- **Ohm's law**: V = I x R.
- Speed of light: about **3 x 10^8 m/s**.
- Water is **H2O**; common salt **NaCl**; baking soda **NaHCO3**.

| Vitamin | Deficiency disease |
| --- | --- |
| A | night blindness |
| B1 | beriberi |
| C | scurvy |
| D | rickets |

## Comparisons and differences
| Acid | Base |
| --- | --- |
| pH below 7 | pH above 7 |
| Turns blue litmus red | Turns red litmus blue |

| Plant cell | Animal cell |
| --- | --- |
| Cell wall and chloroplasts | No cell wall |

## Practical example
A heater on 230 V draws 5 A. Power = V x I = **1150 W**.

## Important exam points
- **Mitochondria** are the powerhouse of the cell.
- Universal blood donor **O negative**; universal recipient **AB positive**.
- A **concave** mirror can focus light; a **convex** mirror gives a wider view.
- Sound cannot travel through a vacuum.

## Commonly confused
- **Mass vs weight**: kg versus force in newtons.
- **Myopia vs hypermetropia**: corrected by concave versus convex lens.

## Quick revision
1. V = IR.
2. Force in newton.
3. pH 7 is neutral.
4. Vitamin C: scurvy.
5. Mitochondria release energy.

## Practice questions
**Q1 (Easy).** The SI unit of power is the:
- A) volt  B) joule  C) newton  D) watt
- **Answer: D.**

**Q2 (Easy).** Deficiency of vitamin D causes:
- A) night blindness  B) scurvy  C) rickets  D) beriberi
- **Answer: C.**

**Q3 (Medium).** A 12 V battery drives a 4 ohm resistor. The current is:
- A) 3 A  B) 48 A  C) 0.33 A  D) 8 A
- **Answer: A.**

**Q4 (Medium).** Which lens corrects short sight (myopia)?
- A) Plane glass  B) Concave  C) Cylindrical only  D) Convex
- **Answer: B.**

**Q5 (Medium).** The chemical formula of baking soda is:
- A) CaCO3  B) Na2CO3  C) NaHCO3  D) NaCl
- **Answer: C.**

**Q6 (Hard).** Through which of these can sound NOT travel?
- A) Air  B) Water  C) Steel  D) Vacuum
- **Answer: D.**

## Sources
- NCERT science textbooks: https://ncert.nic.in/textbook.php
- Exam scope: MPESB 2026 rulebook, page 63 (general section, Class 10 level: science and maths, general knowledge, reasoning, basic computer). The topic split is this app's own.$n$),
    ('mysql', 'ddl-dml', 'DDL, DML and database concepts: exam notes', $n$## Concept explanation
A **DBMS** stores and manages data. An **RDBMS** keeps it in related tables, linked by keys. SQL statements are grouped by what they do.

| Group | Full form | Statements |
| --- | --- | --- |
| DDL | Data Definition | CREATE, ALTER, DROP, TRUNCATE, RENAME |
| DML | Data Manipulation | INSERT, UPDATE, DELETE |
| DCL | Data Control | GRANT, REVOKE |
| TCL | Transaction Control | COMMIT, ROLLBACK, SAVEPOINT |

SELECT is often listed separately as **DQL**.

## Important definitions
- **Primary key**: identifies each row; unique and not NULL; one per table.
- **Foreign key**: column referring to a key in another table.
- **Candidate key**: any column set that could be the primary key.
- **Index**: structure that makes searching faster.
- **Schema**: design of the database.
- **DBA**: database administrator.

## Important facts for the exam
- **ACID**: Atomicity, Consistency, Isolation, Durability.
- **1NF**: atomic values, no repeating groups.
- **2NF**: 1NF and no partial dependency on part of a key.
- **3NF**: 2NF and no transitive dependency.
- Data types: `INT`, `DECIMAL`, `CHAR`, `VARCHAR`, `DATE`, `DATETIME`, `TEXT`.

## Comparisons and differences
| DELETE | TRUNCATE | DROP |
| --- | --- | --- |
| Removes chosen rows | Removes all rows | Removes the table |
| WHERE allowed | No WHERE | No WHERE |
| Can be rolled back in a transaction | Cannot be rolled back in MySQL | Cannot be rolled back in MySQL |

| CHAR | VARCHAR |
| --- | --- |
| Fixed length | Variable length |

## Practical example
```
CREATE TABLE student (
  roll INT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  course_id INT,
  FOREIGN KEY (course_id) REFERENCES course(id)
);
INSERT INTO student VALUES (1, 'Asha', 2);
UPDATE student SET course_id = 3 WHERE roll = 1;
```

## Important exam points
- UPDATE or DELETE **without WHERE** affects every row.
- `ALTER TABLE t ADD col INT;` adds a column.
- **Constraints**: PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL, DEFAULT, CHECK.
- MySQL's usual storage engine **InnoDB** supports transactions and foreign keys.

## Commonly confused
- **Primary vs unique key**: UNIQUE allows NULL; a table may have several.
- **ALTER vs UPDATE**: changes structure versus changes data.
- **Entity vs attribute**: a thing versus its property.

## Quick revision
1. DDL defines, DML changes data.
2. GRANT and REVOKE are DCL.
3. COMMIT saves, ROLLBACK undoes.
4. Primary key: unique and not NULL.
5. ACID describes transactions.
6. TRUNCATE empties; DROP removes.
7. 3NF removes transitive dependency.

## Asked in past papers
- **Referential integrity**: every foreign key value must exist in the parent table. In MySQL, **InnoDB** tables enforce it.
- **MySQL** is named after My, the daughter of co-founder Michael Widenius. The official pronunciation is "My Ess Que Ell".
- Programs use a database through an **API** (Application Programming Interface).
- To change stored data use UPDATE. To change the table structure use ALTER.

## Practice questions
**Q1 (Easy).** Which is a DDL statement?
- A) INSERT  B) UPDATE  C) ALTER  D) DELETE
- **Answer: C.**

**Q2 (Easy).** Which gives a user permission to read a table?
- A) GRANT  B) COMMIT  C) REVOKE  D) CREATE
- **Answer: A.**

**Q3 (Medium).** A bank transfer must debit and credit together or not at all. This is:
- A) Durability  B) Atomicity  C) Indexing  D) Normalisation
- **Answer: B.**

**Q4 (Medium).** Which removes the table's structure as well as its data?
- A) DELETE  B) TRUNCATE  C) UPDATE  D) DROP
- **Answer: D.**

**Q5 (Medium).** A column linking `student` to `course.id` is a:
- A) primary key of student  B) index only  C) foreign key  D) default
- **Answer: C.**

**Q6 (Hard).** Table (roll, dept_id, dept_name), where dept_name depends on dept_id, breaks:
- A) 1NF  B) 3NF  C) ACID  D) DCL
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 28-29: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- MySQL Reference Manual, SQL statements: https://dev.mysql.com/doc/refman/8.4/en/sql-statements.html$n$),
    ('mysql', 'queries', 'SELECT and joins: exam notes', $n$## Concept explanation
**SQL** is the language for working with relational databases. **MySQL** is a popular open-source database server. A **SELECT** query asks a question about data in tables.

```
 Written order:  SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT
 Logical order:  FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
```

## Important definitions
- **Table**: rows (records) and columns (fields).
- **Join**: combines rows from tables using related columns.
- **Subquery**: a query inside another query.
- **Aggregate function**: one result from many rows.
- **NULL**: missing or unknown value.

## Important facts for the exam
| Clause | Purpose |
| --- | --- |
| WHERE | Filters rows |
| GROUP BY | Groups rows |
| HAVING | Filters groups |
| ORDER BY | Sorts (ASC default, DESC) |
| LIMIT | Restricts number of rows |
| DISTINCT | Removes duplicate results |

- Aggregates: `COUNT`, `SUM`, `AVG`, `MAX`, `MIN`.
- `LIKE`: `%` any number of characters, `_` exactly one.
- MySQL's default port is **3306**.

## Comparisons and differences
| Join | Returns |
| --- | --- |
| INNER JOIN | Only matching rows |
| LEFT JOIN | All left rows, matches from right |
| RIGHT JOIN | All right rows, matches from left |
| CROSS JOIN | Every combination |

MySQL has no `FULL OUTER JOIN`; it is commonly written as a LEFT and RIGHT join combined with `UNION`.

## Practical example
```
SELECT city, COUNT(*) AS students
FROM student
WHERE marks >= 33
GROUP BY city
HAVING COUNT(*) > 5
ORDER BY students DESC;
```
This lists cities with more than five passing students, largest first.

## Important exam points
- Test for NULL with `IS NULL`, never `= NULL`.
- `COUNT(*)` counts rows; `COUNT(column)` skips NULLs.
- `BETWEEN 10 AND 20` includes 10 and 20.
- `IN (1,3,5)` matches any value in the list.
- Text values go in quotes.

## Commonly confused
- **WHERE vs HAVING**: before grouping versus after.
- **UNION vs UNION ALL**: removes duplicates versus keeps them.
- **DISTINCT vs GROUP BY**: unique values versus groups for calculation.

## Quick revision
1. SELECT reads data.
2. WHERE filters rows; HAVING filters groups.
3. `%` and `_` are LIKE wildcards.
4. INNER JOIN keeps matches only.
5. NULL needs IS NULL.
6. ORDER BY is ascending by default.
7. Port 3306.

## Asked in past papers
- **MS Access** is a desktop database. A **single item form** shows one record, a **multiple items form** shows many, and a **split form** shows both views.
- In an Access form, a **label** shows fixed text and a **text box** holds data.
- A **macro** is a set of actions saved under one name.

## Practice questions
**Q1 (Easy).** Which clause filters groups?
- A) WHERE  B) ORDER BY  C) HAVING  D) LIMIT
- **Answer: C.**

**Q2 (Medium).** `name LIKE '_a%'` matches names where:
- A) the second letter is a  B) the first letter is a  C) the last letter is a  D) there is no a
- **Answer: A.**

**Q3 (Medium).** A column has 5, NULL, 7. `COUNT(column)` returns:
- A) 3  B) 12  C) 0  D) 2
- **Answer: D.**

**Q4 (Medium).** To show every student, even those with no fee record, use:
- A) INNER JOIN  B) student LEFT JOIN fee  C) CROSS JOIN  D) student RIGHT JOIN fee
- **Answer: B.**

**Q5 (Easy).** To sort marks from highest to lowest:
- A) ORDER BY marks  B) GROUP BY marks  C) ORDER BY marks DESC  D) SORT marks
- **Answer: C.**

**Q6 (Hard).** `SELECT name FROM s WHERE marks = (SELECT MAX(marks) FROM s);` returns:
- A) the names with the highest marks  B) only the highest mark  C) all names  D) an error always
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, pages 28-29: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- MySQL Reference Manual, SELECT: https://dev.mysql.com/doc/refman/8.4/en/select.html$n$),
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
    ('os-hardware', 'linux', 'Linux: exam notes', $n$## Concept explanation
**Linux** is a free, open-source, Unix-like operating system kernel, first released by **Linus Torvalds in 1991**. A **distribution** packages the kernel with tools, for example Ubuntu, Debian and Fedora. You work through a desktop or a **shell** such as bash.

```
 /                 root of the file system
 ├── home          users' folders
 ├── etc           configuration files
 ├── bin           essential programs
 ├── var           logs and changing data
 ├── tmp           temporary files
 └── root          home of the administrator
```

## Important definitions
- **Open source**: source code may be read, changed and shared under its licence.
- **Root**: the administrator account. `sudo` runs one command with higher rights.
- **Process**: a running program, identified by a **PID**.
- **Permissions**: read (r = 4), write (w = 2), execute (x = 1) for **owner, group, others**.

## Important facts for the exam
| Command | Purpose |
| --- | --- |
| `ls -la` | List all files in detail |
| `pwd` | Current folder |
| `cd`, `mkdir`, `rmdir` | Change, create, remove folder |
| `cp`, `mv`, `rm` | Copy, move or rename, delete |
| `cat`, `less`, `head`, `tail` | View files |
| `grep` | Search text |
| `find` | Search for files |
| `chmod`, `chown` | Change permissions, owner |
| `ps`, `top`, `kill` | Processes |
| `passwd` | Change password |
| `man` | Manual page |
| `sudo apt install` | Install software (Debian, Ubuntu) |

## Comparisons and differences
| Linux | Windows |
| --- | --- |
| Open source | Proprietary |
| Paths use `/` | Paths use `\` |
| File names are case-sensitive | Usually not case-sensitive |
| One tree from `/` | Drive letters such as C: |

## Practical example
Reading `-rwxr-xr--`:
```
 -     rwx      r-x      r--
 file  owner    group    others
       4+2+1=7  4+1=5    4
```
This is `chmod 754 file`.

## Important exam points
- Hidden files start with a dot, for example `.bashrc`.
- `.` is the current folder, `..` the parent, `~` your home.
- `rm -r` removes a folder and its contents. There is no Recycle Bin on the command line.
- `>` overwrites, `>>` appends, `|` pipes.
- `d` at the start of a permission string means directory.

## Commonly confused
- **`/` vs `/root`**: top of the tree versus the administrator's home.
- **`cd` alone**: goes to your home folder.
- **`mv`**: also renames.
- **`chmod` vs `chown`**: permissions versus owner.
- **Kernel vs shell**: controls hardware versus reads your commands.

## Quick revision
1. Linus Torvalds, 1991.
2. `/` is the root directory.
3. r = 4, w = 2, x = 1.
4. Names are case-sensitive.
5. `man` for help, `grep` to search text.
6. `ps` and `top` show processes.
7. `sudo` gives higher rights for a command.

## Asked in past papers
- **Folders**: `/etc` settings, `/bin` commands, `/home` users' files, `/root` root user's folder, `/tmp` temporary files.
- `/var` holds changing files such as logs. `/usr/include` holds header files for C programs.
- **Wildcards**: `*` any text, `?` one character, `[a-c]` any one of a, b or c.
- Linus Torvalds released Linux in 1991 while at the University of Helsinki, Finland.
- **Red Hat** sells an enterprise Linux with paid support.

## Practice questions
**Q1 (Easy).** Which command prints the current folder?
- A) cd  B) pwd  C) ls  D) man
- **Answer: B.**

**Q2 (Medium).** `chmod 640 notes.txt` gives the group:
- A) read and write  B) no access  C) read only  D) execute only
- **Answer: C.** The middle digit 4 is read.

**Q3 (Medium).** Which shows lines containing "error" in log.txt?
- A) `grep error log.txt`  B) `find error log.txt`  C) `cat -error log.txt`  D) `ps error log.txt`
- **Answer: A.**

**Q4 (Medium).** `Data.txt` and `data.txt` in one Linux folder are:
- A) the same file  B) not allowed  C) both hidden  D) two different files
- **Answer: D.**

**Q5 (Easy).** To read the built-in help for the `ls` command, type:
- A) ls man  B) man ls  C) help-ls  D) cat ls
- **Answer: B.**

**Q6 (Hard).** The numeric form of `rwxr-x---` is:
- A) 754  B) 640  C) 750  D) 705
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, page 15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Linux manual pages: https://man7.org/linux/man-pages/
- Filesystem Hierarchy Standard: https://refspecs.linuxfoundation.org/fhs.shtml$n$),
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
    ('reasoning', 'logic', 'Relations, directions and statements: exam notes', $n$## Concept explanation
**Logical reasoning** covers blood relations, direction sense and statements with conclusions. Draw a small picture for each.

```
        N
    W --+-- E
        S
```

## Important definitions
- **Sibling**: brother or sister.
- **Paternal**: father's side. **Maternal**: mother's side.
- **Syllogism**: conclusion drawn from two statements.

## Important facts for the exam
| Relation | Meaning |
| --- | --- |
| Father's brother | Uncle |
| Mother's brother | Maternal uncle |
| Brother's son | Nephew |
| Brother's daughter | Niece |
| Spouse's mother | Mother-in-law |

- Facing north, right turn = east, left turn = west.
- At sunrise a shadow falls towards the **west**.

## Comparisons and differences
| Valid | Not valid |
| --- | --- |
| All A are B, all B are C, so all A are C | All A are B, so all B are A |
| Some A are B, so some B are A | Some A are B, so all A are B |

## Practical example
A man walks 3 km north, then 4 km east. The straight distance from the start is **5 km** (3-4-5 right triangle).

## Important exam points
- Start family puzzles from the speaker.
- Mark turns on a compass drawing.
- Accept only what must follow from the statements.

## Commonly confused
- **Clockwise**: a right turn.
- **Only son**: there is no other son, but there may be daughters.

## Quick revision
1. Draw family trees.
2. Draw directions.
3. Right of north is east.
4. All-all chains are valid.
5. Do not use outside knowledge.

## Practice questions
**Q1 (Easy).** You face north and turn right, then right again. You now face:
- A) North  B) South  C) East  D) West
- **Answer: B.**

**Q2 (Easy).** Your mother's brother is your:
- A) nephew  B) paternal uncle  C) cousin  D) maternal uncle
- **Answer: D.**

**Q3 (Medium).** Pointing to a boy, Meena says, "He is the son of my father's only son." The boy is Meena's:
- A) nephew  B) cousin  C) brother  D) son
- **Answer: A.**

**Q4 (Medium).** A walks 6 m east, then 8 m south. The shortest distance from the start is:
- A) 48 m  B) 10 m  C) 2 m  D) 14 m
- **Answer: B.**

**Q5 (Medium).** All pens are tools. All tools are useful. Which must be true?
- A) All pens are useful  B) All useful things are pens  C) No pen is useful  D) All tools are pens
- **Answer: A.**

**Q6 (Hard).** In the morning, a boy's shadow falls to his right. He is facing:
- A) East  B) North  C) South  D) West
- **Answer: C.** The shadow points west; west is on your right when you face south.

## Sources
- Exam scope: MPESB 2026 rulebook, page 63 (general section, Class 10 level: science and maths, general knowledge, reasoning, basic computer). The topic split is this app's own.$n$),
    ('reasoning', 'series', 'Series and coding-decoding: exam notes', $n$## Concept explanation
**Series** questions ask for the next term: find the rule between terms. **Coding-decoding** hides words using a fixed rule.

```
 A B C D E F G H I J K  L  M
 1 2 3 4 5 6 7 8 9 10 11 12 13
 N  O  P  Q  R  S  T  U  V  W  X  Y  Z
 14 15 16 17 18 19 20 21 22 23 24 25 26
```

## Important definitions
- **Difference series**: add or subtract a pattern.
- **Ratio series**: multiply or divide.
- **Letter shift**: each letter moves a fixed number of places.

## Important facts for the exam
- Memory aid **EJOTY**: E=5, J=10, O=15, T=20, Y=25.
- Opposite letters add to **27** (A-Z, B-Y, C-X).
- Squares: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100.
- Cubes: 1, 8, 27, 64, 125, 216.

## Comparisons and differences
| Series type | Example |
| --- | --- |
| Add a constant | 3, 7, 11, 15 |
| Increasing difference | 2, 3, 5, 8, 12 |
| Multiply | 2, 6, 18, 54 |
| Alternate series | 1, 10, 2, 20, 3, 30 |

## Practical example
If CAT is coded DBU, each letter moved **+1**. So DOG is **EPH**.

## Important exam points
- Check differences first, then ratios, squares and cubes.
- If terms jump up and down, split into two series.
- In coding, compare letter positions one by one.

## Commonly confused
- **Forward vs backward shift**: wrap round after Z.
- **Position code vs shift code**: numbers versus letters.

## Quick revision
1. Know letter positions.
2. Opposites add to 27.
3. Differences, ratios, powers.
4. Look for alternate series.
5. Test the rule on every term.

## Practice questions
**Q1 (Easy).** Find the next term: 4, 9, 16, 25, ?
- A) 49  B) 30  C) 36  D) 35
- **Answer: C.**

**Q2 (Easy).** If A = 1, B = 2 and so on, the sum for CAB is:
- A) 8  B) 6  C) 312  D) 5
- **Answer: B.** 3 + 1 + 2.

**Q3 (Medium).** Find the next term: 2, 5, 11, 23, ?
- A) 47  B) 46  C) 35  D) 45
- **Answer: A.** Double and add 1.

**Q4 (Medium).** If PEN is written as QFO, then BOOK is written as:
- A) CQQM  B) DPPL  C) ANNJ  D) CPPL
- **Answer: D.** Each letter moves one place forward.

**Q5 (Medium).** Find the missing letters: AZ, BY, CX, ?
- A) DV  B) WD  C) EW  D) DW
- **Answer: D.**

**Q6 (Hard).** Find the next term: 3, 4, 8, 17, 33, ?
- A) 50  B) 49  C) 66  D) 58
- **Answer: D.** The differences are squares: 1, 4, 9, 16, 25.

## Sources
- Exam scope: MPESB 2026 rulebook, page 63 (general section, Class 10 level: science and maths, general knowledge, reasoning, basic computer). The topic split is this app's own.$n$),
    ('spreadsheets', 'advanced', 'Advanced spreadsheet tools: exam notes', $n$## Concept explanation
Advanced spreadsheet tools **look up**, **summarise**, **check** and **test** data without retyping it.

```
 Raw list → Sort / Filter → PivotTable → Chart
```

## Important definitions
- **PivotTable**: summarises a large list by dragging fields.
- **Data validation**: rules limiting what may be typed in a cell.
- **Conditional formatting**: formatting applied when a condition is true.
- **Named range**: a name for cells, for example `Marks`.
- **Macro**: recorded actions written in **VBA**.

## Important facts for the exam
| Lookup | Use |
| --- | --- |
| VLOOKUP | Searches the first column, returns a value to the right |
| HLOOKUP | Searches the first row |
| INDEX + MATCH | Looks in any direction |
| XLOOKUP | Newer lookup in Microsoft 365 and Excel 2021 |

- `=VLOOKUP(value, table, column_number, FALSE)` gives an **exact** match.
- PivotTable areas: **Rows, Columns, Values, Filters**.
- **What-If Analysis**: Goal Seek, Scenario Manager, Data Table.

## Comparisons and differences
| Sort | Filter |
| --- | --- |
| Rearranges rows | Hides rows that do not match |

| Goal Seek | Scenario Manager |
| --- | --- |
| Finds one input for a target result | Compares saved sets of inputs |

## Practical example
Item codes are in `A2:A50` and prices in `B2:B50`. To find the price of the code typed in `E1`:
```
=VLOOKUP(E1, $A$2:$B$50, 2, FALSE)
```

## Important exam points
- Refresh a PivotTable after the source data changes.
- **Freeze Panes** keeps headings visible while scrolling.
- **Protect Sheet** stops changes to locked cells.
- `TODAY()` gives the date; `NOW()` gives date and time.
- `IFERROR(x, "Not found")` replaces an error with your text.
- **Sparklines** are tiny charts inside a cell.

## Commonly confused
- **VLOOKUP's last argument**: FALSE means exact; TRUE or blank means approximate and needs sorted data.
- **PivotTable vs PivotChart**: summary table versus its chart.
- **Data validation vs conditional formatting**: controls entry versus changes appearance.
- **Linking sheets**: `=Sheet2!A1` reads a cell from another sheet.

## Quick revision
1. VLOOKUP searches the first column only.
2. Use FALSE for exact match.
3. Pivot areas: rows, columns, values, filters.
4. Goal Seek works backwards from a result.
5. Validation restricts entry.
6. Freeze Panes keeps headings.
7. `Sheet2!A1` links sheets.

## Practice questions
**Q1 (Easy).** Which tool limits a cell to numbers from 1 to 100?
- A) Filter  B) Data validation  C) Goal Seek  D) Freeze Panes
- **Answer: B.**

**Q2 (Medium).** You need the loan amount that gives a monthly payment of exactly 5000. Use:
- A) Sort  B) Sparklines  C) PivotTable  D) Goal Seek
- **Answer: D.**

**Q3 (Medium).** In `=VLOOKUP(E1,A2:C9,3,FALSE)`, the result comes from column:
- A) C  B) A  C) B  D) E
- **Answer: A.**

**Q4 (Medium).** To total sales by city from 5000 rows without formulas, use a:
- A) Macro only  B) Comment  C) PivotTable  D) Watermark
- **Answer: C.**

**Q5 (Easy).** Excel macros are written in:
- A) SQL  B) VBA  C) HTML  D) CSS
- **Answer: B.**

**Q6 (Hard).** VLOOKUP cannot directly:
- A) do an exact match  B) use another sheet  C) return a column to the left of the search column  D) return text
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, page 28: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Excel help (Microsoft Support): https://support.microsoft.com/excel$n$),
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
