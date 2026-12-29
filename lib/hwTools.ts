// Data and helpers for the interactive tools in the hardware notes ({{tool:name}} lines).
// Facts match the notes in content/notes/computer-hardware-*.md; tests/hwTools.test.mjs checks them.

// ---------- Step-by-step walkthroughs ----------
// Like the network walkthroughs, but each step lists its own tags. from === to means the work happens inside one part.
export type HwStep = { from: number; to: number; title: string; tags: string[]; says: string[]; why: string; tip?: string };
export type HwWalk = { title: string; places: string[]; modes: { label: string; steps: HwStep[] }[] };

const power: HwStep = { from: 0, to: 1, title: 'Power on', tags: ['SMPS', 'Power Good', '+12 V, +5 V, +3.3 V'],
  says: ['Power button: the board asks the SMPS to start', 'SMPS: voltages are steady (Power Good signal)', 'CPU is let out of reset'],
  why: 'The power button only signals the motherboard. The SMPS turns AC mains into low DC voltages, and the CPU waits until they are steady.',
  tip: 'No lights and no fans at all? Check power first: socket, cable, SMPS switch, SMPS itself.' };
const firmware: HwStep = { from: 1, to: 2, title: 'Run the firmware', tags: ['BIOS / UEFI', 'Flash ROM (EEPROM)'],
  says: ['CPU: where do I start?', '< The first instructions, from the firmware chip'],
  why: 'RAM is empty at power on and the disk is not set up yet, so the first code comes from firmware in a flash ROM chip on the motherboard. It keeps its code without power.',
  tip: 'Firmware = software kept in ROM. Makers: AMI, Award, Phoenix.' };
const post: HwStep = { from: 2, to: 1, title: 'POST: check the hardware', tags: ['POST', 'Beep codes'],
  says: ['Test the CPU, RAM, graphics and keyboard', 'One short beep: all good', 'Long repeated beeps: RAM problem'],
  why: 'The Power On Self Test makes sure the basic parts work before loading any OS. A fault is reported by beep codes or a message on screen.',
  tip: 'One long and two or three short beeps usually means a graphics problem.' };
const cmos: HwStep = { from: 2, to: 1, title: 'Load the saved settings', tags: ['CMOS', 'CR2032, 3 V'],
  says: ['Read date, time and boot order from CMOS', 'Setup key shown: press Del or F2'],
  why: 'The settings live in a small CMOS memory kept alive by a coin cell. If the date resets every start, that battery is weak.',
  tip: 'Clearing CMOS (jumper or battery out) resets settings and a forgotten BIOS password.' };
const loader = (mbr: boolean): HwStep => ({ from: 3, to: 1, title: 'Start the operating system', tags: ['Boot loader', 'Kernel', 'Drivers'],
  says: [mbr ? 'Boot code in the MBR loads the boot loader' : 'Windows Boot Manager loads', 'Load the OS kernel from disk into RAM', 'Kernel starts drivers and services', 'Login screen'],
  why: 'The firmware hands over and the operating system takes charge. From now on the OS, not the BIOS, talks to the hardware through drivers.',
  tip: 'Firmware → POST → boot device → boot loader → kernel → login.' });

export const BOOT: HwWalk = {
  title: 'What happens when you press the power button',
  places: ['SMPS', 'CPU', 'BIOS / UEFI chip', 'Boot drive'],
  modes: [
    { label: 'UEFI', steps: [power, firmware, post, cmos,
      { from: 2, to: 3, title: 'Find a boot device', tags: ['Boot order', 'GPT disk', 'EFI partition'],
        says: ['Boot order: USB, then SSD, then network', 'USB: nothing bootable', 'SSD: GPT disk with an EFI System Partition'],
        why: 'UEFI reads the boot order and looks for a boot loader file in the EFI System Partition of a GPT disk. F12, F11 or Esc opens a one-time boot menu.',
        tip: 'GPT: very large disks, up to 128 partitions.' },
      { from: 3, to: 2, title: 'Secure Boot check', tags: ['Secure Boot', 'Signed boot loader'],
        says: ['Is this boot loader signed by a trusted key?', '< Yes: run it (no: stop)'],
        why: 'Secure Boot lets only signed boot loaders run, which stops boot-time malware. Windows 11 needs UEFI with Secure Boot and TPM 2.0.',
        tip: 'Legacy BIOS has no Secure Boot.' },
      loader(false)] },
    { label: 'Legacy BIOS', steps: [power, firmware, post, cmos,
      { from: 2, to: 3, title: 'Find a boot device', tags: ['Boot order', 'MBR disk'],
        says: ['Boot order: USB, then hard disk', 'Hard disk: read the first sector (MBR)'],
        why: 'The BIOS reads the Master Boot Record, the first sector of the disk, which holds the boot code and the partition table.',
        tip: 'MBR: disks up to 2 TB and 4 primary partitions.' },
      loader(true)] },
  ],
};

