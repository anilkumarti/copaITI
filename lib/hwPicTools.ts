// Data behind the hardware picture tools: motherboard map, back panel, screens, bench build and memory pyramid.
// No imports, so the tests can run it directly. Facts follow the hardware notes (content/notes/computer-hardware-*.md).

// ---------- 1. Motherboard map ----------
// Boxes are in the drawing's own units (viewBox 0 0 300 360).
export type BoardPart = { id: string; name: string; icon: string; x: number; y: number; w: number; h: number; job: string; fact: string };
export const BOARD_PARTS: BoardPart[] = [
  { id: 'io', name: 'Back-panel ports (I/O)', icon: 'Motherboard', x: 8, y: 8, w: 52, h: 112, job: 'USB, network, audio and video sockets that show through the back of the case.', fact: 'An I/O shield, a thin metal plate, fills the gap round them.' },
  { id: 'vrm', name: 'Power stages (VRM)', icon: 'Chipset', x: 68, y: 8, w: 112, h: 22, job: 'Turn the 12 V from the SMPS into the about 1 V the CPU needs.', fact: 'They sit round the socket under small heat sinks.' },
  { id: 'eps', name: '8-pin CPU power (EPS)', icon: 'SMPS', x: 188, y: 8, w: 44, h: 20, job: 'Extra 12 V power just for the CPU, from the SMPS.', fact: 'Older boards have a 4-pin ATX12V plug here.' },
  { id: 'cpu', name: 'CPU socket', icon: 'CPU', x: 82, y: 40, w: 92, h: 88, job: 'Holds the processor (the CPU).', fact: 'ZIF (zero insertion force): match the golden triangle, drop it in, close the lever.' },
  { id: 'ram', name: 'RAM (DIMM) slots', icon: 'RAM', x: 186, y: 40, w: 52, h: 124, job: 'Hold the memory sticks.', fact: 'The notch is off-centre so a stick fits one way only; both clips must click.' },
  { id: 'atx', name: '24-pin ATX power', icon: 'SMPS', x: 248, y: 56, w: 30, h: 108, job: 'Main power for the motherboard from the SMPS.', fact: 'Older boards used 20 pins; the extra 4 pins can clip off.' },
  { id: 'pcie16', name: 'PCIe x16 slot', icon: 'Graphics card', x: 18, y: 142, w: 160, h: 14, job: 'The long slot for the graphics card.', fact: 'Replaced AGP. x16 means 16 lanes.' },
  { id: 'm2', name: 'M.2 slot', icon: 'M.2', x: 40, y: 172, w: 124, h: 14, job: 'Holds a gum-stick NVMe (or M.2 SATA) SSD, screwed flat to the board.', fact: 'M.2 is the shape of the slot; NVMe over PCIe is what makes it fast.' },
  { id: 'pcie1', name: 'PCIe x1 slot', icon: 'Sound card', x: 18, y: 202, w: 64, h: 12, job: 'A short slot for small cards: Wi-Fi, sound, an extra network card.', fact: 'A short card fits a longer PCIe slot too.' },
  { id: 'chipset', name: 'Chipset', icon: 'Chipset', x: 196, y: 196, w: 50, h: 50, job: 'Links the CPU to USB, SATA, audio and the slots.', fact: 'Today it is one chip; older boards had a northbridge and a southbridge.' },
  { id: 'sata', name: 'SATA ports', icon: 'SATA SSD', x: 258, y: 190, w: 30, h: 96, job: 'Data cables for hard disks, SATA SSDs and DVD drives.', fact: 'SATA replaced the wide 40-pin IDE (PATA) cable. The drive\'s power comes from the SMPS, not from here.' },
  { id: 'cmos', name: 'CMOS battery', icon: 'CMOS battery', x: 96, y: 228, w: 34, h: 34, job: 'A CR2032 coin cell that keeps the clock and BIOS settings when the PC is off.', fact: 'When it runs flat the date resets and you see "CMOS checksum error".' },
  { id: 'bios', name: 'BIOS / UEFI chip', icon: 'BIOS chip', x: 150, y: 268, w: 34, h: 22, job: 'Flash ROM that holds the firmware that runs the POST and starts the OS.', fact: 'Updating it is called flashing the BIOS.' },
  { id: 'fpanel', name: 'Front-panel header', icon: 'Motherboard', x: 196, y: 322, w: 86, h: 22, job: 'Pins for the case\'s power switch, reset switch and power and disk LEDs.', fact: 'Bottom right edge of the board; the labels are printed beside the pins.' },
];
export const BOARD_QS: { q: string; answer: string }[] = [
  { q: 'Where does the NVMe SSD go?', answer: 'm2' },
  { q: 'Tap the part that keeps the clock running when the PC is switched off.', answer: 'cmos' },
  { q: 'Where does the graphics card go?', answer: 'pcie16' },
  { q: 'Where do the SATA data cables plug in?', answer: 'sata' },
  { q: 'Tap where the main 24-pin cable from the SMPS goes.', answer: 'atx' },
  { q: 'Tap the extra power plug just for the CPU.', answer: 'eps' },
  { q: 'Tap the chip that holds the firmware the POST runs from.', answer: 'bios' },
  { q: 'Where do the case\'s power switch and LEDs connect?', answer: 'fpanel' },
  { q: 'Tap the part that links the CPU to USB, SATA and audio.', answer: 'chipset' },
  { q: 'Where do the memory sticks go?', answer: 'ram' },
  { q: 'Tap the slot for a small Wi-Fi or sound card.', answer: 'pcie1' },
  { q: 'Tap the ZIF socket.', answer: 'cpu' },
];

