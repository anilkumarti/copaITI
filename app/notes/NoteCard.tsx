import Link from 'next/link';
import { formatDate } from '@/lib/format';
import { noteLevel, type NoteRow } from '@/lib/notes';
import Icon from '@/components/Icon';

export default function NoteCard({ n, showTopic = false }: { n: NoteRow; showTopic?: boolean }) {
  return (
    <Link href={`/notes/${n.id}`} className={`note-card${n.official ? ' official' : ''}`}>
      <div className="note-meta">
        <span className={`badge ${n.official ? 'exam' : 'practice'}`}>{n.official ? 'Admin note' : 'Community'}</span>
        <span className="badge neutral">{noteLevel(n.difficulty)}</span>
        {n.status === 'hidden' && <span className="badge bad">Hidden</span>}
      </div>
      <h3 className="note-title">{n.title}</h3>
      {showTopic && <div className="muted" style={{ fontSize: '0.84rem' }}>{n.subject_name} › {n.topic_name}</div>}
      <p className="note-snippet">{n.snippet.replace(/[#*|]/g, '').replace(/\s+/g, ' ').trim()}</p>
      <div className="note-foot">
        <span>{n.official && <Icon name="shield" size={14} />} {n.author_name}</span>
        <span>{formatDate(n.updated_at)}{n.likes > 0 && <> · <Icon name="thumb" size={14} /> {n.likes}</>}</span>
      </div>
    </Link>
  );
}
