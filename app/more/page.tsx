import Link from 'next/link';

const links = [
  { href: '/notes', title: 'Notes', sub: 'Concept notes by topic' },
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
    </>
  );
}
