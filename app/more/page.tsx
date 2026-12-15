import Link from 'next/link';

const links = [
  { href: '/notes', title: 'Notes', sub: 'Concept notes by topic' },
  { href: '/flashcards', title: 'Flashcards', sub: 'Flip cards for quick revision' },
  { href: '/saved', title: 'Saved questions', sub: 'Questions you starred to revise' },
  { href: '/cheatsheet', title: 'Command cheat sheet', sub: 'DOS, Linux, SQL, Python, shortcuts' },
  { href: '/leaderboard', title: 'Leaderboard', sub: 'See where you rank' },
  { href: '/archive', title: 'Archive', sub: 'Completed papers and past tests' },
  { href: '/profile', title: 'Profile', sub: 'Name, exam date, password' },
];

export default function MorePage() {
  return (
    <>
      <div className="page-head"><div><h1>More</h1></div></div>
      <div className="more-list">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="card more-item"><b>{l.title}</b><span className="muted">{l.sub}</span></Link>
        ))}
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <div className="card-head"><h2>Read this site in Hindi</h2></div>
        <p className="muted" style={{ marginTop: 0 }}>Your browser can translate every page for you. It is free.</p>
        <ul className="translate-tips">
          <li><b>Chrome on Android:</b> tap the ⋮ menu, then <b>Translate…</b>, and choose Hindi.</li>
          <li><b>iPhone Safari:</b> tap <b>aA</b> in the address bar, then <b>Translate to Hindi</b>.</li>
          <li><b>Chrome on a computer:</b> click the translate icon at the right end of the address bar.</li>
        </ul>
        <p className="muted" style={{ marginBottom: 0 }}>Tip: switch translation off before you start a test. Translating while a test is open can stop the timer or your answers from updating.</p>
      </div>
    </>
  );
}
