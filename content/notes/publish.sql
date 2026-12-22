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
    ('cyber-security', 'security', 'Cyber security: exam notes', $n$## Concept explanation
**Cyber security** protects computers, networks and data from attack. Its three goals are the **CIA triad**.

```
      Confidentiality
        /          \
  Integrity ---- Availability
```

## Important definitions
- **Malware**: harmful software.
- **Encryption**: making data unreadable without a key.
- **Firewall**: filters network traffic by rules.
- **Vulnerability**: a weakness. **Threat**: something that may exploit it.

## Important facts for the exam
| Malware | Behaviour |
| --- | --- |
| Virus | Attaches to files, needs a host |
| Worm | Spreads by itself over networks |
| Trojan | Poses as useful software |
| Ransomware | Locks data and demands payment |
| Spyware | Watches secretly |
| Keylogger | Records keystrokes |

| Attack | Meaning |
| --- | --- |
| Phishing | Fake email or site |
| Vishing | Voice call fraud |
| Smishing | SMS fraud |
| DoS / DDoS | Flooding a service |
| Social engineering | Tricking people |

## Comparisons and differences
| Symmetric | Asymmetric |
| --- | --- |
| One shared key | Public and private key pair |
| AES | RSA |

| Authentication | Authorisation |
| --- | --- |
| Who you are | What you may do |

## Practical example
An SMS says your bank account will close unless you click a link and enter the OTP. It is **smishing**: do not click, and report it.

## Important exam points
- Use long, different passwords and **two-factor authentication**.
- Never share an OTP or PIN.
- **CERT-In** is India's national agency for cyber incidents.
- The national cyber crime helpline is **1930**.

## Commonly confused
- **Virus vs worm**: needs a host and user action versus spreads by itself.
- **Hashing vs encryption**: one-way versus reversible with a key.

## Quick revision
1. CIA: confidentiality, integrity, availability.
2. Worms self-spread.
3. AES symmetric, RSA asymmetric.
4. HTTPS encrypts web traffic.
5. Backups defeat ransomware damage.

## Asked in past papers
- **Botnet**: a group of infected computers (bots or zombies) controlled by a criminal, often used for DDoS.
- **Pharming**: sends users to a fake site even when the address is typed correctly.
- **Man-in-the-middle**: an attacker secretly reads or changes messages between two users.
- **Teardrop**: overlapping IP fragments crash the target.
- **Exploit**: code that uses a weakness (vulnerability). A **patch** repairs it.
- **Black hat** hackers steal, **white hat** hackers test with permission, **state-sponsored** hackers work for a government.
- **Cyberstalking** is repeated threats online. **Cyber defamation** is publishing false, harmful content. **Piracy** is illegal copying.

## Practice questions
**Q1 (Easy).** Which malware locks files and demands money?
- A) Ransomware  B) Spyware  C) Keylogger  D) Adware
- **Answer: A.**

**Q2 (Easy).** A fake email asking for your password is:
- A) firewall  B) backup  C) phishing  D) encryption
- **Answer: C.**

**Q3 (Medium).** Which spreads across a network without attaching to a file?
- A) Trojan  B) Virus  C) Macro comment  D) Worm
- **Answer: D.**

**Q4 (Medium).** RSA is an example of:
- A) compression  B) asymmetric encryption  C) symmetric encryption  D) hashing only
- **Answer: B.**

**Q5 (Medium).** Unauthorised change to marks breaks which goal?
- A) Availability  B) Scalability  C) Portability  D) Integrity
- **Answer: D.**

