import type { ReactNode } from 'react';
import { NoteQuestion, NoteQuizScore } from '@/components/NoteQuiz';
import { questionSpeech, readNoteQuestion } from './noteQuiz';
import { speakable } from './speech';
import ExploreGpt from '@/components/ExploreGpt';
import { sectionExcerpt, type ExploreContext } from './explorePrompt';
import NoteTool from '@/components/NoteTools';
import { isNoteTool } from './netTools';
import PeekTerm from '@/components/Peek';
import ProtocolTerm, { CommandTerm, TechTerm } from '@/components/ProtocolTerm';
import { techCell, techSplit } from './techCards';
import { commandCell, commandFor, commandSplit } from './commands';
import { portSplit, protocolFor, protocolSplit } from './protocols';
import { peekSplit, type PeekSet } from './visulator/peek';
import SimpleTip from '@/components/SimpleTip';
import { tipHeading, type SimpleTip as Tip } from './simpleTips';

// tips: "In simple words" cards for this note's main headings, keyed by the heading without its number.
export type NoteTips = { map: Record<string, Tip>; hindiFirst?: boolean };

// A small, safe renderer for note text. It builds React elements from a few Markdown forms
// (headings, bullets, numbered lists, bold, tables, <small> side notes) and never inserts raw HTML.

