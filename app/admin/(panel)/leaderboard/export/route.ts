import { createClient } from '@/lib/supabase/server';
import { csvCell, parseFilters, type LbRow } from '@/lib/leaderboard';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const f = parseFilters(sp);
  const { data, error } = await createClient().rpc('admin_leaderboard', { p_days: f.days, p_track: f.track, p_include_guests: f.guests, p_include_admins: f.admins });
  if (error) return new Response('Admin only', { status: 403 });
  const rows = (data ?? []) as LbRow[];
  const head = ['Name', 'Email', 'Questions answered', 'Correct', 'Accuracy %', 'Tests', 'Best score %', 'Avg sec per question', 'Streak', 'Days active', 'Last active'];
  const lines = [head.join(',')].concat(
    rows.map((r) => [r.name, r.email, r.answered, r.correct, r.accuracy, r.tests, r.best_pct, r.avg_sec, r.streak, r.days_active, r.last_active ?? ''].map(csvCell).join(',')),
  );
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="students.csv"', 'cache-control': 'no-store' } });
}
