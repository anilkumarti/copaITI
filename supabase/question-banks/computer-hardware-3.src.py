# Source for computer-hardware-3.json / .sql. Run: python3 supabase/question-banks/computer-hardware-3.src.py
# Each item: (subject, topic, difficulty 1-4, stem, right answer, [three wrong answers], explanation).
# The right answer is placed at a rotating position A-D so the key is spread evenly.
import json, os

CH, OS = 'computer-hardware', 'os-hardware'
Q = [
# ---------------------------------------------------------------- fundamentals
(CH, 'fundamentals', 1, 'Which component of a computer is called its "brain"?', 'CPU', ['Monitor', 'Hard disk', 'Keyboard'], 'The CPU processes every instruction, so it is called the brain of the computer.'),
(CH, 'fundamentals', 1, 'The physical parts of a computer that can be touched are called:', 'Hardware', ['Software', 'Firmware', 'Freeware'], 'Hardware is the physical equipment; software is the set of programs.'),
(CH, 'fundamentals', 2, 'Integrated Circuits (ICs) were the main technology of which generation of computers?', 'Third generation', ['First generation', 'Second generation', 'Fifth generation'], 'First: vacuum tubes, second: transistors, third: ICs, fourth: microprocessors (VLSI), fifth: AI.'),
(CH, 'fundamentals', 2, 'A computer that works on continuously varying physical quantities such as voltage or temperature is a/an:', 'Analog computer', ['Digital computer', 'Hybrid computer', 'Micro computer'], 'Analog computers measure continuous values; digital computers work on discrete digits (0 and 1).'),
(CH, 'fundamentals', 2, 'Who is known as the "Father of the Computer"?', 'Charles Babbage', ['Alan Turing', 'Blaise Pascal', 'John von Neumann'], 'Charles Babbage designed the Difference Engine and the Analytical Engine.'),
(CH, 'fundamentals', 2, 'ENIAC, one of the first electronic general-purpose computers, used:', 'Vacuum tubes', ['Transistors', 'Microprocessors', 'Integrated circuits'], 'ENIAC (1946) was a first-generation computer built with about 18,000 vacuum tubes.'),
(CH, 'fundamentals', 3, 'Which type of computer is the most powerful and is used for weather forecasting and scientific simulations?', 'Supercomputer', ['Mainframe', 'Minicomputer', 'Workstation'], 'Supercomputers such as PARAM and Pratyush are used for weather and scientific modelling.'),
(CH, 'fundamentals', 1, 'The input-process-output cycle ends with:', 'Output', ['Input', 'Processing', 'Booting'], 'Data is input, processed by the CPU, then produced as output (and may be stored).'),

# ---------------------------------------------------------------- data representation and logic gates
(CH, 'data-representation-logic-gates', 2, 'What is the binary equivalent of the decimal number 25?', '11001', ['10101', '11010', '10011'], '25 = 16 + 8 + 1, so the binary is 11001.'),
(CH, 'data-representation-logic-gates', 2, 'The octal number 17 is equal to which decimal number?', '15', ['17', '13', '21'], '1 x 8 + 7 = 15.'),
(CH, 'data-representation-logic-gates', 2, 'Which two logic gates are called universal gates?', 'NAND and NOR', ['AND and OR', 'XOR and XNOR', 'NOT and AND'], 'Any logic circuit can be built using only NAND gates or only NOR gates.'),
(CH, 'data-representation-logic-gates', 1, 'A NOT gate is also called a/an:', 'Inverter', ['Buffer', 'Adder', 'Comparator'], 'A NOT gate inverts its single input: 0 becomes 1 and 1 becomes 0.'),
(CH, 'data-representation-logic-gates', 2, 'The output of an AND gate is 1 only when:', 'All inputs are 1', ['Any one input is 1', 'All inputs are 0', 'The inputs are different'], 'AND gives 1 only if every input is 1.'),
(CH, 'data-representation-logic-gates', 3, 'What is the hexadecimal equivalent of binary 1111 1010?', 'FA', ['F9', 'AF', 'EA'], '1111 = F and 1010 = A, so the result is FA.'),
(CH, 'data-representation-logic-gates', 2, 'How many different values can be represented with 8 bits?', '256', ['128', '255', '512'], '2 to the power 8 = 256 values (0 to 255).'),
(CH, 'data-representation-logic-gates', 3, 'Which code represents each decimal digit by its own 4-bit binary group?', 'BCD', ['ASCII', 'Gray code', 'EBCDIC'], 'Binary Coded Decimal uses 4 bits for each decimal digit, for example 59 = 0101 1001.'),

# ---------------------------------------------------------------- CPU
(CH, 'cpu', 2, 'Which CPU register holds the address of the next instruction to be executed?', 'Program Counter', ['Accumulator', 'Instruction Register', 'Memory Data Register'], 'The Program Counter (PC) points to the next instruction to fetch.'),
(CH, 'cpu', 2, 'Which register holds the instruction currently being decoded and executed?', 'Instruction Register', ['Program Counter', 'Stack Pointer', 'Memory Address Register'], 'The Instruction Register (IR) keeps the current instruction while it is decoded.'),
(CH, 'cpu', 2, 'Which register holds the memory address of the data to be read or written?', 'Memory Address Register (MAR)', ['Memory Data Register (MDR)', 'Accumulator', 'Program Counter'], 'MAR holds the address; MDR holds the data being moved to or from that address.'),
(CH, 'cpu', 2, 'Hyper-Threading technology allows one physical core to:', 'Run two threads at the same time', ['Run at double clock speed', 'Use twice the RAM', 'Work without a heatsink'], 'Simultaneous multithreading lets one core work on two threads, so it appears as two logical processors.'),
(CH, 'cpu', 3, 'The full form of CISC is:', 'Complex Instruction Set Computer', ['Compact Instruction Set Computer', 'Complete Integrated System Chip', 'Complex Integrated Signal Circuit'], 'CISC processors (such as x86) have many complex instructions; RISC processors use fewer, simpler ones.'),
(CH, 'cpu', 2, 'Running a CPU faster than its rated clock speed is called:', 'Overclocking', ['Underclocking', 'Throttling', 'Pipelining'], 'Overclocking raises the clock speed and produces more heat; throttling slows the CPU when it gets too hot.'),
(CH, 'cpu', 3, 'Which cache level is the smallest and fastest?', 'L1 cache', ['L2 cache', 'L3 cache', 'Virtual memory'], 'L1 is inside each core and is the fastest; L2 is larger, and L3 is the largest and is shared by cores.'),

# ---------------------------------------------------------------- memory
(CH, 'memory', 1, 'RAM stands for:', 'Random Access Memory', ['Read Access Memory', 'Rapid Action Memory', 'Random Allocation Memory'], 'RAM is the main working memory; its contents are lost when the power goes off.'),
(CH, 'memory', 2, 'Which memory holds the start-up instructions permanently and cannot normally be changed by the user?', 'ROM', ['RAM', 'Cache', 'Registers'], 'Read Only Memory keeps its contents without power and holds firmware such as the BIOS.'),
(CH, 'memory', 2, 'A desktop RAM module is called a:', 'DIMM', ['SO-DIMM', 'SIMM socket', 'ZIF'], 'Desktops use DIMMs; laptops use the shorter SO-DIMMs.'),
(CH, 'memory', 3, 'Using two identical RAM modules in matching slots to double the memory bandwidth is called:', 'Dual-channel mode', ['Interleaving the cache', 'Virtual memory', 'Memory refresh'], 'In dual-channel mode the memory controller reads from two modules at once.'),
(CH, 'memory', 2, 'On modern motherboards the BIOS/UEFI firmware is stored in:', 'Flash memory', ['Magnetic tape', 'A CD-ROM', 'Cache memory'], 'Firmware sits in a flash (EEPROM-type) chip, so it keeps its contents without power and can be updated.'),
(CH, 'memory', 3, 'A memory that can be written only once, by the user, with a special programmer is:', 'PROM', ['EPROM', 'EEPROM', 'SRAM'], 'Programmable ROM is blank when made and can be programmed only one time.'),
(CH, 'memory', 2, 'The time taken to read data from memory after a request is called:', 'Access time', ['Seek time', 'Refresh time', 'Boot time'], 'Access time is the delay between asking for data and getting it; lower is better.'),

# ---------------------------------------------------------------- storage devices
(CH, 'storage-devices', 2, 'An M.2 NVMe SSD connects to the computer through which interface?', 'PCI Express', ['SATA', 'IDE', 'USB 2.0'], 'NVMe drives use PCIe lanes, which are much faster than SATA.'),
(CH, 'storage-devices', 2, 'The rotation speed of a hard disk is measured in:', 'RPM', ['MHz', 'DPI', 'Mbps'], 'Hard disks spin at speeds such as 5400 or 7200 revolutions per minute.'),
(CH, 'storage-devices', 2, 'A CD usually holds about:', '700 MB', ['4.7 GB', '25 GB', '1.44 MB'], 'CD about 700 MB, single-layer DVD 4.7 GB, single-layer Blu-ray 25 GB, floppy 1.44 MB.'),
(CH, 'storage-devices', 3, 'In RAID 0, data is:', 'Striped across disks with no redundancy', ['Mirrored on two disks', 'Striped with single parity', 'Stored on one disk only'], 'RAID 0 is fast but if one disk fails all data is lost; RAID 1 mirrors, RAID 5 uses parity.'),
(CH, 'storage-devices', 2, 'Which of these is a magnetic storage device?', 'Hard disk drive', ['DVD', 'Pen drive', 'Blu-ray disc'], 'HDDs and magnetic tapes are magnetic; CDs and DVDs are optical; pen drives and SSDs are flash.'),
(CH, 'storage-devices', 3, 'Dividing a hard disk into separate logical sections such as C: and D: is called:', 'Partitioning', ['Formatting', 'Defragmenting', 'Mirroring'], 'Partitioning creates sections; formatting then creates a file system in a partition.'),
(CH, 'storage-devices', 2, 'Which storage medium is still widely used for long-term backup in data centres?', 'Magnetic tape', ['Floppy disk', 'CD-ROM', 'Zip disk'], 'Tape is cheap per GB and is used for archives, though it is accessed sequentially.'),

# ---------------------------------------------------------------- motherboard
(CH, 'motherboard', 2, 'The small coin-shaped battery on a motherboard is usually of type:', 'CR2032', ['AA', 'AAA', '9 V PP3'], 'A 3 V CR2032 lithium cell keeps the CMOS settings and the clock running.'),
(CH, 'motherboard', 2, 'The RAM slots on a desktop motherboard are called:', 'DIMM slots', ['PCIe slots', 'SATA ports', 'AGP slots'], 'RAM modules (DIMMs) sit in DIMM slots near the CPU socket.'),
(CH, 'motherboard', 2, 'Which of these is the smallest motherboard form factor?', 'Mini-ITX', ['ATX', 'Micro-ATX', 'E-ATX'], 'Mini-ITX is 170 x 170 mm; Micro-ATX is 244 x 244 mm; ATX is 305 x 244 mm.'),
(CH, 'motherboard', 3, 'The set of parallel wires that carries data between the CPU, memory and devices is called a:', 'Bus', ['Port', 'Jumper', 'Socket'], 'The system bus has address, data and control lines.'),
(CH, 'motherboard', 3, 'Which bus carries signals such as read, write and interrupt?', 'Control bus', ['Data bus', 'Address bus', 'USB bus'], 'The control bus carries commands and timing; the address bus is one-way; the data bus is two-way.'),
(CH, 'motherboard', 2, 'An M.2 slot on a motherboard is mainly used for:', 'SSDs and Wi-Fi cards', ['RAM modules', 'CPU coolers', 'Power supply'], 'M.2 is a small card slot, mostly used for NVMe/SATA SSDs and wireless cards.'),
(CH, 'motherboard', 2, 'What is the main job of the heat sinks fitted on a motherboard chipset and VRM?', 'To remove heat', ['To store data', 'To boost the voltage', 'To hold the board in place'], 'Heat sinks spread heat into the air so the chips stay within safe temperatures.'),

# ---------------------------------------------------------------- BIOS, UEFI, CMOS, POST
(CH, 'bios-uefi-cmos-post', 1, 'BIOS stands for:', 'Basic Input Output System', ['Binary Input Output System', 'Basic Integrated Operating System', 'Boot Input Output Software'], 'BIOS is firmware that tests the hardware and starts the operating system.'),
(CH, 'bios-uefi-cmos-post', 2, 'CMOS stands for:', 'Complementary Metal Oxide Semiconductor', ['Central Memory Operating System', 'Computer Main Output Signal', 'Complementary Memory Output Storage'], 'CMOS memory stores the BIOS settings and is kept alive by the coin battery.'),
(CH, 'bios-uefi-cmos-post', 2, 'Starting a computer from the power-off state is called:', 'Cold booting', ['Warm booting', 'Hibernating', 'Logging off'], 'Cold boot: from power off. Warm boot: restart while the power stays on.'),
(CH, 'bios-uefi-cmos-post', 2, 'The order in which the BIOS checks drives for an operating system is set in the:', 'Boot order (boot priority)', ['Device Manager', 'Task Manager', 'Disk Cleanup'], 'Boot priority in the BIOS/UEFI setup decides whether the PC starts from the SSD, a USB drive or the network.'),
(CH, 'bios-uefi-cmos-post', 3, 'Which partition style is used by legacy BIOS and supports disks only up to 2 TB?', 'MBR', ['GPT', 'NTFS', 'FAT32'], 'MBR supports 2 TB and 4 primary partitions; GPT (used with UEFI) supports much larger disks.'),
(CH, 'bios-uefi-cmos-post', 2, 'Updating the BIOS firmware with a newer version is called:', 'Flashing the BIOS', ['Formatting the BIOS', 'Booting the BIOS', 'Clearing the CMOS'], 'The firmware sits in flash memory, so an update is called flashing. Never switch off during it.'),
(CH, 'bios-uefi-cmos-post', 3, 'Continuous long beeps at start-up on many motherboards most often point to a problem with the:', 'RAM', ['Keyboard', 'Mouse', 'Speaker'], 'Repeated long beeps usually mean a memory error; reseat or replace the RAM. Codes vary by BIOS maker.'),
(CH, 'bios-uefi-cmos-post', 2, 'Which program runs first when a computer is switched on?', 'POST', ['The web browser', 'Disk Cleanup', 'The antivirus'], 'The Power-On Self Test checks CPU, RAM and video before the boot loader starts.'),

# ---------------------------------------------------------------- power supply, SMPS, UPS
(CH, 'power-smps-ups', 2, 'An SMPS converts:', 'AC mains to low-voltage DC', ['DC to AC', 'Low-voltage DC to high-voltage AC', 'AC to higher-voltage AC'], 'The PC parts need DC (+12 V, +5 V, +3.3 V); the SMPS makes this from 230 V AC.'),
(CH, 'power-smps-ups', 2, 'On an ATX power supply, the yellow wire carries:', '+12 V', ['+5 V', '+3.3 V', 'Ground'], 'Yellow +12 V, red +5 V, orange +3.3 V, black ground, green PS_ON.'),
(CH, 'power-smps-ups', 3, 'Which ATX wire, when shorted to ground, switches on the power supply?', 'Green (PS_ON)', ['Grey (Power Good)', 'Purple (+5 V standby)', 'Red (+5 V)'], 'Shorting the green PS_ON wire to a black ground wire is the usual paper-clip test of an SMPS.'),
(CH, 'power-smps-ups', 2, 'The capacity of a UPS is usually given in:', 'VA (volt-ampere)', ['RPM', 'dB', 'Hz'], 'UPS ratings are in VA or kVA, for example a 600 VA UPS for one desktop.'),
(CH, 'power-smps-ups', 3, 'In an online (double-conversion) UPS, the load is powered:', 'Always from the inverter, with no switching time', ['From mains, and switches to battery only during a cut', 'Only by the battery charger', 'Directly from the mains with no battery'], 'Online UPS always runs the load through the inverter, so there is zero transfer time; it is used for servers.'),
(CH, 'power-smps-ups', 2, 'Which device gives protection only against sudden voltage spikes, not against power cuts?', 'Surge protector', ['UPS', 'Inverter with battery', 'Generator'], 'A surge protector absorbs spikes; only a UPS or inverter gives backup power.'),
(CH, 'power-smps-ups', 2, 'Power in watts is calculated as:', 'Voltage x Current', ['Voltage / Current', 'Current / Resistance', 'Voltage + Current'], 'P = V x I. For example 12 V x 5 A = 60 W.'),

# ---------------------------------------------------------------- input devices
(CH, 'input-devices', 1, 'Which device is used to draw on the computer with a pen-like stylus?', 'Graphics tablet', ['Plotter', 'Joystick', 'Barcode reader'], 'A graphics (digitiser) tablet turns pen strokes into input for drawing software.'),
(CH, 'input-devices', 2, 'A device that reads the magnetic stripe on a debit card is a:', 'Magnetic stripe reader', ['OMR', 'MICR', 'OCR scanner'], 'Card swipe machines read the magnetic stripe; MICR reads magnetic ink on cheques.'),
(CH, 'input-devices', 2, 'Which input device is mainly used for playing games and controlling flight simulators?', 'Joystick', ['Scanner', 'Light pen', 'Trackball printer'], 'A joystick gives direction and fire buttons for games and simulators.'),
(CH, 'input-devices', 1, 'Which input device converts sound into electrical signals?', 'Microphone', ['Speaker', 'Plotter', 'Projector'], 'A microphone takes sound in; speakers give sound out.'),
(CH, 'input-devices', 3, 'A fingerprint scanner used for attendance is an example of a:', 'Biometric input device', ['Pointing device', 'Output device', 'Storage device'], 'Biometric devices read body features such as fingerprint, iris or face.'),
(CH, 'input-devices', 2, 'Which mouse type uses an LED and a sensor to track movement?', 'Optical mouse', ['Mechanical ball mouse', 'Trackball only', 'Light pen'], 'Optical mice track the surface with an LED and a small camera sensor; old mice used a rubber ball.'),

# ---------------------------------------------------------------- output devices
(CH, 'output-devices', 1, 'Which of these is an impact printer?', 'Dot-matrix printer', ['Laser printer', 'Inkjet printer', 'Thermal printer'], 'Impact printers strike a ribbon onto the paper; dot-matrix can print on carbon copies.'),
(CH, 'output-devices', 2, 'Billing machines in shops that print receipts on special heat-sensitive paper use a:', 'Thermal printer', ['Dot-matrix printer', 'Plotter', 'Laser printer'], 'Thermal printers heat special paper to form text, so they need no ink.'),
(CH, 'output-devices', 2, 'Refresh rate of a monitor is measured in:', 'Hertz (Hz)', ['DPI', 'PPM', 'Lumens'], 'A 60 Hz monitor redraws the screen 60 times a second.'),
(CH, 'output-devices', 2, 'The four ink colours used in most colour printers are:', 'Cyan, Magenta, Yellow and Black', ['Red, Green, Blue and White', 'Red, Yellow, Blue and Black', 'Cyan, Green, Red and Black'], 'Printers use the subtractive CMYK model; screens use additive RGB.'),
(CH, 'output-devices', 3, 'Which display technology does not need a backlight because each pixel produces its own light?', 'OLED', ['LCD', 'LED-backlit LCD', 'TFT LCD'], 'OLED pixels emit light, giving true black; LCD panels need a backlight.'),
(CH, 'output-devices', 2, 'The speed of a laser printer is usually given in:', 'Pages per minute (PPM)', ['Characters per second (CPS)', 'Lines per inch', 'Frames per second'], 'Laser and inkjet printers are rated in PPM; dot-matrix printers in CPS.'),

# ---------------------------------------------------------------- ports and connectors
(CH, 'ports-connectors', 2, 'HDMI stands for:', 'High-Definition Multimedia Interface', ['High Data Media Input', 'Hybrid Digital Monitor Interface', 'High-Density Memory Interface'], 'HDMI carries digital video and audio in one cable.'),
(CH, 'ports-connectors', 2, 'Which video connector is digital and has no audio in its standard form?', 'DVI', ['HDMI', 'DisplayPort', 'USB-C with DP Alt Mode'], 'DVI carries video only (DVI-I also has analogue pins); HDMI and DisplayPort also carry audio.'),
(CH, 'ports-connectors', 2, 'Which connector is used for a telephone line with a dial-up modem?', 'RJ-11', ['RJ-45', 'BNC', 'DB-9'], 'RJ-11 is the small 4/6-position phone connector; RJ-45 is the larger 8-pin network connector.'),
(CH, 'ports-connectors', 3, 'The theoretical speed of USB 3.0 (SuperSpeed, USB 3.2 Gen 1) is:', '5 Gbps', ['480 Mbps', '12 Mbps', '40 Gbps'], 'USB 1.1: 12 Mbps, USB 2.0: 480 Mbps, USB 3.0: 5 Gbps, USB 3.1 Gen 2: 10 Gbps.'),
(CH, 'ports-connectors', 2, 'A blue-coloured USB port usually indicates:', 'USB 3.x', ['USB 1.1', 'A charging-only port', 'A PS/2 port'], 'Blue inserts mark USB 3.0 / 3.x SuperSpeed ports; USB 2.0 ports are usually black or white.'),
(CH, 'ports-connectors', 2, 'The green 3.5 mm audio jack on a PC is for:', 'Speakers or headphones (line out)', ['Microphone', 'Line in', 'Network'], 'Green is line out, pink is microphone and light blue is line in.'),
(CH, 'ports-connectors', 3, 'Which older connector is a 9-pin D-shaped port used for serial communication?', 'DB-9 (COM port)', ['DB-25 parallel port', 'VGA DE-15', 'RJ-45'], 'Serial COM ports use DB-9; the old printer parallel port used DB-25.'),

# ---------------------------------------------------------------- network hardware
(CH, 'network-hardware', 2, 'Which network device works at the Physical layer and sends incoming data to all its ports?', 'Hub', ['Switch', 'Router', 'Bridge'], 'A hub repeats signals to every port; a switch sends frames only to the right port by MAC address.'),
(CH, 'network-hardware', 2, 'The maximum recommended length of a single run of Cat5e/Cat6 UTP cable is:', '100 metres', ['10 metres', '500 metres', '2 kilometres'], 'Ethernet over twisted pair is limited to 100 m per segment.'),
(CH, 'network-hardware', 2, 'A cable with the same wiring standard (T568B to T568B) on both ends is a:', 'Straight-through cable', ['Crossover cable', 'Rollover cable', 'Coaxial cable'], 'Straight-through connects unlike devices (PC to switch); crossover has T568A on one end and T568B on the other.'),
(CH, 'network-hardware', 3, 'Which device connects two different network types or protocols, for example a LAN to a mainframe?', 'Gateway', ['Repeater', 'Hub', 'Switch'], 'A gateway translates between different protocols or networks.'),
(CH, 'network-hardware', 2, 'A Wi-Fi access point is used to:', 'Let wireless devices join a wired network', ['Block all wireless signals', 'Convert AC to DC', 'Store files for the network'], 'An access point bridges wireless clients onto the wired LAN.'),
(CH, 'network-hardware', 2, 'UTP stands for:', 'Unshielded Twisted Pair', ['Universal Transfer Protocol', 'Unified Twisted Port', 'Unshielded Transmission Path'], 'UTP cables have twisted pairs with no metal shield; STP has a shield.'),
(CH, 'network-hardware', 3, 'Which connector is used with thin coaxial (10Base2) cable?', 'BNC', ['RJ-45', 'RJ-11', 'SC'], 'BNC is a bayonet connector for coaxial cable; SC and LC are fibre connectors.'),

# ---------------------------------------------------------------- PC assembly
(CH, 'pc-assembly', 2, 'Before installing a graphics card, you should first:', 'Switch off and unplug the PC', ['Install the driver', 'Format the hard disk', 'Remove the CMOS battery'], 'Always power off and unplug before fitting any card; install the driver after the card is in.'),
(CH, 'pc-assembly', 2, 'A SATA drive needs which two cables?', 'A SATA data cable and a SATA power cable', ['Only a USB cable', 'A 24-pin cable and a VGA cable', 'An IDE ribbon and a Molex cable'], 'SATA drives take a 7-pin data cable and a 15-pin SATA power cable.'),
(CH, 'pc-assembly', 3, 'After assembling a new PC, which step comes first?', 'Enter the BIOS/UEFI setup to check that all parts are detected', ['Install applications', 'Copy user data', 'Install printer drivers'], 'Check in setup that CPU, RAM and drives are detected, then install the operating system and drivers.'),
(CH, 'pc-assembly', 2, 'Which part is fixed to the CPU to remove heat?', 'Heat sink and fan (CPU cooler)', ['SMPS', 'Graphics card', 'Optical drive'], 'The cooler sits on the CPU with thermal paste in between.'),
(CH, 'pc-assembly', 2, 'Cable management inside a cabinet mainly helps to:', 'Improve airflow and make repairs easier', ['Increase the CPU speed', 'Reduce the RAM size', 'Change the BIOS'], 'Tied, routed cables let air flow freely and make the inside easy to work on.'),

# ---------------------------------------------------------------- troubleshooting
(CH, 'troubleshooting', 2, 'What is the first step of the standard troubleshooting process?', 'Identify the problem', ['Replace the motherboard', 'Format the disk', 'Document the solution'], 'Identify the problem, find a likely cause, test it, make a plan, fix it, check it works, then document it.'),
(CH, 'troubleshooting', 2, 'A PC shuts down by itself after a few minutes of use and the CPU fan is not spinning. The likely cause is:', 'Overheating', ['A virus in a document', 'A loose keyboard', 'Low screen brightness'], 'Without the cooler working, the CPU overheats and the PC shuts down to protect itself.'),
(CH, 'troubleshooting', 2, 'If a printer prints faded pages on a laser printer, the first thing to check is the:', 'Toner cartridge level', ['Network cable', 'Monitor cable', 'CMOS battery'], 'Low toner gives faded prints; shaking or replacing the cartridge usually fixes it.'),
(CH, 'troubleshooting', 3, 'A computer has no Internet but other PCs on the same switch work. Which command shows if it got an IP address?', 'ipconfig', ['chkdsk', 'format', 'tasklist'], 'ipconfig shows the IP address; an address starting with 169.254 means DHCP did not answer.'),
(CH, 'troubleshooting', 2, 'Which Windows tool shows hardware with a yellow warning sign when its driver has a problem?', 'Device Manager', ['Disk Cleanup', 'Notepad', 'Paint'], 'Device Manager lists all hardware and flags devices with driver problems.'),
(CH, 'troubleshooting', 3, 'A monitor shows a picture only when the cable is pressed. The likely fault is:', 'A loose or damaged video cable', ['A bad CPU', 'A full hard disk', 'Wrong date and time'], 'An intermittent picture that depends on the cable means the cable or its connector is faulty.'),
(CH, 'troubleshooting', 2, 'Which Windows tool checks a disk for file system errors and bad sectors?', 'chkdsk', ['ping', 'ipconfig', 'cls'], 'chkdsk (Check Disk) scans the drive and can repair errors.'),

# ---------------------------------------------------------------- preventive maintenance
(CH, 'preventive-maintenance', 2, 'What is the main aim of preventive maintenance?', 'To reduce breakdowns before they happen', ['To repair a PC after it fails', 'To increase the electricity bill', 'To replace parts every week'], 'Regular cleaning, checks and updates stop many faults from happening.'),
(CH, 'preventive-maintenance', 2, 'A suitable room temperature for a computer lab is about:', '20 to 25 °C', ['40 to 45 °C', '0 to 5 °C', '50 to 60 °C'], 'Computers work best in a cool, dry, dust-free room.'),
(CH, 'preventive-maintenance', 2, 'Which software maintenance task should be done regularly?', 'Updating the operating system and antivirus', ['Deleting system files', 'Disabling the firewall', 'Removing all drivers'], 'Updates fix security holes and bugs; antivirus signatures must be kept current.'),
(CH, 'preventive-maintenance', 3, 'Why should you not defragment an SSD regularly?', 'It adds needless writes and does not improve speed', ['It erases the SSD', 'SSDs have no files', 'It needs a special cable'], 'SSDs have no moving heads, so defragmenting gives no benefit and uses up write cycles; Windows runs TRIM instead.'),
(CH, 'preventive-maintenance', 2, 'Keeping a written record of all repairs and parts changed in a lab is called a:', 'Maintenance log', ['Boot log', 'Error message', 'Device driver'], 'A maintenance log helps track repeated faults and service dates.'),
(CH, 'preventive-maintenance', 2, 'Which item should be used to clean a computer keyboard?', 'Compressed air and a slightly damp lint-free cloth', ['A wet sponge dripping water', 'Petrol', 'Sandpaper'], 'Blow out dust and wipe keys with a barely damp cloth or isopropyl alcohol wipe while the PC is off.'),

# ---------------------------------------------------------------- tools and lab equipment
(CH, 'tools-lab-equipment', 2, 'Which tool checks that each wire in a network cable is connected correctly?', 'LAN cable tester', ['Soldering iron', 'Hex key', 'Hot-air gun'], 'A cable tester lights LEDs for each pin pair to show opens, shorts and crossed wires.'),
(CH, 'tools-lab-equipment', 2, 'Which tool is used to join electronic components with molten metal?', 'Soldering iron', ['Crimping tool', 'Wire stripper', 'Punch-down tool'], 'A soldering iron melts solder (tin-lead or lead-free) to join wires and components.'),
(CH, 'tools-lab-equipment', 2, 'A mat placed on the workbench to safely discharge static electricity is a/an:', 'ESD (anti-static) mat', ['Mouse pad', 'Rubber floor mat', 'Yoga mat'], 'An ESD mat is grounded and used with a wrist strap to protect components.'),
(CH, 'tools-lab-equipment', 3, 'Which multimeter setting is used to test whether a fuse or wire is broken?', 'Continuity (buzzer) test', ['AC voltage', 'DC current', 'Frequency'], 'In continuity mode the meter beeps if there is an unbroken path; do it with the power off.'),
(CH, 'tools-lab-equipment', 2, 'A Torx screwdriver has a tip shaped like a:', 'Six-pointed star', ['Plus sign', 'Single flat blade', 'Square'], 'Torx (star) screws are common in laptops and hard drives.'),
(CH, 'tools-lab-equipment', 3, 'Which diagnostic card fits in a motherboard slot and shows start-up error codes on a small display?', 'POST card', ['LAN tester', 'Sound card', 'Loopback plug'], 'A POST (diagnostic) card shows the code of the last test the BIOS reached, which helps find a dead part.'),
(CH, 'tools-lab-equipment', 3, 'Which tool is used to read the output of an SMPS without connecting it to a motherboard?', 'PSU tester', ['LAN tester', 'POST card', 'Loopback plug'], 'A PSU tester plugs into the 24-pin and other connectors and shows each voltage.'),

# ---------------------------------------------------------------- safety, first aid and e-waste
(CH, 'safety-first-aid-ewaste', 2, 'Which class of fire involves electrical equipment (as per the common Indian/IS classification used in ITIs)?', 'Class E', ['Class A', 'Class B', 'Class D'], 'A: ordinary solids, B: liquids, C: gases, D: metals, E: electrical. Use CO2 or dry powder, never water.'),
(CH, 'safety-first-aid-ewaste', 2, 'A green safety sign usually indicates:', 'Safe condition or first aid', ['Prohibition', 'Warning', 'Fire equipment'], 'Red circle: prohibition, yellow triangle: warning, blue circle: mandatory, green: safe condition.'),
(CH, 'safety-first-aid-ewaste', 2, 'The first aid for a minor burn is to:', 'Hold the burn under cool running water', ['Apply ice directly for an hour', 'Burst the blisters', 'Apply butter'], 'Cool the burn with clean running water for about 10 to 20 minutes and cover it loosely.'),
(CH, 'safety-first-aid-ewaste', 2, 'The Indian rules that govern the safe collection and recycling of electronic waste are the:', 'E-Waste (Management) Rules', ['Motor Vehicles Rules', 'Right to Information Rules', 'Consumer Protection Rules'], 'India notified the E-Waste (Management) Rules, with Extended Producer Responsibility for makers.'),
(CH, 'safety-first-aid-ewaste', 3, 'Under Extended Producer Responsibility (EPR), who is responsible for collecting e-waste of a product?', 'The producer (manufacturer or brand owner)', ['Only the end user', 'The electricity board', 'No one'], 'EPR makes the producer responsible for the end-of-life collection and recycling of its products.'),
(CH, 'safety-first-aid-ewaste', 2, 'What should you do first if you see someone receiving an electric shock?', 'Switch off the power supply', ['Pull them with your bare hands', 'Pour water on them', 'Call them by name and wait'], 'Cut the power first, or move them away with a dry non-conducting object, then give first aid.'),

# ---------------------------------------------------------------- laptops and mobiles
(CH, 'laptops-mobile', 1, 'GPS, used in phones to find location, stands for:', 'Global Positioning System', ['General Packet Service', 'Global Phone System', 'Geo Position Sensor'], 'GPS works out the position from satellite signals; India also has its own system, NavIC.'),
(CH, 'laptops-mobile', 2, 'Which mobile operating system is developed by Google?', 'Android', ['iOS', 'Windows 11', 'macOS'], 'Android is from Google and is based on the Linux kernel; iOS is from Apple.'),
(CH, 'laptops-mobile', 2, 'The short-range wireless technology used to connect earphones to a phone is:', 'Bluetooth', ['Ethernet', 'VGA', 'Infrared only'], 'Bluetooth uses the 2.4 GHz band for short-range connections such as headsets.'),
(CH, 'laptops-mobile', 3, 'Which technology lets a phone make payments by tapping on a card reader?', 'NFC', ['GPS', 'FM radio', 'HDMI'], 'Near Field Communication works within a few centimetres and is used for contactless payment.'),
(CH, 'laptops-mobile', 2, 'A docking station for a laptop is used to:', 'Connect many desk devices through one connection', ['Charge only the phone', 'Cool the CPU with water', 'Replace the keyboard keys'], 'A dock connects monitors, keyboard, network and power to a laptop through one cable.'),
(CH, 'laptops-mobile', 2, 'Which part of a smartphone detects whether the phone is held upright or sideways?', 'Accelerometer', ['Proximity sensor', 'Ambient light sensor', 'Microphone'], 'The accelerometer (with the gyroscope) senses orientation and movement and rotates the screen.'),

# ---------------------------------------------------------------- OS and hardware: hardware
(OS, 'hardware', 1, 'Which of the following is a pointing device?', 'Mouse', ['Printer', 'Speaker', 'Monitor'], 'A mouse moves the pointer on the screen; printers, speakers and monitors are output devices.'),
(OS, 'hardware', 1, 'Which of these is an output device?', 'Speaker', ['Scanner', 'Keyboard', 'Microphone'], 'Speakers give sound output; scanners, keyboards and microphones are input devices.'),
(OS, 'hardware', 2, '1 kilobyte (KB) is equal to:', '1024 bytes', ['1000 bits', '1024 bits', '100 bytes'], 'In binary units 1 KB = 1024 bytes, 1 MB = 1024 KB, 1 GB = 1024 MB.'),
(OS, 'hardware', 2, 'Which of these is a secondary storage device?', 'Hard disk', ['RAM', 'Cache', 'CPU register'], 'Secondary storage keeps data permanently; RAM, cache and registers are primary or internal memory.'),
(OS, 'hardware', 2, 'The software that lets the operating system talk to a hardware device is called a:', 'Device driver', ['Compiler', 'Spreadsheet', 'Browser'], 'Each device such as a printer or graphics card needs a driver.'),
(OS, 'hardware', 2, 'Plug and Play (PnP) means a device:', 'Is detected and set up automatically when connected', ['Needs the PC to be rebuilt', 'Works only after formatting', 'Can be used only once'], 'With PnP, Windows finds the device and installs its driver automatically.'),
(OS, 'hardware', 2, 'Which unit is used to measure the speed of data transfer on a network?', 'Bits per second (bps)', ['Hertz', 'Pixels', 'Watts'], 'Network speed is given in bps, kbps, Mbps or Gbps.'),
(OS, 'hardware', 1, 'A monitor and a printer are examples of:', 'Output devices', ['Input devices', 'Storage devices', 'Processing devices'], 'They show or print the results of processing.'),
]