**Q6 (Hard).** Checking what a signed-in user is allowed to do is:
- A) authorisation  B) authentication  C) encryption  D) auditing
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, page 34 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- CERT-In: https://www.cert-in.org.in/
- National Cyber Crime Reporting Portal: https://cybercrime.gov.in/$n$),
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
    ('networking', 'devices', 'Network devices and cabling: exam notes', $n$## Concept explanation
Network devices join computers and move data between them. To remember what a device does, ask **which address it reads**. A hub reads none, a switch reads MAC addresses and a router reads IP addresses.

```
 PC ─┐
 PC ─┼─ SWITCH ── ROUTER ── MODEM ── Internet
 PC ─┘   (LAN)    (between networks)
```

## Important definitions
- **LAN**: network in a small area such as a room or building.
- **MAN**: network covering a city. **WAN**: network covering countries. The Internet is the largest WAN.
- **NIC**: network interface card. It carries the MAC address.
- **Topology**: the layout of a network (bus, star, ring, mesh, tree).
- **Bandwidth**: data a link can carry per second, measured in bps.

## Important facts for the exam
| Device | OSI layer | What it does |
| --- | --- | --- |
| Repeater | 1 | Regenerates a weak signal |
| Hub | 1 | Sends incoming data to every port |
| Switch | 2 | Sends a frame only to the port of the destination MAC |
| Bridge | 2 | Joins two LAN segments |
| Access point | 2 | Lets wireless devices join a wired LAN |
| Router | 3 | Moves packets between networks using IP |
| Gateway | Up to 7 | Joins networks that use different protocols |
| Modem | 1 | Converts digital signals for the line and back |

- A UTP cable uses an **RJ-45** connector. A telephone line uses RJ-11.
- UTP copper Ethernet segments are limited to **100 metres**.
- **Optical fibre** carries light, is fast and is not affected by electrical interference.
- Wi-Fi is the **IEEE 802.11** family. Ethernet is **IEEE 802.3**.

## Comparisons and differences
| Straight-through cable | Crossover cable |
| --- | --- |
| Same wiring on both ends (T568B to T568B) | T568A on one end, T568B on the other |
| Unlike devices: PC to switch | Like devices: PC to PC |

| Topology | Strength | Weakness |
| --- | --- | --- |
| Bus | Little cable | A break in the backbone stops the network |
| Star | One cable failure affects one PC | Central device failure stops all |
| Ring | Orderly access | One break can stop the ring |
| Mesh | Many paths, very reliable | Costly cabling |

## Practical example
In a lab, three PCs connect to one switch with straight cables. The switch connects to a router, which connects to the Internet. Test a PC with `ping` to the router's address: a reply shows the cable, switch and IP settings work.

## Important exam points
- A full mesh of **n** devices needs **n(n−1)/2** links. For 5 devices that is 10.
- A switch splits collision domains. A router splits broadcast domains.
- Patch panels terminate fixed cabling. A punch-down tool fits the wires.
- Modern switch ports often detect cable type automatically (auto MDI-X).

## Commonly confused
- **Hub vs switch**: the hub repeats to all, the switch chooses one port.
- **Modem vs router**: the modem connects you to the provider, the router shares that connection among devices.
- **Bandwidth vs speed felt**: bandwidth is the capacity; delay (latency) is separate.
- **bps vs Bps**: small b is bits, capital B is bytes. 8 bits make 1 byte.

## Quick revision
1. Hub and repeater: layer 1.
2. Switch and bridge: layer 2.
3. Router: layer 3.
4. RJ-45 for LAN, 100 m limit on UTP.
5. 802.3 Ethernet, 802.11 Wi-Fi.
6. Star is the usual LAN topology.
7. Full mesh links are n(n−1)/2.

## Asked in past papers
- **RG-58**: 50 ohm coaxial cable, used in thin Ethernet (10Base2). **RG-59**: 75 ohm, used for cable TV.
- **Fibre connectors**: LC (Lucent Connector), SC and ST.
- **10GBASE-LR**: 10 Gbps over single-mode fibre up to 10 km. 10GBASE-ER reaches 40 km.
- **Brouter**: works as both bridge and router.
- **Peer-to-peer**: all computers are equal. **Client-server**: a server keeps the files and applications.

## Practice questions
**Q1 (Easy).** Which device sends incoming data out of all its other ports?
- A) Switch  B) Hub  C) Router  D) Modem
- **Answer: B.** A hub does not read addresses.

**Q2 (Medium).** How many links does a full mesh of 6 computers need?
- A) 6  B) 12  C) 15  D) 30
- **Answer: C.** 6 × 5 / 2 = 15.

**Q3 (Easy).** Which cable is least affected by electromagnetic interference?
- A) Optical fibre  B) UTP  C) Coaxial  D) Telephone wire
- **Answer: A.** It carries light.

**Q4 (Medium).** Which cable directly joins two PCs that lack auto MDI-X?
- A) Straight-through  B) Rollover  C) Telephone  D) Crossover
- **Answer: D.**

**Q5 (Medium).** A device that joins two networks using completely different protocols is a:
- A) Repeater  B) Hub  C) Gateway  D) Patch panel
- **Answer: C.**

**Q6 (Hard).** An 8 Mbps link transfers at most how much data per second?
- A) 8 MB  B) 1 MB  C) 64 MB  D) 800 KB
- **Answer: B.** 8 megabits ÷ 8 = 1 megabyte.

