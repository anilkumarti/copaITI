import type { Metadata } from 'next';
import SampleQuiz from './SampleQuiz';

export const metadata: Metadata = {
  title: 'Sample paper: 10 COPA questions with answers',
  description: 'Ten free practice questions with answers and explanations for the MP ITI Training Officer (COPA) exam. No account needed.',
  alternates: { canonical: '/sample-paper' },
};

export default function SamplePaperPage() {
  return (
    <div className="sample">
      <div className="page-head"><div><h1>Sample paper</h1><div className="sub">Ten questions in the style of the COPA exam. Pick an option to see the answer.</div></div></div>
      <SampleQuiz />
    </div>
  );
}
