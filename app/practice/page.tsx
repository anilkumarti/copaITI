import Link from 'next/link';
import { subjectStyle } from '@/lib/subjectStyle';
import { createClient } from '@/lib/supabase/server';
import { focusPapers, getFocus } from '@/lib/focus';
import SubmitButton from '@/components/SubmitButton';
import { startFullMock } from '@/app/actions';
import Icon from '@/components/Icon';

type Subject = { id: string; track: string; name_en: string; slug: string };

export default async function PracticePage(props: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await props.searchParams;
  const supabase = createClient();
  const { data } = await supabase
    .from('subjects')
    .select('id, track, name_en, slug')
    .order('track')
    .order('sort_order');
  const subjects = (data ?? []) as Subject[];
  const { data: { user } } = await supabase.auth.getUser();
  const focus = user ? await getFocus(supabase, user.id) : { subjects: [], mode: 'ask' as const, askedOn: null };
  const focusSubjects = focus.subjects.map((id) => subjects.find((s) => s.id === id)).filter(Boolean) as Subject[];
  const fPapers = await focusPapers(supabase, focus.subjects);

  // Papers per subject. A mixed paper counts under every subject it has questions in.
  const { data: counts } = await supabase.rpc('paper_batch_counts');
  const papersIn = new Map<string, Set<string>>();
  for (const c of (counts ?? []) as { paper_id: string; subject_id: string }[]) {
    if (!papersIn.has(c.subject_id)) papersIn.set(c.subject_id, new Set());
    papersIn.get(c.subject_id)!.add(c.paper_id);
  }
  const perSubject = new Map(Array.from(papersIn, ([k, v]) => [k, v.size] as const));

  // The latest full mock: still open, or the last score.
  const { data: mockRows } = user
    ? await supabase.from('attempts').select('id, status, deadline, score, max_score').eq('user_id', user.id).eq('track', 'full').order('started_at', { ascending: false }).limit(1)
    : { data: null };
  const mock = mockRows?.[0];
  const mockOpen = mock?.status === 'in_progress' && (!mock.deadline || Date.parse(mock.deadline) > Date.now());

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

      {error && <div className="notice error">{error}</div>}

      <section className="next-step" aria-labelledby="full-mock">
        <div>
          <div className="next-eyebrow">Like the real exam</div>
          <h2 className="next-title" id="full-mock" style={{ color: 'inherit' }}>Full mock test</h2>
          <div>75 trade + 25 general questions · 2 hours · no negative marking</div>
          {mock?.status === 'submitted' && <div style={{ marginTop: 6 }}><Link href={`/result/${mock.id}`} style={{ color: '#fff' }}>Last mock: {Number(mock.score)} / {Number(mock.max_score)}. See the result</Link></div>}
        </div>
        <div className="next-actions">
          <form action={startFullMock}>
            <SubmitButton className="btn light" pendingText="Opening…">{mockOpen ? 'Continue mock' : mock ? 'Take another mock' : 'Take a full mock'}</SubmitButton>
          </form>
        </div>
      </section>

      {focusSubjects.length > 0 && (
        <section className="focus-block">
          <div className="card-head" style={{ marginBottom: 12 }}>
            <h2>Your focus</h2>
            <Link href="/profile#focus" className="hint">Change</Link>
          </div>
          {focusSubjects.map((s) => {
            const papers = fPapers.filter((p) => p.subject_id === s.id);
            return (
              <div key={s.id} style={{ marginBottom: 16 }}>
                <Link href={`/practice/${s.id}`} className="tile" style={{ maxWidth: 520 }}>
                  <span className="tile-top">
                    <span className="tile-icon" style={{ ['--h' as string]: subjectStyle(s.slug).hue }} aria-hidden="true"><Icon name={subjectStyle(s.slug).icon} size={24} /></span>
                    <span className="badge exam">Studying</span>
                  </span>
                  <span className="name">{s.name_en}</span>
                  <span className="arrow meta" style={{ marginTop: 'auto' }}>Open all topics →</span>
                </Link>
                {papers.length > 0 && (
                  <div className="focus-papers">
                    {papers.slice(0, 5).map((p) => (
                      <Link key={p.id} href={`/practice/paper/${p.id}`} className="focus-paper">
                        <span>{p.title}</span>
                        <small>{p.tried ? 'Tried · retry' : 'New'} →</small>
                      </Link>
                    ))}
                    {papers.length > 5 && <Link href={`/practice/${s.id}`} className="topic-link">See all {papers.length} papers →</Link>}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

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
                  <span className="tile-icon" style={{ ['--h' as string]: subjectStyle(s.slug).hue }} aria-hidden="true"><Icon name={subjectStyle(s.slug).icon} size={24} /></span>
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