## Sources
- DGT COPA CTS 3.0, pages 29-30: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE 802.3 (Ethernet) and IEEE 802.11 (Wi-Fi) standards: https://standards.ieee.org/
- Device layer mapping is standard textbook usage.$n$),
    ('networking', 'internet', 'Internet services and protocols: exam notes', $n$## Concept explanation
The **Internet** is a worldwide network of networks using TCP/IP. The **World Wide Web** is one service on it: linked pages viewed in a browser. Email, file transfer and video calls are other services.

```
 You type a URL
   → DNS finds the IP address
   → Browser connects to the web server
   → Server sends the page (HTTP/HTTPS)
   → Browser displays it
```

## Important definitions
- **URL**: full address of a resource, for example `https://example.com/about`.
- **Domain name**: human-readable name such as example.com.
- **IP address**: number identifying a host.
- **ISP**: Internet service provider.
- **Web browser**: Chrome, Firefox, Edge, Safari.
- **Web server**: computer and software that send web pages, for example Apache or IIS.
- **Search engine**: finds pages, for example Google or Bing. It is not a browser.

## Important facts for the exam
| Protocol | Use | Port |
| --- | --- | --- |
| HTTP | Web pages | 80 |
| HTTPS | Encrypted web pages | 443 |
| FTP | File transfer | 21 (control), 20 (data) |
| SMTP | Sending email | 25 |
| POP3 | Downloading email | 110 |
| IMAP | Reading email kept on the server | 143 |
| DNS | Name to IP address | 53 |
| DHCP | Automatic IP configuration | 67 and 68 |

- **WWW** was proposed by **Tim Berners-Lee** at CERN in 1989.
- **ARPANET** was the forerunner of the Internet.
- Top-level domains: `.com` commercial, `.org` organisation, `.edu` education, `.gov` government, `.in` India.
- A **cookie** is a small piece of data a site stores in your browser.

## Comparisons and differences
| POP3 | IMAP |
| --- | --- |
| Usually downloads mail to one device | Keeps mail on the server |
| Poor for many devices | Syncs across devices |

| HTTP | HTTPS |
| --- | --- |
| Plain text | Encrypted with TLS |
| Port 80 | Port 443 |

## Practical example
Email from ravi@example.com to sita@example.org: Ravi's program sends it with **SMTP**; Sita reads it with **IMAP** or **POP3**.

```
ravi ──SMTP──> mail server ──SMTP──> mail server ──IMAP/POP3──> sita
```

## Important exam points
- In an email address, the part after `@` is the domain.
- **CC** recipients are visible to all. **BCC** recipients are hidden.
- Spam is unwanted bulk email. Phishing is a fake message that steals details.
- `ping` tests reachability. `ipconfig` shows the Windows IP configuration. `nslookup` queries DNS.
- A padlock in the browser means the connection is encrypted. It does not prove the site is honest.

## Commonly confused
- **Internet vs WWW**: the network versus one service on it.
- **Browser vs search engine**: software versus website service.
- **Download vs upload**: to your device versus from your device.
- **DNS vs DHCP**: DNS looks up names; DHCP hands out addresses.

## Quick revision
1. Internet is the network; WWW is a service.
2. HTTP 80, HTTPS 443, DNS 53.
3. SMTP sends; POP3 and IMAP receive.
4. Tim Berners-Lee created the WWW.
5. URL contains protocol, domain and path.
6. BCC is hidden from other recipients.
7. A search engine is not a browser.

## Asked in past papers
- **ICANN**, through IANA, coordinates domain names and IP address blocks.
- **ISOC** (Internet Society, 1992) supports open internet standards.
- **ARPANET** (1969) was the network that led to the internet.
- **FTP** was first described by Abhay Bhushan in RFC 114 (1971).
- A browser opens web pages; a search engine such as Google is a website that finds them.

## Practice questions
**Q1 (Easy).** Which is a web browser?
- A) Google Search  B) Firefox  C) Gmail  D) Apache
- **Answer: B.**

**Q2 (Easy).** Which protocol is used to send email between servers?
- A) POP3  B) IMAP  C) SMTP  D) FTP
- **Answer: C.**

**Q3 (Medium).** In `https://shop.example.in/cart`, which part is the path?
- A) https  B) shop.example.in  C) .in  D) /cart
- **Answer: D.**

**Q4 (Medium).** Which service gives a new laptop its IP address automatically?
- A) DHCP  B) DNS  C) SMTP  D) HTTP
- **Answer: A.**

**Q5 (Medium).** You read the same mailbox on a phone and a PC and want read status to match. Use:
- A) POP3  B) IMAP  C) Telnet  D) FTP
- **Answer: B.**

