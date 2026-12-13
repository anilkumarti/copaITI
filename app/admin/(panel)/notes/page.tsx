import Link from 'next/link';
import SubmitButton from '@/components/SubmitButton';
import { formatDate } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import type { NoteRow } from '@/lib/notes';
import { setNoteStatus } from '../../../notes/actions';

export default async function AdminNotesPage() {
  const { data } = await createClient().rpc('list_notes', { p_limit: 500 });
  const all = (data ?? []) as NoteRow[];
  const flagged = all.filter((n) => n.status === 'hidden' || n.reports > 0);
  const rest = all.filter((n) => !(n.status === 'hidden' || n.reports > 0));

  const row = (n: NoteRow) => (
    <tr key={n.id}>
      <td data-label="Note"><Link href={`/notes/${n.id}`}><b>{n.title}</b></Link><div className="muted" style={{ fontSize: '0.82rem' }}>{n.subject_name} › {n.topic_name}</div></td>
      <td data-label="Author">{n.author_name}{n.official && <> <span className="badge exam">Admin</span></>}</td>
      <td data-label="Posted">{formatDate(n.created_at)}</td>
      <td data-label="Reports">{n.reports}</td>
      <td data-label="Status"><span className={`badge ${n.status === 'hidden' ? 'bad' : 'ok'}`}>{n.status === 'hidden' ? 'Hidden' : 'Showing'}</span></td>
      <td style={{ textAlign: 'right' }}>
        <form action={setNoteStatus}>
          <input type="hidden" name="id" value={n.id} />
          <input type="hidden" name="status" value={n.status === 'hidden' ? 'published' : 'hidden'} />
          <SubmitButton className="btn secondary" pendingText="…">{n.status === 'hidden' ? 'Restore' : 'Hide'}</SubmitButton>
        </form>
      </td>
    </tr>
  );
  const head = <thead><tr><th>Note</th><th>Author</th><th>Posted</th><th>Reports</th><th>Status</th><th /></tr></thead>;

  return (
    <>
      <div className="page-head">
        <div><h1>Notes moderation</h1><div className="sub">A note reported by 3 members is hidden automatically. Restoring clears its reports.</div></div>
        <Link href="/notes/new" className="btn">Write an admin note</Link>
      </div>
      <div className="card">
        <div className="card-head"><h2>Reported or hidden</h2><span className="hint">{flagged.length}</span></div>
        {flagged.length === 0 ? <div className="empty">Nothing reported.</div> : <table>{head}<tbody>{flagged.map(row)}</tbody></table>}
      </div>
      <div className="card">
        <div className="card-head"><h2>All other notes</h2><span className="hint">{rest.length}</span></div>
        {rest.length === 0 ? <div className="empty">No notes yet.</div> : <table>{head}<tbody>{rest.map(row)}</tbody></table>}
      </div>
    </>
  );
}
