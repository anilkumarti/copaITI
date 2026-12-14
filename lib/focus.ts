import { createClient } from '@/lib/supabase/server';

export type Focus = { subjects: string[]; mode: 'ask' | 'keep'; askedOn: string | null };

export const istDay = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

type Sb = ReturnType<typeof createClient>;

export async function getFocus(supabase: Sb, uid: string): Promise<Focus> {
  const { data } = await supabase.from('profiles').select('focus_subjects, focus_mode, focus_asked_on').eq('id', uid).maybeSingle();
  return {
    subjects: ((data?.focus_subjects as string[] | null) ?? []).filter(Boolean),
    mode: data?.focus_mode === 'keep' ? 'keep' : 'ask',
    askedOn: (data?.focus_asked_on as string | null) ?? null,
  };
}

export type FocusPaper = { id: string; title: string; subject_id: string; tried: boolean };

// Papers that have questions in the focus subjects, not-yet-tried first.
export async function focusPapers(supabase: Sb, subjectIds: string[]): Promise<FocusPaper[]> {
  if (!subjectIds.length) return [];
  const { data: counts } = await supabase.rpc('paper_batch_counts');
  const pairs = new Map<string, string>();
  for (const c of (counts ?? []) as { paper_id: string; subject_id: string }[]) {
    if (subjectIds.includes(c.subject_id) && !pairs.has(c.paper_id)) pairs.set(c.paper_id, c.subject_id);
  }
  const ids = [...pairs.keys()];
  if (!ids.length) return [];
  const [{ data: papers }, { data: done }] = await Promise.all([
    supabase.from('papers').select('id, title').in('id', ids).eq('status', 'published'),
    supabase.from('attempts').select('paper_id').eq('status', 'submitted').in('paper_id', ids),
  ]);
  const tried = new Set((done ?? []).map((d) => d.paper_id as string));
  return ((papers ?? []) as { id: string; title: string }[])
    .map((p) => ({ id: p.id, title: p.title, subject_id: pairs.get(p.id)!, tried: tried.has(p.id) }))
    .sort((a, b) => Number(a.tried) - Number(b.tried) || a.title.localeCompare(b.title));
}