**Q6 (Hard).** Which statement about a padlock on a website is correct?
- A) The site cannot be a scam  B) The site is government approved  C) The data in transit is encrypted  D) The site has no cookies
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, page 30: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- HTTP, RFC 9110: https://www.rfc-editor.org/rfc/rfc9110
- SMTP, RFC 5321: https://www.rfc-editor.org/rfc/rfc5321
- IMAP, RFC 9051: https://www.rfc-editor.org/rfc/rfc9051
- Port numbers: https://www.iana.org/assignments/service-names-port-numbers$n$),
    ('networking', 'osi-tcpip', 'OSI and TCP/IP: exam notes', $n$## Concept explanation
A network needs many jobs done to move a message: making signals, finding the right computer, checking errors and showing the result. The **OSI model** splits these jobs into 7 layers. It is a reference model for understanding and troubleshooting. Real networks, including the Internet, run on the **TCP/IP model**.

Memory trick (layer 1 to 7): **Please Do Not Throw Sausage Pizza Away**.

```
 SENDER                              RECEIVER
 7 Application    data                   ^
 6 Presentation   data                   |
 5 Session        data                   |
 4 Transport      segment                |
 3 Network        packet                 |
 2 Data Link      frame                  |
 1 Physical       bits  ------------->  bits
```
Going down, each layer adds its own header (**encapsulation**). Going up, headers are removed (**decapsulation**).

## Important definitions
- **Protocol**: an agreed set of rules for communication.
- **ISO**: the organisation that published the OSI model. OSI means Open Systems Interconnection.
- **PDU**: protocol data unit, the name of the data at a layer (segment, packet, frame, bits).
- **MAC address**: 48-bit hardware address, used at the Data Link layer.
- **IP address**: logical address used at the Network layer. IPv4 is 32-bit, IPv6 is 128-bit.
- **Port number**: identifies an application at the Transport layer.

## Important facts for the exam
| Layer | Name | Main job | Examples | PDU |
| --- | --- | --- | --- | --- |
| 7 | Application | Services to user programs | HTTP, FTP, SMTP, DNS | Data |
| 6 | Presentation | Format, encryption, compression | JPEG, ASCII | Data |
| 5 | Session | Start, manage, end sessions | RPC, NetBIOS | Data |
| 4 | Transport | End-to-end delivery, ports | TCP, UDP | Segment |
| 3 | Network | Logical addressing, routing | IP, ICMP, router | Packet |
| 2 | Data Link | Framing, MAC address, error detection | Ethernet, switch, bridge | Frame |
| 1 | Physical | Bits over the medium | cable, hub, repeater | Bits |

- Common ports: HTTP 80, HTTPS 443, FTP 21, SSH 22, Telnet 23, SMTP 25, DNS 53, POP3 110, IMAP 143.

## Comparisons and differences
| OSI | TCP/IP |
| --- | --- |
| 7 layers | 4 layers |
| Application, Presentation, Session | Application |
| Transport | Transport |
| Network | Internet |
| Data Link, Physical | Network Access (Link) |
| Reference model | Used on the Internet |

| TCP | UDP |
| --- | --- |
| Connection-oriented | Connectionless |
| Reliable, ordered, retransmits | No delivery guarantee |
| Slower, more overhead | Faster, less overhead |
| Web, email, file transfer | Live video, voice, DNS queries |

## Practical example
You open a web page. The browser makes an HTTP request (layer 7), HTTPS encrypts it, TCP cuts it into segments with port 443 (layer 4), IP adds source and destination addresses (layer 3), Ethernet or Wi-Fi adds MAC addresses (layer 2), and signals carry the bits (layer 1).

## Important exam points
- Router works at layer 3. Switch and bridge at layer 2. Hub and repeater at layer 1.
- Encryption and compression are linked with the Presentation layer.
- Error detection with a frame check sequence is done at layer 2.
- Flow control and reliable delivery between hosts are Transport layer jobs.
- TCP sets up a connection with a three-way handshake: SYN, SYN-ACK, ACK.

## Commonly confused
- **MAC vs IP**: MAC identifies the network card on the local link. IP identifies the host across networks.
- **Switch vs router**: a switch forwards frames inside a network using MAC. A router moves packets between networks using IP.
- **Session vs Transport**: Session manages the dialogue. Transport delivers the data.
- **ARP**: finds the MAC address for a known IPv4 address.
- **DNS**: turns a name into an IP address. DHCP gives a device its IP address.

## Quick revision
1. OSI has 7 layers, TCP/IP has 4.
2. Bottom to top: Physical, Data Link, Network, Transport, Session, Presentation, Application.
3. Segment, packet, frame, bits.
4. TCP is reliable, UDP is fast.
5. Router layer 3, switch layer 2, hub layer 1.
6. IPv4 32-bit, IPv6 128-bit, MAC 48-bit.
7. HTTPS uses port 443.

## Asked in past papers
- **SLIP** (Serial Line Internet Protocol) carried IP over a serial line. **PPP** replaced it, with error checking and login.
- **Subnet mask**: 32 bits; it separates the network part of an IP address from the computer part. Class C default: 255.255.255.0.
- **IPv6**: 128 bits, eight groups of four hexadecimal digits, separated by colons.
- **Modes**: radio is simplex, a walkie-talkie is half duplex, a telephone is full duplex.
- **IEEE 802.3** is Ethernet and **802.11** is Wi-Fi. Ethernet was developed at Xerox PARC.
- A **bus** needs a terminator at each end. A **tree** joins star networks through a bus.
- **RPC** (Remote Procedure Call) runs a procedure on another computer. **Samba** shares files between Linux and Windows.

## Practice questions
**Q1 (Easy).** A router decides where to send a packet by looking at its:
- A) MAC address  B) IP address  C) Port number  D) File name
- **Answer: B.** Routing uses logical addresses at the Network layer.

