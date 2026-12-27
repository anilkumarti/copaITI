import { createHash } from 'node:crypto';
import { createClient } from '@/lib/supabase/server';
import { checkPaper, effective, type QbOverride, type QbPaper, type QbQuestion } from '@/lib/qbCore';

// PYQ & Question Bank, server side. Question text is fetched from Google Drive one paper file at a time and cached;
// the database holds only decisions, corrections and students' own records. Separate from the main question bank.

export type Criteria = { syllabus: boolean; exam: boolean; importance: boolean; difficulty: boolean; qtype: boolean; frequency: boolean };
export const DEFAULT_CRITERIA: Criteria = { syllabus: true, exam: true, importance: true, difficulty: true, qtype: true, frequency: true };

export type Source = {
  id: string; paper_id: string; title: string; exam: string; year: number | null; exam_date: string | null; shift: string | null;
  drive_id: string; file_sha256: string; source_file: string | null; pages: string | null; question_count: number;
  pending_drive_id: string | null; pending_summary: string | null; visible: boolean; added_at: string;
};
export type Item = {
  source_id: string; qno: number; official_id: string | null; track: 'trade' | 'non_trade' | null; status: string;
  subject: string | null; topic: string | null; outcome: string | null; importance: string | null; relevance: number | null;
  difficulty: number | null; qtype: string | null; answer_status: string; confidence: number | null; flags: string[];
  repeat_papers: string[]; similar_keys: string[]; dup_of: string | null; ai: Record<string, unknown> | null; manual: string[];
  override: QbOverride | null; changed_since_approval: boolean; admin_note: string | null; reviewed_at: string | null;
};
export const SOURCE_COLS = 'id, paper_id, title, exam, year, exam_date, shift, drive_id, file_sha256, source_file, pages, question_count, pending_drive_id, pending_summary, visible, added_at';
export const ITEM_COLS = 'source_id, qno, official_id, track, status, subject, topic, outcome, importance, relevance, difficulty, qtype, answer_status, confidence, flags, repeat_papers, similar_keys, dup_of, ai, manual, override, changed_since_approval, admin_note, reviewed_at';

export const itemKey = (sourceId: string, qno: number) => `${sourceId}:${qno}`;

/** Every row of a query. Supabase returns at most 1,000 rows a request, so this reads page by page.
 *  `page` must build a fresh, ordered query each time (a stable order keeps pages from overlapping). */
export async function allRows<T>(page: (from: number, to: number) => PromiseLike<{ data: unknown }>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await page(from, from + 999);
    const rows = (data ?? []) as T[];
    out.push(...rows);
    if (rows.length < 1000) return out;
  }
}
export function splitKey(key: string): { sourceId: string; qno: number } | null {
  const m = key.match(/^([0-9a-f-]{36}):(\d{1,3})$/i);
  return m ? { sourceId: m[1], qno: Number(m[2]) } : null;
}

// QB_FILE_URL lets a local copy stand in for Drive, e.g. http://localhost:8765/{id}.json
const fileUrl = (id: string) => (process.env.QB_FILE_URL || 'https://drive.google.com/uc?export=download&id={id}').replace('{id}', encodeURIComponent(id));

export type Fetched = { ok: true; paper: QbPaper; sha256: string; warnings: string[] } | { ok: false; error: string };

/** One paper file. Cached for an hour per file; `fresh` skips the cache (adding or re-checking a file). */
export async function fetchPaper(driveId: string, fresh = false): Promise<Fetched> {
  let text: string;
  try {
    const res = await fetch(fileUrl(driveId), fresh ? { cache: 'no-store' } : { next: { revalidate: 3600, tags: [`qb-file-${driveId}`] } });
    if (!res.ok) return { ok: false, error: `Drive answered ${res.status}. Check the link, and that the file is shared as "Anyone with the link".` };
    text = await res.text();
  } catch {
    return { ok: false, error: 'Could not reach Google Drive. Try again in a minute.' };
  }
  if (/^\s*</.test(text)) return { ok: false, error: 'Drive sent a web page, not the file. Share the file as "Anyone with the link can view" and try again.' };
  if (text.length > 3_000_000) return { ok: false, error: 'The file is larger than 3 MB. One paper per file, please.' };
  let json: unknown;
  try { json = JSON.parse(text); } catch { return { ok: false, error: 'The file is not valid JSON. Use a file made by the PYQ extractor.' }; }
  const c = checkPaper(json);
  if (!c.ok) return { ok: false, error: c.errors.slice(0, 5).join(' ') };
  return { ok: true, paper: c.paper, sha256: createHash('sha256').update(text).digest('hex'), warnings: c.warnings };
}

