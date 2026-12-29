// Data and logic behind seven more hardware note tools: storage, power (SMPS and UPS), safety, lab tools (with a
// multimeter), preventive maintenance (with a backup planner), laptops and mobiles, and network hardware (with a
// MAC address reader). Facts follow the matching notes in content/notes/computer-hardware-*.md.

export type HwDrill = { prompt: string; options: string[]; answer: string; why: string };
export type HwOrder = { title: string; hint: string; steps: { label: string; note: string }[] };
export type FactCard = { name: string; facts: [string, string][] };

// ---------- Storage ----------
export const STORAGE_ITEMS: HwDrill[] = [
  { prompt: 'Stores data as magnetised spots on spinning platters.', options: ['HDD', 'SSD', 'Blu-ray', 'Pen drive'], answer: 'HDD', why: 'A hard disk is magnetic: platters spin at 5400 or 7200 rpm under a read/write head.' },
  { prompt: 'No moving parts; uses PCIe lanes for several GB/s.', options: ['NVMe SSD', 'SATA SSD', 'HDD', 'DVD'], answer: 'NVMe SSD', why: 'NVMe SSDs use PCIe lanes. A SATA SSD stops at about 600 MB/s.' },
  { prompt: 'Read in order only: cheap long-term backup.', options: ['Magnetic tape', 'SSD', 'HDD', 'RAM'], answer: 'Magnetic tape', why: 'Tape is sequential access; disks and SSDs are direct (random) access.' },
  { prompt: 'A small slot form factor that can be SATA or NVMe.', options: ['M.2', 'IDE', 'mSATA', 'SO-DIMM'], answer: 'M.2', why: 'M.2 is a size and slot, not a speed: the drive in it may be SATA or NVMe.' },
  { prompt: 'NAND flash cell that stores 3 bits; common in consumer SSDs.', options: ['SLC', 'MLC', 'TLC', 'QLC'], answer: 'TLC', why: 'SLC 1 bit, MLC 2, TLC 3, QLC 4. More bits per cell = cheaper, slower, shorter life.' },
  { prompt: 'Blue-violet laser at 405 nm.', options: ['CD', 'DVD', 'Blu-ray', 'Floppy'], answer: 'Blu-ray', why: 'Shorter wavelength → smaller pits → more data: Blu-ray holds 25 GB per layer.' },
  { prompt: 'File system that cannot hold a single file over 4 GB.', options: ['FAT32', 'NTFS', 'exFAT', 'ext4'], answer: 'FAT32', why: 'FAT32 has a 4 GB per-file limit; exFAT removes it for pen drives; NTFS is the Windows default.' },
  { prompt: 'Two disks hold the same data, so one can fail safely.', options: ['RAID 0', 'RAID 1', 'RAID 5', 'JBOD'], answer: 'RAID 1', why: 'RAID 1 is mirroring (safety). RAID 0 is striping (speed, no safety). RAID 5 adds parity.' },
  { prompt: 'Only HDDs need this; SSDs should not get it.', options: ['Defragmentation', 'TRIM', 'Formatting', 'Partitioning'], answer: 'Defragmentation', why: 'Defrag gathers scattered file parts on a spinning disk. SSDs read every block equally fast and use TRIM instead.' },
  { prompt: 'Seek time + rotational latency.', options: ['Access time', 'Transfer rate', 'Spindle speed', 'Cylinder'], answer: 'Access time', why: 'Seek moves the head to the track; latency waits for the sector to come round. Together: access time.' },
];

