// Pure helpers for Read Aloud. No browser APIs here, so they are safe on the server too.

// Turns note text into something worth speaking: no Markdown marks, HTML tags, links or code symbols.
export function speakable(text: string): string {
  return text
    .replace(/\*\*|__|`/g, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' link ')
    .replace(/[#*_~|<>{}[\]\\^]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Browsers cut off long utterances, so speech is sent in short chunks that end at sentence or phrase breaks.
export function splitChunks(text: string, max = 200): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const out: string[] = [];
  for (const sentence of clean.match(/[^.!?।]+[.!?।]*\s*/g) ?? [clean]) {
    let rest = sentence.trim();
    while (rest.length > max) {
      let cut = Math.max(rest.lastIndexOf(',', max), rest.lastIndexOf(';', max), rest.lastIndexOf(':', max));
      if (cut < max / 2) cut = rest.lastIndexOf(' ', max);
      if (cut < 1) cut = max;
      out.push(rest.slice(0, cut + 1).trim());
      rest = rest.slice(cut + 1).trim();
    }
    if (rest) out.push(rest);
  }
  return out.filter((c) => /[\p{L}\p{N}]/u.test(c));
}

export const hasDevanagari = (t: string) => /[ऀ-ॿ]/.test(t);

// ---- Better pronunciation -------------------------------------------------------------------

// Words that look like acronyms but are said as words, or have a known way of being said.
const SAID: Record<string, string> = {
  RAM: 'ram', ROM: 'rom', LAN: 'lan', WAN: 'wan', MAN: 'man', DOS: 'dos', GUI: 'gooey', BIOS: 'bye-oss', CMOS: 'sea-moss',
  ASCII: 'ask-ee', SQL: 'S Q L', NULL: 'null', AND: 'and', OR: 'or', NOT: 'not', XOR: 'ex-or', NAND: 'nand', NOR: 'nor',
  ACID: 'acid', LINUX: 'linux', UNIX: 'unix', JAVA: 'java', PHP: 'P H P', COPA: 'copa', ITI: 'I T I', MP: 'M P',
  OK: 'okay', PASS: 'pass', IPV4: 'I P version 4', IPV6: 'I P version 6',
};

// Shapes speech engines read badly, written the way a teacher would say them.
export function prepareForSpeech(text: string): string {
  return text
    .replace(/\b(\d{1,3}(?:\.\d{1,3}){3})\b/g, (m) => m.replace(/\./g, ' dot '))
    .replace(/\be\.g\.,?/gi, 'for example,')
    .replace(/\bi\.e\.,?/gi, 'that is,')
    .replace(/\betc\.?/gi, 'et cetera')
    .replace(/\bvs\.?(?=\s)/gi, 'versus')
    .replace(/\bCtrl\s*\+\s*/g, 'Control plus ')
    .replace(/\bAlt\s*\+\s*/g, 'Alt plus ')
    .replace(/\bShift\s*\+\s*/g, 'Shift plus ')
    .replace(/\bEsc\b/g, 'Escape')
    .replace(/(\d)\s?KB\b/g, '$1 kilobytes')
    .replace(/(\d)\s?MB\b/g, '$1 megabytes')
    .replace(/(\d)\s?GB\b/g, '$1 gigabytes')
    .replace(/(\d)\s?TB\b/g, '$1 terabytes')
    .replace(/(\d)\s?GHz\b/g, '$1 gigahertz')
    .replace(/(\d)\s?MHz\b/g, '$1 megahertz')
    .replace(/(\d)\s?%/g, '$1 percent')
    .replace(/\s&\s/g, ' and ')
    .replace(/\s?(?:->|→)\s?/g, ' to ')
    .replace(/\s=\s?/g, ' equals ')
    .replace(/\b[A-Z][A-Z0-9]{1,5}\b/g, (w) => SAID[w] ?? (/\d/.test(w) && !/^[A-Z]+\d$/.test(w) ? w : w.split('').join(' ')))
    .replace(/\s+/g, ' ')
    .trim();
}

// ---- Voice quality ----------------------------------------------------------------------------

type VoiceLike = { name: string; lang: string; localService?: boolean };

// A rough quality score. Natural, neural and cloud voices sound far better than the basic built-in ones.
export function voiceScore(v: VoiceLike): number {
  let s = 0;
  if (/neural|natural|online|enhanced|premium|wavenet|siri/i.test(v.name)) s += 10;
  else if (/google/i.test(v.name)) s += 8;
  if (/compact|espeak|festival|robot|novelty|whisper|zarvox|trinoids|bubbles|bells|boing|cellos|organ|bahh|deranged/i.test(v.name)) s -= 10;
  if (/[-_]in$/i.test(v.lang)) s += 3;
  if (v.localService === false) s += 1;
  return s;
}
export const isGoodVoice = (v: VoiceLike) => voiceScore(v) >= 8;
