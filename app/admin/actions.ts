'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { parsePaper } from '@/lib/questionPaper';

export async function sendAdminLink(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  if (!email) redirect('/admin/login?error=Enter+your+email');

  // Tells /auth/callback to land this sign-in in /admin.
  cookies().set('login_intent', 'admin', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 15 * 60 });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${siteUrl}/auth/callback` },
  });
  if (error) redirect(`/admin/login?error=${encodeURIComponent(error.message)}`);
  redirect('/admin/login?sent=1');
}

// Password sign-in for admins. The error text is the same for a wrong email and a wrong password.
export async function signInAdminWithPassword(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!email || !password) redirect('/admin/login?error=Enter+your+email+and+password');

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect('/admin/login?error=Wrong+email+or+password');
  redirect('/admin');
}

export async function signOutAdmin() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect('/admin/login');
}

export type ImportInput = {
  track: string;
  subjectId: string;
  topicId: string;
  json: string;
  publish: boolean;
};

// Validates the JSON again on the server, then stores the whole paper in one database call.
export async function importPaper(input: ImportInput): Promise<{ error: string }> {
  if (input.track !== 'trade' && input.track !== 'non_trade') return { error: 'Choose a category.' };
  if (!input.subjectId || !input.topicId) return { error: 'Choose a subject and a topic.' };

  const parsed = parsePaper(input.json);
  if (!parsed.ok) return { error: `The JSON is not valid: ${parsed.errors[0].message}` };

  const supabase = createClient();
  const { error } = await supabase.rpc('admin_import_paper', {
    p_track: input.track,
    p_subject_id: input.subjectId,
    p_topic_id: input.topicId,
    p_title: parsed.paper.title,
    p_publish: input.publish,
    p_items: parsed.paper.questions,
  });
  if (error) {
    return { error: error.message === 'admin only' ? 'This account is not an admin.' : error.message };
  }

  revalidatePath('/admin');
  redirect(`/admin?done=${input.publish ? 'published' : 'draft'}&n=${parsed.paper.questions.length}`);
}

export async function setPaperStatus(formData: FormData) {
  const paper = String(formData.get('paper') ?? '');
  const status = String(formData.get('status') ?? '');
  const supabase = createClient();
  const { error } = await supabase.rpc('admin_set_paper_status', { p_paper: paper, p_status: status });
  if (error) redirect(`/admin?error=${encodeURIComponent(error.message)}`);
  revalidatePath('/admin');
  redirect(`/admin?done=${status}`);
}