export const STORAGE_COMPARE: FactCard[] = [
  { name: 'HDD', facts: [['How', 'Magnetic platters, moving head'], ['Speed', 'About 100–200 MB/s; 5400/7200 rpm'], ['Size', '3.5-inch desktop, 2.5-inch laptop'], ['Good', 'Cheapest per GB, large'], ['Bad', 'Slow, noisy, hurt by shocks'], ['Link', 'SATA (old: IDE/PATA 40-pin)']] },
  { name: 'SATA SSD', facts: [['How', 'NAND flash, no moving parts'], ['Speed', 'Up to about 600 MB/s'], ['Size', '2.5-inch or M.2'], ['Good', 'Fast start-up, silent, shock-proof'], ['Bad', 'Costlier per GB, limited write cycles'], ['Link', 'SATA']] },
  { name: 'NVMe SSD', facts: [['How', 'NAND flash on PCIe lanes'], ['Speed', 'Several GB/s'], ['Size', 'M.2 (usually)'], ['Good', 'Fastest storage in a PC'], ['Bad', 'Costliest; can run hot'], ['Link', 'PCIe']] },
  { name: 'Optical', facts: [['How', 'Laser reads pits and lands'], ['Speed', 'Slow'], ['Size', 'CD 700 MB, DVD 4.7 GB, Blu-ray 25 GB'], ['Good', 'Cheap discs, read-only copies'], ['Bad', 'Small, scratches, fading out'], ['Link', 'SATA drive']] },
  { name: 'Pen drive', facts: [['How', 'NAND flash'], ['Speed', 'Depends on USB version'], ['Size', 'Pocket-size'], ['Good', 'Portable, plug and play'], ['Bad', 'Easy to lose; malware carrier'], ['Link', 'USB (often exFAT or FAT32)']] },
];

export const CAPACITY_ORDER: HwOrder = {
  title: 'Tap from smallest to largest capacity',
  hint: 'Shorter laser wavelength packs more data.',
  steps: [
    { label: 'Floppy disk', note: '1.44 MB (3.5-inch)' },
    { label: 'CD', note: '700 MB, infrared laser 780 nm' },
    { label: 'DVD (single layer)', note: '4.7 GB, red laser 650 nm' },
    { label: 'DVD (dual layer)', note: '8.5 GB' },
    { label: 'Blu-ray (single layer)', note: '25 GB, blue-violet laser 405 nm' },
    { label: 'Blu-ray (dual layer)', note: '50 GB' },
  ],
};

// ---------- Power: SMPS and UPS ----------
const VOLTS = ['+12 V', '+5 V', '+3.3 V', 'Ground'];
export const WIRE_ITEMS: HwDrill[] = [
  { prompt: 'Yellow wire.', options: VOLTS, answer: '+12 V', why: 'Yellow = +12 V: CPU (through the 4/8-pin EPS), graphics card, fans and drive motors.' },
  { prompt: 'Red wire.', options: VOLTS, answer: '+5 V', why: 'Red = +5 V: USB, older chips and drives.' },
  { prompt: 'Orange wire.', options: VOLTS, answer: '+3.3 V', why: 'Orange = +3.3 V: RAM, chipset and M.2.' },
  { prompt: 'Black wire.', options: VOLTS, answer: 'Ground', why: 'Black = ground, the return path for every voltage.' },
  { prompt: 'The green wire, joined to black in the paper-clip test.', options: ['PS_ON', 'Power Good', '+5 V standby', '−12 V'], answer: 'PS_ON', why: 'Green = PS_ON: shorting it to ground turns the SMPS on, so its fan spins on the bench.' },
  { prompt: 'Grey wire.', options: ['PS_ON', 'Power Good', '+5 V standby', '−12 V'], answer: 'Power Good', why: 'Grey = Power Good: tells the motherboard the voltages are stable.' },
  { prompt: 'Purple wire.', options: ['PS_ON', 'Power Good', '+5 V standby', '−12 V'], answer: '+5 V standby', why: 'Purple = +5 V standby: keeps wake-up features alive while the PC is "off".' },
  { prompt: 'Main motherboard power connector.', options: ['24-pin ATX', '8-pin EPS', '15-pin SATA', '4-pin Molex'], answer: '24-pin ATX', why: '24-pin ATX powers the board (older boards: 20-pin). The 4/8-pin EPS powers the CPU.' },
  { prompt: 'Power for SSDs, hard disks and DVD drives today.', options: ['24-pin ATX', '6-pin PCIe', '15-pin SATA', '8-pin EPS'], answer: '15-pin SATA', why: 'SATA power is the flat 15-pin plug. Molex (4-pin) fed old drives.' },
];

