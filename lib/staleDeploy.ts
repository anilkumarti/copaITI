// After a new version goes live, a page that was already open still holds the old version's
// button ids, so pressing Start or Save there fails ("Server Action … was not found on the server").
// Reloading the page picks up the new version and the button works again.

export const RELOAD_KEY = 'copa:stale-reload';
const GAP_MS = 30_000; // at most one automatic reload in this time, so a real fault cannot loop

export function isStaleDeployError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const { name, message } = error as { name?: unknown; message?: unknown };
  if (name === 'UnrecognizedActionError') return true;
  const text = typeof message === 'string' ? message : '';
  return /Server Action .* was not found on the server|failed-to-find-server-action/i.test(text);
}

// True when the page may reload by itself now: no automatic reload in the last 30 seconds.
export function mayReload(last: string | null, now: number): boolean {
  const at = Number(last);
  return !last || !Number.isFinite(at) || now - at > GAP_MS || at > now;
}
