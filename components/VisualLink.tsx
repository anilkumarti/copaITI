import Link from 'next/link';
import Icon from '@/components/Icon';
import { visualFor } from '@/lib/visulator/topics';

// "See photos": opens the Visulator at the real photos for this syllabus topic. Shows nothing for topics without photos.
export default function VisualLink({ topic, label = 'See photos', banner = false }: { topic: string | null | undefined; label?: string; banner?: boolean }) {
  const v = visualFor(topic);
  if (!v) return null;
  if (banner) {
    return (
      <Link href={v.href} className="vz-banner">
        <Icon name="eye" size={20} />
        <span><b>See it in real photos</b><small>{v.title}: every part, with how to spot it, and a quick naming quiz</small></span>
        <span className="vz-banner-go">Open →</span>
      </Link>
    );
  }
  return <Link href={v.href} className="vz-link" title={`Real photos for ${v.title}`}><Icon name="eye" size={14} /> {label}</Link>;
}
