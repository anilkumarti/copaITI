import Link from 'next/link';
import './see-it.css';
import Icon from '@/components/Icon';
import { seeIt, seeItHref } from '@/lib/visulator/seeit';

// Links to real photos (Visulator) of the hardware a question or note names. Shows nothing when it names none.
// newTab: during a test, so opening a photo never takes the student away from the paper.
export default function SeeIt({ text, max = 3, label = 'See it', newTab = false, order = 'first' }: { text: string; max?: number; label?: string; newTab?: boolean; order?: 'first' | 'most' }) {
  const hits = seeIt(text, max, order);
  if (hits.length === 0) return null;
  return (
    <div className="see-it">
      <span className="see-it-label"><Icon name="eye" size={15} /> {label}:</span>
      {hits.map((h) => (
        <Link key={h.id} href={seeItHref(h.id)} className="see-it-chip" {...(newTab ? { target: '_blank', rel: 'noopener' } : {})}>
          {h.title}{newTab && <span className="sr-only"> (opens in a new tab)</span>}
        </Link>
      ))}
    </div>
  );
}