// ---------- 2. Back panel: plug it in ----------
export type SocketType = 'ps2k' | 'ps2m' | 'usb2' | 'usb3' | 'usbc' | 'vga' | 'dvi' | 'hdmi' | 'dp' | 'rj45' | 'linein' | 'lineout' | 'mic';
export const SOCKETS: { id: string; type: SocketType; name: string }[] = [
  { id: 'ps2k', type: 'ps2k', name: 'PS/2 keyboard (purple)' },
  { id: 'ps2m', type: 'ps2m', name: 'PS/2 mouse (green)' },
  { id: 'usb2a', type: 'usb2', name: 'USB 2.0 (black)' },
  { id: 'usb2b', type: 'usb2', name: 'USB 2.0 (black)' },
  { id: 'usb3a', type: 'usb3', name: 'USB 3.0 (blue)' },
  { id: 'usb3b', type: 'usb3', name: 'USB 3.0 (blue)' },
  { id: 'usbc', type: 'usbc', name: 'USB Type-C' },
  { id: 'vga', type: 'vga', name: 'VGA (blue, 15 pins)' },
  { id: 'dvi', type: 'dvi', name: 'DVI (white)' },
  { id: 'hdmi', type: 'hdmi', name: 'HDMI' },
  { id: 'dp', type: 'dp', name: 'DisplayPort' },
  { id: 'rj45', type: 'rj45', name: 'RJ-45 network' },
  { id: 'linein', type: 'linein', name: 'Line in (light blue)' },
  { id: 'lineout', type: 'lineout', name: 'Line out (lime green)' },
  { id: 'mic', type: 'mic', name: 'Microphone (pink)' },
];
export const PLUG_TASKS: { device: string; answer: SocketType[]; why: string }[] = [
  { device: 'An old keyboard with a round purple plug', answer: ['ps2k'], why: 'PS/2: purple is the keyboard, green is the mouse. Both are 6-pin mini-DIN.' },
  { device: 'An old mouse with a round green plug', answer: ['ps2m'], why: 'The green PS/2 socket is for the mouse.' },
  { device: 'A microphone', answer: ['mic'], why: 'Pink is the microphone input.' },
  { device: 'Speakers or headphones', answer: ['lineout'], why: 'Lime green is line out, for speakers and headphones.' },
  { device: 'Music coming in from a keyboard instrument or tape player', answer: ['linein'], why: 'Light blue is line in: sound coming into the PC.' },
  { device: 'An old projector with a blue 15-pin plug', answer: ['vga'], why: 'VGA is the blue D-sub with 15 pins in 3 rows. It carries analogue video only.' },
  { device: 'A monitor with a white plug of 24 pins and a flat blade', answer: ['dvi'], why: 'DVI is white and carries digital (DVI-D) or both (DVI-I) video, but no sound.' },
  { device: 'A TV: picture and sound on one cable', answer: ['hdmi'], why: 'HDMI carries digital video and audio together.' },
  { device: 'A gaming monitor whose plug has a latch and one corner cut off', answer: ['dp'], why: 'DisplayPort has one cut corner and a latch; it is common on PC monitors.' },
  { device: 'The network cable from the switch', answer: ['rj45'], why: 'RJ-45 takes the 8-wire twisted-pair Ethernet cable.' },
  { device: 'A fast external SSD that needs USB 3.0 speed', answer: ['usb3'], why: 'Blue USB sockets are USB 3.0 (5 Gbps); black ones are USB 2.0 (480 Mbps).' },
  { device: 'A basic USB mouse', answer: ['usb2', 'usb3'], why: 'Any USB-A socket works; a mouse is slow, so a black USB 2.0 socket leaves the blue ones free.' },
  { device: 'A phone cable with a small oval plug that fits either way up', answer: ['usbc'], why: 'USB Type-C is reversible.' },
];