export const POWER_ITEMS: HwDrill[] = [
  { prompt: 'AC → DC → AC all the time, with zero switch-over: for servers and hospitals.', options: ['Online UPS', 'Offline UPS', 'Line-interactive UPS', 'Inverter'], answer: 'Online UPS', why: 'An online (double-conversion) UPS always runs from its inverter, so there is no transfer time.' },
  { prompt: 'Mains goes straight to the PC; the inverter starts only when power fails.', options: ['Online UPS', 'Offline UPS', 'Line-interactive UPS', 'CVT'], answer: 'Offline UPS', why: 'An offline (standby) UPS switches over in a few milliseconds: the transfer time.' },
  { prompt: 'Like offline, plus AVR for low or high voltage.', options: ['Online UPS', 'Offline UPS', 'Line-interactive UPS', 'Surge protector'], answer: 'Line-interactive UPS', why: 'Line-interactive adds automatic voltage regulation (AVR).' },
  { prompt: 'Blocks sudden voltage spikes from lightning or switching.', options: ['Spike buster', 'Stabiliser', 'UPS', 'SMPS'], answer: 'Spike buster', why: 'A surge protector (spike buster) blocks spikes; it gives no backup.' },
  { prompt: 'Voltage drops low for a while.', options: ['Blackout', 'Brownout', 'Spike', 'Noise'], answer: 'Brownout', why: 'A brownout (sag) is low voltage; a blackout is total loss; a spike is sudden high voltage.' },
  { prompt: 'Turns 230 V AC into the +12, +5 and +3.3 V DC inside the cabinet.', options: ['SMPS', 'UPS', 'Stabiliser', 'CVT'], answer: 'SMPS', why: 'SMPS = Switched Mode Power Supply: small, light and efficient because it switches very fast.' },
  { prompt: 'A 600 VA UPS with power factor 0.6 gives about…', options: ['360 W', '600 W', '1000 W', '60 W'], answer: '360 W', why: 'Watts = VA × power factor = 600 × 0.6 = 360 W.' },
  { prompt: 'Efficiency ratings such as Bronze, Gold and Platinum.', options: ['80 PLUS', 'ATX', 'VA', 'AVR'], answer: '80 PLUS', why: '80 PLUS ratings show how efficiently an SMPS turns AC into DC.' },
];

export type Load = { name: string; watts: number; warn?: string };
export const UPS_LOADS: Load[] = [
  { name: 'Desktop PC', watts: 250 },
  { name: 'LED monitor', watts: 30 },
  { name: 'Laptop charger', watts: 65 },
  { name: 'Inkjet printer', watts: 30 },
  { name: 'Wi-Fi router', watts: 15 },
  { name: 'Switch (8-port)', watts: 10 },
  { name: 'Laser printer', watts: 500, warn: 'Not counted: a laser printer\u2019s heater draws a big surge, so plug it into the wall, not a UPS.' },
];
export const UPS_SIZES = [600, 800, 1000, 1500, 2000, 3000];
export const POWER_FACTOR = 0.6;

export function upsSize(watts: number): { va: number; pick: number | null; pickWatts: number | null } {
  const va = Math.ceil(watts / POWER_FACTOR);
  const pick = UPS_SIZES.find((s) => s >= va) ?? null;
  return { va, pick, pickWatts: pick === null ? null : Math.round(pick * POWER_FACTOR) };
}

// ---------- Safety, first aid and e-waste ----------
const FIRE = ['Water', 'Foam', 'CO₂', 'Wet chemical'];
export const FIRE_ITEMS: HwDrill[] = [
  { prompt: 'A burning computer still plugged in (live electrical equipment).', options: FIRE, answer: 'CO₂', why: 'CO₂ or dry powder for electrical fires; never water or foam, which conduct electricity.' },
  { prompt: 'Paper and cardboard boxes (Class A).', options: FIRE, answer: 'Water', why: 'Class A (ordinary solids) can take water, foam or ABC powder.' },
  { prompt: 'Spilled petrol or oil (Class B).', options: ['Water', 'Foam', 'Wet chemical', 'Sand only'], answer: 'Foam', why: 'Class B liquids: foam, CO₂ or dry powder. Water spreads burning oil.' },
  { prompt: 'A pan of cooking oil (Class K / F).', options: FIRE, answer: 'Wet chemical', why: 'Cooking-oil fires need a wet chemical extinguisher.' },
  { prompt: 'Order of using an extinguisher.', options: ['Pull, Aim, Squeeze, Sweep', 'Aim, Pull, Sweep, Squeeze', 'Squeeze, Pull, Aim, Sweep', 'Pull, Sweep, Aim, Squeeze'], answer: 'Pull, Aim, Squeeze, Sweep', why: 'PASS: Pull the pin, Aim at the base of the fire, Squeeze the handle, Sweep side to side.' },
  { prompt: 'The fire service number in India.', options: ['100', '101', '108', '112'], answer: '101', why: 'Fire 101, ambulance 108, police 100; 112 is the national emergency number.' },
];

