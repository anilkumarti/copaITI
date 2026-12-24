// Weekly exam-day rehearsal: Sunday 10:00 AM India time (UTC+5:30, no daylight saving), starts allowed until 10:30.
// The database (migration 0062) enforces the window; this file only works out what to show. No runtime imports.

export type RehearsalSubject = { slug: string; name: string; track: string; correct: number; total: number };
export type Rehearsal = {
  id: string; status: string; week: string; started: string; at: string | null; deadline: string | null;
  score: number | null; max: number | null; sec: number | null; blank: number | null; answered: number;
  trade: number; trade_total: number; general: number; general_total: number; trade_ms: number; general_ms: number;
  subjects: RehearsalSubject[];
};

const IST = 330 * 60_000;
const DAY = 86_400_000;
export const OPEN_MIN = 10 * 60; // 10:00
export const CLOSE_MIN = 10 * 60 + 30; // 10:30

/** The Sunday (India time) of the week a moment belongs to, as yyyy-mm-dd. */
export function weekOf(ms: number): string {
  const l = new Date(ms + IST);
  return new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate() - l.getUTCDay())).toISOString().slice(0, 10);
}

/** Whether starts are open now, and when this week's (or the next) rehearsal opens and closes. */
export function slot(now: number) {
  const l = new Date(now + IST);
  const mins = l.getUTCHours() * 60 + l.getUTCMinutes();
  const sunday = l.getUTCDay() === 0;
  const open = sunday && mins >= OPEN_MIN && mins < CLOSE_MIN;
  // Days until the Sunday that is still to come (today if it is Sunday before 10:30).
  const ahead = sunday && mins < CLOSE_MIN ? 0 : (7 - l.getUTCDay()) % 7 || 7;
  const opensAt = Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate() + ahead, 10, 0) - IST;
  return { open, opensAt, closesAt: opensAt + 30 * 60_000, week: weekOf(opensAt) };
}

export function untilText(ms: number): string {
  if (ms <= 0) return 'now';
  const m = Math.ceil(ms / 60_000);
  const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
  if (d > 0) return `${d} ${d === 1 ? 'day' : 'days'}${h ? ` ${h} h` : ''}`;
  if (h > 0) return `${h} h${mm ? ` ${mm} min` : ''}`;
  return `${mm} min`;
}

export type RehearsalState =
  | { kind: 'continue'; id: string }
  | { kind: 'open'; closesAt: number }
  | { kind: 'done'; id: string; opensAt: number } // this week's is taken
  | { kind: 'wait'; opensAt: number };

/** @param list newest first */
export function rehearsalState(list: Rehearsal[], now: number): RehearsalState {
  const live = list.find((r) => r.status === 'in_progress' && (!r.deadline || Date.parse(r.deadline) > now));
  if (live) return { kind: 'continue', id: live.id };
  const s = slot(now);
  const thisWeek = list.find((r) => r.week === weekOf(now));
  if (thisWeek) return { kind: 'done', id: thisWeek.id, opensAt: s.week === weekOf(now) ? s.opensAt + 7 * DAY : s.opensAt };
  if (s.open) return { kind: 'open', closesAt: s.closesAt };
  return { kind: 'wait', opensAt: s.opensAt };
}

const per = (ms: number, n: number) => (n > 0 && ms > 0 ? Math.round(ms / 1000 / n) : null);
const outOf100 = (r: Rehearsal) => (r.max && r.max > 0 ? Math.round((100 * Math.max(0, r.score ?? 0)) / r.max) : 0);

export type Comparison = {
  now: Rehearsal; before: Rehearsal | null;
  rows: { label: string; now: string; before: string | null; delta: number | null; better: 'up' | 'down' }[];
  moved: { name: string; now: number; total: number; delta: number }[]; // subjects, biggest change first
};

/** This rehearsal against the one before it. Only submitted rehearsals count. */
export function compare(list: Rehearsal[], id?: string): Comparison | null {
  const done = list.filter((r) => r.status === 'submitted');
  const i = id ? done.findIndex((r) => r.id === id) : 0;
  if (i < 0 || !done[i]) return null;
  const a = done[i], b = done[i + 1] ?? null;
  const tradeSec = (r: Rehearsal) => per(r.trade_ms, r.trade_total);
  const genSec = (r: Rehearsal) => per(r.general_ms, r.general_total);
  const mins = (r: Rehearsal) => (r.sec ? Math.round(r.sec / 60) : null);
  const row = (label: string, f: (r: Rehearsal) => number | null, fmt: (n: number) => string, better: 'up' | 'down' = 'up') => {
    const x = f(a), y = b ? f(b) : null;
    return { label, now: x === null ? '–' : fmt(x), before: b ? (y === null ? '–' : fmt(y)) : null, delta: x !== null && y !== null ? x - y : null, better };
  };
  const rows = [
    row('Score (out of 100)', outOf100, String),
    row('Trade', (r) => r.trade, (n) => `${n} / ${a.trade_total || 75}`),
    row('General', (r) => r.general, (n) => `${n} / ${a.general_total || 25}`),
    row('Left blank', (r) => r.blank ?? 0, String, 'down'),
    row('Time used', mins, (n) => `${n} min`, 'down'),
    row('Time per trade question', tradeSec, (n) => `${n} s`, 'down'),
    row('Time per general question', genSec, (n) => `${n} s`, 'down'),
  ];
  const old = new Map((b?.subjects ?? []).map((s) => [s.slug, s]));
  const pct = (s: RehearsalSubject) => (s.total > 0 ? (100 * s.correct) / s.total : 0);
  const moved = b
    ? a.subjects.filter((s) => old.has(s.slug) && s.total > 0).map((s) => ({ name: s.name, now: s.correct, total: s.total, delta: Math.round(pct(s) - pct(old.get(s.slug)!)) }))
      .filter((m) => Math.abs(m.delta) >= 10).sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta)).slice(0, 6)
    : [];
  return { now: a, before: b, rows, moved };
}

/** A weekly calendar reminder (Sunday 9:50–12:30 India time), as an .ics file. */
export function calendarFile(siteUrl: string): string {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//COPA ITI Prep//Rehearsal//EN', 'BEGIN:VEVENT',
    'UID:weekly-rehearsal@copa-iti-prep', 'DTSTAMP:20261227T000000Z',
    'DTSTART;TZID=Asia/Kolkata:20261227T095000', 'DTEND;TZID=Asia/Kolkata:20261227T123000', 'RRULE:FREQ=WEEKLY;BYDAY=SU',
    'SUMMARY:COPA exam-day rehearsal (full mock)', `DESCRIPTION:Starts 10:00 to 10:30. 100 questions\\, 2 hours. ${siteUrl}/rehearsal`,
    'BEGIN:VALARM', 'TRIGGER:-PT10M', 'ACTION:DISPLAY', 'DESCRIPTION:Rehearsal opens at 10:00', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}