**Q2 (Easy).** The PDU at the Data Link layer is called a:
- A) Segment  B) Packet  C) Frame  D) Bit
- **Answer: C.**

**Q3 (Medium).** Which pair of OSI layers has no separate layer of its own in TCP/IP, being merged into Application?
- A) Session and Presentation  B) Network and Transport  C) Physical and Network  D) Transport and Session
- **Answer: A.**

**Q4 (Medium).** Which protocol finds a MAC address from a known IPv4 address?
- A) DNS  B) DHCP  C) ARP  D) ICMP
- **Answer: C.**

**Q5 (Medium).** Which is the correct order of the TCP handshake?
- A) ACK, SYN, SYN-ACK  B) SYN, ACK, SYN-ACK  C) SYN-ACK, SYN, ACK  D) SYN, SYN-ACK, ACK
- **Answer: D.**

**Q6 (Hard).** A live video call drops a few frames but never pauses to resend them. It most likely uses:
- A) UDP  B) TCP  C) FTP  D) SMTP
- **Answer: A.** UDP does not retransmit.

## Sources
- DGT COPA CTS 3.0, pages 29-30 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- TCP, RFC 9293: https://www.rfc-editor.org/rfc/rfc9293
- UDP, RFC 768: https://www.rfc-editor.org/rfc/rfc768
- ARP, RFC 826: https://www.rfc-editor.org/rfc/rfc826
- Port numbers, IANA registry: https://www.iana.org/assignments/service-names-port-numbers
- OSI model, ISO/IEC 7498-1. The layer examples are standard textbook mappings, not checked against the ISO text.$n$),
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
    ('os-hardware', 'windows', 'Windows operating system: exam notes', $n$## Concept explanation
An **operating system (OS)** is the software that manages hardware and lets programs run. Without it you cannot open files or applications. **Windows** is Microsoft's OS with a graphical interface: windows, icons, menus and pointer.

```
 User → Applications → Operating system → Hardware
```

## Important definitions
- **Kernel**: the core of an OS that controls CPU, memory and devices.
- **GUI**: graphical user interface. **CLI**: command line interface.
- **File system**: the way files are stored on a disk. Windows uses **NTFS**; **FAT32** and **exFAT** are common on removable drives.
- **Driver**: software that lets the OS use a device.
- **Booting**: starting the computer and loading the OS.

## Important facts for the exam
- Main jobs of an OS: process, memory, file, device and security management.
- Parts of the screen: Desktop, Taskbar, Start button, icons, notification area.
- Deleted files from the hard disk go to the **Recycle Bin**. **Shift + Delete** skips it.
- FAT32 cannot store a single file of **4 GB** or more.
- **Task Manager** shows running programs. **Control Panel** and **Settings** change configuration.
- **Cold boot**: starting from power off. **Warm boot**: restarting.

```
 Power on → POST → BIOS/UEFI → boot loader → Windows kernel → sign in
```

## Comparisons and differences
| System software | Application software |
| --- | --- |
| Runs the computer (OS, drivers) | Does a user task (Word, browser) |

| Shut down | Restart | Sleep | Hibernate |
| --- | --- | --- | --- |
| Powers off | Off then on | State kept in RAM, low power | State saved to disk, then off |

## Practical example
A program stops responding. Press **Ctrl + Shift + Esc**, select the program in Task Manager and choose **End task**. Other programs keep running.

## Important exam points
| Shortcut | Action |
| --- | --- |
| Windows + E | File Explorer |
| Windows + D | Show desktop |
| Windows + L | Lock the computer |
| Windows + R | Run box |
| Alt + Tab | Switch windows |
| Alt + F4 | Close the active window |
| F2 | Rename |
| Ctrl + Shift + N | New folder in File Explorer |

## Commonly confused
- **File vs folder**: a file holds data; a folder holds files and folders.
- **Copy vs cut**: copy keeps the original; cut moves it.
- **Sleep vs hibernate**: RAM versus disk.
- **Delete from a USB drive**: it normally bypasses the Recycle Bin.
- **Open source**: Linux is open source; Windows is proprietary.

## Quick revision
1. OS manages hardware and runs programs.
2. Windows is a GUI operating system.
3. NTFS is the default for Windows system drives.
4. FAT32 file limit is just under 4 GB.
5. Shift + Delete skips the Recycle Bin.
6. Windows + L locks; Windows + E opens File Explorer.
7. Cold boot from off; warm boot is restart.

## Practice questions
**Q1 (Easy).** Which is system software?
- A) Spreadsheet  B) Web browser  C) Operating system  D) Game
- **Answer: C.**

**Q2 (Easy).** Which key renames a selected file?
- A) F2  B) F5  C) F1  D) F12
- **Answer: A.**

