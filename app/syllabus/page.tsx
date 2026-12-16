import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { loadSyllabus } from '@/lib/syllabus';
import SyllabusClient from './SyllabusClient';

export const metadata = { title: 'Syllabus tracker' };
export const dynamic = 'force-dynamic';

export default async function SyllabusPage() {
  const supabase = createClient();
  const user = await requireUser();
  const signedIn = !user.guest;
  const data = await loadSyllabus(supabase, signedIn ? user.id : null, signedIn);
  return <SyllabusClient data={data} />;
}
