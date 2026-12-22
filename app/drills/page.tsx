import Link from 'next/link';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import DrillsClient, { type Best, type Kind } from './DrillsClient';

export const metadata = { title: 'Trainers' };

const KINDS: Kind[] = ['speed', 'pairs', 'menus', 'keys', 'fullforms', 'shortcuts', 'excel', 'dos', 'typing'];

export default async function DrillsPage(props: { searchParams: Promise<{ kind?: string }> }) {
  const { kind } = await props.searchParams;
  await requireUser();
  const { data } = await createClient().rpc('my_drills');
  const best = ((data as { best?: Best } | null)?.best ?? {}) as Best;
  const first = KINDS.find((k) => k === kind) ?? 'speed';
  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/revise">Revise</Link> › Trainers</div>
          <h1>Trainers</h1>
          <div className="sub">A few minutes each. For facts you must recall fast in the exam.</div>
        </div>
      </div>
      <DrillsClient best={best} first={first} key={first} />
    </>
  );
}