// ---------- 3. Spot it on screen ----------
export type HwPart = { id: string; label?: string; value: string; kind?: 'text' | 'radio' | 'on' | 'button' | 'lock' | 'warn' | 'meter' | 'line' };
export type HwScreen = { id: string; title: string; rows: HwPart[][]; asks: { q: string; answer: string; why: string }[] };
export const HW_SCREENS: HwScreen[] = [
  { id: 'bios-boot', title: 'BIOS setup · Boot', rows: [
    [{ id: 'boot1', label: 'Boot option #1', value: 'USB: SanDisk pen drive' }],
    [{ id: 'boot2', label: 'Boot option #2', value: 'Windows Boot Manager (SSD)' }],
    [{ id: 'fast', label: 'Fast Boot', value: 'Enabled' }, { id: 'secure', label: 'Secure Boot', value: 'Enabled' }]],
    asks: [
      { q: 'Tap the setting that makes this PC start from the pen drive.', answer: 'boot1', why: 'The boot order decides which drive is tried first. To install Windows from a pen drive, the USB drive goes first.' },
      { q: 'An old pen drive with an unsigned OS will not start. Tap the setting that blocks it.', answer: 'secure', why: 'Secure Boot (a UEFI feature) only starts OS loaders with a trusted signature.' },
    ] },
  { id: 'bios-main', title: 'BIOS setup · Main and Advanced', rows: [
    [{ id: 'date', label: 'System date', value: '01/01/2010' }, { id: 'time', label: 'System time', value: '00:00:12' }],
    [{ id: 'sata', label: 'SATA mode', value: 'AHCI' }, { id: 'virt', label: 'Intel Virtualization (VT-x)', value: 'Disabled' }],
    [{ id: 'pwd', label: 'Supervisor password', value: 'Not installed' }]],
    asks: [
      { q: 'The date goes back to 2010 every time the PC is unplugged. Tap the value that keeps resetting.', answer: 'date', why: 'A flat CMOS battery (CR2032) cannot keep the clock running, so the date and settings reset.' },
      { q: 'You want to run virtual machines. Tap the setting to turn on.', answer: 'virt', why: 'VT-x (AMD-V on AMD) must be enabled in the BIOS for virtual machines to run well.' },
      { q: 'Tap the setting that stops others changing the BIOS.', answer: 'pwd', why: 'A supervisor (setup) password protects the BIOS settings. Clearing CMOS, with the jumper or battery, removes it.' },
    ] },
  { id: 'post', title: 'Start-up screen (POST)', rows: [
    [{ id: 'ok', value: 'Memory test: 8192 MB OK', kind: 'line' }],
    [{ id: 'cmos', value: 'CMOS checksum error - Defaults loaded', kind: 'line' }],
    [{ id: 'f1', value: 'Press F1 to continue, DEL to enter SETUP', kind: 'line' }],
    [{ id: 'noboot', value: 'Reboot and select proper boot device', kind: 'line' }]],
    asks: [
      { q: 'Tap the message that points to a weak CMOS battery.', answer: 'cmos', why: 'The settings stored in CMOS were lost, so the BIOS loaded its defaults. Replace the CR2032 cell.' },
      { q: 'Tap the message that means no drive with an operating system was found.', answer: 'noboot', why: 'Check the boot order, the drive\'s data and power cables, and that the OS is installed.' },
      { q: 'Tap the line that shows the RAM passed the POST.', answer: 'ok', why: 'POST (power-on self-test) checks the RAM, CPU and keyboard before the OS loads. A RAM fault usually gives beeps instead.' },
    ] },
  { id: 'devmgr', title: 'Device Manager', rows: [
    [{ id: 'display', label: 'Display adapters', value: 'Intel UHD Graphics', kind: 'line' }],
    [{ id: 'eth', label: 'Other devices', value: 'Ethernet Controller', kind: 'warn' }],
    [{ id: 'disk', label: 'Disk drives', value: 'Samsung SSD 980', kind: 'line' }],
    [{ id: 'kbd', label: 'Keyboards', value: 'HID Keyboard Device', kind: 'line' }]],
    asks: [
      { q: 'After a fresh Windows install there is no internet. Tap the device whose driver is missing.', answer: 'eth', why: 'A yellow warning sign, under "Other devices", means Windows has no driver for it. Install the network driver.' },
    ] },
  { id: 'taskmgr', title: 'Task Manager · Performance', rows: [
    [{ id: 'cpu', label: 'CPU', value: '12%', kind: 'meter' }],
    [{ id: 'mem', label: 'Memory', value: '95%', kind: 'meter' }],
    [{ id: 'disk', label: 'Disk 0 (C:) SSD', value: '4%', kind: 'meter' }]],
    asks: [
      { q: 'The PC is slow with many tabs open. Tap the resource that is nearly full.', answer: 'mem', why: 'RAM is 95% used, so Windows swaps to the disk (virtual memory). More RAM, or fewer programs, fixes it.' },
    ] },
  { id: 'diskmgmt', title: 'Disk Management', rows: [
    [{ id: 'c', label: 'Disk 0', value: 'C:  237 GB NTFS  Healthy' }],
    [{ id: 'unalloc', label: 'Disk 1', value: '931 GB  Unallocated' }]],
    asks: [
      { q: 'You fitted a new 1 TB hard disk but it is not in File Explorer. Tap the space you must partition and format.', answer: 'unalloc', why: 'A new disk shows as unallocated. Make a partition, format it (NTFS) and give it a drive letter.' },
    ] },
  { id: 'about', title: 'Settings · System · About', rows: [
    [{ id: 'cpu', label: 'Processor', value: 'Intel Core i5-12400  2.50 GHz' }],
    [{ id: 'ram', label: 'Installed RAM', value: '8.00 GB' }],
    [{ id: 'type', label: 'System type', value: '64-bit operating system, x64-based processor' }]],
    asks: [
      { q: 'Tap the line that tells you how much memory is fitted.', answer: 'ram', why: 'Installed RAM shows the memory Windows found. A 32-bit Windows could use only about 4 GB of it.' },
      { q: 'Can this PC run 64-bit software? Tap the line that tells you.', answer: 'type', why: 'System type shows a 64-bit OS on an x64 processor, so 64-bit programs run.' },
      { q: 'Tap the line that shows the clock speed.', answer: 'cpu', why: '2.50 GHz is the base clock: 2.5 billion cycles a second.' },
    ] },
];

