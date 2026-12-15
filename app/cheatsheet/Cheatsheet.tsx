'use client';

import { useMemo, useState } from 'react';
import ReadAloud from '@/components/ReadAloud';
import { CHEATSHEET } from '@/lib/cheatsheet';

// Searchable command reference. "Listen" reads the groups that are on screen.
export default function Cheatsheet() {
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const groups = useMemo(
    () =>
      CHEATSHEET.map((g) => ({
        ...g,
        items: term ? g.items.filter((i) => i.cmd.toLowerCase().includes(term) || i.what.toLowerCase().includes(term)) : g.items,
      })).filter((g) => g.items.length > 0),
    [term],
  );
  const segments = useMemo(() => groups.map((g) => `${g.title}. ${g.items.map((i) => `${i.cmd}: ${i.what}`).join('. ')}.`), [groups]);
  const labels = useMemo(() => groups.map((g) => g.title), [groups]);

  return (
    <>
      <label className="field" style={{ maxWidth: 460 }}>
        Search
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try copy, delete, SELECT…" maxLength={40} />
      </label>
      <div className="cs-chips" role="navigation" aria-label="Jump to a group">
        {CHEATSHEET.map((g) => (
          <a key={g.id} href={`#cs-${g.id}`} className="chip">{g.title.split(' ')[0]}</a>
        ))}
      </div>
      {groups.length > 0 && <ReadAloud key={term} segments={segments} labels={labels} containerId="cs-reader" title="Listen" />}
      <div id="cs-reader">
        {groups.length === 0 && <div className="card"><p className="muted" style={{ margin: 0 }}>No match for “{q}”.</p></div>}
        {groups.map((g, i) => (
          <div className="card cs-group" id={`cs-${g.id}`} data-ra={i} key={g.id}>
            <div className="card-head">
              <h2>{g.title}</h2>
              <button type="button" className="star-btn" data-ra-play={i} aria-label={`Listen to ${g.title}`}>Listen</button>
            </div>
            <table className="cs-table">
              <tbody>
                {g.items.map((it) => (
                  <tr key={it.cmd}>
                    <td><code>{it.cmd}</code></td>
                    <td>{it.what}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </>
  );
}