export const CPU_CYCLE: HwWalk = {
  title: 'How the computer works out 2 + 3',
  places: ['Keyboard', 'RAM', 'CPU', 'Monitor'],
  modes: [{ label: 'Machine cycle', steps: [
    { from: 0, to: 2, title: 'Input', tags: ['Input', 'Interrupt'],
      says: ['Keys pressed: 2, +, 3, Enter', 'Interrupt: CPU, read the keyboard'],
      why: 'The keyboard turns each key into a binary code and interrupts the CPU. The numbers and the program that adds them are kept in RAM.',
      tip: 'IPO cycle: Input → Process → Output (with Storage, IPOS).' },
    { from: 2, to: 1, title: 'Fetch', tags: ['Fetch', 'PC → MAR', 'MDR → IR'],
      says: ['PC holds the address of the next instruction; it goes into MAR', '< The instruction comes back into MDR, then IR'],
      why: 'The Program Counter says where the next instruction is. After the fetch, the PC moves on to the one after it.',
      tip: 'PC = address of the next instruction; IR = the instruction now.' },
    { from: 2, to: 2, title: 'Decode', tags: ['Decode', 'Control Unit'],
      says: ['IR: ADD the two numbers', 'CU: this is an add; send the numbers to the ALU'],
      why: 'The Control Unit works out what the instruction means and tells the other parts what to do. It does not calculate.',
      tip: 'CU directs; ALU calculates.' },
    { from: 2, to: 2, title: 'Execute', tags: ['Execute', 'ALU', 'Registers'],
      says: ['ALU: 2 + 3 = 5', 'Result in the accumulator'],
      why: 'The Arithmetic Logic Unit does arithmetic and comparisons. Registers, the fastest memory, hold the numbers while it works.',
      tip: 'ALU: + − × ÷ and compare (>, <, =).' },
    { from: 2, to: 1, title: 'Store', tags: ['Store', 'MAR, MDR'],
      says: ['Write 5 to memory'],
      why: 'The result is written back to a register or to RAM so later instructions can use it. Then the cycle starts again with the next fetch.',
      tip: 'Fetch → Decode → Execute → Store, billions of times a second (GHz).' },
    { from: 2, to: 3, title: 'Output', tags: ['Output', 'Graphics'],
      says: ['Show 5 on the screen'],
      why: 'The graphics circuit turns the result into pixels for the monitor. Output devices turn binary back into something people can see or hear.',
      tip: 'Clock speed in GHz = billions of cycles each second.' },
  ] }],
};

// ---------- Number systems ----------
export type Base = 2 | 8 | 10 | 16;
export const BASES: { base: Base; name: string }[] = [{ base: 2, name: 'Binary' }, { base: 8, name: 'Octal' }, { base: 10, name: 'Decimal' }, { base: 16, name: 'Hexadecimal' }];
const DIGITS = '0123456789ABCDEF';
export const MAX_NUMBER = 65535;

/** Reads a whole number written in the given base (up to 65535). */
export function parseBase(text: string, base: Base): number | { error: string } {
  const t = text.trim().toUpperCase().replace(/\s+/g, '');
  if (!t) return { error: 'Type a number.' };
  const allowed = DIGITS.slice(0, base);
  const bad = [...t].find((c) => !allowed.includes(c));
  if (bad) return { error: `“${bad}” is not a ${BASES.find((b) => b.base === base)!.name.toLowerCase()} digit (use ${base === 16 ? '0–9 and A–F' : `0–${base - 1}`}).` };
  const n = parseInt(t, base);
  if (n > MAX_NUMBER) return { error: `Keep it to ${MAX_NUMBER} or less (FFFF in hex).` };
  return n;
}

