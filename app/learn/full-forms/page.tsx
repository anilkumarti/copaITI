import Link from 'next/link';
import { getTopics } from '@/lib/overview';
import { requireUser } from '@/lib/session';
import { subjectStyle } from '@/lib/subjectStyle';
import FullFormBank, { type TopicInfo } from './FullFormBank';

export const metadata = { title: 'Full Form Bank' };

// Short forms for the exam, each linked to the topic it comes from. Progress is kept in the browser.
export default async function FullFormsPage() {
  await requireUser();
  const topics = await getTopics();
  const info: Record<string, TopicInfo> = {};
  for (const t of topics) {
    info[`${t.subject_slug}/${t.topic_slug}`] = { id: t.topic_id, topic: t.name_en, subject: t.subject_en, hue: subjectStyle(t.subject_slug).hue };
  }
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Full Form Bank</h1>
          <div className="sub">Short forms that come up in the exam, with the topic each one belongs to. Browse, flip cards, or test yourself.</div>
        </div>
        <Link href="/learn" className="btn secondary">Back to Learn</Link>
      </div>
      <FullFormBank topics={info} />
    </>
  );
}
