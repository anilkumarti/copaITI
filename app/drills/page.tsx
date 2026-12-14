import { createClient } from '@/lib/supabase/server';
import DrillsClient, { type Best } from './DrillsClient';

export default async function DrillsPage() {
  const { data } = await createClient().rpc('my_drills');
  const best = ((data as { best?: Best } | null)?.best ?? {}) as Best;
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Practical drills</h1>
          <div className="sub">Short timed practice for the COPA practical syllabus: typing speed, Excel formulas, DOS commands and keyboard shortcuts.</div>
        </div>
      </div>
      <DrillsClient best={best} />
    </>
  );
}