export const SAFE_ITEMS: HwDrill[] = [
  { prompt: 'Why wear an anti-static wrist strap?', options: ['To protect parts from static', 'To protect you from mains shock', 'To keep hands clean', 'To earth the SMPS'], answer: 'To protect parts from static', why: 'A static spark of a few thousand volts can kill chips without you feeling it (ESD). Clip the strap to bare metal.' },
  { prompt: 'Opening an SMPS to look for a fault.', options: ['Never: capacitors hold charge', 'Fine once unplugged', 'Fine with a wrist strap', 'Fine with dry hands'], answer: 'Never: capacitors hold charge', why: 'SMPS and CRT capacitors hold dangerous charge long after unplugging.' },
  { prompt: 'Burn from a hot soldering iron.', options: ['Cool under running water 10–20 min', 'Put ice on it', 'Apply toothpaste', 'Apply butter'], answer: 'Cool under running water 10–20 min', why: 'Cool with running water for 10–20 minutes; no ice, butter or toothpaste; cover with a clean cloth.' },
  { prompt: 'CPR ratio of compressions to rescue breaths.', options: ['30 : 2', '15 : 2', '5 : 1', '10 : 1'], answer: '30 : 2', why: '30 chest compressions to 2 rescue breaths, about 100–120 compressions a minute.' },
  { prompt: 'Every 20 minutes, look 20 feet away for 20 seconds.', options: ['20-20-20 rule', '3-2-1 rule', 'PASS', 'RSI'], answer: '20-20-20 rule', why: 'The 20-20-20 rule rests the eyes and helps prevent computer vision syndrome.' },
  { prompt: 'Toxic metal in old CRT glass and solder.', options: ['Lead', 'Gold', 'Copper', 'Silver'], answer: 'Lead', why: 'Lead (CRT glass, solder), mercury (old screens, lamps) and cadmium (batteries) make e-waste toxic.' },
  { prompt: 'Makers must collect back and recycle their products.', options: ['EPR', 'CPCB', 'RoHS', 'ESD'], answer: 'EPR', why: 'EPR = Extended Producer Responsibility, under the E-Waste (Management) Rules, 2022.' },
  { prompt: 'The right way to get rid of old lab PCs.', options: ['Authorised recycler', 'Burn them', 'Household rubbish', 'Bury them'], answer: 'Authorised recycler', why: 'Never burn or dump e-waste; give it to an authorised recycler, after wiping the data.' },
];

export const SHOCK_ORDER: HwOrder = {
  title: 'Someone has an electric shock: tap the steps in order',
  hint: 'Your own safety comes first.',
  steps: [
    { label: 'Do not touch them', note: 'While they touch the live wire, you would be shocked too' },
    { label: 'Switch off the supply', note: 'Or push them away with a dry wooden stick' },
    { label: 'Check breathing', note: 'Look, listen and feel' },
    { label: 'Start CPR if needed', note: '30 compressions : 2 breaths' },
    { label: 'Call 108', note: 'Ambulance (112 national emergency)' },
  ],
};

