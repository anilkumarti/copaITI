// "Explore in ChatGPT": a prompt for one section of a note, written as an expert COPA instructor would ask it.
// It names the section, the note's topic and subject, and quotes what the note says, so ChatGPT stays on this
// exact topic and adapts its examples and pictures to it (Ethernet gets cables and ports, CPU gets its parts).
// Kept free of app imports so the tests can load it directly.

export type ExploreContext = { topic: string; subject?: string };

const EXCERPT = 700; // characters of the note's own text, enough to pin the topic without a long link

/** The section's own text, without Markdown marks, cut at a word near EXCERPT characters. */
export function sectionExcerpt(lines: string[]): string {
  const text = lines
    .filter((l) => !/^\s*\|?\s*:?-{3,}/.test(l)) // table dividers
    .filter((l, i, all) => !/^\s*\{\{tool:[a-z-]+\}\}\s*$/.test(l) && !(/^Try it:/.test(l) && all.slice(i + 1).find((x) => x.trim())?.trim().startsWith('{{tool:'))) // interactive tools and their "Try it" line
    .map((l) => l.replace(/^\s*(#{1,6}|[-*•>]|\d+[.)])\s+/, '').replace(/\*\*|`/g, '').replace(/<\/?small>/g, ' ').replace(/\|/g, ' '))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= EXCERPT) return text;
  const cut = text.slice(0, EXCERPT);
  return `${cut.slice(0, cut.lastIndexOf(' ') > EXCERPT * 0.6 ? cut.lastIndexOf(' ') : EXCERPT)} …`;
}

/** A heading without its numbering ("5. Ethernet naming" → "Ethernet naming") or Markdown marks. */
export const cleanHeading = (h: string) => h.replace(/[*`_]+/g, '').replace(/^\s*(\d+[.)]|[A-Z][.)])\s+/, '').trim();

export function explorePrompt(heading: string, ctx: ExploreContext, excerpt = ''): string {
  const section = cleanHeading(heading);
  const where = ctx.subject ? `${ctx.subject} → ${ctx.topic}` : '';
  const sameAsTopic = section.toLowerCase() === ctx.topic.toLowerCase();
  const parts = [
    `Act as an expert instructor preparing students for the MP ITI Training Officer (COPA) 2027 examination (MPESB), following the DGT/CTS COPA syllabus.`,
    `Teach me this topic in depth: "${section}"${sameAsTopic ? '' : ` (part of "${ctx.topic}")`}.${where ? ` Syllabus area: ${where}.` : ''}`,
  ];
  if (excerpt) parts.push(`My study notes on it say:\n"""\n${excerpt}\n"""\nBuild on these notes, correct anything in them that is wrong, and do not drift away from this topic.`);
  parts.push(`Please:
1. Explain it clearly and in order: start with the fundamentals, then move step by step to the important technical concepts.
2. Show how it works in real life, with practical examples and simple analogies where they help.
3. Cover the key technical details, terms, characteristics, uses, and the differences from related concepts that are easy to confuse.
4. Use tables, diagrams, flowcharts and other visuals wherever they make it easier to understand.
5. Show relevant real images (search the web if you can) wherever they genuinely help: the actual hardware, connectors, ports, screens or setups this topic is about.
6. Highlight the important points, common misconceptions, and the facts most likely to be asked in the exam.
7. End with 5 exam-style MCQs on this topic (four options each, a mix of easy and tough). Put all the answers, each with a one-line explanation, after the last question, so I can test myself first.`);
  parts.push(`Keep it detailed enough to build real understanding, but not textbook-long: focus on clarity and understanding, not on covering more. Stay within the COPA syllabus, adapt your examples and visuals to this specific topic, and do not bring in unrelated topics. Start straight away, with no introduction. State only facts you are sure of; where a fact depends on the version (Windows, MS Office) or the source, say which. Follow Indian ITI textbook conventions, such as 1 KB = 1024 bytes. Use simple English.`);
  return parts.join('\n\n');
}