out = []
for i, (subject, topic, diff, stem, right, wrong, why) in enumerate(Q):
    assert len(wrong) == 3 and right not in wrong, stem
    pos = i % 4
    opts = wrong[:pos] + [right] + wrong[pos:]
    out.append({
        'subject': subject, 'topic': topic, 'stem_en': stem,
        'options': [{'key': k, 'en': o} for k, o in zip('ABCD', opts)],
        'correct': 'ABCD'[pos], 'explanation_en': why, 'marks': 1, 'negative_marks': 0, 'difficulty': diff,
    })

HERE = os.path.dirname(os.path.abspath(__file__))
TITLE = f'Computer Hardware - Practice Set 3 (All Topics) - {len(out)} Questions'
json.dump({'format': 'copa-iti-questions/v1', 'title': TITLE, 'track': 'trade', 'questions': out},
          open(os.path.join(HERE, 'computer-hardware-3.json'), 'w'), ensure_ascii=False, indent=1)

tpl = open(os.path.join(HERE, 'computer-hardware-2.sql')).read()
head, rest = tpl.split('$j$[', 1)
tail = rest.split(']$j$', 1)[1]
sql = (head + '$j$' + json.dumps(out, ensure_ascii=False) + '$j$' + tail)
sql = sql.replace('Computer Hardware - Practice Set 2 (Assembly, Troubleshooting, Devices) - 102 Questions', TITLE)
sql = sql.replace('computer-hardware-2', 'computer-hardware-3')
assert '$j$' not in json.dumps(out) and 'Set 2' not in sql
open(os.path.join(HERE, 'computer-hardware-3.sql'), 'w').write(sql)
print(len(out), TITLE)