// peek: the concepts already made tappable in this section (networking notes only); plain text elsewhere.
type Peek = { seen: Set<string>; set: PeekSet };
// proto: protocols already made tappable in this section (every note).
function inline(text: string, key: string, peek?: Peek, proto?: Set<string>): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|<small>[^<]+<\/small>)/g).filter(Boolean).flatMap((part, i): ReactNode | ReactNode[] => {
    // <small>…</small> is the one tag notes may use: a quiet second line, such as a full form under a name in a table.
    // Only its text is kept, never the tag itself, and it gets no tap-to-see terms: those stay on the main text.
    if (part.startsWith('<small>') && part.endsWith('</small>')) return <small key={`${key}-${i}`} className="note-sub">{inline(part.slice(7, -8), `${key}-${i}`)}</small>;
    // Bold text can hold `code` (for example **`<a>`**), so format the inside too.
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={`${key}-${i}`}>{inline(part.slice(2, -2), `${key}-${i}`, peek, proto)}</strong>;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      // A command in code ("ipconfig /all") opens its card, once per section.
      const c = proto ? commandFor(part) : undefined;
      if (c && !proto!.has(`cmd:${c.name}`)) { proto!.add(`cmd:${c.name}`); return <CommandTerm key={`${key}-${i}`} c={c}><code>{part.slice(1, -1)}</code></CommandTerm>; }
      return <code key={`${key}-${i}`}>{part.slice(1, -1)}</code>;
    }
    // Protocols, then "port 443", then commands, then cable standards and ports; each only in the plain text the last one left.
    const withProtocols = (t: string, at: string): ReactNode[] => {
      if (!proto) return [t];
      const steps: ((x: string, k: string) => ReactNode[])[] = [
        (x, k) => protocolSplit(x, proto).map((q, n) => (typeof q === 'string' ? q : <ProtocolTerm key={`${k}-pr${n}`} p={q.p}>{q.text}</ProtocolTerm>)),
        (x, k) => portSplit(x, proto).map((q, n) => (typeof q === 'string' ? q : <ProtocolTerm key={`${k}-po${n}`} p={q.p}>{q.text}</ProtocolTerm>)),
        (x, k) => commandSplit(x, proto).map((q, n) => (typeof q === 'string' ? q : <CommandTerm key={`${k}-cm${n}`} c={q.c}>{q.text}</CommandTerm>)),
        (x, k) => techSplit(x, proto).map((q, n) => (typeof q === 'string' ? q : <TechTerm key={`${k}-te${n}`} t={q.t}>{q.text}</TechTerm>)),
      ];
      return steps.reduce<ReactNode[]>((parts, step, si) => parts.flatMap((p, pi) => (typeof p === 'string' ? step(p, `${at}-${si}-${pi}`) : [p])), [t]);
    };
    if (!peek) return withProtocols(part, `${key}-${i}`);
    return peekSplit(part, peek.seen, peek.set).flatMap((p, n) => (typeof p === 'string' ? withProtocols(p, `${key}-${i}-${n}`) : <PeekTerm key={`${key}-${i}-pk${n}`} subject={p.ref.subject} id={p.ref.id}>{p.text}</PeekTerm>));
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

// A column name as plain text, for the label a phone shows above each table value.
const label = (t: string) => t.replace(/\*\*|`|<\/?small>/g, '').trim();

// Pipes inside `code` belong to the code, not to the table, so hide them while splitting.
const hidePipes = (t: string) => t.replace(/`[^`]*`/g, (m) => m.replace(/\|/g, '\u0001'));
const showPipes = (t: string) => t.replace(/\u0001/g, '|');
const cells = (line: string) => hidePipes(line.trim()).replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => showPipes(c.trim()));
const isDivider = (line: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);

// Headings get ids so the contents list at the top of a note can jump to them.
const slug = (t: string) => 'n-' + t.toLowerCase().replace(/\*\*|`/g, '').replace(/[^a-z0-9\u0900-\u097f]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);

// Boxes written as "> **Exam focus:** …", "> **Trap:** …" or "> **Remember:** …".
// A line that places an interactive tool.
const TOOL_LINE = /^\s*\{\{tool:([a-z-]+)\}\}\s*$/;

const CALLOUT: [RegExp, string][] = [[/^\*\*(exam focus|परीक्षा)/i, 'focus'], [/^\*\*(trap|watch out|ध्यान)/i, 'trap'], [/^\*\*(remember|tip|याद)/i, 'tip']];

// The note's main sections (## headings), for the contents list.
export function noteToc(text: string): { id: string; title: string }[] {
  const seen = new Set<string>();
  return text.replace(/\r/g, '').replace(/^```[\s\S]*?^```/gm, '').split('\n').flatMap((l) => {
    const m = l.match(/^##\s+(.*)$/);
    if (!m) return [];
    const id = slug(m[1]);
    if (seen.has(id)) return [];
    seen.add(id);
    return [{ id, title: m[1].replace(/\*\*/g, '').replace(/^\d+\.\s*/, '') }];
  });
}

// One parse feeds both the page and Read Aloud, so block number n on screen is speech[n].
// A short id for a note's text, so each note keeps its own quiz answers.
function textKey(text: string): string {
  let h = 5381;
  for (let n = 0; n < text.length; n++) h = ((h << 5) + h + text.charCodeAt(n)) | 0;
  return (h >>> 0).toString(36);
}

// explore: the note's topic, to give each main heading an "Explore in ChatGPT" link for that section.
// peek: make the first mention of each cable, device or tool in a section open its picture (networking notes).
function parse(text: string, quizKey = textKey(text), explore?: ExploreContext, peek?: PeekSet, tips?: NoteTips): { out: ReactNode[]; speech: string[] } {
  const pk = peek ? { seen: new Set<string>(), set: peek } : undefined;
  const proto = new Set<string>();
  const ink = (t: string, key: string) => inline(t, key, pk, proto);
  const inkHead = (t: string, key: string) => inline(t, key, pk);
  // Fenced code and ASCII diagrams are set aside first, so the clean-up below never changes them.
  const fences: string[] = [];
  const bare = text.replace(/\r/g, '').replace(/^```[^\n]*\n([\s\S]*?)\n```[ \t]*$/gm, (_m, code: string) => `\u0002${fences.push(code) - 1}`);
  const lines = repairCollapsedTables(unescape(bare).split('\n'));
  const out: ReactNode[] = [];
  const speech: string[] = [];
  const add = (node: ReactNode, say: string) => { out.push(node); speech.push(speakable(say)); };
  let i = 0;
  let k = 0;
  let questions = 0;
  let afterLastQuestion = -1;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const fence = line.match(/^\u0002(\d+)$/);
    if (fence) {
      add(<pre key={k++} className="nb-code"><code>{fences[Number(fence[1])]}</code></pre>, 'Code or diagram, shown on screen.');
      i++; continue;
    }

    // "{{tool:subnet}}" on its own line places an interactive tool (see lib/netTools.ts). Unknown names show nothing.
    const tool = line.match(TOOL_LINE);
    if (tool) {
      if (isNoteTool(tool[1])) add(<NoteTool key={k++} name={tool[1]} />, 'Interactive tool, shown on screen.');
      i++; continue;
    }

    // A practice question becomes tap-to-answer, with its answer and reason shown after a tap.
    const nq = readNoteQuestion(lines, i);
    if (nq) {
      const { q } = nq;
      add(
        <NoteQuestion key={k++} quizKey={quizKey} n={q.n} level={q.level} answer={q.answer} letters={q.options.map((o) => o.letter)}
          stem={inline(q.stem, `qs${k}`)} options={q.options.map((o, n) => inline(o.text, `qo${k}-${n}`))} reason={q.reason ? inline(q.reason, `qr${k}`) : null} />,
        questionSpeech(q),
      );
      questions++;
      afterLastQuestion = out.length;
      i += nq.used; continue;
    }

    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      let gpt: ReactNode = null;
      if (explore && level <= 2) {
        let end = i + 1;
        while (end < lines.length && !/^#{1,2}\s/.test(lines[end])) end++;
        gpt = <ExploreGpt heading={h[2]} ctx={explore} excerpt={sectionExcerpt(lines.slice(i + 1, end))} />;
      }
      if (level <= 2) { pk?.seen.clear(); proto.clear(); }
      const tip = level <= 2 ? tips?.map[tipHeading(h[2])] : undefined;
      const title = (n: number) => { const words = inkHead(h[2], `h${n}`); return tip ? <SimpleTip tip={tip} hindiFirst={tips?.hindiFirst}>{words}</SimpleTip> : words; };
      add(level <= 2 ? <h3 key={k++} className={`nb-h${gpt ? ' has-gpt' : ''}`} id={level === 2 ? slug(h[2]) : undefined}><span className="nb-h-text">{title(k)}</span>{gpt}</h3> : <h4 key={k++} className="nb-h">{inkHead(h[2], `h${k}`)}</h4>, `${h[2]}.`);
      i++; continue;
    }

    if (/^\s*>/.test(line)) {
      const parts: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) { parts.push(lines[i].replace(/^\s*>\s?/, '')); i++; }
      const body = parts.filter((t) => t.trim());
      const kind = CALLOUT.find(([re]) => re.test(body[0] ?? ''))?.[1] ?? 'tip';
      // The exam-focus box is a summary list of everything; its words stay plain so the box does not fill with links.
      const fmt = kind === 'focus' ? inline : ink;
      add(
        <div key={k++} className={`nb-callout ${kind}`}>
          {body.map((t, n) => (/^[-*•]\s+/.test(t)
            ? <div key={n} className="nb-callout-li">{fmt(t.replace(/^[-*•]\s+/, ''), `cl${n}`)}</div>
            : <p key={n}>{fmt(t, `cp${n}`)}</p>))}
        </div>,
        body.map((t) => t.replace(/^[-*•]\s+/, '')).join('. '),
      );
      continue;
    }

    if (line.includes('|') && i + 1 < lines.length && isDivider(lines[i + 1])) {
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) { rows.push(cells(lines[i])); i++; }
      add(
        <div key={k++} className="nb-table">
          <table>
            <thead><tr>{head.map((c, n) => <th key={n}>{ink(c, `th${n}`)}</th>)}</tr></thead>
            {/* data-label: on phones each row shows as a card, with the column name above each value. */}
            {/* A protocol's name (HTTP, DNS…) opens its details when tapped. */}
            <tbody>{rows.map((r, n) => <tr key={n}>{r.map((c, m) => { const pr = protocolFor(c); const cm = pr ? undefined : commandCell(c); const te = pr || cm ? undefined : techCell(c); return <td key={m} data-label={label(head[m] ?? '')}>{te ? <>{void proto.add(`tech:${te.name}`)}<TechTerm t={te}>{inline(c.replace(/<small>[^<]*<\/small>/g, '').trim(), `td${n}${m}`)}</TechTerm>{inline((c.match(/<small>[^<]*<\/small>/g) ?? []).join(''), `ts${n}${m}`)}</> : cm ? <>{void proto.add(`cmd:${cm.name}`)}<CommandTerm c={cm}>{inline(c.replace(/<small>[^<]*<\/small>/g, '').trim(), `td${n}${m}`)}</CommandTerm>{inline((c.match(/<small>[^<]*<\/small>/g) ?? []).join(''), `ts${n}${m}`)}</> : pr ? <>{void proto.add(pr.name)}<ProtocolTerm p={pr}>{inline(c.replace(/<small>[^<]*<\/small>/g, '').trim(), `td${n}${m}`)}</ProtocolTerm>{inline((c.match(/<small>[^<]*<\/small>/g) ?? []).join(''), `ts${n}${m}`)}</> : ink(c, `td${n}${m}`)}</td>; })}</tr>)}</tbody>
          </table>
        </div>,
        rows.map((r) => head.map((c, n) => `${c}: ${r[n] ?? ''}`).join(', ')).join('. '),
      );
      continue;
    }

    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*•]\s+/, '')); i++; }
      // An answer under a practice question stays hidden until it is tapped, so the question can be tried first.
      add(
        <ul key={k++}>
          {items.map((t, n) => (/^\*\*(Answer|उत्तर)/.test(t)
            ? <li key={n} className="nb-answer"><details><summary>{t.startsWith('**उ') ? 'उत्तर देखें' : 'Show answer'}</summary>{inline(t, `li${n}`)}</details></li>
            : <li key={n}>{ink(t, `li${n}`)}</li>))}
        </ul>,
        items.join('. '),
      );
      continue;
    }

    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+[.)]\s+/, '')); i++; }
      add(<ol key={k++}>{items.map((t, n) => <li key={n}>{ink(t, `ol${n}`)}</li>)}</ol>, items.map((t, n) => `${n + 1}. ${t}`).join('. '));
      continue;
    }

    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !TOOL_LINE.test(lines[i]) && !/^(\u0002|#{1,4}\s|\s*[-*•]\s|\s*\d+[.)]\s|\s*>)/.test(lines[i]) && !(lines[i].includes('|') && i + 1 < lines.length && isDivider(lines[i + 1]))) { para.push(lines[i]); i++; }
    add(<p key={k++}>{ink(para.join(' '), `p${k}`)}</p>, para.join(' '));
  }
  // The score box sits right after the last question. Its spoken text is empty, so it is skipped when read aloud.
  if (questions > 1) {
    out.splice(afterLastQuestion, 0, <NoteQuizScore key="nq-score" quizKey={quizKey} total={questions} />);
    speech.splice(afterLastQuestion, 0, '');
  }
  return { out, speech };
}

// The text to speak for each block of a note. Empty blocks are kept so numbering matches the page.
export const noteSpeech = (text: string): string[] => parse(text).speech;

// With reader on, every block gets a number (data-ra) and a small listen button, which Read Aloud picks up.
// explore: the note's topic (and subject); each main heading then gets an "Explore in ChatGPT" link.
export function NoteBody({ text, reader = false, explore, peek, tips }: { text: string; reader?: boolean; explore?: ExploreContext; peek?: PeekSet; tips?: NoteTips }) {
  const { out } = parse(text, undefined, explore, peek, tips);
  if (!reader) return <div className="note-body">{out}</div>;
  return (
    <div className="note-body reader">
      {out.map((node, i) => (
        <div key={i} className="ra-block" data-ra={i}>
          <button type="button" className="ra-para" data-ra-play={i} aria-label="Read this section aloud" title="Read this section aloud">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7" /></svg>
          </button>
          {node}
        </div>
      ))}
    </div>
  );
}

// "In this note" links to each main section of a longer note.
export function NoteToc({ text }: { text: string }) {
  const toc = noteToc(text);
  if (toc.length < 4) return null;
  return (
    <nav className="note-toc" aria-label="In this note">
      <span className="muted">In this note:</span>
      {toc.map((t) => <a key={t.id} href={`#${t.id}`}>{t.title}</a>)}
    </nav>
  );
}
