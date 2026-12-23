import { createClient } from '@/lib/supabase/server';

export type VisualMark = { learned: boolean; revise: boolean; starred: boolean };
export const NO_MARK: VisualMark = { learned: false, revise: false, starred: false };

// The student's marks for one subject, keyed by item id.
export async function getVisualMarks(subject: string, userId: string): Promise<Record<string, VisualMark>> {
  const { data } = await createClient()
    .from('visual_marks').select('item, learned, revise, starred')
    .eq('user_id', userId);
  const out: Record<string, VisualMark> = {};
  for (const r of (data ?? []) as ({ item: string } & VisualMark)[]) {
    if (r.item.startsWith(`${subject}/`)) out[r.item.slice(subject.length + 1)] = { learned: r.learned, revise: r.revise, starred: r.starred };
  }
  return out;
}
