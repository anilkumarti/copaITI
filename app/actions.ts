'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function signOut() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect('/login');
}

// Email and password sign-in for students. The message is the same for a wrong email or password.
export async function signInWithPassword(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!email || !password) redirect('/login?error=Enter+your+email+and+password');

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect('/login?error=Wrong+email+or+password');
  redirect('/dashboard');
}

export async function sendMagicLink(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  if (!email) redirect('/login?error=Enter+your+email');

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const supabase = createClient();

  // A guest who adds an email keeps the same account and all their results.
  // If that email already has an account, fall through to a normal sign-in link.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user?.is_anonymous) {
    const { error: upgradeError } = await supabase.auth.updateUser({ email }, { emailRedirectTo: `${siteUrl}/auth/callback` });
    if (!upgradeError) redirect('/login?sent=1');
  }

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${siteUrl}/auth/callback` },
  });
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);
  redirect('/login?sent=1');
}

// Guest access: a Supabase anonymous user. It has the same row-level rules as a signed-in user
// (own rows only), but its data lives with this browser session and is lost on sign out.
export async function signInAsGuest() {
  const supabase = createClient();
  const { error } = await supabase.auth.signInAnonymously();
  if (error) {
    const msg = /anonymous/i.test(error.message)
      ? 'Guest access is not enabled yet. Turn on "Allow anonymous sign-ins" in Supabase Authentication settings.'
      : error.message;
    redirect(`/login?error=${encodeURIComponent(msg)}`);
  }
  redirect('/dashboard');
}

// Starts a test on one difficulty batch of a paper (batch 0 is the whole paper).
export async function startBatchAttempt(formData: FormData) {
  const paper = String(formData.get('paper') ?? '');
  const batch = Number(formData.get('batch') ?? 0);
  const mode = String(formData.get('mode') ?? 'practice');
  const negative = formData.get('negative') === 'on';

  const supabase = createClient();
  const { data, error } = await supabase.rpc('start_batch_attempt', {
    p_paper: paper,
    p_batch: batch,
    p_mode: mode,
    p_negative: negative,
  });
  if (error || !data) redirect(`/practice/paper/${paper}?error=${encodeURIComponent(error?.message ?? 'Could not start')}`);
  redirect(`/test/${data}`);
}

export async function startAttempt(formData: FormData) {
  const track = String(formData.get('track'));
  const subjectId = String(formData.get('subject_id'));
  const topicId = String(formData.get('topic_id') ?? '') || null;
  const mode = String(formData.get('mode'));
  const count = Number(formData.get('count') ?? 25);
  const negative = formData.get('negative') === 'on';

  const supabase = createClient();
  const { data, error } = await supabase.rpc('start_attempt', {
    p_track: track,
    p_subject_id: subjectId,
    p_topic_id: topicId,
    p_mode: mode,
    p_count: count,
    p_negative: negative,
  });
  if (error || !data) {
    redirect(`/practice/${subjectId}?error=${encodeURIComponent(error?.message ?? 'Could not start')}`);
  }
  redirect(`/test/${data}`);
}
