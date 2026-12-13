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

  const { data: counts } = await supabase.rpc('practice_counts');
  const perSubject = new Map<string, number>();
  for (const c of (counts ?? []) as { subject_id: string; n: number }[]) {
    perSubject.set(c.subject_id, (perSubject.get(c.subject_id) ?? 0) + c.n);
  }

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
            <span className="hint">{g.caption} · {g.items.filter((s) => perSubject.get(s.id)).length} of {g.items.length} subjects have questions</span>
          </div>
          <div className="tiles">
            {g.items.map((s) => {
              const n = perSubject.get(s.id) ?? 0;
              return (
              <Link key={s.id} href={`/practice/${s.id}`} className="tile" style={n === 0 ? { opacity: 0.6 } : undefined}>
                <span className={`badge ${g.badge}`} style={{ alignSelf: 'flex-start' }}>
                  {g.track === 'trade' ? 'Trade' : 'Non-trade'}
                </span>
                <span className="name">{s.name_en}</span>
                <span className="arrow meta" style={{ marginTop: 'auto' }}>
                  {n === 0 ? 'No questions yet' : `${n} ${n === 1 ? 'question' : 'questions'} →`}
                </span>
              </Link>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
