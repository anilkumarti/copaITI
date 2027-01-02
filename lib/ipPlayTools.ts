// Subnet workshop ({{tool:ipplay}}): same network or not (the AND), fix a PC's settings, size a subnet,
// NAT sharing one public address, and a random subnet sprint. No imports, so the tests can load it directly.

const toInt = (ip: string) => ip.split('.').reduce((n, o) => n * 256 + Number(o), 0);
const toIp = (n: number) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');
const maskInt = (prefix: number) => (prefix === 0 ? 0 : 2 ** 32 - 2 ** (32 - prefix));
export const maskOf = (prefix: number) => toIp(maskInt(prefix));
export const netOf = (ip: string, prefix: number) => { const b = 2 ** (32 - prefix); return toIp(Math.floor(toInt(ip) / b) * b); };
export const broadcastOf = (ip: string, prefix: number) => { const b = 2 ** (32 - prefix); return toIp(Math.floor(toInt(ip) / b) * b + b - 1); };
export const isIp = (s: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(s) && s.split('.').every((o) => Number(o) <= 255);
export const isMask = (s: string) => isIp(s) && /^1*0*$/.test(toInt(s).toString(2).padStart(32, '0'));
export const prefixOfMask = (s: string) => toInt(s).toString(2).padStart(32, '0').indexOf('0') === -1 ? 32 : toInt(s).toString(2).padStart(32, '0').indexOf('0');
/** The octet (0-3) where the mask stops being 255: the one worth showing in binary. */
export const keyOctet = (prefix: number) => Math.min(3, Math.floor(prefix / 8) - (prefix % 8 === 0 ? 1 : 0));

// ---------- 1. Same network? ----------
export type PairTask = { a: string; b: string; prefix: number };
export const PAIR_TASKS: PairTask[] = [
  { a: '192.168.1.10', b: '192.168.1.200', prefix: 24 },
  { a: '192.168.1.10', b: '192.168.2.10', prefix: 24 },
  { a: '192.168.5.70', b: '192.168.5.100', prefix: 26 },
  { a: '192.168.5.70', b: '192.168.5.130', prefix: 26 },
  { a: '10.1.1.5', b: '10.200.3.4', prefix: 8 },
  { a: '172.16.45.200', b: '172.16.45.190', prefix: 27 },
  { a: '172.16.1.1', b: '172.16.200.9', prefix: 16 },
  { a: '192.168.10.100', b: '192.168.10.110', prefix: 28 },
  { a: '192.168.10.100', b: '192.168.10.115', prefix: 28 },
];
export const sameNet = (t: PairTask) => netOf(t.a, t.prefix) === netOf(t.b, t.prefix);

// ---------- 2. Fix the PC ----------
export type Field = 'ip' | 'mask' | 'gateway' | 'dns';
export type FixTask = { symptom: string; ip: string; mask: string; gateway: string; dns: string; bad: Field; why: string };
export const FIX_TASKS: FixTask[] = [
  { symptom: 'The PC can open other PCs in the office, but no website opens.', ip: '192.168.1.20', mask: '255.255.255.0', gateway: '192.168.2.1', dns: '192.168.1.1', bad: 'gateway', why: 'The gateway 192.168.2.1 is on a different network from 192.168.1.20/24. The default gateway must be the router on your own network, such as 192.168.1.1.' },
  { symptom: 'Windows will not accept these settings.', ip: '192.168.1.255', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.1', bad: 'ip', why: 'With a /24 mask, .255 is the broadcast address (all host bits 1). It cannot be given to a PC.' },
  { symptom: 'Windows will not accept these settings.', ip: '10.0.0.0', mask: '255.0.0.0', gateway: '10.0.0.1', dns: '10.0.0.1', bad: 'ip', why: 'With a /8 mask, 10.0.0.0 is the network address (all host bits 0). It names the network and cannot be given to a PC.' },
  { symptom: 'Windows says the subnet mask is not valid.', ip: '192.168.1.40', mask: '255.255.0.255', gateway: '192.168.1.1', dns: '192.168.1.1', bad: 'mask', why: 'A mask must have all its 1-bits first. 255.255.0.255 has a 0 octet before a 255, so it is not a mask. Use 255.255.255.0.' },
  { symptom: 'The PC was set to get an address automatically, but nothing works.', ip: '169.254.7.9', mask: '255.255.0.0', gateway: '(none)', dns: '(none)', bad: 'ip', why: '169.254.x.x is APIPA: no DHCP server answered, so the PC gave itself an address. Check the cable and the DHCP server (the router).' },
  { symptom: 'ping 8.8.8.8 works, but websites do not open by name.', ip: '192.168.1.30', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '(none)', bad: 'dns', why: 'Pinging an IP address works, so the address and gateway are fine. Names need a DNS server to turn them into IP addresses, and none is set.' },
  { symptom: 'Windows will not accept these settings.', ip: '192.168.1.300', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.1', bad: 'ip', why: 'Each octet is 8 bits, so it can only be 0 to 255. 300 is too big.' },
  { symptom: 'Windows warns: another device on this network is already using this IP address (it is the printer\'s).', ip: '192.168.1.50', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.1', bad: 'ip', why: 'An IP conflict: two devices cannot share one address on a network. Give the PC a free address, or let DHCP choose one.' },
  { symptom: 'The PC can reach the internet but not the printer at 192.168.1.130.', ip: '192.168.1.20', mask: '255.255.255.128', gateway: '192.168.1.1', dns: '192.168.1.1', bad: 'mask', why: 'With 255.255.255.128 (/25) the PC\'s network is .0 to .127, so .130 looks like another network. The office uses /24: 255.255.255.0.' },
];

// ---------- 3. Size it ----------
export const LADDER = [30, 29, 28, 27, 26, 25, 24].map((p) => ({ prefix: p, usable: 2 ** (32 - p) - 2 }));
export const smallestPrefix = (hosts: number) => {
  for (let p = 30; p >= 1; p--) if (2 ** (32 - p) - 2 >= hosts) return p;
  return 0;
};
export type SizeTask = { need: number; what: string };
export const SIZE_TASKS: SizeTask[] = [
  { need: 50, what: 'A computer lab with 50 PCs' },
  { need: 25, what: 'An office floor with 25 PCs' },
  { need: 10, what: 'A shop with 10 devices' },
  { need: 2, what: 'A link between two routers' },
  { need: 100, what: 'A school block with 100 devices' },
  { need: 200, what: 'A hostel with 200 phones and laptops' },
  { need: 5, what: 'A small cabin with 5 devices' },
  { need: 14, what: 'A training room with exactly 14 PCs' },
  { need: 31, what: 'A department with 31 PCs' },
  { need: 63, what: 'A call centre with 63 PCs' },
];

// ---------- 4. NAT ----------
export const PUBLIC_IP = '203.0.113.7';
export type NatDevice = { id: string; name: string; ip: string; site: string };
export const NAT_DEVICES: NatDevice[] = [
  { id: 'pc', name: 'PC', ip: '192.168.1.10', site: 'a news site' },
  { id: 'phone', name: 'Phone', ip: '192.168.1.11', site: 'a video site' },
  { id: 'tv', name: 'Smart TV', ip: '192.168.1.12', site: 'a film service' },
];
export type NatRow = { inside: string; insidePort: number; outsidePort: number; device: string };
/** A device opens a connection: the router swaps its private address and port for the public address and a new port. */
export function natOut(table: NatRow[], d: NatDevice): NatRow[] {
  const insidePort = 51000 + table.filter((r) => r.device === d.id).length * 7 + NAT_DEVICES.indexOf(d) * 113;
  return [...table, { inside: d.ip, insidePort, outsidePort: 40001 + table.length, device: d.id }];
}
/** A reply arrives at the public address: the outside port says which device it is for. */
export const natIn = (table: NatRow[], outsidePort: number) => table.find((r) => r.outsidePort === outsidePort) ?? null;

// ---------- 5. Sprint ----------
export type SprintQ = { q: string; answer: string; options: string[]; why: string };
type Rng = () => number;
const pickInt = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
function optionsFor(rng: Rng, answer: string, pool: string[]): string[] {
  const rest = [...new Set(pool.filter((p) => p !== answer))];
  const out = [answer];
  while (out.length < 4 && rest.length) out.push(rest.splice(Math.floor(rng() * rest.length), 1)[0]);
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
export function sprintQ(rng: Rng = Math.random): SprintQ {
  const kind = pickInt(rng, 0, 5);
  const p = pickInt(rng, 24, 30);
  const hostBits = 32 - p;
  if (kind === 0) {
    const a = String(2 ** hostBits - 2);
    return { q: `Usable hosts in a /${p}?`, answer: a, options: optionsFor(rng, a, [String(2 ** hostBits), String(2 ** hostBits - 1), String(2 ** (hostBits - 1) - 2), String(2 ** (hostBits + 1) - 2)]), why: `32 − ${p} = ${hostBits} host bits: 2^${hostBits} − 2 = ${a}.` };
  }
  if (kind === 1) {
    const a = maskOf(p);
    return { q: `Subnet mask for /${p}?`, answer: a, options: optionsFor(rng, a, [24, 25, 26, 27, 28, 29, 30].filter((x) => x !== p).map(maskOf)), why: `/${p} = ${p} ones: the last octet is 256 − ${2 ** hostBits} = ${256 - 2 ** hostBits}.` };
  }
  if (kind === 2) {
    const a = String(2 ** hostBits);
    return { q: `Block size for /${p}?`, answer: a, options: optionsFor(rng, a, ['2', '4', '8', '16', '32', '64', '128', '256']), why: `Block size = 256 − the mask octet ${256 - 2 ** hostBits} = ${a}.` };
  }
  const ip = `192.168.${pickInt(rng, 0, 20)}.${pickInt(rng, 1, 254)}`;
  const q = Math.max(p, 25);
  const size = 2 ** (32 - q);
  const head = ip.split('.').slice(0, 3).join('.');
  const last = Number(ip.split('.')[3]);
  const start = Math.floor(last / size) * size;
  const near = [start - size, start + size, start + 1, start - 1, start + size - 1].filter((x) => x >= 0 && x <= 255 && x !== start);
  if (kind === 3) {
    const a = `${head}.${start}`;
    return { q: `Network address of ${ip}/${q}?`, answer: a, options: optionsFor(rng, a, near.map((x) => `${head}.${x}`).concat(`${head}.0`)), why: `Block ${size}: ${last} falls in ${start}–${start + size - 1}, so the network is .${start}.` };
  }
  if (kind === 4) {
    const a = `${head}.${start + size - 1}`;
    const nearB = [start + size, start + 2 * size - 1, start - 1, start + size - 2, start].filter((x) => x >= 0 && x <= 255 && x !== start + size - 1);
    return { q: `Broadcast address of ${ip}/${q}?`, answer: a, options: optionsFor(rng, a, nearB.map((x) => `${head}.${x}`).concat(`${head}.255`)), why: `Block ${size}: ${last} falls in ${start}–${start + size - 1}, so the broadcast is .${start + size - 1}.` };
  }
  const first = pickInt(rng, 1, 239);
  const f = first === 127 ? 126 : first;
  const a = f < 128 ? 'A' : f < 192 ? 'B' : f < 224 ? 'C' : 'D';
  return { q: `Class of ${f}.${pickInt(rng, 0, 255)}.${pickInt(rng, 0, 255)}.${pickInt(rng, 1, 254)}?`, answer: a, options: ['A', 'B', 'C', 'D'], why: `First octet ${f}: A 1–126, B 128–191, C 192–223, D 224–239.` };
}