// ---------- Lab tools and the multimeter ----------
export const TOOL_ITEMS: HwDrill[] = [
  { prompt: 'Fixes RJ-45 plugs on a network cable.', options: ['Crimping tool', 'Punch-down tool', 'Tone generator', 'Nut driver'], answer: 'Crimping tool', why: 'A crimping tool presses the RJ-45 pins onto the wires.' },
  { prompt: 'Presses wires into a patch panel or keystone jack.', options: ['Crimping tool', 'Punch-down tool', 'Wire stripper', 'Tweezers'], answer: 'Punch-down tool', why: 'A punch-down tool seats and trims wires in patch panels and wall jacks.' },
  { prompt: 'Traces one cable through a wall or a bundle.', options: ['Tone generator and probe', 'Loopback plug', 'POST card', 'PSU tester'], answer: 'Tone generator and probe', why: 'The "fox and hound": the generator puts a tone on the cable and the probe finds it.' },
  { prompt: 'Shows codes when a PC will not start.', options: ['POST card', 'Multimeter', 'Cable tester', 'Thermal camera'], answer: 'POST card', why: 'A POST (diagnostic) card shows the POST code where start-up stopped.' },
  { prompt: 'Tests a port by sending its output back to its input.', options: ['Loopback plug', 'Tone probe', 'Crimper', 'PSU tester'], answer: 'Loopback plug', why: 'A loopback plug lets a network or serial port test itself.' },
  { prompt: 'Grabs a screw dropped inside the cabinet.', options: ['Part retriever', 'Spudger', 'Nut driver', 'Flat screwdriver'], answer: 'Part retriever', why: 'The 3-prong part retriever picks up screws from tight places.' },
  { prompt: 'Opens a laptop or phone case without scratches.', options: ['Spudger', 'Flat screwdriver', 'Needle-nose pliers', 'Wire cutter'], answer: 'Spudger', why: 'A spudger (plastic pry tool) will not scratch or short anything.' },
  { prompt: 'Removes solder from a joint.', options: ['Desoldering pump', 'Flux', 'Soldering iron', 'Tweezers'], answer: 'Desoldering pump', why: 'A desoldering pump (or wick) sucks melted solder away.' },
  { prompt: 'Checks the 8 wires of a LAN cable with lights 1–8.', options: ['LAN cable tester', 'Multimeter', 'Wi-Fi analyser', 'POST card'], answer: 'LAN cable tester', why: 'A LAN cable tester lights each wire in turn on both ends.' },
  { prompt: 'Quickly checks the SMPS output voltages.', options: ['PSU tester', 'Loopback plug', 'Tone probe', 'Crimper'], answer: 'PSU tester', why: 'A PSU tester plugs into the SMPS connectors and shows each voltage.' },
];

export const METER_MODES = ['DC volts (V⎓)', 'AC volts (V~)', 'Continuity / Ω', 'Current (A)'] as const;
export type MeterMode = (typeof METER_MODES)[number];
export const METER_TARGETS = ['SMPS yellow and black wires, PC on', 'Wall socket (mains)', 'One wire of a LAN cable, end to end', 'A fuse taken out of the circuit', 'CMOS battery (CR2032)'] as const;
export type MeterTarget = (typeof METER_TARGETS)[number];
export type MeterReading = { display: string; ok: boolean | 'danger'; says: string };

// What the meter shows for each dial setting and probe position.
export function meterRead(mode: MeterMode, target: MeterTarget): MeterReading {
  const t = METER_TARGETS.indexOf(target);
  if (mode === 'DC volts (V⎓)') return [
    { display: '12.08 V', ok: true, says: 'Right setting: PC supplies are DC. Yellow should read about +12 V.' },
    { display: '0.0 V', ok: false, says: 'Mains is AC, so the DC setting shows nothing useful. Turn the dial to V~.' },
    { display: '0.00 V', ok: false, says: 'A loose cable has no voltage on it. To check the wire, use continuity with no power.' },
    { display: '0.00 V', ok: false, says: 'A fuse out of the circuit has no voltage. Check it with continuity.' },
    { display: '3.02 V', ok: true, says: 'Right setting: a battery is DC. A fresh CR2032 reads about 3 V; a much lower reading means replace it.' },
  ][t] as MeterReading;
  if (mode === 'AC volts (V~)') return [
    { display: '0.0 V', ok: false, says: 'The SMPS outputs DC, so the AC setting reads nothing. Use V⎓.' },
    { display: '231 V', ok: true, says: 'Right setting: Indian mains is about 230 V AC, 50 Hz. Keep fingers behind the probe guards.' },
    { display: '0.0 V', ok: false, says: 'No supply on a loose cable. Use continuity.' },
    { display: '0.0 V', ok: false, says: 'No supply on a loose fuse. Use continuity.' },
    { display: '0.0 V', ok: false, says: 'A battery gives DC, not AC. Use V⎓.' },
  ][t] as MeterReading;
  if (mode === 'Continuity / Ω') return [
    { display: '—', ok: 'danger', says: 'Never measure resistance or continuity on a powered circuit: it gives false readings and can damage the meter. Switch off first.' },
    { display: '—', ok: 'danger', says: 'Dangerous: never use resistance or continuity on live mains.' },
    { display: '0.3 Ω  beep', ok: true, says: 'Right setting, power off: the beep means the wire is unbroken. No beep (OL) means a break.' },
    { display: 'OL', ok: true, says: 'Right setting: OL (open, no beep) means the fuse is blown. A good fuse beeps.' },
    { display: '—', ok: false, says: 'Resistance tells you nothing about a battery\u2019s charge. Measure its DC volts.' },
  ][t] as MeterReading;
  return [
    { display: '—', ok: 'danger', says: 'Probes in the A socket across a supply make a short circuit: the meter fuse blows or worse. Current is measured in series, never across.' },
    { display: '—', ok: 'danger', says: 'Very dangerous: the A setting across mains is a dead short. Current is measured in series, never across.' },
    { display: '0.00 A', ok: false, says: 'No supply, so no current flows. Use continuity.' },
    { display: '0.00 A', ok: false, says: 'No supply, so no current flows. Use continuity.' },
    { display: '—', ok: 'danger', says: 'Across a battery the A setting shorts it. Current is measured in series, never across.' },
  ][t] as MeterReading;
}

