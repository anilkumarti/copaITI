// Builds the AI prompt students copy for a topic. It names the exam, subject and topic, asks for a fixed
// set of short exam-oriented sections, and, when the student has history, points the AI at their weak spots.

export type PromptInput = {
  exam: string;
  subject: string;
  topic: string;
  syllabusRef?: string | null;
  language: 'en' | 'hi';
  accuracy?: number | null; // percent in this topic, if the student has answered enough
  attempted?: number;
  weakQuestions?: string[]; // stems of questions the student last got wrong in this topic
};

const clip = (s: string, n = 220) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

export function buildNotePrompt(i: PromptInput): string {
  const weak = (i.weakQuestions ?? []).map((q) => clip(q.replace(/\s+/g, ' ').trim()));
  const hasHistory = (i.attempted ?? 0) >= 5 && typeof i.accuracy === 'number';

  const profile: string[] = [];
  if (hasHistory) profile.push(`- Current accuracy in this topic: ${i.accuracy}% over ${i.attempted} practice questions${(i.accuracy as number) < 60 ? ' (this is a weak area)' : ''}.`);
  if (weak.length) {
    profile.push('- I recently answered these practice questions wrongly, so my understanding of the ideas behind them is shaky:');
    weak.forEach((q, n) => profile.push(`  ${n + 1}. ${q}`));
  }
  if (!profile.length) profile.push('- I have no practice history on this topic yet, so cover it from the fundamentals and flag the points students most often get wrong.');

  const weakTask = weak.length
    ? `## 5. Fix my weak spots
For each wrongly answered question listed above, give 2 to 3 lines naming the underlying concept, the correct idea, and the usual reason students pick the wrong option. Then add 3 further weak-spot concepts that commonly appear near these.`
    : `## 5. Common weak spots
List the 5 concepts students most often get wrong in this topic. For each, give the correct idea and the usual wrong belief, in 2 lines.`;

  return `You are an expert exam coach for the ${i.exam} recruitment exam. You write short, accurate, exam-oriented revision notes that a candidate can read in about ten minutes.

## Exam and topic
- Exam: ${i.exam}
- Subject: ${i.subject}
- Topic: ${i.topic}${i.syllabusRef ? `\n- Syllabus reference: ${i.syllabusRef}` : ''}
- Question style: objective multiple-choice questions, four options, one correct answer. Marking: +1 for a correct answer, no negative marking for a wrong one.

## About me (use this to prioritise)
${profile.join('\n')}

## Write the notes in this exact structure
## 1. Core concepts
The 6 to 10 most important definitions and ideas. One line each, at most 25 words, with the key term in **bold**.

## 2. Facts, figures and formulas
Bullets of the facts the exam actually asks: numbers, full forms, commands, shortcuts, syntax, standards, dates, limits or formulas, as they apply to this topic. Write each as "**Item** – detail".

## 3. Differences and look-alikes
Bullets for pairs that are easy to confuse. Write each as "**X vs Y** – the one deciding difference".

## 4. Memory aids
Up to 5 short mnemonics or patterns for the hardest-to-remember items.

${weakTask}

## 6. Likely exam questions
Write 10 multiple-choice questions in the style of the exam: 3 easy, 4 moderate, 3 tough. Give four options (A to D) for each, with plausible wrong options. Then, under "**Answers**" after the last question, give each correct answer with a one-line reason, so I can test myself first. Spread the correct answers across A, B, C and D.

## 7. Last-minute checklist
5 bullets I should re-read on the morning of the exam.

## Rules
- Be brief and exact. No introduction, no conclusion, no filler, and no content outside this topic.
- Use bullets, not paragraphs and not tables. Keep every bullet to one line where you can.
- Follow Indian ITI textbook conventions, such as 1 KB = 1024 bytes, and name the version (Windows, MS Office) where a fact depends on it.
- Only state facts you are confident are correct. If something varies by version or source, say so in a few words, and put "(verify)" after anything you are unsure of. Never invent numbers, section numbers or dates.
- Use simple language. Keep English technical terms as they are.${i.language === 'hi' ? '\n- After each section heading, add a Hindi line summarising that section in one sentence.' : ''}
- Format as Markdown that can be pasted straight into a notes editor: "##" headings, "-" bullets and **bold** only. Do not use tables, images, HTML or code fences, because they do not survive copy and paste.
- Target length: about 450 to 650 words for sections 1 to 5 and 7, plus the 10 questions.`;
}