/** Repeated division: each row is [number, quotient, remainder digit]. Read the remainders from the bottom up. */
export function divisionSteps(n: number, base: Base): [number, number, string][] {
  const rows: [number, number, string][] = [];
  let x = n;
  do { rows.push([x, Math.floor(x / base), DIGITS[x % base]]); x = Math.floor(x / base); } while (x > 0);
  return rows;
}

/** Place values: each digit times its place value, for example 2F₁₆ = 2×16 + 15×1. */
export function placeValues(text: string, base: Base): { digit: string; value: number; place: number }[] {
  const t = text.trim().toUpperCase();
  return [...t].map((d, i) => ({ digit: d, value: DIGITS.indexOf(d), place: base ** (t.length - 1 - i) }));
}

/** Binary split into groups of 3 (octal) or 4 (hex) from the right, with each group's digit. */
export function binaryGroups(n: number, size: 3 | 4): { bits: string; digit: string }[] {
  let bin = n.toString(2);
  while (bin.length % size) bin = `0${bin}`;
  const out: { bits: string; digit: string }[] = [];
  for (let i = 0; i < bin.length; i += size) { const bits = bin.slice(i, i + size); out.push({ bits, digit: DIGITS[parseInt(bits, 2)] }); }
  return out;
}

// ---------- Put in order ----------
export type OrderTask = { title: string; hint: string; steps: { label: string; note: string }[] };
export const MEMORY_ORDER: OrderTask = {
  title: 'Tap from fastest to slowest',
  hint: 'Fastest is also smallest and costliest per byte.',
  steps: [
    { label: 'Registers', note: 'Inside the CPU; the fastest of all.' },
    { label: 'Cache', note: 'Between the registers and RAM (L1, L2, L3).' },
    { label: 'RAM', note: 'Main memory; the CPU reads it directly.' },
    { label: 'SSD', note: 'Flash storage; no moving parts.' },
    { label: 'Hard disk', note: 'Spinning platters and a moving head.' },
    { label: 'Optical disc / tape', note: 'Slowest, largest, cheapest per byte.' },
  ],
};
export const ASSEMBLY_ORDER: OrderTask = {
  title: 'Put the assembly steps in the usual order',
  hint: 'Work from the motherboard outward, and power and cables come near the end.',
  steps: [
    { label: 'Open the case and fit the SMPS', note: 'Fan facing a vent.' },
    { label: 'Fit the CPU in its socket', note: 'Match the golden triangle; ZIF socket, zero force.' },
    { label: 'Thermal paste and CPU cooler', note: 'Pea-sized dot; fan to CPU_FAN.' },
    { label: 'Fit the RAM', note: 'Match the notch; both clips click.' },
    { label: 'I/O shield and standoffs', note: 'Brass spacers where the board’s holes are.' },
    { label: 'Mount the motherboard', note: 'Screw it onto the standoffs.' },
    { label: 'Fit the drives', note: 'SATA data to the board, SATA power from the SMPS.' },
    { label: 'Fit the graphics card', note: 'PCIe x16 slot; PCIe power if needed.' },
    { label: 'Connect power cables', note: '24-pin ATX to the board, 4/8-pin EPS to the CPU.' },
    { label: 'Connect the front panel', note: 'Power switch, reset, LEDs, front USB and audio.' },
    { label: 'Tidy cables, close, check in BIOS', note: 'Del or F2: are the CPU, RAM and drives seen?' },
    { label: 'Install the OS, then drivers', note: 'Chipset driver first, then graphics, sound, LAN.' },
  ],
};

// ---------- Drills ----------
export type HwTask = { prompt: string; answer: string; options: string[]; why: string };