// ---------- Preventive maintenance and backups ----------
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export type BackupType = 'Full' | 'Incremental' | 'Differential';
export type BackupNight = { day: string; kind: 'Full' | 'Incremental' | 'Differential'; copies: string; needed: boolean };

// Backups run each night; the disk fails during the day `failDay` (1 = Monday … 6 = Saturday).
// Full: a full copy every night. Incremental and differential: a full copy on Sunday night, then the named type.
export function backupPlan(type: BackupType, failDay: number): BackupNight[] {
  const nights = DAYS.slice(0, failDay);
  return nights.map((day, i) => {
    const kind = type === 'Full' || i === 0 ? 'Full' : type;
    const copies = kind === 'Full' ? 'everything'
      : kind === 'Incremental' ? `changes since ${DAYS[i - 1]}\u2019s backup`
      : `all changes since Sunday\u2019s full`;
    const last = i === nights.length - 1;
    const needed = type === 'Full' ? last : type === 'Incremental' ? true : i === 0 || last;
    return { day, kind, copies, needed };
  });
}

export const MAINT_ITEMS: HwDrill[] = [
  { prompt: 'Shut down properly and keep the antivirus on.', options: ['Daily', 'Weekly', 'Monthly', 'Yearly'], answer: 'Daily', why: 'Daily: proper shut-down, save work, antivirus on.' },
  { prompt: 'Full antivirus scan and back up your work.', options: ['Daily', 'Weekly', 'Monthly', 'Yearly'], answer: 'Weekly', why: 'Weekly: antivirus scan, empty temporary files, back up work.' },
  { prompt: 'Install updates and run Disk Cleanup.', options: ['Daily', 'Weekly', 'Monthly', 'Yearly'], answer: 'Monthly', why: 'Monthly: updates, Disk Cleanup, check disk health.' },
  { prompt: 'Check the thermal paste; replace weak UPS batteries.', options: ['Daily', 'Weekly', 'Monthly', 'Yearly'], answer: 'Yearly', why: 'Yearly: thermal paste check; UPS batteries often need replacing every 2–3 years.' },
  { prompt: 'Clean a monitor screen.', options: ['Microfibre cloth, slightly damp', 'Spray cleaner on the screen', 'Ammonia glass cleaner', 'Paper towel, dry'], answer: 'Microfibre cloth, slightly damp', why: 'A lint-free microfibre cloth, slightly damp; never spray liquid directly on the screen; no ammonia.' },
  { prompt: 'Clean dust from inside the cabinet.', options: ['Compressed air, unplugged', 'Household vacuum cleaner', 'Wet cloth, running', 'Water spray'], answer: 'Compressed air, unplugged', why: 'Use compressed air or a blower with the power unplugged, holding fans still. A household vacuum builds static.' },
  { prompt: 'Clean the gold contacts of a RAM stick.', options: ['Isopropyl alcohol or a pencil eraser', 'Water', 'Sandpaper', 'Household cleaner'], answer: 'Isopropyl alcohol or a pencil eraser', why: 'Isopropyl alcohol (IPA) or an eraser cleans contacts safely.' },
  { prompt: 'Repair damaged Windows system files.', options: ['sfc /scannow', 'chkdsk C: /f', 'defrag', 'Disk Cleanup'], answer: 'sfc /scannow', why: 'sfc /scannow repairs system files; chkdsk checks the disk for errors.' },
  { prompt: '3 copies of data, on 2 media, 1 off-site.', options: ['3-2-1 rule', '20-20-20 rule', 'PASS', 'RAID 1'], answer: '3-2-1 rule', why: 'The 3-2-1 backup rule survives a failed disk, a failed medium and a fire at the site.' },
  { prompt: 'Repair after a failure, not before.', options: ['Corrective maintenance', 'Preventive maintenance', 'Backup', 'Defragmentation'], answer: 'Corrective maintenance', why: 'Preventive is planned before a fault; corrective (breakdown) is repair after one.' },
];

