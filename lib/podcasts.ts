// Podcasts: pure helpers shared by the admin sync, the player and the tests. No imports, so tests can load it directly.

/** The Drive folder the admin drops episodes in. Can be changed on the admin page for one sync. */
export const PODCAST_FOLDER = '1HUn2EU0xRUerJ_o_Q0G1w94gQYqOmGXC';
export const MAX_BYTES = 50 * 1024 * 1024; // the bucket's limit
export const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;
export const SKIP_S = 15;

/** The Drive id in a file or folder link, or a bare id. Null when there is none. */
export function driveIdFrom(text: string): string | null {
  const s = text.trim();
  const m = s.match(/\/(?:file\/d|folders|d)\/([\w-]{20,})/) ?? s.match(/[?&]id=([\w-]{20,})/) ?? s.match(/^([\w-]{20,})$/);
  return m ? m[1] : null;
}

const unescape = (s: string) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();

/**
 * The files in a public Drive folder, from the page Drive shows at embeddedfolderview?id=…
 * Sub-folders are left out. Titles keep what Drive shows (NotebookLM audio often has no extension).
 */
export function parseFolderListing(html: string): { id: string; title: string }[] {
  const out: { id: string; title: string }[] = [];
  const seen = new Set<string>();
  for (const part of html.split(/id="entry-/).slice(1)) {
    const id = part.match(/^([\w-]{20,})"/)?.[1];
    if (!id || seen.has(id)) continue;
    const href = part.match(/href="([^"]*)"/)?.[1] ?? '';
    if (/\/folders\//.test(href)) continue;
    const title = unescape(part.match(/flip-entry-title">([^<]*)</)?.[1] ?? '');
    seen.add(id);
    out.push({ id, title: title || 'Untitled episode' });
  }
  return out;
}

/** A tidy episode title from a file name: no extension, no underscores, no doubled spaces. */
export const titleFrom = (name: string) => (name.replace(/\.(mp3|m4a|mp4|aac|wav|ogg|oga|webm)$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Untitled episode').slice(0, 200);

/** What kind of audio the first bytes are, or null when it is not audio we can play. */
export function audioType(b: Uint8Array): string | null {
  const s = (i: number, n: number) => String.fromCharCode(...b.slice(i, i + n));
  if (b.length < 12) return null;
  if (s(0, 3) === 'ID3') return 'audio/mpeg';
  if (b[0] === 0xff && (b[1] & 0xf6) === 0xf0) return 'audio/aac'; // ADTS: sync 0xFFF, layer 00
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && (b[1] & 0x06) !== 0) return 'audio/mpeg'; // MPEG audio frame
  if (s(4, 4) === 'ftyp') return 'audio/mp4';
  if (s(0, 4) === 'OggS') return 'audio/ogg';
  if (s(0, 4) === 'RIFF' && s(8, 4) === 'WAVE') return 'audio/wav';
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return 'audio/webm';
  return null;
}
export const extFor = (mime: string) => ({ 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/aac': 'aac', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/webm': 'webm' })[mime] ?? 'audio';

const STOP = new Set(['the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'how', 'what', 'why', 'your', 'you', 'is', 'are', 'with', 'from', 'its', 'it', 'this', 'that', 'do', 'does', 'about', 'into', 'all', 'explained', 'basics', 'basic', 'guide', 'overview', 'deep', 'dive', 'audio', 'lesson', 'part', 'episode', 'podcast', 'revision', 'quiz', 'mp3']);
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(' ').filter((w) => w.length > 1 && !STOP.has(w)).map((w) => w.replace(/(ies)$/, 'y').replace(/(es|s)$/, ''));

/** The topic whose name shares the most words with the title, or null when nothing fits. The admin confirms it. */
export function guessTopic<T extends { id: string; name: string }>(title: string, topics: T[]): T | null {
  const want = new Set(words(title));
  let best: T | null = null; let score = 0;
  for (const t of topics) {
    const tw = words(t.name);
    if (!tw.length) continue;
    const hit = tw.filter((w) => want.has(w)).length;
    const s = hit / Math.sqrt(tw.length); // a short exact name beats a long name with one shared word
    if (hit > 0 && s > score) { best = t; score = s; }
  }
  return best;
}

/** Episode order inside a subject: by title, numbers as numbers (Part 2 before Part 10). */
export const byTitle = (a: { title: string }, b: { title: string }) => a.title.localeCompare(b.title, 'en', { numeric: true, sensitivity: 'base' });

/** 1:05 or 1:02:05. */
export function clock(s: number): string {
  const t = Math.max(0, Math.floor(s || 0));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = t % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
}
/** "12 min" for lists. */
export const minutes = (s: number | null) => (s ? `${Math.max(1, Math.round(s / 60))} min` : '');

/** The speed after this one, going round. */
export function nextSpeed(now: number): number {
  const i = SPEEDS.findIndex((x) => x === now);
  return SPEEDS[(i + 1) % SPEEDS.length];
}

/** Listened: what is left is at most 30 seconds or 5% of the episode, whichever is less (at least the last second). */
export const isDone = (pos: number, dur: number) => dur > 0 && dur - pos <= Math.max(1, Math.min(30, dur * 0.05));

/** Where to start again: the saved place, unless it was finished or nearly at the start. */
export const resumeAt = (pos: number, dur: number | null, done: boolean) => (done || pos < 10 || (dur && pos >= dur - 5) ? 0 : Math.max(0, pos - 3));
