export type Lang = 'en' | 'hi' | 'both';

export const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'en', label: 'English', name: 'English' },
  { id: 'hi', label: 'हिंदी', name: 'Hindi' },
  { id: 'both', label: 'Both', name: 'English and Hindi' },
];

export const asLang = (v: unknown): Lang => (v === 'hi' || v === 'both' ? v : 'en');

// Text in the student's language. Anything without Hindi yet stays in English, so nothing is ever missing.
export function Bi({ en, hi, lang }: { en: string; hi?: string | null; lang: Lang }) {
  if (!hi || lang === 'en') return <>{en}</>;
  if (lang === 'hi') return <span lang="hi">{hi}</span>;
  return (
    <>
      {en}
      <span lang="hi" className="bi-hi">{hi}</span>
    </>
  );
}

// For titles and other plain strings, where two languages would not fit on separate lines.
export const biText = (en: string, hi: string | null | undefined, lang: Lang) => (!hi || lang === 'en' ? en : lang === 'hi' ? hi : `${en} · ${hi}`);

// Hindi parts of a question, only once an admin has approved them.
export type HindiQuestion = { stem: string; options: Record<string, string> };
export function approvedHindi(v: { stem_hi?: string | null; hi_status?: string | null; options: { key: string; hi?: string | null }[] }): HindiQuestion | null {
  if (v.hi_status !== 'approved' || !v.stem_hi) return null;
  return { stem: v.stem_hi, options: Object.fromEntries(v.options.filter((o) => o.hi).map((o) => [o.key, o.hi as string])) };
}