// ---------- Laptops and mobiles ----------
export const LAPTOP_ITEMS: HwDrill[] = [
  { prompt: 'SO-DIMM memory.', options: ['Laptop', 'Desktop'], answer: 'Laptop', why: 'Laptops use small SO-DIMM sticks (or soldered RAM); desktops use full-size DIMMs.' },
  { prompt: 'The SMPS sits inside the cabinet.', options: ['Laptop', 'Desktop'], answer: 'Desktop', why: 'A desktop has an SMPS inside; a laptop\u2019s adapter (charger) turns AC into DC outside.' },
  { prompt: 'CPU often soldered to the board.', options: ['Laptop', 'Desktop'], answer: 'Laptop', why: 'Laptop parts are small and often soldered, so they are costlier to repair and upgrade.' },
  { prompt: '3.5-inch hard disks.', options: ['Laptop', 'Desktop'], answer: 'Desktop', why: 'Desktops take 3.5-inch drives; laptops use 2.5-inch or M.2.' },
  { prompt: 'Brightness, volume and Wi-Fi on the same keys using a modifier.', options: ['Fn key', 'Alt key', 'Ctrl key', 'Win key'], answer: 'Fn key', why: 'The Fn key gives the top-row keys their second jobs.' },
  { prompt: 'The battery in most laptops and phones.', options: ['Lithium-ion', 'Nickel-cadmium', 'Lead-acid', 'Alkaline'], answer: 'Lithium-ion', why: 'Li-ion or Li-Po. Old NiCd had a memory effect; lithium batteries do not.' },
  { prompt: 'A swollen laptop battery.', options: ['Stop using it and replace it', 'Keep charging to 100%', 'Press it flat', 'Cool it in a fridge'], answer: 'Stop using it and replace it', why: 'A swollen lithium battery is dangerous: it can catch fire.' },
  { prompt: 'CPU, GPU and modem on one chip in a phone.', options: ['SoC', 'BIOS', 'IMEI', 'NFC'], answer: 'SoC', why: 'SoC = System on a Chip, such as Snapdragon, Dimensity or Apple A series. Most use ARM (RISC).' },
  { prompt: 'The 15-digit number that identifies a phone (*#06#).', options: ['IMEI', 'SIM', 'MAC', 'IP'], answer: 'IMEI', why: 'IMEI identifies the handset; the SIM identifies you to the network.' },
  { prompt: 'Turns the phone screen off when you hold it to your ear.', options: ['Proximity sensor', 'Gyroscope', 'Accelerometer', 'Ambient light sensor'], answer: 'Proximity sensor', why: 'Proximity turns the screen off in calls. Accelerometer = tilt, gyroscope = rotation.' },
  { prompt: 'India\u2019s own satellite navigation system.', options: ['NavIC', 'GPS', 'GLONASS', 'Galileo'], answer: 'NavIC', why: 'NavIC (IRNSS) is India\u2019s system; GPS is the USA\u2019s.' },
  { prompt: 'Google\u2019s mobile OS, built on the Linux kernel.', options: ['Android', 'iOS', 'iPadOS', 'Windows'], answer: 'Android', why: 'Android (2008) uses the Linux kernel; iOS is Apple\u2019s (iPhone, 2007).' },
];

// ---------- Network hardware: MAC reader and crimping ----------
export type MacInfo = { mac: string; oui: string; nic: string; bits: string; kind: 'Broadcast' | 'Multicast' | 'Unicast'; admin: 'Burned in (globally unique)' | 'Locally set (by software)' | 'A group address, not one card\u2019s' };