export const PART_TASKS: HwTask[] = [
  { prompt: 'Does arithmetic and comparisons (>, <, =).', answer: 'ALU', options: ['ALU', 'Control Unit', 'Cache', 'Register'], why: 'Arithmetic Logic Unit.' },
  { prompt: 'Reads and decodes instructions and tells the other parts what to do.', answer: 'Control Unit', options: ['ALU', 'Control Unit', 'Clock', 'RAM'], why: 'The CU directs; it does not calculate.' },
  { prompt: 'The fastest, smallest storage, inside the CPU.', answer: 'Register', options: ['Register', 'Cache', 'RAM', 'ROM'], why: 'Registers sit inside the CPU itself.' },
  { prompt: 'Holds the address of the next instruction.', answer: 'Program Counter', options: ['Program Counter', 'Instruction Register', 'Accumulator', 'MDR'], why: 'The PC; the IR holds the instruction being carried out now.' },
  { prompt: 'Fast memory between the registers and RAM.', answer: 'Cache', options: ['Cache', 'Virtual memory', 'ROM', 'Register'], why: 'L1, L2 and L3 cache.' },
  { prompt: 'Holds the programs and data in use now; loses them when power goes off.', answer: 'RAM', options: ['RAM', 'ROM', 'SSD', 'CMOS'], why: 'RAM is volatile main memory.' },
  { prompt: 'Keeps the firmware that starts the computer.', answer: 'ROM (BIOS chip)', options: ['ROM (BIOS chip)', 'RAM', 'Cache', 'Hard disk'], why: 'A flash ROM (EEPROM) chip on the motherboard.' },
  { prompt: 'Stores the BIOS settings such as date, time and boot order.', answer: 'CMOS', options: ['CMOS', 'ROM', 'Cache', 'Registers'], why: 'A small memory kept alive by the coin cell.' },
  { prompt: 'The coin cell that keeps the clock running while the PC is off.', answer: 'CMOS battery (CR2032)', options: ['CMOS battery (CR2032)', 'UPS battery', 'SMPS', 'Capacitor'], why: 'CR2032, 3 volts, lithium.' },
  { prompt: 'Turns AC mains into low DC voltages for the parts.', answer: 'SMPS', options: ['SMPS', 'UPS', 'Stabiliser', 'Inverter'], why: 'Switched Mode Power Supply: +12 V, +5 V, +3.3 V.' },
  { prompt: 'Keeps the computer running for a few minutes in a power cut.', answer: 'UPS', options: ['UPS', 'SMPS', 'CMOS battery', 'Surge protector'], why: 'Uninterruptible Power Supply.' },
  { prompt: 'Controls the flow of data between the CPU, memory and devices.', answer: 'Chipset', options: ['Chipset', 'BIOS', 'SMPS', 'Front panel'], why: 'Once northbridge and southbridge; now mostly one PCH.' },
  { prompt: 'Draws the picture for the monitor, with its own video memory.', answer: 'Graphics card (GPU)', options: ['Graphics card (GPU)', 'Sound card', 'NIC', 'Chipset'], why: 'It fits in the PCIe x16 slot.' },
  { prompt: 'Carries heat away from the CPU with metal fins.', answer: 'Heat sink', options: ['Heat sink', 'Thermal paste', 'SMPS fan', 'Standoff'], why: 'Usually with a fan on top (the cooler).' },
  { prompt: 'Fills the tiny air gaps between the CPU and its cooler.', answer: 'Thermal paste', options: ['Thermal paste', 'Heat sink', 'Standoff', 'Anti-static strap'], why: 'A pea-sized dot is enough.' },
];

