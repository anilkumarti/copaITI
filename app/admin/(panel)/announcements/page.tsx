import SubmitButton from '@/components/SubmitButton';
import { formatDateTime } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import { addAnnouncement, deleteAnnouncement, setAnnouncementActive } from '../../actions';

export default async function AnnouncementsPage(props: { searchParams: Promise<{ error?: string }> }) {
  const searchParams = await props.searchParams;
  const { data } = await createClient().from('announcements').select('id, message, active, created_at').order('created_at', { ascending: false });
  const list = data ?? [];
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Announcements</h1>
          <div className="sub">Active announcements show as a banner at the top of every student&apos;s dashboard.</div>
        </div>
      </div>
      {searchParams.error && <div className="notice error">{searchParams.error}</div>}
      <div className="card">
        <form action={addAnnouncement} style={{ display: 'grid', gap: 12, maxWidth: 560 }}>
          <label className="field">
            New announcement (up to 300 characters)
            <textarea name="message" required maxLength={300} rows={3} />
          </label>
          <div><SubmitButton pendingText="Posting…">Post announcement</SubmitButton></div>
        </form>
      </div>
      <div className="card">
        <div className="card-head"><h2>All announcements</h2></div>
        {list.length === 0 ? (
          <div className="empty">None yet.</div>
        ) : (
          <table>
            <thead><tr><th>Message</th><th>Posted</th><th>Status</th><th /></tr></thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id}>
                  <td data-label="Message">{a.message}</td>
                  <td data-label="Posted">{formatDateTime(a.created_at)}</td>
                  <td data-label="Status"><span className={`badge ${a.active ? 'ok' : 'neutral'}`}>{a.active ? 'Showing' : 'Hidden'}</span></td>
                  <td style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <form action={setAnnouncementActive}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="active" value={a.active ? 'false' : 'true'} />
                      <SubmitButton className="btn secondary" pendingText="…">{a.active ? 'Hide' : 'Show'}</SubmitButton>
                    </form>
                    <form action={deleteAnnouncement}>
                      <input type="hidden" name="id" value={a.id} />
                      <SubmitButton className="btn danger" pendingText="…">Delete</SubmitButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
