'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { allRows, itemKey, loadQuestions, splitKey } from '@/lib/qb';
import { grade } from '@/lib/qbCore';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

// Student side of the PYQ & Question Bank. Its attempts, answers and bookmarks have their own tables:
// nothing here touches the main practice attempts, streaks, rankings or dashboard figures.

const IMPORTANCE = ['very_high', 'high', 'medium', 'low'];

export async function startQb(form: FormData) {
  await requireUser();
  const supabase = createClient();
  const f = (k: string) => String(form.get(k) ?? '').trim();
  const source = f('source'), subject = f('subject'), topic = f('topic'), importance = f('importance'), year = f('year');
  const only = f('only'); // '', 'new', 'wrong', 'bookmarks'
  const mode = f('mode') === 'test' ? 'test' : 'practice';
  const negative = f('negative') === '0.25' ? 0.25 : 0;
  const count = Math.min(200, Math.max(5, Number(f('count')) || 25));

  const items = () => {
    let q = supabase.from('qb_items').select('source_id, qno').eq('status', 'approved');
    if (/^[0-9a-f-]{36}$/i.test(source)) q = q.eq('source_id', source);
    if (subject) q = q.eq('subject', subject);
    if (topic) q = q.eq('topic', topic);
    if (IMPORTANCE.includes(importance)) q = q.eq('importance', importance);
    return q;
  };
  type Row = { source_id: string; qno: number };
  const [rows, { data: srcs }] = await Promise.all([
    allRows<Row>((f, t) => items().order('source_id').order('qno').range(f, t)),
    supabase.from('qb_sources').select('id, year, title, exam_date, shift'),
  ]);
  let keys = rows.map((r) => itemKey(r.source_id, r.qno));
  if (/^\d{4}$/.test(year)) {
    const ids = new Set((srcs ?? []).filter((s) => String(s.year) === year).map((s) => s.id));
    keys = keys.filter((k) => ids.has(splitKey(k)!.sourceId));
  }
  if (only) {
    if (only === 'bookmarks') {
      const b = await allRows<Row>((f, t) => supabase.from('qb_bookmarks').select('source_id, qno').order('source_id').order('qno').range(f, t));
      const set = new Set(b.map((x) => itemKey(x.source_id, x.qno)));
      keys = keys.filter((k) => set.has(k));
    } else {
      const a = await allRows<Row & { is_correct: boolean | null }>((f, t) => supabase.from('qb_answers').select('source_id, qno, is_correct, attempt_id')
        .not('choice', 'is', null).order('attempt_id').order('source_id').order('qno').range(f, t));
      const seen = new Set(a.map((x) => itemKey(x.source_id, x.qno)));
      const wrong = new Set(a.filter((x) => x.is_correct === false).map((x) => itemKey(x.source_id, x.qno)));
      keys = keys.filter((k) => (only === 'new' ? !seen.has(k) : wrong.has(k)));
    }
  }
  if (!keys.length) redirect(`/qb?empty=1`);
  // A whole paper keeps its own order; any other set is shuffled.
  if (!source) for (let i = keys.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [keys[i], keys[j]] = [keys[j], keys[i]]; }
  keys = keys.slice(0, source ? 200 : count);

  const src = (srcs ?? []).find((s) => s.id === source);
  const title = src ? src.title
    : [importance && `${importance.replace('_', ' ')} importance`, subject, topic, year, only === 'bookmarks' ? 'bookmarked' : only === 'wrong' ? 'got wrong before' : only === 'new' ? 'not tried yet' : '']
      .filter(Boolean).join(' · ') || 'Mixed previous-year questions';
  const { data: att, error } = await supabase.from('qb_attempts').insert({
    title: `PYQ: ${title}`.slice(0, 200), mode, negative, items: keys,
    filter: { source: source || null, subject: subject || null, topic: topic || null, importance: importance || null, year: year || null, only: only || null },
  }).select('id').single();
  if (error || !att) redirect('/qb?error=1');
  redirect(`/qb/test/${att.id}`);
}

export type SubmitResult = { ok: true } | { ok: false; error: string };

export async function submitQb(attemptId: string, answers: Record<string, string>, marked: string[], seconds: number): Promise<SubmitResult> {
  await requireUser();
  const supabase = createClient();
  const { data: att } = await supabase.from('qb_attempts').select('id, items, status, negative').eq('id', attemptId).maybeSingle();
  if (!att) return { ok: false, error: 'Test not found.' };
  if (att.status !== 'started') return { ok: true };
  const { list } = await loadQuestions(att.items as string[]);
  const keys = list.map((x) => ({ key: x.key, correct: x.q.correct }));
  const clean: Record<string, string> = {};
  for (const k of keys) if (/^[A-D]$/.test(answers[k.key] ?? '')) clean[k.key] = answers[k.key];
  const g = grade(keys, clean, Number(att.negative) || 0);
  const mk = new Set(marked);
  const rows = keys.map((k) => {
    const p = splitKey(k.key)!;
    const choice = clean[k.key] ?? null;
    return { attempt_id: attemptId, source_id: p.sourceId, qno: p.qno, choice, is_correct: choice ? choice === k.correct : null, marked: mk.has(k.key) };
  });
  if (rows.length) {
    const { error } = await supabase.from('qb_answers').insert(rows);
    // 23505: these answers were already saved by an earlier try that failed later on. Carry on and finish it.
    if (error && error.code !== '23505') return { ok: false, error: 'Could not save your answers. Try again.' };
  }
  const { error } = await supabase.from('qb_attempts').update({
    status: 'submitted', submitted_at: new Date().toISOString(), seconds: Math.max(0, Math.min(86400, Math.round(seconds))),
    correct: g.correct, wrong: g.wrong, skipped: g.skipped, score: g.score,
  }).eq('id', attemptId);
  if (error) return { ok: false, error: 'Could not save the result. Try again.' };
  revalidatePath('/qb', 'layout');
  return { ok: true };
}

export async function toggleBookmark(key: string, on: boolean): Promise<boolean> {
  const user = await requireUser();
  const p = splitKey(key);
  if (!p) return !on;
  const supabase = createClient();
  if (on) await supabase.from('qb_bookmarks').upsert({ user_id: user.id, source_id: p.sourceId, qno: p.qno });
  else await supabase.from('qb_bookmarks').delete().eq('source_id', p.sourceId).eq('qno', p.qno);
  revalidatePath('/qb', 'layout');
  return on;
}
