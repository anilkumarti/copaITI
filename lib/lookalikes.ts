// Finds the look-alike pairs (lib/trainers.ts PAIRS) that a student has mixed up in real questions.
// No imports, so the tests can run it directly.
// In a question they got wrong, they picked an option naming one side of a pair while another option named the other side.

export type NamedPair = { a: string; b: string };

// How each side is written in question options, where the pair's own name is not enough to find it.
const MATCH: Record<string, string> = {
  'TCP': '\\bTCP\\b(?!/IP)',
  'POP3': '\\bPOP3?\\b',
  'RAM': '\\bRAM\\b|random access memory',
  'ROM': '\\bROM\\b|read only memory',
  'SRAM': '\\bSRAM\\b|static RAM',
  'DRAM': '\\bDRAM\\b|dynamic RAM',
  'DELETE': '\\bDELETE\\b',
  'COUNT': '\\bCOUNT\\b(?!A)',
  'Animation': '\\banimation',
  'Transition': '\\btransition',
  '== in JavaScript': '(?<![=!])==(?!=)',
  '=== in JavaScript': '===',
  'IDS': '\\bIDS\\b|intrusion detection',
  'IPS': '\\bIPS\\b|intrusion prevention',
  'Symmetric encryption': '(?<!a)symmetric|\\bAES\\b|secret key',
  'Asymmetric encryption': 'asymmetric|public key|\\bRSA\\b',
  'Hashing': '\\bhash|SHA-?\\d|\\bMD5\\b',
  'Encryption': '\\bencrypt',
  'Integrity': '\\bintegrity\\b',
  'Non-repudiation': 'non-?repudiation',
  'HDD': '\\bHDD\\b|hard disk',
  'SSD': '\\bSSD\\b|solid state',
  'Sleep': '\\bsleep\\b',
  'Hibernate': '\\bhibernat',
  'Relative reference (A1)': '\\brelative',
  'Absolute reference ($A$1)': '\\babsolute|\\$[A-Z]+\\$\\d',
  'Ctrl + ;': 'Ctrl *\\+ *;',
  'Ctrl + Shift + ;': 'Ctrl *\\+ *Shift *\\+ *;',
  'F5': '(?<!Shift *\\+ *)\\bF5\\b',
  'Shift + F5': 'Shift *\\+ *F5',
  'Ctrl + G': 'Ctrl *\\+ *G\\b',
  'Ctrl + Shift + G': 'Ctrl *\\+ *Shift *\\+ *G\\b',
  'Comments': '\\bcomments?\\b',
  'let': '\\blet\\b',
  'const': '\\bconst\\b',
  'List': '\\blist\\b',
  'Tuple': '\\btuple',
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const finder = (name: string) => new RegExp(MATCH[name] ?? `(?<![A-Za-z0-9])${escape(name)}(?![A-Za-z0-9])`, 'i');
export const pairKey = (p: NamedPair) => `${p.a}|${p.b}`;

/** How many times each pair (by pairKey) was mixed up in the given wrong answers. */
export function confusedPairs(wrong: { chosen: string; others: string[] }[], pairs: NamedPair[]): Map<string, number> {
  const res = pairs.map((p) => ({ key: pairKey(p), ra: finder(p.a), rb: finder(p.b) }));
  const out = new Map<string, number>();
  for (const w of wrong) {
    for (const { key, ra, rb } of res) {
      const isA = (s: string) => ra.test(s) && !rb.test(s);
      const isB = (s: string) => rb.test(s) && !ra.test(s);
      if ((isA(w.chosen) && w.others.some(isB)) || (isB(w.chosen) && w.others.some(isA))) out.set(key, (out.get(key) ?? 0) + 1);
    }
  }
  return out;
}
