import type { ReactNode } from 'react';

// A small, safe renderer for note text. It builds React elements from a few Markdown forms
// (headings, bullets, numbered lists, bold, tables) and never inserts raw HTML.

function inline(text: string, key: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={`${key}-${i}`}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return <code key={`${key}-${i}`}>{part.slice(1, -1)}</code>;
    return part;
  });
}

// Text copied out of chat apps often has Markdown characters escaped with a backslash.
// A table pasted with its line breaks lost arrives as one long line. Rebuild its rows from the divider.
function repairCollapsedTables(lines: string[]): string[] {
  const out: string[] = [];
  lines.forEach((line, idx) => {
    const inlineDivider = /\|\s*:?-{3,}:?\s*\|/.test(line);
    const nextIsDivider = idx + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[idx + 1]);
    const thisIsDivider = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(line);
    if (!inlineDivider || nextIsDivider || thisIsDivider) { out.push(line); return; }
    const first = line.indexOf('|');
    if (first > 0 && line.slice(0, first).trim()) out.push(line.slice(0, first).trim());
    // A lone backslash is what a lost line break turned into.
    const tokens = hidePipes(line.slice(Math.max(first, 0))).split('|').map((t) => showPipes(t.trim())).filter((t) => t && t !== '\\');
    const d = tokens.findIndex((t) => /^:?-{3,}:?$/.test(t));
    let c = 0;
    while (d + c < tokens.length && /^:?-{3,}:?$/.test(tokens[d + c])) c++;
    if (d < c || c < 1) { out.push(line); return; }
    const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
    out.push(row(tokens.slice(d - c, d)), row(Array(c).fill('---')));
    const body = tokens.slice(d + c);
    for (let i = 0; i < body.length; i += c) out.push(row(body.slice(i, i + c).concat(Array(Math.max(0, c - body.slice(i, i + c).length)).fill(''))));
  });
  return out;
}

// A backslash at the end of a line is a Markdown hard-break marker that chat apps add; it is not content.
const unescape = (t: string) => t.replace(/\\([|*_`#>\[\]()"'~-])/g, '$1').replace(/[ \t]*\\$/gm, '');

// Pipes inside `code` belong to the code, not to the table, so hide them while splitting.
const hidePipes = (t: string) => t.replace(/`[^`]*`/g, (m) => m.replace(/\|/g, '\u0001'));
const showPipes = (t: string) => t.replace(/\u0001/g, '|');
const cells = (line: string) => hidePipes(line.trim()).replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => showPipes(c.trim()));
const isDivider = (line: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);

export function NoteBody({ text }: { text: string }) {
  const lines = repairCollapsedTables(unescape(text.replace(/\r/g, '')).split('\n'));
  const out: ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      out.push(level <= 2 ? <h3 key={k++} className="nb-h">{inline(h[2], `h${k}`)}</h3> : <h4 key={k++} className="nb-h">{inline(h[2], `h${k}`)}</h4>);
      i++; continue;
    }

    if (line.includes('|') && i + 1 < lines.length && isDivider(lines[i + 1])) {
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) { rows.push(cells(lines[i])); i++; }
      out.push(
        <div key={k++} className="nb-table">
          <table>
            <thead><tr>{head.map((c, n) => <th key={n}>{inline(c, `th${n}`)}</th>)}</tr></thead>
            <tbody>{rows.map((r, n) => <tr key={n}>{r.map((c, m) => <td key={m}>{inline(c, `td${n}${m}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*•]\s+/, '')); i++; }
      out.push(<ul key={k++}>{items.map((t, n) => <li key={n}>{inline(t, `li${n}`)}</li>)}</ul>);
      continue;
    }

    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+[.)]\s+/, '')); i++; }
      out.push(<ol key={k++}>{items.map((t, n) => <li key={n}>{inline(t, `ol${n}`)}</li>)}</ol>);
      continue;
    }

    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\s*[-*•]\s|\s*\d+[.)]\s)/.test(lines[i]) && !(lines[i].includes('|') && i + 1 < lines.length && isDivider(lines[i + 1]))) { para.push(lines[i]); i++; }
    out.push(<p key={k++}>{inline(para.join(' '), `p${k}`)}</p>);
  }
  return <div className="note-body">{out}</div>;
}
