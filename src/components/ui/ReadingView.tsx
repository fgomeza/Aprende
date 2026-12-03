import type { ReactNode } from 'react';
import { subjectOf } from '@/content';
import type { Reading, Topic } from '@/content/types';
import { Emoji } from './Emoji';
import { Line } from './Line';

// A reading's text (🔊 on every sentence) and its "Ver esto en el material" link, then
// `children` (the buttons). Lecturas and "Aprende y practica".
export function ReadingView({
  topic,
  reading,
  children,
}: {
  topic: Topic;
  reading: Reading;
  children: ReactNode;
}) {
  const source = topic.subs?.find((s) => s.id === reading.sub)?.source;
  return (
    <>
      <Emoji>{reading.emoji}</Emoji>
      <Line as="h1" text={reading.title} focus />
      <div className="card lesson">
        {reading.text.map((l) => (
          <Line key={l} text={l} />
        ))}
      </div>
      {source && (
        <a
          className="source"
          href={`/${subjectOf(topic.id)?.source}#${source}`}
          target="_blank"
          rel="noopener"
        >
          📄 Ver esto en el material
        </a>
      )}
      {children}
    </>
  );
}
