'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { istDay } from '@/lib/focus';
import { asLang } from '@/lib/lang';
import { allow } from '@/lib/ratelimit';
import { requireUser } from '@/lib/session';

const TOO_MANY = 'Too many attempts. Please wait a few minutes and try again.';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
  if (!(await allow('login', 10, 600))) redirect(`/login?error=${encodeURIComponent(TOO_MANY)}`);

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect('/login?error=Wrong+email+or+password');
  redirect('/dashboard');
}

// The address the student is using right now, so emailed links always return to the same site.
const siteUrl = async () => {
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  if (host) return `${host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https'}://${host}`;
  return process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
};
const back = (path: string, key: 'error' | 'ok', msg: string): never => redirect(`${path}?${key}=${encodeURIComponent(msg)}`);
const validPassword = (pw: string) => pw.length >= 8 && /[A-Za-z]/.test(pw) && /[0-9]/.test(pw);
const PASSWORD_RULE = 'Password needs at least 8 characters, with a letter and a number';

// Creates an account. A guest keeps the same account and all their results; the email is
// confirmed first if Supabase has confirmation switched on.
export async function signUp(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim().slice(0, 60);
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!name || !email) back('/signup', 'error', 'Enter your name and email');
  if (!validPassword(password)) back('/signup', 'error', PASSWORD_RULE);
  if (password !== String(formData.get('confirm') ?? '')) back('/signup', 'error', 'The two passwords do not match');
  if (!(await allow('signup', 5, 3600))) back('/signup', 'error', TOO_MANY);

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const emailRedirectTo = `${await siteUrl()}/auth/callback`;

  if (user?.is_anonymous) {
    const { error } = await supabase.auth.updateUser({ email, password, data: { name } }, { emailRedirectTo });
    if (error) back('/signup', 'error', /registered|exists/i.test(error.message) ? 'That email already has an account. Sign in instead.' : error.message);
    await supabase.from('profiles').update({ display_name: name }).eq('id', user.id);
    back('/signup', 'ok', 'Almost done. Open the email we sent and confirm it. Your results so far are kept.');
  }

  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo } });
  if (error) back('/signup', 'error', error.message);
  if (data.session) redirect('/dashboard');
  back('/signup', 'ok', 'Account created. Open the email we sent to confirm it, then sign in.');
}

export async function forgotPassword(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim();
  if (!email) back('/forgot-password', 'error', 'Enter your email');
  if (!(await allow('forgot', 5, 3600))) back('/forgot-password', 'error', TOO_MANY);
  await createClient().auth.resetPasswordForEmail(email, { redirectTo: `${await siteUrl()}/auth/callback?next=/reset-password` });
  // Same answer whether or not the email has an account.
  back('/forgot-password', 'ok', 'If that email has an account, a reset link is on its way.');
}

// Used after following the reset link (a recovery session is open) and nowhere else.
export async function resetPassword(formData: FormData) {
  const password = String(formData.get('password') ?? '');
  if (!validPassword(password)) back('/reset-password', 'error', PASSWORD_RULE);
  if (password !== String(formData.get('confirm') ?? '')) back('/reset-password', 'error', 'The two passwords do not match');
  const { error } = await createClient().auth.updateUser({ password });
  if (error) back('/reset-password', 'error', error.message);
  redirect('/dashboard');
}

export async function updateProfile(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim().slice(0, 60);
  const phoneRaw = String(formData.get('phone') ?? '').trim();
  const language = asLang(formData.get('language'));
  const targetDate = String(formData.get('target_date') ?? '') || null;
  if (!name) back('/profile', 'error', 'Name cannot be empty');
  if (phoneRaw && !/^\+?[0-9 ]{7,15}$/.test(phoneRaw)) back('/profile', 'error', 'Phone number should be 7 to 15 digits, with an optional +');
  if (targetDate && !/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) back('/profile', 'error', 'Enter a valid exam date');

  const user = await requireUser();
  const { error } = await createClient()
    .from('profiles')
    .update({ display_name: name, phone: phoneRaw || null, language, target_date: targetDate })
    .eq('id', user.id);
  if (error) back('/profile', 'error', 'Could not save your changes');
  back('/profile', 'ok', 'Profile saved');
}

