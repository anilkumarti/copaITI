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

  const groups = [
    {
      title: 'Trade subjects',
      caption: 'COPA trade syllabus (CTS 3.0)',
      track: 'trade',
      badge: 'trade',
      items: subjects.filter((s) => s.track === 'trade'),
    },
    {
      title: 'Non-trade subjects',
      caption: 'Shared across all trades',
      track: 'non_trade',
      badge: 'nontrade',
      items: subjects.filter((s) => s.track === 'non_trade'),
    },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Practice</h1>
          <div className="sub">Choose a subject, then a topic or a full subject test.</div>
        </div>
      </div>

      {groups.map((g) => (
        <section key={g.track} style={{ marginBottom: 28 }}>
          <div className="card-head" style={{ marginBottom: 12 }}>
            <h2>{g.title}</h2>
            <span className="hint">{g.caption} · {g.items.length} subjects</span>
          </div>
          <div className="tiles">
            {g.items.map((s) => (
              <Link key={s.id} href={`/practice/${s.id}`} className="tile">
                <span className={`badge ${g.badge}`} style={{ alignSelf: 'flex-start' }}>
                  {g.track === 'trade' ? 'Trade' : 'Non-trade'}
                </span>
                <span className="name">{s.name_en}</span>
                <span className="arrow meta" style={{ marginTop: 'auto' }}>Open →</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