export const PORT_TASKS: HwTask[] = [
  { prompt: 'Blue, 15 pins in 3 rows; analog video for old monitors and projectors.', answer: 'VGA', options: ['VGA', 'DVI', 'Serial (DB-9)', 'HDMI'], why: 'VGA is analog; the others here are digital or not video.' },
  { prompt: 'One cable for digital video and sound; TVs and projectors.', answer: 'HDMI', options: ['HDMI', 'VGA', 'DVI', 'USB-A'], why: 'High-Definition Multimedia Interface.' },
  { prompt: 'White port for digital video, with no sound.', answer: 'DVI', options: ['DVI', 'VGA', 'HDMI', 'DisplayPort'], why: 'Digital Visual Interface.' },
  { prompt: 'Digital video and sound for PC monitors with high refresh rates.', answer: 'DisplayPort', options: ['DisplayPort', 'VGA', 'DVI', 'PS/2'], why: 'Common on graphics cards and monitors.' },
  { prompt: 'Small and reversible; data, video and charging in one plug.', answer: 'USB Type-C', options: ['USB Type-C', 'USB Type-A', 'Micro-USB', 'USB Type-B'], why: 'USB-C, also used by Thunderbolt.' },
  { prompt: 'Flat rectangle on computers for pen drives and keyboards.', answer: 'USB Type-A', options: ['USB Type-A', 'USB Type-B', 'USB Type-C', 'Micro-USB'], why: 'Blue inside means USB 3.0 (5 Gbps).' },
  { prompt: 'Square-ish USB plug used by printers.', answer: 'USB Type-B', options: ['USB Type-B', 'USB Type-A', 'USB Type-C', 'RJ-45'], why: 'Type-B is the printer end of the cable.' },
  { prompt: '8 pins; the network (Ethernet) cable plugs in here.', answer: 'RJ-45', options: ['RJ-45', 'RJ-11', 'USB Type-A', 'SATA'], why: 'RJ-11 is the smaller telephone plug.' },
  { prompt: 'Telephone line or DSL modem; smaller than the LAN plug.', answer: 'RJ-11', options: ['RJ-11', 'RJ-45', 'PS/2', '3.5 mm jack'], why: '4 or 6 pins.' },
  { prompt: 'Round, 6 pins; purple for the keyboard and green for the mouse.', answer: 'PS/2', options: ['PS/2', 'USB Type-A', 'Serial (DB-9)', '3.5 mm jack'], why: 'Older than USB keyboards and mice.' },
  { prompt: 'Green for speakers, pink for the microphone, blue for line in.', answer: '3.5 mm audio jack', options: ['3.5 mm audio jack', 'PS/2', 'S/PDIF', 'HDMI'], why: 'The colour code is a common exam question.' },
  { prompt: '9-pin male D-shaped port for old modems (COM port).', answer: 'Serial (DB-9)', options: ['Serial (DB-9)', 'Parallel (DB-25)', 'VGA', 'PS/2'], why: 'Sends bits one after another.' },
  { prompt: '25-pin female D-shaped port for old printers (LPT).', answer: 'Parallel (DB-25)', options: ['Parallel (DB-25)', 'Serial (DB-9)', 'VGA', 'SATA'], why: 'Sends 8 bits side by side.' },
  { prompt: 'Thin L-shaped plug: 7-pin data for hard disks, SSDs and DVD drives.', answer: 'SATA', options: ['SATA', 'IDE (PATA)', 'M.2', 'USB Type-B'], why: 'SATA power uses a wider 15-pin plug.' },
  { prompt: 'Slot on the motherboard for a graphics card.', answer: 'PCIe x16', options: ['PCIe x16', 'PCIe x1', 'M.2', 'DIMM slot'], why: 'AGP was the older graphics slot.' },
];

