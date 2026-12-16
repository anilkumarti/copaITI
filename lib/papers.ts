import type { SupabaseClient } from '@supabase/supabase-js';
import { shortTitle } from '@/lib/titles';

// Difficulty batches. The number is what the JSON and the database store. 0 is Mixed (every question in the paper).
export const LEVELS = [
  { level: 1, name: 'More easy', hint: 'Warm-up questions' },
  { level: 2, name: 'Easy', hint: 'Core basics' },
  { level: 3, name: 'Tough', hint: 'Needs careful thought' },
  { level: 4, name: 'More tough', hint: 'Hardest questions' },
] as const;
export const MIXED = { level: 0, name: 'Mixed difficulty', hint: 'Every question in the paper' } as const;

export function levelName(level: number): string {
  return level === 0 ? MIXED.name : LEVELS.find((l) => l.level === level)?.name ?? `Level ${level}`;
}

export type BatchStatus = 'none' | 'in_progress' | 'attempted';

export type Batch = {
  level: number; // 0 = Mixed
  name: string;
  hint: string;
  count: number;
  status: BatchStatus;
  resumeId: string | null; // open attempt to continue
  bestPct: number | null; // best score across submitted attempts
  lastAt: string | null; // last submitted
  attempts: number;
};

export type PaperOverview = {
  id: string;
  subjectId: string;
  title: string;
  past: string | null; // label of a previous-year paper
  addedAt: string;
  total: number;
  batches: Batch[]; // the levels that have questions, then Mixed
  status: BatchStatus;
  doneBatches: number;
  totalBatches: number;
  bestPct: number | null;
  lastAt: string | null;
};

type CountRow = { paper_id: string; subject_id: string; level: number; n: number };
type AttemptRow = {
  id: string;
  paper_id: string;
  batch: number | null;
  status: 'in_progress' | 'submitted';
  score: number | null;
  max_score: number | null;
  started_at: string;
  submitted_at: string | null;
};

// Builds the paper cards: which papers exist (optionally for one subject or one paper),
// how many questions each batch has, and this user's attempt history per batch.
export async function loadPapers(
  supabase: SupabaseClient,
  filter: { subjectId?: string; paperId?: string } = {},
): Promise<PaperOverview[]> {
  const { data: countData } = await supabase.rpc('paper_batch_counts');
  const counts = (countData ?? []) as CountRow[];

  const ids = new Set<string>();
  for (const c of counts) {
    if (filter.paperId ? c.paper_id === filter.paperId : !filter.subjectId || c.subject_id === filter.subjectId) ids.add(c.paper_id);
  }
  if (ids.size === 0) return [];
  const idList = Array.from(ids);

  const [{ data: paperData }, { data: attemptData }] = await Promise.all([
    supabase.from('papers').select('id, title, created_at, kind, exam_year, exam_shift').in('id', idList).order('created_at'),
    supabase
      .from('attempts')
      .select('id, paper_id, batch, status, score, max_score, started_at, submitted_at')
      .in('paper_id', idList)
      .order('started_at', { ascending: false }),
  ]);
  const attempts = (attemptData ?? []) as AttemptRow[];

  const pct = (a: AttemptRow) => (a.max_score && a.score !== null ? Math.max(0, Math.round((100 * Number(a.score)) / Number(a.max_score))) : null);

  return ((paperData ?? []) as ({ id: string; title: string; created_at: string } & PastPaper)[]).map((p) => {
    const perLevel = new Map<number, number>();
    for (const c of counts) if (c.paper_id === p.id) perLevel.set(c.level, (perLevel.get(c.level) ?? 0) + c.n);
    const total = Array.from(perLevel.values()).reduce((a, b) => a + b, 0);
    const mine = attempts.filter((a) => a.paper_id === p.id);

    const make = (level: number, name: string, hint: string, count: number): Batch => {
      const rows = mine.filter((a) => a.batch === level);
      const open = rows.find((a) => a.status === 'in_progress');
      const done = rows.filter((a) => a.status === 'submitted');
      const scores = done.map(pct).filter((x): x is number => x !== null);
      return {
        level, name, hint, count,
        status: open ? 'in_progress' : done.length ? 'attempted' : 'none',
        resumeId: open?.id ?? null,
        bestPct: scores.length ? Math.max(...scores) : null,
        lastAt: done.map((a) => a.submitted_at).filter(Boolean).sort().at(-1) ?? null,
        attempts: done.length,
      };
    };

    const levelBatches = LEVELS.filter((l) => perLevel.has(l.level)).map((l) => make(l.level, l.name, l.hint, perLevel.get(l.level)!));
    const mixed = make(MIXED.level, MIXED.name, MIXED.hint, total);
    const all = [...levelBatches, mixed];

    const mixedDone = mixed.status === 'attempted';
    const doneBatches = mixedDone ? levelBatches.length : levelBatches.filter((b) => b.status === 'attempted').length;
    const anyOpen = all.some((b) => b.status === 'in_progress');
    const anyDone = all.some((b) => b.status === 'attempted');
    const status: BatchStatus = anyOpen ? 'in_progress' : !anyDone ? 'none' : doneBatches >= levelBatches.length ? 'attempted' : 'in_progress';
    const best = all.map((b) => b.bestPct).filter((x): x is number => x !== null);

    return {
      id: p.id, subjectId: counts.find((c) => c.paper_id === p.id)?.subject_id ?? '', title: shortTitle(p.title), past: p.kind === 'previous_year' ? pastLabel(p) : null, addedAt: p.created_at, total,
      batches: all, status, doneBatches, totalBatches: levelBatches.length,
      bestPct: best.length ? Math.max(...best) : null,
      lastAt: all.map((b) => b.lastAt).filter(Boolean).sort().at(-1) ?? null,
    };
  });
}

export const STATUS_LABEL: Record<BatchStatus, { label: string; cls: string }> = {
  none: { label: 'Not attempted', cls: 'neutral' },
  in_progress: { label: 'In progress', cls: 'open' },
  attempted: { label: 'Completed', cls: 'ok' },
};

type PastPaper = { kind?: string; exam_year?: number | null; exam_shift?: string | null };

// What a previous-year paper says about itself. The questions are new, written on the same facts as the real paper.
export const pastLabel = (p: PastPaper) => `Based on the ${p.exam_year ?? 'previous'} paper${p.exam_shift ? `, ${p.exam_shift}` : ''}`;

// Short facts shown as tags, so titles can stay short: size, time at exam pace and level.
export function paperTags(p: PaperOverview): string[] {
  const cap = (l: string) => { const w = l.replace(/^more /i, ''); return w[0].toUpperCase() + w.slice(1); };
  const levels = p.batches.filter((b) => b.level !== 0).map((b) => b.name);
  return [`${p.total} questions`, `About ${Math.max(5, Math.round((p.total * 1.2) / 5) * 5)} min`, levels.length === 1 ? levels[0] : `${cap(levels[0])} to ${cap(levels.at(-1)!).toLowerCase()}`];
}
