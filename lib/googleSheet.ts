// Reads one tab of a Google Sheet as CSV. Only Google's own addresses are ever contacted, also after a redirect.
const MAX_BYTES = 2_000_000;
const TIMEOUT_MS = 10_000;

/** The CSV address behind a Google Sheets link, or null when it is not one. */
export function csvUrl(link: string): string | null {
  let u: URL;
  try { u = new URL(link.trim()); } catch { return null; }
  if (u.protocol !== 'https:' || u.hostname !== 'docs.google.com') return null;
  const published = /^\/spreadsheets\/d\/e\/([\w-]+)\/pub/.exec(u.pathname);
  const normal = /^\/spreadsheets\/d\/([\w-]{20,})(?:\/|$)/.exec(u.pathname);
  const gid = /(?:^|[?&#])gid=(\d+)/.exec(`${u.search}${u.hash}`)?.[1];
  if (published) return `https://docs.google.com/spreadsheets/d/e/${published[1]}/pub?output=csv${gid ? `&single=true&gid=${gid}` : ''}`;
  return normal ? `https://docs.google.com/spreadsheets/d/${normal[1]}/export?format=csv${gid ? `&gid=${gid}` : ''}` : null;
}

export const isGoogleFile = (u: URL) => u.protocol === 'https:' && (u.hostname === 'docs.google.com' || u.hostname.endsWith('.googleusercontent.com'));

const PRIVATE = 'Google says this sheet is private. In the sheet choose Share, then “Anyone with the link can view”.';

export async function fetchSheet(link: string): Promise<{ ok: true; csv: string } | { ok: false; error: string }> {
  const first = csvUrl(link);
  if (!first) return { ok: false, error: 'Paste a Google Sheets link. It starts with https://docs.google.com/spreadsheets/' };
  let url: string = first;
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    for (let hop = 0; hop < 5; hop++) {
      const res: Response = await fetch(url, { redirect: 'manual', cache: 'no-store', signal });
      const to = res.headers.get('location');
      if (res.status >= 300 && res.status < 400 && to) {
        const next = new URL(to, url);
        if (!isGoogleFile(next)) return { ok: false, error: PRIVATE };
        url = next.href;
        continue;
      }
      if (res.status === 401 || res.status === 403) return { ok: false, error: PRIVATE };
      if (!res.ok || !res.body) return { ok: false, error: 'Google could not open this sheet. Check the link.' };
      if (!(res.headers.get('content-type') ?? '').includes('csv')) return { ok: false, error: PRIVATE };
      const reader = res.body.getReader();
      const parts: Uint8Array[] = [];
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > MAX_BYTES) { await reader.cancel(); return { ok: false, error: 'This sheet is too big. Keep it under 500 rows.' }; }
        parts.push(value);
      }
      return { ok: true, csv: new TextDecoder().decode(Buffer.concat(parts)) };
    }
    return { ok: false, error: 'Google could not open this sheet. Check the link.' };
  } catch {
    return { ok: false, error: 'Google did not answer in time. Try again.' };
  }
}
