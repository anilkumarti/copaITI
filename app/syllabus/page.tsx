import { createClient } from '@/lib/supabase/server';
import { loadSyllabus } from '@/lib/syllabus';
import SyllabusClient from './SyllabusClient';

export const dynamic = 'force-dynamic';

export default async function SyllabusPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const signedIn = !!user && !user.is_anonymous;
  const data = await loadSyllabus(supabase, signedIn ? user!.id : null, signedIn);
  return <SyllabusClient data={data} />;
}