export async function changePassword(formData: FormData) {
  const current = String(formData.get('current') ?? '');
  const password = String(formData.get('password') ?? '');
  if (!validPassword(password)) back('/profile', 'error', PASSWORD_RULE);
  if (password !== String(formData.get('confirm') ?? '')) back('/profile', 'error', 'The two new passwords do not match');

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) redirect('/login');
  const { error: checkError } = await supabase.auth.signInWithPassword({ email: user.email, password: current });
  if (checkError) back('/profile', 'error', 'Your current password is wrong');
  const { error } = await supabase.auth.updateUser({ password });
  if (error) back('/profile', 'error', error.message);
  back('/profile', 'ok', 'Password changed');
}

// Deletes the account and every result with it. The page asks the user to type DELETE first.
export async function deleteAccount(formData: FormData) {
  if (String(formData.get('confirm') ?? '').trim() !== 'DELETE') back('/profile', 'error', 'Type DELETE to confirm');
  const supabase = createClient();
  const { error } = await supabase.rpc('delete_my_account');
  if (error) back('/profile', 'error', error.message);
  await supabase.auth.signOut();
  back('/login', 'error', 'Your account and results were deleted');
}

// Guest access: a Supabase anonymous user. It has the same row-level rules as a signed-in user
// (own rows only), but its data lives with this browser session and is lost on sign out.
export async function signInAsGuest() {
  if (!(await allow('guest', 8, 3600))) redirect(`/login?error=${encodeURIComponent(TOO_MANY)}`);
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
  // "Your test" can send several topics; every other form sends one topic or none.
  const topicIds = [...new Set(formData.getAll('topic_ids').map(String).filter((v) => UUID.test(v)))];
  const topicId = topicIds.length === 1 ? topicIds[0] : String(formData.get('topic_id') ?? '') || null;
  const mode = String(formData.get('mode'));
  const count = Number(formData.get('count') ?? 25);
  const negative = formData.get('negative') === 'on';
  // Sent only when ticked, so an unticked test is started exactly as before.
  const unattempted = formData.get('unattempted') === 'on';

  const supabase = createClient();
  const { data, error } = await supabase.rpc('start_attempt', {
    p_track: track,
    p_subject_id: subjectId,
    p_topic_id: topicId,
    p_mode: mode,
    p_count: count,
    p_negative: negative,
    ...(unattempted ? { p_unattempted: true } : {}),
    // Sent only for several topics, so every other test is started exactly as before.
    ...(topicIds.length > 1 ? { p_topic_ids: topicIds } : {}),
  });
  if (error || !data) {
    redirect(`/practice/${subjectId}?error=${encodeURIComponent(error?.message ?? 'Could not start')}`);
  }
  redirect(`/test/${data}`);
}

// The tests below are built by the database from the student's own work, then opened on the test screen.
async function open(fn: string, args: Record<string, unknown>, onError: string): Promise<never> {
  const { data, error } = await createClient().rpc(fn, args);
  if (error || !data) redirect(`${onError}${onError.includes('?') ? '&' : '?'}error=${encodeURIComponent(error?.message ?? 'Could not start. Try again.')}`);
  redirect(`/test/${data}`);
}
const idIn = (formData: FormData | undefined, name: string) => {
  const v = String(formData?.get(name) ?? '');
  return UUID.test(v) ? v : null;
};

// Questions the student got wrong and has not yet got right on two different days.
export async function startMistakesAttempt(formData?: FormData) {
  await open('start_mistakes_attempt', { p_count: 20, p_topic: idIn(formData, 'topic') }, '/revise');
}

// Questions that describe a real situation, from one trade subject or all of them.
export async function startScenarioAttempt(formData?: FormData) {
  const n = Number(formData?.get('count'));
  await open('start_scenario_attempt', { p_subject: idIn(formData, 'subject'), p_count: [10, 20, 30].includes(n) ? n : 20 }, '/practice');
}

// Questions due for revision today, topped up from weak topics.
export async function startReview(formData?: FormData) {
  const n = Number(formData?.get('count'));
  await open('start_review_attempt', { p_count: [10, 20, 30].includes(n) ? n : 10 }, '/revise');
}

