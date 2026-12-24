// The "All subjects" performance page: one line per subject, from topic_overview rows and each subject's expected marks.
// No runtime imports, so the tests can run it directly.

export type HubTopic = {
  topic_id: string; subject_id: string; subject_slug: string; subject_en: string; subject_hi: string | null;
  track: 'trade' | 'non_trade'; subject_order: number;
  available: number; attempted: number; correct: number; seen: number;
};
export type Expected = { got: number; max: number } | null;
export type HubRow = {
  id: string; slug: string; name_en: string; name_hi: string | null; track: 'trade' | 'non_trade'; order: number;
  answered: number; accuracy: number | null; // all answers, repeats included
  seen: number; available: number; coverage: number | null; // different questions answered, out of the bank
  topics: number; untouched: number; weak: number;
  expected: Expected; toGain: number; // marks between the expected and the subject's full share
  status: 'new' | 'weak' | 'average' | 'strong';
};

export const HUB_FEW = 20; // fewer answers than this and an accuracy says little
export const WEAK_TOPIC_MIN = 10;
export const WEAK_TOPIC_BELOW = 60;

const round1 = (n: number) => Math.round(n * 10) / 10;

export function hubRows(topics: HubTopic[], expectedOf: (slug: string) => Expected, optional: (slug: string) => boolean = () => false): HubRow[] {
  const by = new Map<string, HubTopic[]>();
  for (const t of topics) {
    if (optional(t.subject_slug)) continue;
    const list = by.get(t.subject_id) ?? [];
    list.push(t);
    by.set(t.subject_id, list);
  }
  const rows: HubRow[] = [];
  for (const [id, list] of by) {
    const f = list[0];
    const answered = list.reduce((a, t) => a + t.attempted, 0);
    const correct = list.reduce((a, t) => a + t.correct, 0);
    const available = list.reduce((a, t) => a + t.available, 0);
    const seen = list.reduce((a, t) => a + Math.min(t.seen, t.available), 0);
    const accuracy = answered > 0 ? Math.round((100 * correct) / answered) : null;
    const expected = expectedOf(f.subject_slug);
    const status: HubRow['status'] = answered < HUB_FEW || accuracy === null ? 'new' : accuracy >= 80 ? 'strong' : accuracy >= 60 ? 'average' : 'weak';
    rows.push({
      id, slug: f.subject_slug, name_en: f.subject_en, name_hi: f.subject_hi, track: f.track, order: f.subject_order,
      answered, accuracy, seen, available, coverage: available > 0 ? Math.round((100 * seen) / available) : null,
      topics: list.length,
      untouched: list.filter((t) => t.attempted === 0 && t.seen === 0).length,
      weak: list.filter((t) => t.attempted >= WEAK_TOPIC_MIN && (100 * t.correct) / t.attempted < WEAK_TOPIC_BELOW).length,
      expected, toGain: expected ? round1(Math.max(0, expected.max - expected.got)) : 0,
      status,
    });
  }
  // Trade first, then General; inside each, where the most marks can still be won.
  return rows.sort((a, b) => Number(b.track === 'trade') - Number(a.track === 'trade') || b.toGain - a.toGain || a.order - b.order);
}

export function hubSummary(rows: HubRow[]) {
  const available = rows.reduce((a, r) => a + r.available, 0);
  const seen = rows.reduce((a, r) => a + r.seen, 0);
  const practised = rows.filter((r) => r.answered > 0 || r.seen > 0).length;
  const gain = [...rows].filter((r) => r.expected).sort((a, b) => b.toGain - a.toGain)[0] ?? null;
  const weakest = [...rows].filter((r) => r.status !== 'new' && r.accuracy !== null).sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0))[0] ?? null;
  return { available, seen, never: available - seen, coverage: available > 0 ? Math.round((100 * seen) / available) : 0, practised, subjects: rows.length, gain, weakest };
}