export const FIX_TASKS: HwTask[] = [
  { prompt: 'The date and time go back every time the PC starts.', answer: 'Weak CMOS battery', options: ['Weak CMOS battery', 'Faulty RAM', 'Virus', 'Weak SMPS'], why: 'Replace the CR2032 coin cell.' },
  { prompt: 'Nothing at all: no lights, no fans.', answer: 'No power reaching the PC', options: ['No power reaching the PC', 'Faulty RAM', 'Wrong boot order', 'Driver problem'], why: 'Check the socket, cable, SMPS switch and the SMPS itself.' },
  { prompt: 'Long beeps repeat at start-up.', answer: 'RAM problem', options: ['RAM problem', 'Graphics problem', 'Keyboard missing', 'CMOS battery'], why: 'Reseat the RAM or try one stick at a time.' },
  { prompt: 'One long and two or three short beeps.', answer: 'Graphics card problem', options: ['Graphics card problem', 'RAM problem', 'Hard disk failing', 'Overheating'], why: 'Beep codes differ by maker; this is the usual one for graphics.' },
  { prompt: '“No boot device” or “Operating system not found”.', answer: 'Wrong boot order or drive not connected', options: ['Wrong boot order or drive not connected', 'Weak CMOS battery', 'Faulty monitor', 'DNS problem'], why: 'Check the boot order in BIOS and the SATA cables.' },
  { prompt: 'Shuts down by itself when busy; fans are loud.', answer: 'Overheating', options: ['Overheating', 'Weak CMOS battery', 'Driver problem', 'Wrong keyboard layout'], why: 'Clean dust; check fans and thermal paste.' },
  { prompt: 'A clicking noise comes from the hard disk.', answer: 'Hard disk failing', options: ['Hard disk failing', 'Loose RAM', 'SMPS fan', 'Virus'], why: 'Back up at once and replace the disk.' },
  { prompt: 'A device shows a yellow ! in Device Manager.', answer: 'Driver problem', options: ['Driver problem', 'Dead device', 'Virus', 'Low RAM'], why: 'Install or update the right driver.' },
  { prompt: 'Fans spin but there is no picture and no beep.', answer: 'RAM, graphics or monitor cable', options: ['RAM, graphics or monitor cable', 'Weak CMOS battery', 'DNS problem', 'Full hard disk'], why: 'Reseat the RAM; check the monitor cable and input.' },
  { prompt: 'The computer has become very slow over months.', answer: 'Too many start-up programs or a full disk', options: ['Too many start-up programs or a full disk', 'Weak CMOS battery', 'Wrong boot order', 'Bad monitor cable'], why: 'Task Manager → Startup; Disk Cleanup; scan for malware.' },
  { prompt: 'The IP address starts with 169.254.', answer: 'No address from DHCP', options: ['No address from DHCP', 'DNS problem', 'Virus', 'Wrong subnet mask typed'], why: 'APIPA: check the router and cable; ipconfig /renew.' },
  { prompt: 'Websites open by IP address but not by name.', answer: 'DNS problem', options: ['DNS problem', 'DHCP problem', 'Cable unplugged', 'Browser too old'], why: 'ipconfig /flushdns or try another DNS server.' },
  { prompt: 'Print jobs are stuck in the queue.', answer: 'Print spooler stuck', options: ['Print spooler stuck', 'Out of toner', 'Wrong driver', 'Monitor problem'], why: 'Restart the Print Spooler service and clear the queue.' },
  { prompt: 'Keys type the wrong symbols, such as " instead of @.', answer: 'Wrong keyboard layout', options: ['Wrong keyboard layout', 'Faulty keyboard', 'Virus', 'Num Lock off'], why: 'Check the language and keyboard layout settings.' },
];

export const IO_ITEMS: HwTask[] = ([
  ['Keyboard', 'Input', 'You type into the computer.'],
  ['Scanner', 'Input', 'It turns paper into an image file.'],
  ['Microphone', 'Input', 'It turns sound into data.'],
  ['MICR reader', 'Input', 'Banks read cheque numbers printed in magnetic ink.'],
  ['Barcode reader', 'Input', 'It reads the code on a product.'],
  ['Light pen', 'Input', 'You point at the screen with it.'],
  ['Webcam', 'Input', 'It sends pictures into the computer.'],
  ['Monitor', 'Output', 'It shows the result.'],
  ['Printer', 'Output', 'It puts the result on paper.'],
  ['Speakers', 'Output', 'They play sound from the computer.'],
  ['Plotter', 'Output', 'It draws large maps and plans.'],
  ['Projector', 'Output', 'It shows the screen on a wall.'],
  ['Touch screen', 'Both', 'You touch it (input) and it shows the picture (output).'],
  ['Headset with microphone', 'Both', 'The mic is input; the earphones are output.'],
  ['Modem', 'Both', 'It sends and receives data.'],
] as const).map(([prompt, answer, why]) => ({ prompt, answer, options: ['Input', 'Output', 'Both'], why }));

export const VOLATILE_ITEMS: HwTask[] = ([
  ['RAM', 'Volatile', 'Main memory loses its contents when power goes off.'],
  ['Cache', 'Volatile', 'Cache is fast SRAM; it is cleared at power off.'],
  ['Registers', 'Volatile', 'They hold values only while the CPU runs.'],
  ['ROM', 'Non-volatile', 'Read-only memory keeps its contents without power.'],
  ['Flash ROM with the BIOS', 'Non-volatile', 'The firmware stays without power and can be flashed.'],
  ['SSD', 'Non-volatile', 'Flash storage keeps files when off.'],
  ['Hard disk', 'Non-volatile', 'Magnetic storage keeps files when off.'],
  ['Pen drive', 'Non-volatile', 'Flash memory keeps data without power.'],
  ['DVD', 'Non-volatile', 'Optical discs keep data without power.'],
  ['DRAM', 'Volatile', 'Dynamic RAM must be refreshed and loses data without power.'],
] as const).map(([prompt, answer, why]) => ({ prompt, answer, options: ['Volatile', 'Non-volatile'], why }));