// Ten questions on one topic at the level that suits the student now.
export async function startTopicQuiz(formData: FormData) {
  const topic = idIn(formData, 'topic');
  if (!topic) redirect('/learn');
  await open('start_topic_quiz', { p_topic: topic, p_count: 10 }, `/learn/${topic}`);
}

// Questions written on the facts asked in earlier papers, by topic, by subject or from all of them.
export async function startPastQuestions(formData: FormData) {
  await open('start_past_attempt', { p_topic: idIn(formData, 'topic'), p_subject: idIn(formData, 'subject'), p_count: 20 }, '/practice/previous');
}

// ---- Original previous-year papers ----
const REF = /^[a-z0-9-]{3,60}$/;
export async function startOfficialPaper(formData: FormData) {
  const ref = String(formData.get('ref') ?? '');
  if (!REF.test(ref)) redirect('/practice/pyq');
  await open('start_official_paper', { p_ref: ref, p_timed: formData.get('mode') === 'exam' }, `/practice/pyq/${ref}`);
}

// Untimed practice from any mix of years, papers, subject and topic.
export async function startOfficialMix(formData: FormData) {
  const years = formData.getAll('year').map(Number).filter((y) => Number.isInteger(y) && y > 1989 && y < 2101);
  const ref = String(formData.get('ref') ?? '');
  await open('start_official_mix', {
    p_years: years.length ? years : null, p_refs: REF.test(ref) ? [ref] : null,
    p_subject: idIn(formData, 'subject'), p_topic: idIn(formData, 'topic'), p_count: Number(formData.get('count')) || 20,
  }, '/practice/pyq');
}

export async function retryWrong(formData: FormData) {
  const id = idIn(formData, 'attempt');
  if (!id) redirect('/progress');
  await open('start_retry_wrong', { p_attempt: id }, '/practice/pyq');
}