**Q3 (Medium).** A 6 GB video will not copy to a pen drive with free space. The likely file system is:
- A) NTFS  B) FAT32  C) exFAT  D) ext4
- **Answer: B.**

**Q4 (Medium).** Which saves the session to disk and powers the PC off?
- A) Sleep  B) Lock  C) Restart  D) Hibernate
- **Answer: D.**

**Q5 (Medium).** Which opens Task Manager directly?
- A) Ctrl + Shift + Esc  B) Alt + Tab  C) Windows + D  D) Ctrl + Esc
- **Answer: A.** Ctrl + Esc opens the Start menu.

**Q6 (Hard).** Which is NOT a core job of an operating system?
- A) Memory management  B) Writing your report's content  C) Device management  D) Process scheduling
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 14-15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Keyboard shortcuts in Windows (Microsoft Support): https://support.microsoft.com/windows
- File systems (Microsoft Learn): https://learn.microsoft.com/windows/win32/fileio/filesystem-functionality-comparison$n$),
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
    ('spreadsheets', 'basic-formulas', 'Spreadsheet basics and formulas: exam notes', $n$## Concept explanation
A **spreadsheet** stores data in a grid of **rows** (numbers) and **columns** (letters). A box where they meet is a **cell**, named like **B3**. Every formula starts with `=`.

```
      A        B       C
 1  Name     Marks   Result
 2  Asha       72    =IF(B2>=33,"Pass","Fail")
```

## Important definitions
- **Workbook**: the file. **Worksheet**: one sheet inside it.
- **Range**: a block of cells, for example `A1:B10`.
- **Function**: built-in calculation such as SUM.
- **AutoFill**: drag the fill handle to continue a series or copy a formula.

## Important facts for the exam
- An Excel worksheet has **1,048,576 rows** and **16,384 columns** (last column **XFD**).
- Default file type is `.xlsx`; macro-enabled is `.xlsm`.

| Function | Gives |
| --- | --- |
| SUM | Total |
| AVERAGE | Mean |
| MAX / MIN | Largest / smallest |
| COUNT | Cells with numbers |
| COUNTA | Non-empty cells |
| COUNTBLANK | Empty cells |
| COUNTIF | Cells meeting a condition |
| IF | One of two results |
| LEN, LEFT, RIGHT, MID | Text length and parts |

| Error | Meaning |
| --- | --- |
| #DIV/0! | Divided by zero or a blank cell |
| #NAME? | Unknown function or name |
| #REF! | Reference no longer valid |
| #VALUE! | Wrong type of value |
| #N/A | Value not found |
| ##### | Column too narrow |

## Comparisons and differences
| Reference | Example | When copied |
| --- | --- | --- |
| Relative | A1 | Row and column change |
| Absolute | $A$1 | Nothing changes |
| Mixed | $A1 or A$1 | Only the free part changes |

## Practical example
Prices are in `B2:B5` and the tax rate in `E1`. In `C2` type `=B2*$E$1` and drag down. B2 moves to B3, B4, B5 while `$E$1` stays fixed.

## Important exam points
- Order of operations: brackets, `^`, then `*` `/`, then `+` `-`.
- `&` joins text. `<>` means not equal.
- **F4** cycles through reference types. **F2** edits a cell.
- Text is left-aligned and numbers right-aligned by default.
- **Ctrl + ;** enters today's date.

## Commonly confused
- **COUNT vs COUNTA**: numbers only versus anything typed.
- **Delete key vs Delete cells**: clears content versus removes cells and shifts others.
- **Worksheet vs workbook**: page versus file.

## Quick revision
1. Formulas start with =.
2. $ locks a row or column.
3. COUNT counts numbers only.
4. #DIV/0! means division by zero.
5. ##### means the column is narrow.
6. XFD is the last column.
7. Fill handle copies formulas.

## Asked in past papers
- **DATEDIF**: `=DATEDIF(start,end,"Y")` gives full years between two dates; "M" gives months and "D" days.
- **EXACT** compares two texts with capital letters and returns TRUE or FALSE. **CONCATENATE** or `&` joins texts.
- **TRIM** removes extra spaces. **PROPER** makes the first letter of each word a capital.
- **HLOOKUP** searches the top row; **VLOOKUP** searches the first column.
- **MOD** returns the remainder. MODULUS is not an Excel function.
- **Ctrl + Home** goes to A1. **Ctrl + F9** minimises the workbook window.

## Practice questions
**Q1 (Easy).** `=2+3*4` returns:
- A) 20  B) 24  C) 14  D) 9
- **Answer: C.**

**Q2 (Medium).** A1:A4 hold 10, "Ram", 20 and nothing. `=COUNT(A1:A4)` returns:
- A) 2  B) 3  C) 4  D) 30
- **Answer: A.**

