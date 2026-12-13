import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import PaperWizard from './PaperWizard';

export default async function NewPaperPage() {
  const supabase = createClient();
  const [{ data: subjects }, { data: topics }] = await Promise.all([
    supabase.from('subjects').select('id, track, slug, name_en').order('track').order('sort_order'),
    supabase.from('topics').select('id, subject_id, slug, name_en').order('sort_order'),
  ]);

  return (
    <>
      <div className="page-head">
        <div>
          <div className="muted" style={{ fontSize: '0.85rem', marginBottom: 4 }}>
            <Link href="/admin">Papers</Link> / New
          </div>
          <h1>New question paper</h1>
          <div className="sub">Paste the JSON, check the preview, then publish. Category, subject and topic can come from the JSON.</div>
        </div>
      </div>
      <PaperWizard subjects={subjects ?? []} topics={topics ?? []} />
    </>
  );
}
