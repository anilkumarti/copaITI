// IP lab ({{tool:iplab}}): data and maths for the picture tools in the IP addressing note.
// No imports, so the tests can load this file directly.

// ---------- 1. Bit switches (one octet) ----------
export const PLACES = [128, 64, 32, 16, 8, 4, 2, 1] as const;
export const bitsOf = (n: number): boolean[] => PLACES.map((p) => (n & p) !== 0);
export const valueOf = (bits: boolean[]): number => bits.reduce((s, on, i) => s + (on ? PLACES[i] : 0), 0);
export type BitTarget = { n: number; why: string };
export const BIT_TARGETS: BitTarget[] = [
  { n: 192, why: '128 + 64. The first octet of every Class C address starts here.' },
  { n: 168, why: '128 + 32 + 8, as in the private range 192.168.x.x.' },
  { n: 10, why: '8 + 2, the private Class A range 10.x.x.x.' },
  { n: 255, why: 'All eight switches on: the biggest value one octet can hold.' },
  { n: 127, why: '64 + 32 + 16 + 8 + 4 + 2 + 1: the loopback range, so Class A stops at 126.' },
  { n: 224, why: '128 + 64 + 32: a /27 mask octet, and the start of Class D (multicast).' },
  { n: 172, why: '128 + 32 + 8 + 4, as in the private range 172.16–172.31.' },
  { n: 240, why: '128 + 64 + 32 + 16: a /28 mask octet, and the start of Class E.' },
];

// ---------- 2. Class strip (first octet) ----------
export type ClassName = 'A' | 'B' | 'C' | 'D' | 'E';
export type Band = { cls: ClassName; from: number; to: number; mask: string; prefix: string; use: string };
export const BANDS: Band[] = [
  { cls: 'A', from: 1, to: 126, mask: '255.0.0.0', prefix: '/8', use: 'Very large networks' },
  { cls: 'B', from: 128, to: 191, mask: '255.255.0.0', prefix: '/16', use: 'Medium networks' },
  { cls: 'C', from: 192, to: 223, mask: '255.255.255.0', prefix: '/24', use: 'Small networks' },
  { cls: 'D', from: 224, to: 239, mask: 'none', prefix: '', use: 'Multicast' },
  { cls: 'E', from: 240, to: 255, mask: 'none', prefix: '', use: 'Experimental / reserved' },
];
// First octets that belong to no class band.
export const GAPS = [{ at: 0, what: '0: "this network"' }, { at: 127, what: '127: loopback (127.0.0.1 = this computer)' }];
export const classOf = (ip: string): ClassName | null => {
  const a = Number(ip.split('.')[0]);
  return BANDS.find((b) => a >= b.from && a <= b.to)?.cls ?? null;
};
export const CLASS_QS = ['10.0.0.1', '172.32.1.1', '191.10.5.2', '192.168.1.10', '126.200.1.1', '128.0.0.5', '223.1.1.1', '224.0.0.5', '150.20.30.40', '200.100.50.25', '245.1.2.3', '100.64.1.1'];

// ---------- 3. Network | host split ----------
export type Split = { prefix: number; mask: number[]; hostBits: number; total: number; usable: number; block: number | null };
export function split(prefix: number): Split {
  const mask = [0, 1, 2, 3].map((i) => {
    const ones = Math.max(0, Math.min(8, prefix - i * 8));
    return 256 - 2 ** (8 - ones);
  });
  const hostBits = 32 - prefix;
  const total = 2 ** hostBits;
  const cut = mask.find((m) => m !== 0 && m !== 255);
  return { prefix, mask, hostBits, total, usable: prefix >= 31 ? (prefix === 31 ? 2 : 1) : total - 2, block: cut === undefined ? null : 256 - cut };
}
export const SPLIT_PRESETS = [8, 16, 24, 26, 27, 28, 30];

// ---------- 4. Subnet blocks (last octet) ----------
export type Block = { start: number; end: number };
export function blockOf(last: number, prefix: number): Block {
  const size = 2 ** (32 - prefix);
  const start = Math.floor(last / size) * size;
  return { start, end: start + size - 1 };
}
export const blocksFor = (prefix: number): Block[] => {
  const size = 2 ** (32 - prefix);
  return Array.from({ length: 256 / size }, (_, i) => ({ start: i * size, end: i * size + size - 1 }));
};
export type BlockTask = { ip: string; prefix: number };
export const BLOCK_TASKS: BlockTask[] = [
  { ip: '192.168.5.70', prefix: 26 },
  { ip: '10.1.1.130', prefix: 25 },
  { ip: '172.16.45.200', prefix: 27 },
  { ip: '192.168.10.100', prefix: 28 },
  { ip: '192.168.1.190', prefix: 26 },
  { ip: '10.0.0.45', prefix: 28 },
  { ip: '192.168.2.75', prefix: 27 },
  { ip: '172.16.0.9', prefix: 30 },
];
export function solveBlock(t: BlockTask) {
  const head = t.ip.split('.').slice(0, 3).join('.');
  const last = Number(t.ip.split('.')[3]);
  const b = blockOf(last, t.prefix);
  return { ...b, network: `${head}.${b.start}`, broadcast: `${head}.${b.end}`, first: `${head}.${b.start + 1}`, lastHost: `${head}.${b.end - 1}`, usable: b.end - b.start - 1 };
}

