// Fact cards for things that have no picture in the Visulator: the Ethernet standards, the rollover cable,
// USB versions, eSATA, the card reader, file systems, MBR/GPT partition tables, RAID, NAS and SAN. Tapping one in a note opens it.

export type Tech = {
  name: string; full?: string; what: string;
  facts: [label: string, value: string][];
  exam: string[]; confuse?: string;
  // Other spellings in the notes, matched exactly.
  also?: string[];
  // In text that has one of these, the name means something else (the CPU's "MDR / MBR" is the Memory Buffer Register).
  notWith?: string[];
};

const eth = (name: string, speed: string, medium: string, reach: string, what: string, exam: string[], also: string[] = [], confuse?: string): Tech => ({
  name, what, facts: [['Speed', speed], ['Cable', medium], ['Longest run', reach]], exam, also, confuse,
});

export const TECH: Tech[] = [
  eth('10BASE-T', '10 Mbps', 'Twisted pair (Cat 3 or better), RJ-45', '100 m', 'The first common Ethernet on twisted-pair cable, used with hubs.',
    ['10 = 10 Mbps, BASE = baseband, T = twisted pair.', 'Star topology around a hub or switch.'], ['10Base-T', '10BaseT']),
  eth('100BASE-TX', '100 Mbps', 'Twisted pair, Cat 5 or better, RJ-45', '100 m', 'Fast Ethernet: 100 Mbps over two pairs of a Cat 5 cable.',
    ['Called Fast Ethernet.', 'Uses 2 of the 4 pairs.'], ['100Base-TX', '100BaseTX']),
  eth('1000BASE-T', '1 Gbps', 'Twisted pair, Cat 5e or better, RJ-45', '100 m', 'Gigabit Ethernet over ordinary copper cable; the usual office and home LAN today.',
    ['Called Gigabit Ethernet.', 'Uses all 4 pairs; needs at least Cat 5e.'], ['1000Base-T']),
  eth('1000BASE-SX', '1 Gbps', 'Multimode optical fibre', 'About 550 m', 'Gigabit Ethernet over multimode fibre with short-wavelength light, for inside a building.',
    ['S = short wavelength (850 nm).', 'Multimode: shorter runs, cheaper.'], ['1000Base-SX'], '1000BASE-LX uses long-wavelength light and can run on single-mode fibre for up to about 5 km.'),
  eth('1000BASE-LX', '1 Gbps', 'Single-mode (or multimode) optical fibre', 'About 5 km on single-mode', 'Gigabit Ethernet over fibre with long-wavelength light, for longer runs between buildings.',
    ['L = long wavelength (1310 nm).'], ['1000Base-LX'], '1000BASE-SX is short-wavelength, multimode, about 550 m.'),
  eth('10GBASE-T', '10 Gbps', 'Twisted pair, Cat 6a (or Cat 6 up to 55 m), RJ-45', '100 m on Cat 6a', '10 Gigabit Ethernet over copper cable.',
    ['Needs Cat 6a for the full 100 m.'], ['10GBase-T']),
  eth('10GBASE-SR', '10 Gbps', 'Multimode optical fibre', 'Up to about 300–400 m', '10 Gigabit Ethernet over multimode fibre, used inside data centres.',
    ['S = short range.'], ['10GBase-SR']),
  eth('10GBASE-LR', '10 Gbps', 'Single-mode optical fibre', 'About 10 km', '10 Gigabit Ethernet over single-mode fibre for long links.',
    ['L = long range.'], ['10GBase-LR']),
  {
    name: 'Rollover cable', what: 'A console cable: the wire order at one end is the reverse of the other (pin 1 ↔ 8, 2 ↔ 7…).',
    facts: [['Also called', 'Console cable, Cisco cable'], ['Joins', 'A PC\'s serial or USB port to a router\'s or switch\'s console port'], ['Connector', 'RJ-45 at the device end; DB-9 or USB at the PC end']],
    exam: ['Used to set up (configure) a router or switch for the first time.', 'It does not carry network traffic.'],
    confuse: 'Straight-through joins unlike devices (PC to switch); crossover joins like devices (PC to PC).',
    also: ['Rollover (console)', 'Rollover (console) cable', 'rollover cable', 'Rollover cable', 'Rollover'],
  },
  {
    name: 'USB 1.1', what: 'The early USB version, for keyboards, mice and other slow devices.',
    facts: [['Speed', '12 Mbps (Full Speed); 1.5 Mbps Low Speed'], ['Year', '1998']],
    exam: ['USB 1.1: 12 Mbps. USB 2.0: 480 Mbps. USB 3.0: 5 Gbps.'],
  },
  {
    name: 'USB4', what: 'The newest USB, built on Thunderbolt 3, and only on the Type-C connector.',
    facts: [['Speed', '40 Gbps (USB4 version 2.0: 80 Gbps)'], ['Connector', 'USB Type-C only'], ['Year', '2019']],
    exam: ['USB4 always uses Type-C.', 'It can carry data, video and power on one cable.'],
    confuse: 'Type-C is the shape of the plug; USB4 is the speed standard.',
  },
  {
    name: 'eSATA', full: 'External Serial ATA', what: 'A SATA port on the outside of the PC for fast external hard disks.',
    facts: [['Speed', '3 Gbps (6 Gbps on newer ports)'], ['Power', 'Carries no power (eSATAp, "Power over eSATA", adds it)']],
    exam: ['External version of SATA.', 'Now mostly replaced by USB 3 and Thunderbolt.'],
  },
  {
    name: 'Card reader slot', what: 'A slot that reads memory cards such as SD, microSD and CF.',
    facts: [['Cards', 'SD, microSD (with an adapter), CF, Memory Stick'], ['Shows as', 'A removable drive in File Explorer']],
    exam: ['SD capacities: SD up to 2 GB, SDHC up to 32 GB, SDXC up to 2 TB.'],
    also: ['Card reader', 'card reader'],
  },
  // File systems
  {
    name: 'FAT32', full: 'File Allocation Table, 32-bit', what: 'An old, simple file system that almost every device can read: PCs, Macs, TVs, cameras, car stereos.',
    facts: [['Largest file', 'Just under 4 GB'], ['Volume', 'Up to 2 TB (Windows\' own format tool stops at 32 GB)'], ['Came with', 'Windows 95 OSR2 (1996)']],
    exam: ['A 4 GB or bigger file will not copy to a FAT32 drive, even with free space.', 'No file permissions, no encryption, no journaling.'],
    confuse: 'exFAT has no 4 GB limit; NTFS adds permissions and encryption.',
  },
  {
    name: 'FAT16', full: 'File Allocation Table, 16-bit', what: 'The older FAT used by MS-DOS and early Windows, for small disks.',
    facts: [['Volume', 'Up to 2 GB (4 GB on Windows NT)'], ['Largest file', '2 GB'], ['Used by', 'MS-DOS, Windows 3.x and 95']],
    exam: ['FAT12 (floppies) → FAT16 → FAT32: the number is the size of each table entry in bits.'],
  },
  {
    name: 'NTFS', full: 'New Technology File System', what: 'The standard file system for Windows system drives.',
    facts: [['Came with', 'Windows NT 3.1 (1993)'], ['Largest file', 'Many terabytes (no 4 GB limit)'], ['Adds', 'Permissions, encryption (EFS), compression, disk quotas, journaling']],
    exam: ['Default for the Windows C: drive.', 'Share and NTFS permissions both apply; the stricter one wins.', 'macOS can read NTFS but not write to it without extra software.'],
    confuse: 'FAT32 works everywhere but has the 4 GB file limit and no permissions.',
  },
  {
    name: 'exFAT', full: 'Extended File Allocation Table', what: 'A light file system from Microsoft for pen drives and memory cards.',
    facts: [['Came in', '2006'], ['Largest file', 'No 4 GB limit'], ['Works on', 'Windows and macOS (read and write)']],
    exam: ['The usual choice for big pen drives and SDXC cards.', 'No permissions or journaling, like FAT32.'],
    confuse: 'FAT32 has the 4 GB file limit; NTFS is for the Windows system drive.',
  },
  {
    name: 'ext4', full: 'Fourth extended file system', what: 'The usual file system for Linux disks.',
    facts: [['Came in', '2008 (after ext2 and ext3)'], ['Largest file', '16 TB'], ['Adds', 'Journaling, permissions']],
    exam: ['ext4 = Linux; NTFS = Windows; APFS = macOS.', 'Windows cannot open ext4 without extra software.'],
  },
  {
    name: 'XFS', what: 'A fast journaling file system for Linux, good with very large files.',
    facts: [['Made by', 'Silicon Graphics (1993)'], ['Default in', 'Red Hat Enterprise Linux 7 and later']],
    exam: ['Linux file systems: ext4, XFS, Btrfs.'],
  },
  {
    name: 'APFS', full: 'Apple File System', what: 'The file system of today\'s Macs, iPhones and iPads, made for SSDs.',
    facts: [['Came in', '2017 (macOS High Sierra, iOS 10.3)'], ['Replaced', 'HFS+'], ['Adds', 'Built-in encryption, snapshots, fast file copies']],
    exam: ['APFS = Apple, macOS.'],
  },
  {
    name: 'HFS+', full: 'Hierarchical File System Plus', what: 'The older Mac file system, also called Mac OS Extended.',
    facts: [['Came in', '1998 (Mac OS 8.1)'], ['Replaced by', 'APFS (2017)']],
    exam: ['HFS+ = old Mac; APFS = new Mac.'],
  },
  // Partition tables
  {
    name: 'MBR', full: 'Master Boot Record', what: 'The first sector of a disk: it holds the boot loader and the old-style partition table.',
    facts: [['Disk size', 'Up to 2 TB'], ['Partitions', '4 primary, or 3 primary + 1 extended (with logical drives)'], ['Boots with', 'Legacy BIOS'], ['Size', '512 bytes (one sector)']],
    exam: ['MBR: 2 TB, 4 primary partitions.', 'The active partition is the one the BIOS boots from.'],
    confuse: 'GPT handles much larger disks and 128 partitions, and goes with UEFI.',
    also: ['Master Boot Record'], notWith: ['MDR', 'Buffer Register'],
  },
  {
    name: 'GPT', full: 'GUID Partition Table', what: 'The newer partition table, part of the UEFI standard.',
    facts: [['Disk size', 'Far beyond 2 TB (up to about 9.4 ZB)'], ['Partitions', '128 in Windows'], ['Boots with', 'UEFI'], ['Safety', 'Keeps a backup copy of the table at the end of the disk']],
    exam: ['GPT + UEFI is needed to boot Windows from a disk over 2 TB.', 'GUID = Globally Unique Identifier.'],
    confuse: 'MBR: 2 TB, 4 primary partitions, legacy BIOS.',
    also: ['GUID Partition Table'],
  },
  // Disks together
  {
    name: 'RAID', full: 'Redundant Array of Independent Disks', what: 'Several disks working as one, for more speed, more safety, or both.',
    facts: [['RAID 0', 'Striping: fastest, no safety; at least 2 disks'], ['RAID 1', 'Mirroring: exact copy; at least 2 disks, half the space usable'], ['RAID 5', 'Striping with parity: survives 1 failed disk; at least 3 disks'], ['RAID 10', 'Mirror + stripe: at least 4 disks']],
    exam: ['RAID 0 = zero safety.', 'RAID 1 = mirror.', 'RAID 5 needs at least 3 disks.'],
    confuse: 'RAID is not a backup: a deleted file is deleted on every disk.',
    also: ['RAID 0', 'RAID 1', 'RAID 5', 'RAID 10'],
  },
  {
    name: 'NAS', full: 'Network Attached Storage', what: 'A box of disks on the LAN that works as a file server for everyone on the network.',
    facts: [['Connects by', 'Ethernet (the ordinary LAN)'], ['Shares', 'Files and folders (SMB, NFS)']],
    exam: ['NAS = file storage on the LAN, for homes and offices.'],
    confuse: 'A SAN is a separate fast network that gives servers disk space at block level, in data centres.',
  },
  {
    name: 'SAN', full: 'Storage Area Network', what: 'A separate high-speed network that joins servers to shared storage, mostly in data centres.',
    facts: [['Runs on', 'Fibre Channel or iSCSI'], ['Gives', 'Block-level disk space: servers see it as their own disk']],
    exam: ['SAN = Storage Area Network, for data centres.'],
    confuse: 'A NAS shares files over the ordinary LAN.',
  },
];