// ---------- 4. Build it on the bench ----------
// One reason per step of ASSEMBLY_ORDER (lib/hwTools.ts), shown when the step is tapped too early. Same order, same count.
export const BENCH_LATER: string[] = [
  'The SMPS goes in first, while the case is empty and easy to reach.',
  'The CPU goes in once the SMPS is fitted, with the board still on the bench: it is easier outside the case.',
  'Paste and cooler go on only after the CPU is in its socket.',
  'RAM goes in after the cooler, so a big cooler does not block the slots.',
  'The I/O shield and standoffs go into the case just before the board.',
  'The board is mounted only once its CPU, cooler and RAM are fitted and the standoffs are in.',
  'Drives go in once the board is mounted, so their cables can reach it.',
  'The graphics card goes into the PCIe slot after the board is screwed down.',
  'Power cables come near the end, once every part they feed is in place.',
  'The tiny front-panel pins are easier once the big cables are in.',
  'Close the case and check the BIOS only when everything is connected.',
  'The OS goes on last, once the BIOS sees the CPU, RAM and drives. Then the chipset driver first.',
];

// ---------- 5. Memory pyramid ----------
// Same six levels, in the same order, as MEMORY_ORDER (lib/hwTools.ts).
export type Level = { label: string; speed: string; size: string; volatile: boolean; where: string };
export const PYRAMID: Level[] = [
  { label: 'Registers', speed: 'Fastest: one CPU cycle', size: 'A few hundred bytes', volatile: true, where: 'Inside the CPU core' },
  { label: 'Cache', speed: 'A few cycles (L1) to tens (L3)', size: 'KB (L1) to tens of MB (L3)', volatile: true, where: 'On the CPU chip, made of SRAM' },
  { label: 'RAM', speed: 'About 100 times slower than cache', size: '4 to 64 GB', volatile: true, where: 'DIMM sticks on the motherboard (DRAM)' },
  { label: 'SSD', speed: 'Much slower than RAM; no moving parts', size: '256 GB to 4 TB', volatile: false, where: 'M.2 slot or SATA port' },
  { label: 'Hard disk', speed: 'Slower: the head must move and the platter spin', size: '1 to 20 TB', volatile: false, where: 'SATA port, 3.5-inch bay' },
  { label: 'Optical disc / tape', speed: 'Slowest', size: 'Huge on tape; cheapest per byte', volatile: false, where: 'Drive or tape library, for backups and archives' },
];
/** Pairs for the "which is faster?" round: every level against the next-but-one, and neighbours. */
export function fasterPairs(): { a: string; b: string; answer: string }[] {
  const out: { a: string; b: string; answer: string }[] = [];
  for (let i = 0; i < PYRAMID.length - 1; i++) {
    out.push({ a: PYRAMID[i + 1].label, b: PYRAMID[i].label, answer: PYRAMID[i].label });
    if (i + 2 < PYRAMID.length) out.push({ a: PYRAMID[i].label, b: PYRAMID[i + 2].label, answer: PYRAMID[i].label });
  }
  return out;
}
