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
