import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type SessionUser = { id: string; email: string | null; guest: boolean };

// The signed-in user, checked once per page however many components ask. The token's signature is verified here,
// so there is no trip to the sign-in server; the database checks the same token again on every query.
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const { data } = await createClient().auth.getClaims();
  const c = data?.claims;
  return c?.sub ? { id: c.sub, email: c.email || null, guest: !!c.is_anonymous } : null;
});

export async function requireUser(): Promise<SessionUser> {
  return (await getSessionUser()) ?? redirect('/login');
}

export type Language = 'en' | 'hi' | 'both';
export type Profile = {
  display_name: string | null;
  role: string;
  language: Language;
  target_date: string | null;
  daily_goal: number;
  plan_minutes: number | null;
  plan_started_on: string | null;
  focus_subjects: string[];
  focus_mode: 'ask' | 'keep';
  focus_asked_on: string | null;
  quick_sets?: boolean;
  quick_set_size?: number;
  quick_set_every?: 'visit' | '3h' | 'day';
  quick_set_remind?: boolean;
};

// The student's own settings row, also read once per page.
export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getSessionUser();
  if (!user) return null;
  const { data } = await createClient()
    .from('profiles')
    .select('display_name, role, language, target_date, daily_goal, plan_minutes, plan_started_on, focus_subjects, focus_mode, focus_asked_on, quick_sets, quick_set_size, quick_set_every, quick_set_remind')
    .eq('id', user.id)
    .maybeSingle();
  return (data as Profile | null) ?? null;
});

export const nameOf = (user: SessionUser | null, profile: Profile | null) =>
  user?.guest ? 'Guest' : profile?.display_name?.trim() || user?.email?.split('@')[0] || 'there';
