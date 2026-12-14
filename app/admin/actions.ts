'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { allow } from '@/lib/ratelimit';
import { parsePaper, resolvePaper } from '@/lib/questionPaper';

// Password sign-in for admins. The error text is the same for a wrong email and a wrong password.
export async function signInAdminWithPassword(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!email || !password) redirect('/admin/login?error=Enter+your+email+and+password');
  if (!(await allow('adminlogin', 8, 600))) redirect('/admin/login?error=Too+many+attempts.+Please+wait+a+few+minutes.');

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
  allowDuplicates?: boolean;
};

// Validates the JSON again on the server, works out each question's subject and topic,
// then stores the whole paper in one database call.
export async function importPaper(input: ImportInput): Promise<{ error: string; duplicates?: boolean }> {
  const parsed = parsePaper(input.json);
  if (!parsed.ok) return { error: `The JSON is not valid: ${parsed.errors[0].message}` };

  const supabase = createClient();
  const [{ data: subjects }, { data: topics }] = await Promise.all([
    supabase.from('subjects').select('id, track, slug, name_en'),
    supabase.from('topics').select('id, subject_id, slug, name_en'),
  ]);
  const catalog = { subjects: subjects ?? [], topics: topics ?? [] };
  const placed = resolvePaper(
    parsed.paper,
    { track: input.track, subjectId: input.subjectId, topicId: input.topicId },
    catalog,
  );
  if (!placed.ok) return { error: placed.errors[0].message };

  const items = parsed.paper.questions.map((q, i) => {
    const { track: _t, subject: _s, topic: _p, ...rest } = q;
    return { ...rest, topic_id: placed.placements[i].topicId };
  });

  // Warn before storing a question whose text already exists in the same topic.
  if (!input.allowDuplicates) {
    const { data: dupes } = await supabase.rpc('admin_find_duplicates', { p_items: items });
    const rows = (dupes ?? []) as { item_no: number; paper_title: string }[];
    if (rows.length > 0) {
      const nos = Array.from(new Set(rows.map((r) => r.item_no))).sort((a, b) => a - b);
      const shown = nos.slice(0, 15).join(', ') + (nos.length > 15 ? ` and ${nos.length - 15} more` : '');
      const from = Array.from(new Set(rows.map((r) => r.paper_title))).slice(0, 3).join(', ');
      return {
        error: `${nos.length} ${nos.length === 1 ? 'question already exists' : 'questions already exist'} in the same topic (question ${shown}; already in: ${from}). Remove them from the JSON, or import anyway.`,
        duplicates: true,
      };
    }
  }

  const { error } = await supabase.rpc('admin_import_paper', {
    p_title: parsed.paper.title,
    p_publish: input.publish,
    p_items: items,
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

export async function deletePaper(formData: FormData) {
  const paper = String(formData.get('paper') ?? '');
  const supabase = createClient();
  const { error } = await supabase.rpc('admin_delete_paper', { p_paper: paper });
  if (error) redirect(`/admin?error=${encodeURIComponent(error.message)}`);
  revalidatePath('/admin');
  redirect('/admin?done=deleted');
}

// Announcements shown as a banner on every student's dashboard.
export async function addAnnouncement(formData: FormData) {
  const message = String(formData.get('message') ?? '').trim();
  if (!message || message.length > 300) redirect('/admin/announcements?error=Write+1+to+300+characters');
  const { error } = await createClient().from('announcements').insert({ message });
  if (error) redirect(`/admin/announcements?error=${encodeURIComponent(error.message)}`);
  revalidatePath('/admin/announcements');
  redirect('/admin/announcements');
}

export async function setAnnouncementActive(formData: FormData) {
  const id = String(formData.get('id') ?? '');
  const active = formData.get('active') === 'true';
  await createClient().from('announcements').update({ active }).eq('id', id);
  revalidatePath('/admin/announcements');
  redirect('/admin/announcements');
}

export async function deleteAnnouncement(formData: FormData) {
  await createClient().from('announcements').delete().eq('id', String(formData.get('id') ?? ''));
  revalidatePath('/admin/announcements');
  redirect('/admin/announcements');
}

// Sets a new password for any user. The database checks the caller is an admin and hashes the password.
export async function setUserPassword(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const confirm = String(formData.get('confirm') ?? '');
  const fail = (m: string): never => redirect(`/admin/users?error=${encodeURIComponent(m)}`);
  if (!email) fail('Enter the user\'s email');
  if (password !== confirm) fail('The two passwords do not match');
  const { data, error } = await createClient().rpc('admin_set_user_password', { p_email: email, p_password: password });
  if (error) fail(error.message.replace(/^.*?:\s*/, '') || 'Could not change the password');
  revalidatePath('/admin/users');
  redirect(`/admin/users?ok=${encodeURIComponent(`Password changed for ${data}. They were signed out everywhere.`)}`);
}

// Makes an account an admin, or turns it back into a normal user. The database checks the caller is an admin.
export async function setUserRole(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  const role = formData.get('role') === 'admin' ? 'admin' : 'user';
  const fail = (m: string): never => redirect(`/admin/users?error=${encodeURIComponent(m)}`);
  if (!email) fail('Enter the user\'s email');
  const { data, error } = await createClient().rpc('admin_set_user_role', { p_email: email, p_role: role });
  if (error) fail(error.message.replace(/^.*?:\s*/, '') || 'Could not change the role');
  revalidatePath('/admin/users');
  redirect(`/admin/users?ok=${encodeURIComponent(role === 'admin' ? `${data} is now an admin.` : `${data} is now a normal user.`)}`);
}
