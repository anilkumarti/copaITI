import type { SupabaseClient } from '@supabase/supabase-js';

// Original previous-year papers: where each came from, how far its answers were checked, and how much of it is in the app.
export type ExamPaper = {
  ref: string; name: string; exam_year: number; exam_date: string | null; shift: string | null;
  question_count: number; duration_min: number; source_url: string; copy_url: string | null; source_page: number | null;
  source_type: 'official' | 'reproduction'; key_status: AnswerStatus; marking_source: string | null;
};
export type AnswerStatus = 'official' | 'unofficial' | 'unverified';
export type OfficialCount = {
  ref: string; paper_id: string; status: string; topic_id: string; subject_id: string; n: number;
  official: number; unofficial: number; unverified: number; cancelled: number;
};
export type OfficialInfo = Pick<ExamPaper, 'ref' | 'exam_year' | 'exam_date' | 'shift' | 'source_url' | 'copy_url' | 'source_page' | 'source_type'> & {
  question_no: number; pyq_no: number; answer_status: AnswerStatus; cancelled: boolean; original_language: 'en' | 'hi' | 'both'; translated: 'en' | 'hi' | null;
};

export const ANSWER_BADGE: Record<AnswerStatus, { label: string; cls: string }> = {
  official: { label: 'Official answer', cls: 'ok' },
  unofficial: { label: 'Unofficial answer', cls: 'open' },
  unverified: { label: 'Unverified answer', cls: 'bad' },
};
export const SOURCE_LABEL = { official: 'Official MPESB file', reproduction: 'Unofficial copy' } as const;
const LANGUAGE = { en: 'English', hi: 'Hindi', both: 'English and Hindi' } as const;

export function languageNote(original: 'en' | 'hi' | 'both', translated: 'en' | 'hi' | null): string {
  return `Asked in ${LANGUAGE[original]}${translated ? `. The ${LANGUAGE[translated]} text is a translation` : ''}`;
}

const day = (iso: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
export const paperDate = (p: Pick<ExamPaper, 'exam_date' | 'exam_year'>) => (p.exam_date ? day(p.exam_date) : String(p.exam_year));
export const paperLabel = (p: Pick<ExamPaper, 'exam_date' | 'exam_year' | 'shift'>) => `${paperDate(p)}${p.shift ? `, ${p.shift}` : ''}`;

// The board takes old files down, so the archived copy of its file comes first. #page opens the paper inside a large PDF.
export const sourceLink = (p: Pick<ExamPaper, 'copy_url' | 'source_url' | 'source_page'>) =>
  `${p.copy_url ?? p.source_url}${p.source_page && p.source_page > 1 ? `#page=${p.source_page}` : ''}`;

export type Loaded = { paperId: string; status: string; n: number; official: number; unofficial: number; unverified: number; cancelled: number };

export async function loadOfficial(supabase: SupabaseClient): Promise<{ papers: ExamPaper[]; counts: OfficialCount[]; loaded: Map<string, Loaded> }> {
  const [{ data: papers }, { data: rows }] = await Promise.all([
    supabase.from('exam_papers').select('*').order('exam_date', { ascending: false }).order('ref'),
    supabase.rpc('official_counts'),
  ]);
  const counts = (rows ?? []) as OfficialCount[];
  const loaded = new Map<string, Loaded>();
  for (const c of counts) {
    const l = loaded.get(c.ref) ?? { paperId: c.paper_id, status: c.status, n: 0, official: 0, unofficial: 0, unverified: 0, cancelled: 0 };
    for (const k of ['n', 'official', 'unofficial', 'unverified', 'cancelled'] as const) l[k] += c[k];
    loaded.set(c.ref, l);
  }
  return { papers: (papers ?? []) as ExamPaper[], counts, loaded };
}
