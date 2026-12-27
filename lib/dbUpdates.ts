import { createClient } from '@/lib/supabase/server';

// The database updates this version of the app needs. Add a line with every new file in supabase/migrations.
const REQUIRED = ['0033_speed_safety', '0034_revision', '0035_plan_hindi_home', '0036_official_papers', '0037_daily_popup', '0038_rankings_privacy', '0039_compare_top', '0040_rankings_open', '0041_exam_weights', '0042_syllabus_checklist', '0043_question_bank', '0044_leaderboard_real_names', '0045_rankings_lifetime', '0046_speed_drills', '0047_daily_from_studying', '0048_scenario_practice', '0049_challenges', '0050_leaderboard_today', '0051_challenge_students', '0052_subject_challenges', '0053_result_challenges', '0054_push_notifications', '0055_longer_notes', '0056_true_time_taken', '0066_podcasts'];

// Names of needed updates the database has not had. Admins only: the table is hidden from students.
export async function missingUpdates(): Promise<string[]> {
  const { data, error } = await createClient().from('schema_updates').select('name').in('name', REQUIRED);
  if (error) return REQUIRED;
  const done = new Set((data ?? []).map((r) => r.name as string));
  return REQUIRED.filter((n) => !done.has(n));
}
