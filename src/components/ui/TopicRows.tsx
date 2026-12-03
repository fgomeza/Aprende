import Link from 'next/link';
import { grade, stars } from '@/domain/stats';
import { Emoji } from './Emoji';
import { SpeakButton } from './SpeakButton';

export type TopicRow = { id: string; title: string; emoji: string };

const starText = (n: number) => '★'.repeat(n) + '☆'.repeat(3 - n);

// The topic list every screen uses (Home, Mis resultados › ¿Cómo voy?, Examen, …): one row per
// topic with emoji, title, stars and % right (`pcts[id]`, from `topicPcts`; null when there are no
// answers yet), the % colored by `grade`. 🔊 beside each. Rows link to the topic; with `onToggle`
// they are toggles instead (`aria-pressed` and ✓ follow `selected`).
export function TopicRows({
  topics,
  pcts,
  label,
  selected,
  onToggle,
}: {
  topics: TopicRow[];
  pcts: Record<string, number | null>;
  label: string;
  selected?: ReadonlySet<string>;
  onToggle?: (id: string) => void;
}) {
  const rows = topics.map((t) => {
    const p = pcts[t.id] ?? null;
    const n = stars(p);
    const g = grade(p);
    const body = (
      <>
        <Emoji>{t.emoji}</Emoji>
        <span className="how-title">{t.title}</span>
        <span className="stars" role="img" aria-label={p === null ? 'Sin datos' : `${n} de 3 estrellas`}>
          {p === null ? '' : starText(n)}
        </span>
        <span className={g ? `how-pct ${g}` : 'how-pct'}>{p === null ? 'Sin datos' : `${p} %`}</span>
      </>
    );
    const on = !!selected?.has(t.id);
    return (
      <div className="line" key={t.id}>
        {onToggle ? (
          <button type="button" className="how-row" aria-pressed={on} onClick={() => onToggle(t.id)}>
            {body}
            <span className="check" aria-hidden="true">
              {on ? '✓' : ''}
            </span>
          </button>
        ) : (
          <Link className="how-row" href={`/${t.id}`}>
            {body}
          </Link>
        )}
        <SpeakButton text={t.title} />
      </div>
    );
  });
  return onToggle ? (
    <div className="how" role="group" aria-label={label}>
      {rows}
    </div>
  ) : (
    <nav className="how" aria-label={label}>
      {rows}
    </nav>
  );
}
