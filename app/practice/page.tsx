import Link from 'next/link';
import { subjectStyle } from '@/lib/subjectStyle';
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

  // Papers per subject. A mixed paper counts under every subject it has questions in.
  const { data: counts } = await supabase.rpc('paper_batch_counts');
  const papersIn = new Map<string, Set<string>>();
  for (const c of (counts ?? []) as { paper_id: string; subject_id: string }[]) {
    if (!papersIn.has(c.subject_id)) papersIn.set(c.subject_id, new Set());
    papersIn.get(c.subject_id)!.add(c.paper_id);
  }
  const perSubject = new Map(Array.from(papersIn, ([k, v]) => [k, v.size] as const));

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
            <span className="hint">{g.caption} · {g.items.filter((s) => perSubject.get(s.id)).length} of {g.items.length} subjects have papers</span>
          </div>
          <div className="tiles">
            {g.items.map((s) => {
              const n = perSubject.get(s.id) ?? 0;
              return (
              <Link key={s.id} href={`/practice/${s.id}`} className="tile" style={n === 0 ? { opacity: 0.6 } : undefined}>
                <span className="tile-top">
                  <span className="tile-icon" style={{ ['--h' as string]: subjectStyle(s.slug).hue }} aria-hidden="true">{subjectStyle(s.slug).icon}</span>
                  <span className={`badge ${g.badge}`}>{g.track === 'trade' ? 'Trade' : 'Non-trade'}</span>
                </span>
                <span className="name">{s.name_en}</span>
                <span className="arrow meta" style={{ marginTop: 'auto' }}>
                  {n === 0 ? 'No papers yet' : `${n} ${n === 1 ? 'paper' : 'papers'} →`}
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
