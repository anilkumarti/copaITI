import Link from 'next/link';
import { confusedPairs, pairKey } from '@/lib/lookalikes';
import { requireUser } from '@/lib/session';
import { PAIRS } from '@/lib/trainers';
import { createClient } from '@/lib/supabase/server';
import DrillsClient, { type Best, type Kind, type MixUp } from './DrillsClient';

export const metadata = { title: 'Trainers' };

const KINDS: Kind[] = ['speed', 'pairs', 'menus', 'keys', 'fullforms', 'shortcuts', 'excel', 'dos', 'typing'];

export default async function DrillsPage(props: { searchParams: Promise<{ kind?: string }> }) {
  const { kind } = await props.searchParams;
  const user = await requireUser();
  const supabase = createClient();
  const [{ data }, { data: wrongRows }] = await Promise.all([
    supabase.rpc('my_drills'),
    supabase.from('attempt_answers').select('selected_key, question_versions(options)')
      .eq('user_id', user.id).eq('is_correct', false).not('selected_key', 'is', null)
      .order('updated_at', { ascending: false }).limit(800),
  ]);
  type Opt = { key: string; en?: string };
  type Row = { selected_key: string; question_versions: { options: Opt[] } | { options: Opt[] }[] | null };
  const wrong = ((wrongRows ?? []) as unknown as Row[]).flatMap((r) => {
    const v = Array.isArray(r.question_versions) ? r.question_versions[0] : r.question_versions;
    const opts = v?.options ?? [];
    const chosen = opts.find((o) => o.key === r.selected_key)?.en;
    return chosen ? [{ chosen, others: opts.filter((o) => o.key !== r.selected_key).map((o) => o.en ?? '') }] : [];
  });
  const counts = confusedPairs(wrong, PAIRS);
  const mixups: MixUp[] = PAIRS.filter((p) => counts.has(pairKey(p)))
    .map((p) => ({ key: pairKey(p), a: p.a, b: p.b, times: counts.get(pairKey(p))! }))
    .sort((x, y) => y.times - x.times).slice(0, 6);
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
      <DrillsClient best={best} first={first} key={first} mixups={mixups} />
    </>
  );
}
