import Link from 'next/link';
import { getCriteria } from '@/lib/qb';
import { CriteriaForm } from '../QbAdmin';

export const metadata = { title: 'PYQ Bank settings' };

export default async function QbSettingsPage() {
  const criteria = await getCriteria();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Categorisation settings</h1>
          <div className="sub">Which criteria the AI fills in and students can filter by. Turning one off hides it; nothing already saved is deleted.</div>
        </div>
        <Link className="btn ghost" href="/admin/qb">Back to PYQ Bank</Link>
      </div>
      <CriteriaForm init={criteria} />
      <div className="card">
        <h2>Rules the AI follows</h2>
        <ul className="muted">
          <li>When it is less than 50% sure of a topic, the question stays “Uncategorised / needs review”. It is never forced into a topic.</li>
          <li>It only suggests. Fields you set by hand are kept on the next run, and it never approves, rejects or changes an answer.</li>
          <li>Past-paper repeats are counted from the papers added here, and shown apart from the AI&apos;s judgement. Being asked before is not a prediction.</li>
          <li>Importance comes from the relevance score: 75+ very high, 60+ high, 40+ medium, 20+ low; outside the syllabus is “not relevant”.</li>
        </ul>
      </div>
    </>
  );
}
