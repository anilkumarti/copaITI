import Cheatsheet from './Cheatsheet';

export const metadata = { title: 'Command cheat sheet' };

export default function CheatsheetPage() {
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Command cheat sheet</h1>
          <div className="sub">Quick reference for commands, tags, formulas and shortcuts. Search, or tap Listen.</div>
        </div>
      </div>
      <Cheatsheet />
    </>
  );
}