**Q3 (Medium).** `=A1+$B$1` in C1 is copied to C2. It becomes:
- A) =A1+$B$1  B) =A2+$B$2  C) =A2+B1  D) =A2+$B$1
- **Answer: D.**

**Q4 (Easy).** A misspelt function name such as `=SUMM(A1:A3)` shows:
- A) #REF!  B) #NAME?  C) #DIV/0!  D) #N/A
- **Answer: B.**

**Q5 (Medium).** `="COPA" & 2026` gives:
- A) An error  B) 2026  C) COPA2026  D) COPA + 2026
- **Answer: C.**

**Q6 (Hard).** `=MID("COMPUTER",4,3)` returns:
- A) PUT  B) MPU  C) UTE  D) COM
- **Answer: A.** It starts at the 4th letter, P.

## Sources
- DGT COPA CTS 3.0, pages 24-28: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Excel functions (Microsoft Support): https://support.microsoft.com/excel$n$),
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
    ('word-ppt', 'presentations', 'Presentations: exam notes', $n$## Concept explanation
A **presentation program** shows information as **slides**. **Microsoft PowerPoint** and **Impress** (OpenOffice, LibreOffice) are common. A good slide has few words, readable text and pictures that help.

```
 Presentation
   └── Slides
         └── Layout: placeholders for title, text, picture, chart
```

## Important definitions
- **Slide layout**: arrangement of placeholders on a slide.
- **Theme**: matching colours, fonts and effects.
- **Slide master**: controls the design of all slides that use it.
- **Transition**: effect when moving from one slide to the next.
- **Animation**: effect on an object inside a slide.
- **Speaker notes**: text for the presenter, not shown to the audience.

## Important facts for the exam
| Extension | Meaning |
| --- | --- |
| .pptx | Presentation |
| .ppsx | Opens directly as a slide show |
| .potx | Template |
| .odp | OpenDocument presentation |

| Key | Action |
| --- | --- |
| Ctrl + M | New slide |
| F5 | Start show from the first slide |
| Shift + F5 | Start from the current slide |
| Esc | End the show |
| B / W during a show | Black / white screen |

| Image format | Feature |
| --- | --- |
| JPEG | Small photos, lossy |
| PNG | Lossless, supports transparency |
| GIF | 256 colours, simple animation |
| BMP | Uncompressed, large |

## Comparisons and differences
| Transition | Animation |
| --- | --- |
| Between slides | On text or objects |

| Normal view | Slide Sorter view |
| --- | --- |
| Edit one slide | Reorder many thumbnails |

## Practical example
To put a school logo on every slide, open **View → Slide Master**, insert the logo on the top master, then close the master view.

## Important exam points
- **Handouts** print several slides on one page.
- **Presenter View** shows notes and the next slide to the speaker only.
- **Hide Slide** keeps a slide in the file but skips it in the show.
- **SmartArt** turns lists into diagrams.
- A password can protect a presentation.

## Commonly confused
- **Theme vs template**: colours and fonts versus a reusable starting file.
- **Duplicate vs New slide**: copy of the current slide versus an empty layout.
- **Layout vs master**: one slide's arrangement versus the design that controls many.

## Quick revision
1. Ctrl + M adds a slide.
2. F5 starts from the beginning.
3. Shift + F5 starts from the current slide.
4. Slide master changes all slides.
5. Transition between slides; animation within.
6. PNG supports transparency.
7. .ppsx opens as a show.

## Asked in past papers
- **Custom Slide Show**: shows only chosen slides from a presentation. There are two kinds: **basic** and **hyperlinked**.
- **Normal view** edits one slide with thumbnails beside it; **Slide Sorter** rearranges all slides.
- **File tab** (Backstage view): New, Open, Save, Print. **Design tab**: themes and Slide Size.
- **Ctrl + N** makes a new presentation; **Ctrl + M** adds a slide.

## Practice questions
**Q1 (Easy).** Which key starts a slide show from the first slide?
- A) F1  B) F12  C) F5  D) F7
- **Answer: C.**

**Q2 (Medium).** To change the title font on all 40 slides at once, use:
- A) Slide Master  B) Slide Sorter  C) Notes Page  D) Hide Slide
- **Answer: A.**

**Q3 (Easy).** An effect applied while one slide replaces another is a:
- A) Animation  B) Theme  C) Layout  D) Transition
- **Answer: D.**

**Q4 (Medium).** Which image format keeps a transparent background without loss?
- A) JPEG  B) PNG  C) BMP only  D) TXT
- **Answer: B.**

**Q5 (Medium).** During a show, pressing B:
- A) Makes text bold  B) Goes back a slide  C) Blackens the screen  D) Ends the show
- **Answer: C.**

**Q6 (Hard).** A file that should open straight into the show is saved as:
- A) .potx  B) .ppsx  C) .pptx  D) .png
- **Answer: B.**