/**
 * The file of a paper already added. A file whose contents changed in Drive after it was added is refused:
 * anyone who can edit the Drive file could otherwise change questions students see. A new version goes
 * through "add file" again, which compares it and waits for the admin to confirm.
 */
export async function fetchSource(s: { drive_id: string; file_sha256: string }, fresh = false): Promise<Fetched> {
  const f = await fetchPaper(s.drive_id, fresh);
  if (f.ok && f.sha256 !== s.file_sha256) return { ok: false, error: 'This file was changed in Drive after it was added, so it is not used. Add the new version as a file again to compare and confirm it, or restore the old version in Drive.' };
  return f;
}

/** Paper files for these sources, fetched in parallel. A file that cannot be read, or was changed in Drive, is left out and named in `failed`. */
export async function papersFor(sources: Pick<Source, 'id' | 'drive_id' | 'title' | 'file_sha256'>[]) {
  const map = new Map<string, QbPaper>();
  const failed: string[] = [];
  await Promise.all(sources.map(async (s) => {
    const f = await fetchSource(s);
    if (f.ok) map.set(s.id, f.paper);
    else failed.push(/changed in Drive/.test(f.error) ? `${s.title} (changed in Drive since it was added)` : s.title);
  }));
  return { map, failed };
}

export const questionOf = (paper: QbPaper | undefined, qno: number) => paper?.questions.find((q) => q.pyq.no === qno);

export type ShownQuestion = { key: string; sourceId: string; qno: number; paperTitle: string; examDate: string | null; shift: string | null; q: QbQuestion; item: Item };

/** The questions behind these keys, as students see them: file text with the admin's corrections. Keeps the order given. */
export async function loadQuestions(keys: string[], opts: { admin?: boolean } = {}): Promise<{ list: ShownQuestion[]; failed: string[] }> {
  const parts = keys.map(splitKey).filter((k): k is { sourceId: string; qno: number } => !!k);
  if (!parts.length) return { list: [], failed: [] };
  const supabase = createClient();
  const ids = [...new Set(parts.map((p) => p.sourceId))];
  const qnos = [...new Set(parts.map((p) => p.qno))];
  const [{ data: srcs }, items] = await Promise.all([
    supabase.from('qb_sources').select(SOURCE_COLS).in('id', ids),
    // Every paper × every number asked for, which can pass 1,000 rows once there are many papers.
    allRows<Item>((f, t) => supabase.from('qb_items').select(ITEM_COLS).in('source_id', ids).in('qno', qnos).order('source_id').order('qno').range(f, t)),
  ]);
  const sources = (srcs ?? []) as Source[];
  const byKey = new Map(items.map((it) => [itemKey(it.source_id, it.qno), it]));
  const { map, failed } = await papersFor(sources);
  const sById = new Map(sources.map((s) => [s.id, s]));
  const list: ShownQuestion[] = [];
  for (const p of parts) {
    const key = itemKey(p.sourceId, p.qno);
    const item = byKey.get(key);
    const s = sById.get(p.sourceId);
    const base = questionOf(map.get(p.sourceId), p.qno);
    if (!item || !s || !base) continue;
    if (!opts.admin && item.status !== 'approved') continue;
    list.push({ key, sourceId: p.sourceId, qno: p.qno, paperTitle: s.title, examDate: s.exam_date, shift: s.shift, q: effective(base, item.override), item });
  }
  return { list, failed };
}

export async function getCriteria(): Promise<Criteria> {
  const { data } = await createClient().from('qb_settings').select('value').eq('key', 'criteria').maybeSingle();
  return { ...DEFAULT_CRITERIA, ...((data?.value as Partial<Criteria>) ?? {}) };
}

export const paperLabel = (s: { exam_date: string | null; shift: string | null; title: string }) =>
  s.exam_date
    ? `${new Date(`${s.exam_date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}${s.shift ? ` · ${s.shift}` : ''}`
    : s.title;
