import Link from 'next/link';
import { grade, stars } from '@/domain/stats';
import { Emoji } from './Emoji';
import { SpeakButton } from './SpeakButton';

export type TopicRow = { id: string; title: string; emoji: string };

const starText = (n: number) => '★'.repeat(n) + '☆'.repeat(3 - n);

// The topic list every screen uses (Home, Mis resultados › ¿Cómo voy?, …): one row per topic,
// linking to it: emoji, title, stars and % right (`pcts[id]`, from `topicPcts`; null when there
// are no answers yet), the % colored by `grade`. 🔊 beside each.
export function TopicRows({
  topics,
  pcts,
  label,
}: {
  topics: TopicRow[];
  pcts: Record<string, number | null>;
  label: string;
}) {
  return (
    <nav className="how" aria-label={label}>
      {topics.map((t) => {
        const p = pcts[t.id] ?? null;
        const n = stars(p);
        const g = grade(p);
        return (
          <div className="line" key={t.id}>
            <Link className="how-row" href={`/${t.id}`}>
              <Emoji>{t.emoji}</Emoji>
              <span className="how-title">{t.title}</span>
              <span className="stars" role="img" aria-label={p === null ? 'Sin datos' : `${n} de 3 estrellas`}>
                {p === null ? '' : starText(n)}
              </span>
              <span className={g ? `how-pct ${g}` : 'how-pct'}>{p === null ? 'Sin datos' : `${p} %`}</span>
            </Link>
            <SpeakButton text={t.title} />
          </div>
        );
      })}
    </nav>
  );
}
