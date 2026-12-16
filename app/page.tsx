import type { Metadata } from 'next';
import Link from 'next/link';
import SubmitButton from '@/components/SubmitButton';
import { signInAsGuest } from './actions';

export const metadata: Metadata = {
  title: { absolute: 'MP ITI Training Officer (COPA) exam: free mocks and practice' },
  description: 'Free full mocks, notes, flashcards and daily revision for the MP ITI Training Officer exam, COPA trade. In English, with Hindi being added.',
  alternates: { canonical: '/' },
};

const FACTS = [
  ['100', 'questions in 2 hours'],
  ['75 + 25', 'trade and general questions'],
  ['+1', 'for each right answer'],
  ['0', 'marks cut for a wrong answer'],
];

const HELPS = [
  ['Full mocks', 'One hundred questions on a screen like the real exam, with a clock and a question palette.'],
  ['Practice by topic', 'Short tests on one topic, and papers based on the questions asked in 2024.'],
  ['Notes and flashcards', 'One page for each topic, with the facts that examiners ask. You can also listen to them.'],
  ['Revision that remembers', 'Questions you got wrong come back after 1, 3, 7, 16 and 35 days.'],
  ['A plan for your date', 'Enter your exam date and the minutes you have. Each day you get a short list to finish.'],
  ['Every answer explained', 'See why the right option is right and where you went wrong.'],
];

// The public home page. Signed-in students are sent to their own home by the middleware.
export default function HomePage() {
  return (
    <div className="landing">
      <section className="landing-hero">
        <h1>Prepare for the MP ITI Training Officer exam, COPA trade</h1>
        <p>Free mocks, notes and daily revision, on your phone or computer.</p>
        <div className="landing-actions">
          <Link href="/signup" className="btn light">Create a free account</Link>
          <form action={signInAsGuest}><SubmitButton className="btn outline-light" pendingText="Opening…">Try it as a guest</SubmitButton></form>
        </div>
        <Link href="/sample-paper" className="landing-sample">Answer 10 sample questions first</Link>
      </section>

      <section aria-labelledby="pattern">
        <h2 id="pattern">The exam in short</h2>
        <dl className="landing-facts">{FACTS.map(([n, l]) => <div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}</dl>
        <p className="muted">Pattern of the 2024 exam. Because no marks are cut, answer every question. Check the official notice of your exam, as rules can change.</p>
      </section>

      <section aria-labelledby="helps">
        <h2 id="helps">What you can do here</h2>
        <ul className="landing-helps">{HELPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
      </section>

      <section className="landing-end">
        <p>Already have an account? <Link href="/login">Sign in</Link></p>
      </section>
    </div>
  );
}