// ---------- 5. What is this address? ----------
export const MEANINGS = ['DHCP failed (APIPA)', 'Loopback', 'Private', 'Public', 'Multicast', 'Broadcast', 'Network address'] as const;
export type Meaning = (typeof MEANINGS)[number];
export type AddrTask = { ip: string; mask?: string; answer: Meaning; options: Meaning[]; why: string };
export const ADDR_TASKS: AddrTask[] = [
  { ip: '169.254.20.7', mask: '255.255.0.0', answer: 'DHCP failed (APIPA)', options: ['DHCP failed (APIPA)', 'Public', 'Loopback', 'Multicast'], why: '169.254.x.x is APIPA: the PC asked for an address, no DHCP server answered, so it gave itself one. Check the cable or the DHCP server.' },
  { ip: '127.0.0.1', mask: '255.0.0.0', answer: 'Loopback', options: ['Loopback', 'Private', 'Broadcast', 'DHCP failed (APIPA)'], why: '127.0.0.1 is loopback, "localhost": the computer talking to itself. Ping it to test your own network software.' },
  { ip: '192.168.1.25', mask: '255.255.255.0', answer: 'Private', options: ['Private', 'Public', 'Multicast', 'Network address'], why: '192.168.x.x is one of the three private ranges: used inside homes and offices, never on the internet.' },
  { ip: '172.20.4.9', mask: '255.255.0.0', answer: 'Private', options: ['Private', 'Public', 'Loopback', 'Multicast'], why: '172.16 to 172.31 is private, and 20 is inside it.' },
  { ip: '172.32.4.9', mask: '255.255.0.0', answer: 'Public', options: ['Public', 'Private', 'DHCP failed (APIPA)', 'Broadcast'], why: 'Trap: only 172.16 to 172.31 is private. 172.32 is outside it, so this is a public Class B address.' },
  { ip: '8.8.8.8', mask: '255.0.0.0', answer: 'Public', options: ['Public', 'Private', 'Loopback', 'Multicast'], why: '8.x.x.x is in no private range: it is public, unique on the whole internet (this one is a public DNS server).' },
  { ip: '10.0.0.5', mask: '255.0.0.0', answer: 'Private', options: ['Private', 'Public', 'Network address', 'Loopback'], why: '10.x.x.x is the private Class A range.' },
  { ip: '224.0.0.5', answer: 'Multicast', options: ['Multicast', 'Broadcast', 'Public', 'Private'], why: '224 to 239 is Class D: multicast, one sender to a chosen group. It is never given to a PC.' },
  { ip: '255.255.255.255', answer: 'Broadcast', options: ['Broadcast', 'Multicast', 'Network address', 'Loopback'], why: 'All 32 bits are 1: the limited broadcast to every host on the local network.' },
  { ip: '192.168.1.0', mask: '255.255.255.0', answer: 'Network address', options: ['Network address', 'Broadcast', 'Private', 'DHCP failed (APIPA)'], why: 'With a /24 mask the host part is .0: all host bits 0, so this names the network itself and cannot be given to a PC.' },
  { ip: '192.168.1.255', mask: '255.255.255.0', answer: 'Broadcast', options: ['Broadcast', 'Network address', 'Public', 'Multicast'], why: 'With a /24 mask the host part is .255: all host bits 1, the broadcast for 192.168.1.0. It cannot be given to a PC.' },
];

// ---------- 6. IPv6 squeeze ----------
export const V6_ADDRS = [
  '2001:0db8:0000:0000:0000:0000:0000:0001',
  '2001:0db8:0000:0000:0000:0000:0000:0005',
  'fe80:0000:0000:0000:0202:b3ff:fe1e:8329',
  '0000:0000:0000:0000:0000:0000:0000:0001',
  '2001:0db8:0000:0042:0000:0000:0000:00ff',
];
export const dropZeros = (groups: string[]) => groups.map((g) => g.replace(/^0+(?=.)/, ''));
/** The longest run of two or more all-zero groups (the first one on a tie), or null. */
export function zeroRun(groups: string[]): { start: number; len: number } | null {
  let best: { start: number; len: number } | null = null;
  for (let i = 0; i < groups.length;) {
    if (/^0+$/.test(groups[i])) {
      let j = i; while (j < groups.length && /^0+$/.test(groups[j])) j++;
      if (j - i >= 2 && (!best || j - i > best.len)) best = { start: i, len: j - i };
      i = j;
    } else i++;
  }
  return best;
}
export function shortV6(full: string): string {
  const g = dropZeros(full.split(':'));
  const r = zeroRun(g);
  if (!r) return g.join(':');
  return `${g.slice(0, r.start).join(':')}::${g.slice(r.start + r.len).join(':')}`;
}