// ---- Study plan ----
// A preset (30, 60 or 90 days) or the student's own date, and the minutes they have each day.
export async function savePlan(formData: FormData) {
  const user = await requireUser();
  const minutes = Number(formData.get('minutes'));
  const preset = Number(formData.get('preset'));
  const own = String(formData.get('target_date') ?? '');
  const inDays = (n: number) => new Date(Date.parse(`${istDay()}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
  const target = [30, 60, 90].includes(preset) ? inDays(preset) : own;
  if (![30, 45, 60, 90, 120, 180].includes(minutes)) back('/plan', 'error', 'Choose how long you can study each day');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(target) || target < istDay() || target > inDays(730)) back('/plan', 'error', 'Choose 30, 60 or 90 days, or a date in the next two years');
  const { error } = await createClient().from('profiles').update({ plan_minutes: minutes, target_date: target, plan_started_on: istDay() }).eq('id', user.id);
  if (error) back('/plan', 'error', 'Could not save your plan. Try again.');
  revalidatePath('/dashboard');
  back('/plan', 'ok', 'Your plan is ready');
}

export async function stopPlan() {
  const user = await requireUser();
  await createClient().from('profiles').update({ plan_minutes: null, plan_started_on: null }).eq('id', user.id);
  revalidatePath('/dashboard');
  back('/plan', 'ok', 'Plan removed. Your progress is unchanged.');
}

export async function setDailyGoal(formData: FormData) {
  const goal = Number(formData.get('goal') ?? 20);
  if (!Number.isFinite(goal)) redirect('/dashboard');
  await createClient().rpc('set_daily_goal', { p_goal: Math.round(goal) });
  revalidatePath('/dashboard');
  redirect('/dashboard');
}

// Today's 10-question challenge (about half from the student's focus subjects, the rest the same for everyone). Opens the test, or the result if it is already done.
export async function startDaily() {
  const supabase = createClient();
  const { data: id, error } = await supabase.rpc('start_daily_attempt');
  if (error || !id) redirect(`/dashboard?error=${encodeURIComponent(error?.message ?? 'Could not start the daily challenge')}`);
  const { data: a } = await supabase.from('attempts').select('status').eq('id', id as string).maybeSingle();
  redirect(a?.status === 'submitted' ? `/result/${id}` : `/test/${id}`);
}

// ---- What am I studying ----

async function validSubjects(ids: string[]) {
  const supabase = createClient();
  const wanted = [...new Set(ids.filter((i) => UUID.test(i)))].slice(0, 3);
  if (!wanted.length) return [];
  const { data } = await supabase.from('subjects').select('id').in('id', wanted);
  const ok = new Set((data ?? []).map((s) => s.id as string));
  return wanted.filter((i) => ok.has(i));
}

// From the daily prompt: save the choice (optionally "keep it, don't ask again").
export async function saveFocus(ids: string[], keep: boolean) {
  const user = await requireUser();
  const subjects = await validSubjects(Array.isArray(ids) ? ids.map(String) : []);
  const patch: Record<string, unknown> = { focus_subjects: subjects, focus_asked_on: istDay() };
  if (subjects.length) patch.focus_mode = keep ? 'keep' : 'ask';
  const { error } = await createClient().from('profiles').update(patch).eq('id', user.id);
  revalidatePath('/', 'layout');
  return { ok: !error };
}

// "Skip for today": counts as asked, keeps whatever was chosen before.
export async function skipFocus() {
  const user = await requireUser();
  await createClient().from('profiles').update({ focus_asked_on: istDay() }).eq('id', user.id);
  revalidatePath('/', 'layout');
  return { ok: true };
}

// From the profile page.
export async function updateFocus(formData: FormData) {
  const user = await requireUser();
  const subjects = await validSubjects(formData.getAll('subject').map(String));
  if (formData.getAll('subject').length > 3) back('/profile', 'error', 'Pick up to 3 subjects');
  const mode = formData.get('mode') === 'keep' ? 'keep' : 'ask';
  const { error } = await createClient().from('profiles').update({ focus_subjects: subjects, focus_mode: mode, focus_asked_on: istDay() }).eq('id', user.id);
  if (error) back('/profile', 'error', 'Could not save your focus subjects');
  revalidatePath('/', 'layout');
  back('/profile', 'ok', subjects.length ? 'Focus subjects saved' : 'Focus cleared');
}

const QUICK_SIZES = [5, 10, 15, 20, 25, 30];
const QUICK_EVERY = ['visit', '3h', 'day'];

// Quick sets: the switch and how many questions each set has.
export async function updateQuickSets(formData: FormData) {
  const user = await requireUser();
  const size = Number(formData.get('size'));
  const { error } = await createClient().from('profiles')
    .update({
      quick_sets: formData.get('on') === 'on',
      quick_set_size: QUICK_SIZES.includes(size) ? size : 15,
      quick_set_every: QUICK_EVERY.includes(String(formData.get('every'))) ? String(formData.get('every')) : 'visit',
      quick_set_remind: formData.get('remind') === 'on',
    })
    .eq('id', user.id);
  if (error) back('/profile', 'error', 'Could not save quick sets');
  revalidatePath('/', 'layout');
  back('/profile', 'ok', formData.get('on') === 'on' ? 'Quick sets will open by themselves when you open the app' : 'Quick sets open only from the bolt button at the top');
}

// Full mock: 75 trade + 25 general questions in 2 hours. An unfinished one is opened again.
export async function startFullMock() {
  const { data, error } = await createClient().rpc('start_full_mock');
  if (error || !data) redirect(`/practice?error=${encodeURIComponent(error?.message ?? 'Could not start the mock')}`);
  redirect(`/test/${data}`);
}

// Weekly exam-day rehearsal: a full mock that can only be started on Sunday from 10:00 to 10:30 India time.
export async function startRehearsal() {
  const { data, error } = await createClient().rpc('start_rehearsal');
  if (error || !data) redirect(`/rehearsal?error=${encodeURIComponent(error?.message ?? 'Could not start the rehearsal')}`);
  redirect(`/test/${data}`);
}

export async function reportQuestion(attemptId: string, position: number, reason: string, note: string): Promise<{ ok: boolean; error?: string }> {
  const { error } = await createClient().rpc('report_question', { p_attempt: attemptId, p_position: position, p_reason: reason, p_note: note });
  return error ? { ok: false, error: error.message } : { ok: true };
}
