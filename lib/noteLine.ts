// "Ask this note" may only answer from the open note. The AI must copy the line it used, and the answer is shown
// only if that line really is in the note.
const words = (s: string) => s.toLowerCase().replace(/[*`_|]/g, ' ').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();

/** The note's own line holding the quote, cleaned for display, or null when the quote is not in the note. */
export function findNoteLine(note: string, quote: string): string | null {
  const q = words(quote);
  if (q.length < 6) return null;
  for (const line of note.split('\n')) {
    if (!words(line).includes(q) || /^\s*[-|:\s]+$/.test(line)) continue;
    return line.replace(/^\s*(?:[-*•#]+|\d+[.)])\s+/, '').replace(/^\||\|$/g, '').replace(/\*\*|`/g, '').replace(/<small>/g, ' (').replace(/<\/small>/g, ')').replace(/\s*\|\s*/g, ' · ').trim();
  }
  return null;
}
