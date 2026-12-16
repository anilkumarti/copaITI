import Link from 'next/link';
import SubmitButton from '@/components/SubmitButton';
import StarButton from '@/components/StarButton';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { startBookmarksAttempt } from './actions';

// Questions the student starred while reviewing a result.
export const metadata = { title: 'Saved questions' };

export default async function SavedPage(props: { searchParams: Promise<{ error?: string }> }) {
  const searchParams = await props.searchParams;
  const supabase = createClient();
  const user = await requireUser();
  const isGuest = user.guest;

  const { data: marks } = isGuest
    ? { data: [] }
    : await supabase.from('question_bookmarks').select('question_id, created_at').order('created_at', { ascending: false }).limit(100);
  const ids = ((marks ?? []) as { question_id: string }[]).map((m) => m.question_id);
  const { data: qs } = ids.length
    ? await supabase.from('questions').select('id, current_version_id, topics(name_en)').in('id', ids)
    : { data: [] };
  const questions = (qs ?? []) as unknown as { id: string; current_version_id: string | null; topics: { name_en: string } | null }[];
  const vids = questions.map((q) => q.current_version_id).filter((v): v is string => !!v);
  const { data: vs } = vids.length ? await supabase.from('question_versions').select('id, stem_en').in('id', vids) : { data: [] };
  const stem = new Map(((vs ?? []) as { id: string; stem_en: string }[]).map((v) => [v.id, v.stem_en]));
  const byId = new Map(questions.map((q) => [q.id, q]));
  const rows = ids.map((id) => byId.get(id)).filter((q): q is NonNullable<typeof q> => !!q && !!q.current_version_id);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Saved questions</h1>
          <div className="sub">{isGuest ? 'Sign up to save questions' : `${rows.length} saved · tap Save on any question in a test result`}</div>
        </div>
        {rows.length > 0 && (
          <form action={startBookmarksAttempt}>
            <SubmitButton className="btn" pendingText="Starting…">Practise saved questions</SubmitButton>
          </form>
        )}
      </div>
      {searchParams.error && <div className="notice error">{searchParams.error}</div>}
      {isGuest && <div className="notice info"><Link href="/signup">Sign up</Link> for free to save questions and practise them later.</div>}
      {!isGuest && rows.length === 0 && (
        <div className="card"><p className="muted" style={{ margin: 0 }}>Nothing saved yet. Finish a test, open <b>Question review</b> and tap <b>Save</b> on questions you want to see again.</p></div>
      )}
      {rows.map((q) => (
        <div className="card saved-q" key={q.id}>
          <div className="muted" style={{ fontSize: '0.82rem' }}>{q.topics?.name_en ?? 'Topic'}</div>
          <p style={{ margin: '4px 0 8px', color: 'var(--text)' }}>{stem.get(q.current_version_id!)}</p>
          <StarButton questionId={q.id} initial />
        </div>
      ))}
    </>
  );
}
