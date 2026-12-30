# Source for exam-pattern-hardware.json / .sql. Run: python3 supabase/question-banks/exam-pattern-hardware.src.py
# Computer hardware and computer fundamentals, written in the style of the official MPESB COPA papers: full forms,
# history, storage sizes, printer and input device types, ports, memory, CPU parts, BIOS and booting, data codes,
# troubleshooting and safety. Checked against every published question so no fact is asked again with the same
# answer. No past-paper text is copied.
from _bank import build

H = 'computer-hardware'
FU = (H, 'fundamentals')
ST = (H, 'storage-devices')
OU = (H, 'output-devices')
IP = (H, 'input-devices')
PO = (H, 'ports-connectors')
ME = (H, 'memory')
CP = (H, 'cpu')
BI = (H, 'bios-uefi-cmos-post')
DR = (H, 'data-representation-logic-gates')
TR = (H, 'troubleshooting')
PW = (H, 'power-smps-ups')
SA = (H, 'safety-first-aid-ewaste')
BC = ('basic-computer', 'fundamentals')


def q(t, d, stem, right, wrong, why):
    return (t[0], t[1], d, stem, right, wrong, why)


Q = [
# ======================================================================== fundamentals: full forms and history
q(FU, 1, 'What is the full form of CD-ROM?', 'Compact Disc Read-Only Memory', ['Compact Data Read-Only Memory', 'Computer Disc Random Online Memory', 'Compact Disc Read-Optical Media'], 'A CD-ROM is pressed at the factory and can only be read. CD-R can be written once and CD-RW many times.'),
q(FU, 2, 'What is the full form of CDMA in mobile communication?', 'Code Division Multiple Access', ['Central Data Mobile Access', 'Cellular Digital Multiple Antenna', 'Code Data Mobile Allocation'], 'In CDMA all users share the same frequency and are told apart by unique codes. GSM uses time slots instead.'),
q(FU, 1, 'Which is the oldest known calculating device, using beads on rods?', 'Abacus', ['Pascaline', 'Napier\'s bones', 'Slide rule'], 'The abacus was used thousands of years ago in Mesopotamia, China and elsewhere, and is still used to teach arithmetic.'),
q(FU, 2, 'Which was the first computer built for commercial (business) use in the USA, delivered in 1951?', 'UNIVAC I', ['ENIAC', 'Mark I', 'EDSAC'], 'UNIVAC I went to the US Census Bureau and became famous for predicting the 1952 election result.'),
q(FU, 2, 'Herman Hollerith\'s punched-card tabulating machine was first used for the US census of:', '1890', ['1790', '1950', '1850'], 'Hollerith\'s company later merged into the firm that became IBM in 1924.'),
q(FU, 2, 'Napier\'s bones, an early calculating aid, were used mainly for:', 'Multiplication and division', ['Storing data', 'Typing letters', 'Drawing graphs'], 'John Napier, who also invented logarithms, made the numbered rods in 1617.'),
q(FU, 3, 'TIFRAC, one of India\'s first computers, was built at:', 'Tata Institute of Fundamental Research, Mumbai', ['IIT Kanpur', 'ISRO, Bengaluru', 'C-DAC, Pune'], 'TIFRAC (TIFR Automatic Calculator) was commissioned in 1960 under Homi Bhabha\'s guidance.'),
q(FU, 3, 'The Korn shell (ksh) for UNIX, written in the early 1980s, was developed by:', 'David Korn', ['Stephen Bourne', 'Linus Torvalds', 'Bill Joy'], 'David Korn wrote it at Bell Labs. Stephen Bourne wrote the Bourne shell and Bill Joy the C shell.'),
q(FU, 2, 'What does "bash", the default shell of many Linux systems, stand for?', 'Bourne Again Shell', ['Basic Shell', 'Binary Access Shell', 'Batch Shell'], 'Bash was written for the GNU Project in 1989 as a free replacement for the Bourne shell.'),
q(FU, 2, 'Which of these is not a valid XML element name?', '1student', ['student1', 'student_name', 'Student'], 'XML names cannot start with a digit or contain spaces. They can contain letters, digits, hyphens and underscores.'),
q(FU, 2, 'In a database, each person having exactly one passport and each passport belonging to one person is a:', 'One-to-one relationship', ['One-to-many relationship', 'Many-to-many relationship', 'Many-to-one relationship'], 'One customer with many orders would be one-to-many; students and courses are many-to-many.'),
q(FU, 1, 'Which of these is a valid e-mail address?', 'ravi.kumar@gmail.com', ['ravi kumar@gmail.com', 'ravi@kumar@gmail.com', 'gmail.com@'], 'An address has one @, no spaces, a user name before the @ and a domain after it.'),
q(FU, 2, 'In computer terms, the people who operate and use computers are sometimes called:', 'Liveware', ['Firmware', 'Middleware', 'Groupware'], 'A computer system has hardware, software and liveware (the users).'),
q(FU, 2, 'What does MIPS measure?', 'Millions of instructions a processor executes per second', ['Memory size in megabytes', 'Monitor resolution', 'Mouse speed'], 'MIPS is a rough measure of processor speed. FLOPS is used for floating-point work in supercomputers.'),
q(FU, 1, 'A feature that lets a new device work as soon as it is connected, without manual setup, is called:', 'Plug and Play', ['Hot spot', 'Dual boot', 'Overclocking'], 'With Plug and Play the operating system detects the device and loads a driver automatically.'),

# ======================================================================== storage
q(ST, 2, 'What is the capacity of a dual-layer Blu-ray disc?', '50 GB', ['25 GB', '8.5 GB', '100 MB'], 'Blu-ray uses a blue-violet laser with a shorter wavelength, so it packs much more data than a DVD.'),
q(ST, 2, 'Which Blu-ray disc can be erased and written many times?', 'BD-RE', ['BD-ROM', 'BD-R', 'BD-XL'], 'BD-ROM is read-only, BD-R is write-once and BD-RE (rewritable) can be erased and reused.'),
q(ST, 3, 'How many bits does each cell store in QLC flash memory?', '4', ['1', '2', '3'], 'SLC stores 1 bit, MLC 2, TLC 3 and QLC 4 bits per cell. More bits per cell means more capacity but less endurance.'),
q(ST, 1, 'The concentric circles on the surface of a hard disk platter where data is stored are called:', 'Tracks', ['Sectors', 'Clusters', 'Cylinders'], 'Each track is divided into sectors. The same track on all platters together forms a cylinder.'),
q(ST, 2, 'The time a hard disk\'s head takes to move to the right track is called:', 'Seek time', ['Rotational latency', 'Transfer rate', 'Boot time'], 'Access time = seek time + rotational latency (waiting for the sector to spin under the head).'),
q(ST, 2, 'Which storage medium can only be read in order from the start (sequential access)?', 'Magnetic tape', ['Hard disk', 'SSD', 'RAM'], 'Tape is cheap and is still used for long-term backups, but finding one file means winding through the tape.'),
q(ST, 2, 'When parts of a file are stored in scattered places on a hard disk, slowing it down, this is called:', 'Fragmentation', ['Formatting', 'Partitioning', 'Compression'], 'Defragmenting puts the pieces back together. SSDs do not need defragmenting.'),

# ======================================================================== output devices
q(OU, 2, 'Which printer used a rotating wheel with raised characters, giving typewriter-quality text?', 'Daisy wheel printer', ['Inkjet printer', 'Laser printer', 'Plotter'], 'Daisy wheel printers could not print graphics and changed fonts only by changing the wheel.'),
q(OU, 2, 'Adobe Photoshop mainly edits which kind of images?', 'Raster (bitmap) images', ['Vector images', '3D models only', 'Spreadsheets'], 'Raster images are made of pixels, so they blur when enlarged too much.'),
q(OU, 2, 'CorelDRAW and Adobe Illustrator are mainly used to create:', 'Vector graphics', ['Raster photos', 'Audio files', 'Databases'], 'Vector graphics are made of lines and curves defined by maths, so they stay sharp at any size.'),
q(OU, 2, 'Which image format is the uncompressed bitmap format used by Windows Paint?', 'BMP', ['JPEG', 'GIF', 'SVG'], 'BMP files are large because they store every pixel without compression.'),
q(OU, 1, 'Printed output on paper is called:', 'Hard copy', ['Soft copy', 'Back-up', 'Screen copy'], 'Output shown on a screen is a soft copy.'),
q(OU, 2, 'The memory on a graphics card, used to hold images being drawn, is called:', 'VRAM', ['ROM', 'Cache', 'Virtual memory'], 'Video RAM lets the GPU work on textures and frames without using system RAM.'),

# ======================================================================== input devices
q(IP, 1, 'A flat board on which a designer draws with a pen, used to input drawings, is a:', 'Graphics tablet (digitizer)', ['Plotter', 'Scanner', 'Touchpad'], 'Graphics tablets sense the pen\'s position and pressure and are used in design and animation.'),
q(IP, 1, 'The touch-sensitive pad below a laptop keyboard used in place of a mouse is the:', 'Touchpad', ['Trackball', 'Joystick', 'Light pen'], 'A touchpad (trackpad) senses finger movement and taps. Two-finger gestures scroll and zoom.'),
q(IP, 1, 'What does QR stand for in "QR code"?', 'Quick Response', ['Quality Record', 'Quick Read', 'Queue Reference'], 'QR codes were invented in Japan in 1994 and can hold much more data than ordinary barcodes.'),
q(IP, 2, 'A card with a tiny chip that stores data and can process it, such as a new debit card, is a:', 'Smart card', ['Magnetic stripe card', 'Punched card', 'Paper ticket'], 'Chip cards are harder to copy than old magnetic stripe cards.'),
q(IP, 2, 'Which key switches between inserting new text and typing over the existing text?', 'Insert', ['Delete', 'Home', 'Tab'], 'In overtype mode each typed character replaces the one to its right.'),

# ======================================================================== ports and connectors
q(PO, 2, 'How many pins does a standard serial (COM) port connector have?', '9', ['25', '15', '4'], 'The serial port uses a DB-9 (DE-9) connector. The old parallel printer port used DB-25.'),
q(PO, 2, 'On a desktop, the pink 3.5 mm audio jack is used for:', 'Microphone', ['Speakers', 'Line in', 'Headphones only'], 'Green is line out for speakers or headphones, pink is the microphone and blue is line in.'),
q(PO, 3, 'Which port connects an external SATA hard disk directly, at the same speed as an internal SATA disk?', 'eSATA', ['PS/2', 'VGA', 'RJ-11'], 'eSATA uses a shielded connector made for outside the case. USB 3 has largely replaced it.'),
q(PO, 1, 'Which USB connector is the flat, rectangular plug found on most pen drives?', 'Type-A', ['Type-C', 'Micro-B', 'Mini-B'], 'Type-A plugs go in only one way up. Type-C is small, oval and reversible.'),
q(PO, 2, 'What is the 15-pin, three-row connector used for older analog monitors?', 'VGA (DE-15)', ['DVI', 'HDMI', 'DB-25'], 'VGA carries analog video only. DVI and HDMI carry digital video.'),
q(PO, 2, 'Which port on older laptops accepted expansion cards such as modems and network adapters?', 'PCMCIA (PC Card)', ['AGP', 'PS/2', 'ISA'], 'PC Card slots were replaced by ExpressCard and then by USB devices.'),

# ======================================================================== memory
q(ME, 3, 'How many pins does a desktop DDR4 DIMM have?', '288', ['240', '184', '168'], 'DDR3 DIMMs have 240 pins and DDR4 and DDR5 DIMMs have 288, with the notch in different places.'),
q(ME, 2, 'To run two RAM sticks in dual-channel mode, they are usually placed in:', 'Matching (same colour) slots as shown in the motherboard manual', ['Any two slots next to each other', 'One slot only', 'The PCIe slots'], 'Dual channel doubles the memory bandwidth when identical sticks are in the paired slots.'),

# ======================================================================== CPU
q(CP, 1, 'What is the basic cycle a CPU repeats for every instruction?', 'Fetch, decode, execute', ['Input, output, store', 'Boot, load, run', 'Read, write, delete'], 'The CPU fetches an instruction from memory, decodes it and then executes it.'),
q(CP, 2, 'Apple\'s M1, M2 and M3 chips are based on which processor architecture?', 'ARM', ['x86', 'PowerPC', 'MIPS'], 'Apple moved Macs from Intel x86 to its own ARM-based chips starting in 2020.'),
q(CP, 3, 'In the von Neumann architecture, programs and data are:', 'Stored together in the same memory', ['Stored in separate memories', 'Kept only on the hard disk', 'Never stored'], 'The Harvard architecture uses separate memories for instructions and data.'),
q(CP, 2, 'In an LGA processor socket, where are the pins?', 'On the motherboard socket', ['On the bottom of the processor', 'On the RAM', 'There are no pins'], 'LGA (Land Grid Array) has flat pads on the CPU. In PGA sockets the pins are on the CPU.'),

# ======================================================================== BIOS, UEFI and booting
q(BI, 2, 'The folders-inside-folders arrangement used by DOS and Windows is called a:', 'Tree (hierarchical) directory structure', ['Single-level directory', 'Flat file list', 'Ring structure'], 'The root folder (C:\\) is at the top and every folder can hold files and other folders.'),
q(BI, 2, 'What is the largest disk size that an MBR partition table can use fully?', '2 TB', ['128 GB', '16 TB', '8 ZB'], 'Larger disks need GPT, which UEFI firmware uses.'),
q(BI, 2, 'Which UEFI feature allows only signed, trusted boot loaders to start, to block boot-time malware?', 'Secure Boot', ['Fast Boot', 'Legacy Boot', 'Wake on LAN'], 'Windows 11 requires a PC that supports Secure Boot.'),
q(BI, 2, 'Which boot loader is used by most Linux systems?', 'GRUB', ['NTLDR', 'BOOTMGR', 'POST'], 'GRUB shows a menu to choose an operating system on dual-boot PCs. Windows uses Windows Boot Manager.'),

# ======================================================================== data representation
q(DR, 2, 'Which character code, used on IBM mainframes, is an 8-bit alternative to ASCII?', 'EBCDIC', ['Unicode', 'BCD', 'Gray code'], 'EBCDIC means Extended Binary Coded Decimal Interchange Code.'),
q(DR, 3, 'In Gray code, how many bits change between one number and the next?', 'Only one', ['All of them', 'Two', 'Four'], 'Gray code is used in rotary encoders so that reading between two positions gives no big error.'),
q(DR, 2, 'What is the decimal number 25 in BCD (Binary Coded Decimal)?', '0010 0101', ['11001', '0001 1001', '0101 0010'], 'In BCD each decimal digit gets its own 4 bits: 2 = 0010 and 5 = 0101. 11001 is plain binary.'),
q(DR, 2, 'An extra bit added to data to check for errors is called a:', 'Parity bit', ['Sign bit', 'Stop bit', 'Carry bit'], 'In even parity the bit makes the number of 1s even. A single flipped bit is then detected.'),
q(DR, 3, 'Which code can not only detect but also correct a single-bit error?', 'Hamming code', ['Parity bit', 'ASCII', 'Gray code'], 'Richard Hamming invented it in 1950. ECC memory uses similar codes.'),
q(DR, 2, 'How many characters can standard 7-bit ASCII represent?', '128', ['256', '64', '65,536'], '2⁷ = 128. Extended 8-bit ASCII has 256 characters.'),

# ======================================================================== troubleshooting
q(TR, 2, 'If a technician\'s first idea of the cause turns out wrong, what should they do next?', 'Form a new theory and test it', ['Replace every part at once', 'Give up and close the job', 'Reinstall the OS immediately'], 'Troubleshooting is a repeated cycle: theory, test, then a new theory if needed.'),
q(TR, 2, 'Testing a suspect part by swapping it with one known to work is called:', 'Swapping with a known-good part', ['Overclocking', 'Defragmenting', 'Flashing'], 'If the fault goes away with the good part, the removed part was faulty.'),
q(TR, 2, 'What is the last step of the troubleshooting process?', 'Document the problem, the fix and the result', ['Identify the problem', 'Back up the data', 'Order new parts'], 'Notes help solve the same problem faster next time.'),
q(TR, 2, 'Before trying any fix that may cause data loss, a technician should first:', 'Back up the user\'s data', ['Format the disk', 'Update the BIOS', 'Remove the RAM'], 'A good backup means nothing important is lost if the repair goes wrong.'),

# ======================================================================== power
q(PW, 2, 'An "80 PLUS" label on a power supply tells you about its:', 'Efficiency, at least 80% at typical loads', ['Maximum wattage of 80 W', 'Weight of 80 grams', '80 hours of backup'], 'Higher grades (Bronze, Silver, Gold, Platinum, Titanium) waste less power as heat.'),
q(PW, 2, 'How many pins does the main ATX motherboard power connector have on modern PCs?', '24', ['20', '8', '4'], 'Older boards used 20 pins. A separate 4- or 8-pin connector powers the CPU.'),
q(PW, 2, 'Which three DC voltages does a standard ATX power supply give?', '+12 V, +5 V and +3.3 V', ['+220 V, +110 V and +12 V', '+24 V, +9 V and +1.5 V', '+12 V only'], 'The 12 V rail feeds the CPU and graphics card; 5 V and 3.3 V feed drives and chips.'),

# ======================================================================== safety
q(SA, 2, 'Why should a power supply not be opened even after it is unplugged?', 'Its capacitors can still hold a dangerous charge', ['It may lose its warranty sticker only', 'It contains liquid', 'It is too hot to touch for days'], 'Large capacitors can keep a high voltage for some time. Replace a faulty PSU as a whole.'),
q(SA, 1, 'What is the safe way to lift a heavy UPS or monitor?', 'Bend the knees and lift with the legs, keeping the back straight', ['Bend at the waist and lift quickly', 'Lift with one hand', 'Drag it by the cable'], 'Lifting with a bent back can injure the spine.'),
q(SA, 2, 'A document that explains the hazards and safe handling of a chemical, such as a cleaning liquid or toner, is the:', 'Safety Data Sheet (MSDS)', ['User manual', 'Warranty card', 'Invoice'], 'It covers first aid, fire fighting, storage and disposal of the chemical.'),

# ======================================================================== basic computer: programming basics
q(BC, 2, 'Which program combines object files and libraries into one executable program?', 'Linker', ['Loader', 'Editor', 'Debugger'], 'The compiler makes object files, the linker joins them and the loader puts the program into memory to run.'),
q(BC, 1, 'In a flowchart, which shape marks the start and end?', 'Oval (terminal)', ['Diamond', 'Rectangle', 'Circle with arrow'], 'Every flowchart begins and ends with an oval terminal symbol.'),
q(BC, 2, 'Writing the steps of a program in plain English-like statements, before coding, is called:', 'Pseudocode', ['Machine code', 'Object code', 'Bytecode'], 'Pseudocode cannot be run, but it makes the logic clear before choosing a language.'),
q(BC, 1, 'Finding and removing errors from a program is called:', 'Debugging', ['Compiling', 'Linking', 'Formatting'], 'The term became popular after a moth was found in the Harvard Mark II in 1947.'),
q(BC, 2, 'The program written by a programmer in a high-level language is called:', 'Source code', ['Object code', 'Machine code', 'Binary code'], 'The compiler turns source code into object code, which the linker makes into an executable.'),
q(BC, 2, 'The GNU General Public License (GPL) is a licence for:', 'Free and open-source software', ['Paid software only', 'Music files', 'Hardware warranties'], 'GPL lets anyone use, change and share the software, as long as changed versions stay under the GPL.'),
# ---------------------------------------------------------------- fresher items
q(FU, 2, 'The word "bit" (binary digit) was coined by:', 'John Tukey', ['Alan Turing', 'Charles Babbage', 'Claude Shannon'], 'John Tukey used it in 1947. Claude Shannon made it popular in his 1948 paper on information theory.'),
q(FU, 3, 'The term "byte" was coined at IBM in 1956 by:', 'Werner Buchholz', ['John von Neumann', 'Grace Hopper', 'Herman Hollerith'], 'He spelt it with a "y" so it would not be mistaken for "bit".'),
q(FU, 2, 'Charles Babbage designed the Difference Engine to:', 'Calculate and print mathematical tables', ['Play music', 'Send telegraph messages', 'Weave cloth patterns'], 'His later Analytical Engine was a general-purpose design with a mill (CPU) and a store (memory).'),
q(FU, 2, 'The speed of supercomputers is measured in:', 'FLOPS', ['RPM', 'DPI', 'Baud'], 'FLOPS = floating-point operations per second. Top supercomputers now reach exaFLOPS (10¹⁸).'),
q(FU, 3, 'The basic unit of information in a quantum computer is the:', 'Qubit', ['Byte', 'Nibble', 'Pixel'], 'A qubit can be in a mix (superposition) of 0 and 1 at the same time, unlike an ordinary bit.'),
q(BC, 2, 'Keeping several programs in memory so the CPU can switch to another while one waits for input/output is called:', 'Multiprogramming', ['Batch processing', 'Spooling', 'Booting'], 'Multiprogramming keeps the CPU busy instead of letting it sit idle during slow I/O.'),
q(BC, 2, 'Giving many users of one computer short turns of CPU time, so each seems to have the whole machine, is called:', 'Time-sharing', ['Batch processing', 'Single-tasking', 'Parallel printing'], 'Time-sharing systems of the 1960s let many terminal users work on one mainframe at once.'),
q(BC, 2, 'Collecting jobs such as monthly salary slips and running them together without user interaction is called:', 'Batch processing', ['Real-time processing', 'Online processing', 'Time-sharing'], 'Batch jobs often run at night. Railway reservation, by contrast, needs real-time processing.'),
q(ST, 2, 'A drive that can be removed or plugged in while the computer is running is said to be:', 'Hot-swappable', ['Bootable', 'Partitioned', 'Read-only'], 'Servers use hot-swap bays so failed disks can be replaced without shutting down.'),
q(ST, 3, 'Which built-in monitoring system of hard disks and SSDs warns of a drive that may fail soon?', 'S.M.A.R.T.', ['RAID', 'POST', 'TRIM'], 'S.M.A.R.T. (Self-Monitoring, Analysis and Reporting Technology) tracks errors, temperature and wear.'),
q(OU, 2, 'When printing several copies, which option prints each full copy in page order (1, 2, 3, then 1, 2, 3)?', 'Collate', ['Duplex', 'Landscape', 'Fit to page'], 'Without collating, the printer prints all copies of page 1, then all copies of page 2, and so on.'),
q(OU, 2, 'Which output device prints raised dots on paper for blind readers?', 'Braille embosser', ['Plotter', 'Dot matrix printer', 'Thermal printer'], 'Braille embossers punch the six-dot cells used in Braille writing.'),
q(IP, 2, 'Who invented the computer mouse in the 1960s?', 'Douglas Engelbart', ['Steve Jobs', 'Bill Gates', 'Tim Berners-Lee'], 'Engelbart\'s first mouse, shown in 1968, had a wooden shell and two metal wheels.'),
q(IP, 3, 'A musical keyboard sends notes to a computer using which standard?', 'MIDI', ['HDMI', 'VGA', 'PCIe'], 'MIDI (Musical Instrument Digital Interface) sends note and timing data, not actual sound.'),
q(ME, 2, 'A program that keeps taking RAM and never releases it, slowing the computer over time, has a:', 'Memory leak', ['Memory card', 'Page file', 'Cache hit'], 'Closing the program frees the memory. The real fix is a bug fix in the program.'),
q(ME, 2, 'A processor with integrated graphics shows less RAM available because:', 'The graphics share part of the system RAM', ['The RAM is faulty', 'Windows hides it', 'The BIOS is old'], 'Integrated graphics have no VRAM of their own, so a part of the system RAM is reserved for them.'),
q(CP, 2, 'Snapdragon processors, used in many Android phones, are made by:', 'Qualcomm', ['Intel', 'MediaTek', 'Samsung'], 'Qualcomm is an American company. MediaTek (Taiwan) and Samsung (Exynos) also make phone chips.'),
q(CP, 3, 'The 64-bit version of the x86 instruction set is also called:', 'AMD64 (x86-64)', ['ARM64', 'IA-16', 'RISC-V'], 'AMD designed it in 2000 and Intel adopted it as Intel 64.'),
q(CP, 1, 'How many cores does a quad-core processor have?', '4', ['2', '6', '8'], 'Dual = 2, quad = 4, hexa = 6 and octa = 8 cores.'),
q(CP, 2, 'MediaTek, a large maker of mobile phone processors, is based in:', 'Taiwan', ['South Korea', 'USA', 'Japan'], 'MediaTek\'s Dimensity and Helio chips power many budget and mid-range phones.'),
q(BI, 2, 'Which Windows feature saves part of the system state at shutdown so the next start is faster?', 'Fast Startup', ['Safe Mode', 'System Restore', 'Secure Boot'], 'Fast Startup is a mix of shutdown and hibernation. It is turned off when troubleshooting some boot problems.'),
q(BI, 3, 'Which UEFI setting lets a modern PC boot an old operating system as if it had a traditional BIOS?', 'CSM (Legacy mode)', ['Secure Boot', 'TPM', 'XMP'], 'The Compatibility Support Module emulates BIOS. Windows 11 needs it turned off, with Secure Boot on.'),
q(DR, 2, 'Which circuit stores a single bit and is the basic building block of registers?', 'Flip-flop', ['Multiplexer', 'Decoder', 'Half adder'], 'A flip-flop keeps its 0 or 1 state until a clock or input changes it.'),
q(DR, 3, 'Which circuit selects one of many inputs and passes it to a single output?', 'Multiplexer', ['Decoder', 'Demultiplexer', 'Encoder'], 'Select lines choose the input: a 4-to-1 multiplexer needs 2 select lines.'),
q(DR, 3, 'How many outputs does a 3-to-8 decoder have?', '8', ['3', '6', '16'], 'Three input bits give 2³ = 8 combinations, and the decoder makes exactly one of its 8 outputs active.'),
q(DR, 2, 'A full adder adds how many input bits?', '3 (two bits and a carry in)', ['2', '4', '8'], 'A half adder adds two bits; a full adder also adds the carry from the previous column.'),
q(DR, 1, 'A table that lists the output of a logic gate for every possible input is called a:', 'Truth table', ['Pivot table', 'Routing table', 'Lookup chart'], 'A 2-input gate has 4 rows in its truth table and a 3-input gate has 8.'),
q(DR, 2, 'In signed binary numbers, which bit shows whether the number is positive or negative?', 'The leftmost (most significant) bit', ['The rightmost bit', 'The middle bit', 'A separate parity bit'], 'The sign bit is 0 for positive and 1 for negative numbers.'),
q(DR, 3, 'Which circuit turns the one active input out of many into a binary code, as when a key press becomes a key code?', 'Encoder', ['Decoder', 'Multiplexer', 'Flip-flop'], 'An 8-to-3 encoder turns 8 input lines into a 3-bit code. A decoder does the reverse.'),
]

build('exam-pattern-hardware', 'Exam Pattern - Hardware and Computer Basics (100 Questions)', Q, seed=6104, expected=100)