## Sources
- DGT COPA CTS 3.0, pages 20-24: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Microsoft PowerPoint help: https://support.microsoft.com/powerpoint$n$),
    ('word-ppt', 'word', 'MS Word: exam notes', $n$## Concept explanation
A **word processor** is used to type, edit, format, save and print documents. **Microsoft Word** is part of MS Office; **LibreOffice Writer** and **OpenOffice Writer** are free alternatives.

```
 Ribbon tabs: Home | Insert | Layout | References | Mailings | Review | View
```

## Important definitions
- **Formatting**: changing how text looks (font, size, colour, alignment).
- **Template**: ready-made layout used to start new documents.
- **Mail merge**: one letter produced for many recipients from a data list.
- **Macro**: recorded steps replayed with one command.
- **Header / footer**: text repeated at the top or bottom of pages.
- **Digital signature**: cryptographic proof of who signed and that the file was not changed.

## Important facts for the exam
| Extension | Meaning |
| --- | --- |
| .docx | Word document |
| .doc | Word 97–2003 document |
| .dotx | Word template |
| .docm | Macro-enabled document |

| Shortcut | Action |
| --- | --- |
| Ctrl + N / O / S | New / open / save |
| F12 | Save As |
| Ctrl + P | Print |
| Ctrl + F / H | Find / replace |
| Ctrl + B / I / U | Bold / italic / underline |
| Ctrl + L / E / R / J | Left / centre / right / justify |
| Ctrl + Enter | Page break |
| Ctrl + K | Hyperlink |
| Shift + F3 | Change case |
| F7 | Spelling and grammar |

## Comparisons and differences
| Footnote | Endnote |
| --- | --- |
| Bottom of the same page | End of the document or section |

| Portrait | Landscape |
| --- | --- |
| Taller than wide | Wider than tall |

## Practical example
Mail merge in four steps:
1. Write the main letter.
2. Choose the recipient list (for example an Excel sheet of names).
3. Insert merge fields such as Name and City.
4. Preview, then finish and print or email.

## Important exam points
- **Format Painter** copies formatting. Double-click it to apply many times.
- **Track Changes** (Review tab) records edits for others to accept or reject.
- **Table of Contents** is built from heading styles.
- A **section break** allows different orientation, margins or headers in one file.
- **Watermark** is faint text or a picture behind the page text.

## Commonly confused
- **Save vs Save As**: same file versus a new name or format.
- **Page break vs section break**: new page only versus new settings.
- **Indent vs margin**: one paragraph versus the whole page.
- **Superscript vs subscript**: x² is superscript; H₂O uses subscript.

## Quick revision
1. .docx is the default format.
2. Ctrl + H replaces.
3. Ctrl + J justifies.
4. Mail merge needs a main document and a data source.
5. Format Painter copies formatting.
6. Styles build the table of contents.
7. F12 opens Save As.

## Asked in past papers
- **Views** (View tab): Read Mode, Print Layout, Web Layout, Outline, Draft.
- **Selecting**: double-click selects a word, triple-click selects a paragraph, Ctrl + A selects everything.
- **Ctrl + Delete** removes the next word; **Ctrl + Backspace** removes the previous word.
- **Ctrl + F1** hides or shows the ribbon. **Shift + F5** goes to the last edit. **Ctrl + Shift + A** applies All Caps.
- **AutoFit**: AutoFit Contents fits table columns to the text; AutoFit Window fits the table to the page.
- **Merge Cells** joins cells; **Split Cells** divides one. Insert Cells can shift cells right or down.
- **OLE** (Object Linking and Embedding) places a live Excel chart or other object in a document.
- **WordStar** (1978) was an early popular word processor. Apple's word processor is **Pages**.

## Practice questions
**Q1 (Easy).** Which extension is a Word template?
- A) .docx  B) .dotx  C) .docm  D) .txt
- **Answer: B.**

**Q2 (Easy).** To send the same invitation with different names to 200 people, use:
- A) Macro  B) Watermark  C) Mail merge  D) Track Changes
- **Answer: C.**

**Q3 (Medium).** One page must be landscape while the rest are portrait. Insert:
- A) Section breaks  B) Page breaks only  C) A footer  D) A column break
- **Answer: A.**

**Q4 (Medium).** Ctrl + E does what?
- A) Opens a file  B) Exits Word  C) Aligns right  D) Centres the paragraph
- **Answer: D.**

**Q5 (Medium).** To reuse one heading's formatting on several others, you can:
- A) Press F7  B) Double-click Format Painter  C) Use Ctrl + K  D) Insert endnotes
- **Answer: B.**

**Q6 (Hard).** Which is produced automatically from heading styles?
- A) Watermark  B) Header  C) Table of contents  D) Mail merge list
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 16-20: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Microsoft Word help: https://support.microsoft.com/word$n$)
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
where n.title like '%: exam notes' order by s.slug, t.sort_order;
