import { getTopic } from '@/content';
import type { Unit } from '@/domain/racha';
import { LessonCards } from '../ui/LessonCards';
import { ReadingView } from '../ui/ReadingView';

const START = '¡A responder! ➜';

// What to read before a subtopic's questions: its reading, or its lesson cards from the first one.
// Its last button, "¡A responder!", calls onDone. Aprende y practica and "Practicar mis errores".
export function UnitMaterial({ unit, onDone }: { unit: Unit; onDone: () => void }) {
  const topic = getTopic(unit.topic)!;
  const sub = topic.subs?.find((s) => s.id === unit.sub);
  const reading = unit.reading ? topic.readings?.find((r) => r.id === unit.reading) : undefined;
  if (reading) {
    return (
      <ReadingView topic={topic} reading={reading}>
        <button type="button" className="big" onClick={onDone}>
          {START}
        </button>
      </ReadingView>
    );
  }
  return (
    <LessonCards
      topic={topic}
      list={topic.lessons.filter((l) => l.sub === unit.sub)}
      title={sub?.name}
      source={sub?.source}
      lastLabel={START}
      onDone={onDone}
    />
  );
}

/** Under a question not answered yet: back to its material. */
export function BackToMaterial({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="big plain" onClick={onClick}>
      📖 Volver a leer
    </button>
  );
}
