// When to ask a student to turn on phone notifications: once, then again a week after each "Not now", at most 3 times.
export type AskRecord = { n: number; next: number };
export const ASK_KEY = 'copa:push-ask';
export const ASK_MAX = 3;
export const ASK_GAP_MS = 7 * 24 * 3600 * 1000;

export function parseAsk(raw: string | null): AskRecord {
  try {
    const r = JSON.parse(raw ?? '');
    if (Number.isFinite(r?.n) && Number.isFinite(r?.next)) return { n: r.n, next: r.next };
  } catch { /* fall through */ }
  return { n: 0, next: 0 };
}

export const shouldAsk = (r: AskRecord, now: number) => r.n < ASK_MAX && now >= r.next;
export const afterNotNow = (r: AskRecord, now: number): AskRecord => ({ n: r.n + 1, next: now + ASK_GAP_MS });

// Pages where a popup would get in the way (a test in progress, signing in).
export const quietPage = (path: string) => /^\/(attempt|test|exam|rehearsal|drills|login|signup|auth|forgot-password|reset-password|admin)(\/|$)/.test(path);