// Reads 3C-52-82-1A-7F-09, 3c:52:82:1a:7f:09, 3c52.821a.7f09 or 3C52821A7F09.
export function readMac(input: string): MacInfo | { error: string } {
  const hex = input.trim().replace(/[\s:.-]/g, '').toUpperCase();
  if (!/^[0-9A-F]*$/.test(hex)) return { error: 'A MAC address uses only 0–9 and A–F (hexadecimal), with - or : between pairs.' };
  if (hex.length !== 12) return { error: `A MAC address has 12 hex digits (48 bits); this has ${hex.length}.` };
  const pairs = hex.match(/../g)!;
  const first = parseInt(pairs[0], 16);
  const kind = hex === 'FFFFFFFFFFFF' ? 'Broadcast' : first & 1 ? 'Multicast' : 'Unicast';
  return {
    mac: pairs.join('-'), oui: pairs.slice(0, 3).join('-'), nic: pairs.slice(3).join('-'),
    bits: first.toString(2).padStart(8, '0'), kind, admin: kind !== 'Unicast' ? 'A group address, not one card\u2019s' : first & 2 ? 'Locally set (by software)' : 'Burned in (globally unique)',
  };
}

export const CRIMP_ORDER: HwOrder = {
  title: 'Make a straight-through cable: tap the steps in order',
  hint: 'Measure twice, crimp once.',
  steps: [
    { label: 'Strip the outer jacket', note: 'About 2–3 cm, with the stripper, without nicking the wires' },
    { label: 'Untwist and straighten the pairs', note: 'Untwist only as much as needed' },
    { label: 'Arrange in T-568B order', note: 'White-orange, orange, white-green, blue, white-blue, green, white-brown, brown' },
    { label: 'Trim the ends level', note: 'About 1.2 cm left, all the same length' },
    { label: 'Push into the RJ-45 plug', note: 'Clip down; every wire to the front of the plug' },
    { label: 'Crimp', note: 'Squeeze the crimping tool firmly' },
    { label: 'Same order on the other end', note: 'B on both ends = straight-through' },
    { label: 'Test with a cable tester', note: 'Lights 1–8 must match on both ends' },
  ],
};

export const NETHW_ITEMS: HwDrill[] = [
  { prompt: 'How many bits is a MAC address?', options: ['32', '48', '64', '128'], answer: '48', why: '48 bits = 6 bytes, written as 12 hex digits. IPv4 is 32 bits, IPv6 128.' },
  { prompt: 'The first half of a MAC address identifies…', options: ['The maker (OUI)', 'The network', 'The country', 'The IP address'], answer: 'The maker (OUI)', why: 'The first 3 bytes are the OUI (maker); the last 3 are the card\u2019s own number.' },
  { prompt: 'PC to a switch.', options: ['Straight-through', 'Crossover', 'Rollover', 'Coaxial'], answer: 'Straight-through', why: 'Different devices use straight-through: the same standard on both ends.' },
  { prompt: 'Switch to switch, on old ports without Auto-MDIX.', options: ['Straight-through', 'Crossover', 'Rollover', 'Fibre'], answer: 'Crossover', why: 'Same devices use a crossover: A on one end, B on the other.' },
  { prompt: 'Sends power through the LAN cable to a camera or access point.', options: ['PoE', 'Auto-MDIX', 'NAT', 'VLAN'], answer: 'PoE', why: 'PoE = Power over Ethernet: one cable carries both data and power, so no socket is needed.' },
  { prompt: 'The fibre "modem" for FTTH broadband.', options: ['ONT / ONU', 'Hub', 'Bridge', 'Repeater'], answer: 'ONT / ONU', why: 'An ONT (ONU) turns the fibre signal into Ethernet at home.' },
  { prompt: 'A neat termination point for many cables in a rack.', options: ['Patch panel', 'Hub', 'Router', 'Modem'], answer: 'Patch panel', why: 'Cables are punched down into a patch panel, then short patch cords go to the switch.' },
  { prompt: 'Link light blinking on a NIC.', options: ['Data activity', 'No cable', 'Wrong IP', 'Faulty card'], answer: 'Data activity', why: 'Green = link; blinking = activity. No light = no physical connection.' },
];
