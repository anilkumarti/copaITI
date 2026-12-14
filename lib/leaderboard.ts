export type LbRow = {
  user_id: string; name: string; email: string; is_guest: boolean;
  answered: number; correct: number; accuracy: number | null; tests: number; best_pct: number | null;
  avg_sec: number | null; streak: number; last_active: string | null; days_active: number;
};

export const MIN_RANKED = 30; // answered questions before a student is ranked by accuracy

export function parseFilters(sp: { range?: string; track?: string; guests?: string; admins?: string; q?: string; quiet?: string }) {
  const days = sp.range === '7' ? 7 : sp.range === '30' ? 30 : null;
  const track = sp.track === 'trade' || sp.track === 'non_trade' ? sp.track : null;
  const guests = sp.guests === '1';
  const admins = sp.admins === '1';
  const quiet = Math.min(Math.max(parseInt(sp.quiet ?? '5', 10) || 5, 1), 60);
  return { days, track, guests, admins, q: (sp.q ?? '').trim().toLowerCase(), quiet };
}

export const daysAgo = (iso: string | null) => (iso ? Math.floor((Date.now() - new Date(iso).getTime()) / 864e5) : null);
export const mins = (sec: number) => (sec < 60 ? '<1 min' : sec < 3600 ? `${Math.round(sec / 60)} min` : `${Math.floor(sec / 3600)} h ${Math.round((sec % 3600) / 60)} min`);

export const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v);
  // Cells starting with = + - @ would run as formulas in Excel.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};
