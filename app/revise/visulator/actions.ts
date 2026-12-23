'use server';

import { revalidatePath } from 'next/cache';
import { visualItem, visualSubject } from '@/lib/visulator';
import { getSessionUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

const MARKS = ['learned', 'revise', 'starred'] as const;

// Turn Learned, Revise later or Bookmark on or off for one concept.
export async function setVisualMark(subject: string, item: string, mark: string, on: boolean): Promise<{ ok: boolean; error?: string }> {
  const s = visualSubject(subject);
  if (!s || !visualItem(s, item) || !(MARKS as readonly string[]).includes(mark)) return { ok: false, error: 'Unknown item' };
  if (!(await getSessionUser())) return { ok: false, error: 'Please sign in' };
  const { error } = await createClient().rpc('set_visual_mark', { p_item: `${subject}/${item}`, p_mark: mark, p_on: on === true });
  if (error) return { ok: false, error: error.message };
  revalidatePath('/revise/visulator', 'layout');
  return { ok: true };
}
