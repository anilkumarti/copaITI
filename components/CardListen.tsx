import ReadAloud from '@/components/ReadAloud';
import type { StudyCard } from '@/lib/cards';
import { Bi, type Lang } from '@/lib/lang';

const THINK_MS = 4000;

// Reads cards aloud: the question, four seconds to think, then the answer. Uses the browser's own voices.
export default function CardListen({ cards, language, resumeKey }: { cards: StudyCard[]; language: Lang; resumeKey: string }) {
  const hindi = language === 'hi';
  const segments = cards.flatMap((c) => [hindi && c.front_hi ? c.front_hi : c.front_en, hindi && c.back_hi ? c.back_hi : c.back_en]);
  return (
    <>
      <ReadAloud segments={segments} labels={cards.flatMap((c) => [c.topic_name, c.topic_name])} gaps={segments.map((_, i) => (i % 2 ? 900 : THINK_MS))} containerId="card-reader" title="Play" resumeKey={resumeKey} />
      <ol className="card listen-list" id="card-reader">
        {cards.map((c, i) => (
          <li key={c.id}>
            <div data-ra={i * 2}><Bi en={c.front_en} hi={c.front_hi} lang={language} /></div>
            <div data-ra={i * 2 + 1} className="muted"><Bi en={c.back_en} hi={c.back_hi} lang={language} /></div>
          </li>
        ))}
      </ol>
    </>
  );
}
