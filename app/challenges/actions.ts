'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { pushSoon } from '@/lib/pushSend';
import { createClient } from '@/lib/supabase/server';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CODE = /^[0-9a-f]{12}$/;
const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const back = (to: string, msg: string): never => redirect(`${to}${to.includes('?') ? '&' : '?'}error=${encodeURIComponent(msg)}`);
const idOf = (f: FormData) => {
  const id = str(f, 'id');
  if (!UUID.test(id)) redirect('/challenges');
  return id;
};

export async function setUsername(_: unknown, f: FormData): Promise<{ ok: boolean; error?: string; username?: string }> {
  const { data, error } = await createClient().rpc('set_username', { p_username: str(f, 'username').slice(0, 30) });
  if (error) return { ok: false, error: error.message };
  revalidatePath('/challenges');
  return { ok: true, username: data as string };
}

// p_kind full_mock | paper | official. With no opponent chosen it makes an invite-link challenge.
export async function createChallenge(f: FormData) {
  const kind = str(f, 'kind');
  const test = str(f, 'test'); // paper id with ":batch", subject id with ":size", or an official ref
  const [paper, batch] = test.split(':');
  const opponent = str(f, 'opponent');
  if (str(f, 'how') === 'list' && !UUID.test(opponent)) back('/challenges/new', 'Choose a student from the list first.');
  const args = {
    p_kind: kind,
    p_paper: kind === 'paper' && UUID.test(paper) ? paper : null,
    p_batch: kind === 'paper' ? Math.min(4, Math.max(0, Number(batch) || 0)) : kind === 'subject' ? ([10, 25, 50].includes(Number(batch)) ? Number(batch) : 25) : 0,
    p_ref: kind === 'official' ? test.slice(0, 60) : kind === 'subject' && UUID.test(paper) ? paper : null,
    p_negative: f.get('negative') === 'on',
  };
  const { data, error } = UUID.test(opponent)
    ? await createClient().rpc('create_challenge_vs', { ...args, p_opponent: opponent })
    : await createClient().rpc('create_challenge', { ...args, p_username: null });
  if (error || !data) back('/challenges/new', error?.message ?? 'Could not create the challenge');
  pushSoon();
  redirect(`/challenges/${data}?sent=1`);
}

export async function respondChallenge(f: FormData) {
  const id = idOf(f);
  const { error } = await createClient().rpc('respond_challenge', { p_challenge: id, p_accept: str(f, 'accept') === '1' });
  if (error) back(`/challenges/${id}`, error.message);
  pushSoon();
  revalidatePath('/challenges');
  redirect(`/challenges/${id}`);
}

export async function cancelChallenge(f: FormData) {
  const id = idOf(f);
  const { error } = await createClient().rpc('cancel_challenge', { p_challenge: id });
  if (error) back(`/challenges/${id}`, error.message);
  redirect(`/challenges/${id}`);
}

export async function startChallenge(f: FormData) {
  const id = idOf(f);
  const { data, error } = await createClient().rpc('start_challenge_attempt', { p_challenge: id });
  if (error || !data) back(`/challenges/${id}`, error?.message ?? 'Could not start');
  redirect(`/test/${data}`);
}

export async function acceptInvite(f: FormData) {
  const code = str(f, 'code');
  if (!CODE.test(code)) redirect('/challenges');
  const { data, error } = await createClient().rpc('accept_invite', { p_code: code });
  if (error || !data) back(`/challenges/join/${code}`, error?.message ?? 'Could not accept');
  pushSoon();
  redirect(`/challenges/${data}`);
}

export async function rematch(f: FormData) {
  const id = idOf(f);
  const { data, error } = await createClient().rpc('rematch_challenge', { p_challenge: id });
  if (error || !data) back(`/challenges/${id}`, error?.message ?? 'Could not start a rematch');
  pushSoon();
  redirect(`/challenges/${data}?sent=1`);
}

// "Challenge a friend" on a result page: the students to choose from, then the same test sent to the chosen ones.
export type PickStudent = { id: string; name: string; username: string | null; active: string | null };
export async function studentsToChallenge(): Promise<PickStudent[]> {
  const { data } = await createClient().rpc('challenge_students');
  return ((data ?? []) as PickStudent[]).slice(0, 500);
}

export async function sendResultChallenge(attemptId: string, ids: string[]): Promise<{ ok: true; sent: number } | { ok: false; error: string }> {
  const opponents = ids.filter((x) => UUID.test(x)).slice(0, 10);
  if (!UUID.test(attemptId) || !opponents.length) return { ok: false, error: 'Choose a student from the list.' };
  const { data, error } = await createClient().rpc('create_result_challenge', { p_attempt: attemptId, p_opponents: opponents });
  if (error) return { ok: false, error: error.message };
  pushSoon();
  revalidatePath('/challenges');
  return { ok: true, sent: Number(data) || 0 };
}

// From the banner: accept (if not yet) and open the test in one tap.
export async function acceptAndStart(f: FormData) {
  const id = idOf(f);
  const supabase = createClient();
  const { data: c } = await supabase.from('challenges').select('status').eq('id', id).maybeSingle();
  if (c?.status === 'pending') {
    const { error } = await supabase.rpc('respond_challenge', { p_challenge: id, p_accept: true });
    if (error) back(`/challenges/${id}`, error.message);
    pushSoon();
  }
  const { data, error } = await supabase.rpc('start_challenge_attempt', { p_challenge: id });
  if (error || !data) back(`/challenges/${id}`, error?.message ?? 'Could not start');
  revalidatePath('/', 'layout');
  redirect(`/test/${data}`);
}