const BY_NAME = new Map(TECH.flatMap((t) => [t.name, ...(t.also ?? [])].map((n) => [n.toLowerCase(), t] as const)));

// A table cell that is one of these ("1000BASE-SX / LX" counts as 1000BASE-SX).
export function techCell(cell: string): Tech | undefined {
  const main = cell.replace(/<small>[^<]*<\/small>/g, '').replace(/\*\*|`/g, '').trim();
  const exact = BY_NAME.get(main.toLowerCase());
  // A list ("FAT32 (…), NTFS (…), exFAT…") is not one card: its names link one by one in the text.
  if (exact || main.length > 40 || /[,;]/.test(main)) return exact;
  return BY_NAME.get(main.replace(/\s*[/(].*$/, '').trim().toLowerCase());
}

// In text, these names as written (case matters: "SAN" and "NAS" in capitals only), but not bare "Rollover" or "card reader".
const TEXT = TECH.flatMap((t) => [t.name, ...(t.also ?? [])]).filter((n) => !/^(Rollover|Card reader|card reader|Rollover \(console\))$/.test(n))
  .sort((a, b) => b.length - a.length);
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const TEXT_RE = new RegExp(`(?<![\\w.-])(${TEXT.map(esc).join('|')})(?![\\w-])`, 'g');

export type TechPart = string | { text: string; t: Tech };
export function techSplit(text: string, seen: Set<string>): TechPart[] {
  const out: TechPart[] = [];
  let last = 0;
  for (const m of text.matchAll(TEXT_RE)) {
    const t = BY_NAME.get(m[0].toLowerCase());
    if (!t || seen.has(`tech:${t.name}`) || t.notWith?.some((w) => text.includes(w))) continue;
    seen.add(`tech:${t.name}`);
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push({ text: m[0], t });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
