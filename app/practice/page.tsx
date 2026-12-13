import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

type Subject = { id: string; track: string; name_en: string; slug: string };

export default async function PracticePage() {
  const supabase = createClient();
  const { data } = await supabase
    .from('subjects')
    .select('id, track, name_en, slug')
    .order('track')
    .order('sort_order');
  const subjects = (data ?? []) as Subject[];

  const groups: { title: string; track: string; items: Subject[] }[] = [
    { title: 'Trade (COPA)', track: 'trade', items: subjects.filter((s) => s.track === 'trade') },
    { title: 'Non-trade (shared)', track: 'non_trade', items: subjects.filter((s) => s.track === 'non_trade') },
  ];

  return (
    <>
      <h1>Practice</h1>
      {groups.map((g) => (
        <div className="card" key={g.track}>
          <h2>{g.title}</h2>
          <ul>
            {g.items.map((s) => (
              <li key={s.id}><Link href={`/practice/${s.id}`}>{s.name_en}</Link></li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}
