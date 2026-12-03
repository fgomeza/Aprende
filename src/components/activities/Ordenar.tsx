'use client';

import { useState } from 'react';
import { getReading } from '@/content';
import type { OrderSet, Topic } from '@/content/types';
import { orderId } from '@/domain/quiz';
import { useStores } from '@/state/StoresContext';
import { AskOrder } from '../ask/AskOrder';
import { DoubtButton } from '../ask/DoubtButton';
import { Chooser } from '../ask/Chooser';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';

// Sequences: the child taps the steps (text only, shuffled) in order. A wrong tap costs
// nothing; it only marks the set as "not right the first time" in the progress history.
export function Ordenar({ topic }: { topic: Topic }) {
  const { progress } = useStores();
  const sets = topic.order ?? [];
  const [set, setSet] = useState<OrderSet | null>(sets.length === 1 ? sets[0]! : null);
  const [result, setResult] = useState<boolean | null>(null);
  const [play, setPlay] = useState(0);

  if (!set) return <Chooser title="¿Qué quieres ordenar?" sets={sets} onPick={pick} />;

  function pick(s: OrderSet) {
    setSet(s);
    setResult(null);
    setPlay((n) => n + 1);
  }

  if (result !== null) {
    return (
      <>
        <Emoji>🎉</Emoji>
        <Line as="h1" text={result ? '¡Perfecto! A la primera.' : '¡Lo lograste!'} focus />
        <p className="small">{set.title}</p>
        <ol className="steps">
          {set.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
        <div className="row">
          <button type="button" className="big" onClick={() => pick(set)}>
            Otra vez
          </button>
          {sets.length > 1 && (
            <button type="button" className="big plain" onClick={() => setSet(null)}>
              Elegir otro
            </button>
          )}
        </div>
        <DoubtButton doubt={{ topic: topic.id, sub: set.sub, pid: orderId(topic, set), lesson: true }} />
      </>
    );
  }

  return (
    <div className="ask" key={play}>
      <AskOrder
        set={set}
        reading={getReading(topic.id, set.reading)}
        onAnswer={(r) => {
          progress.record(orderId(topic, set), r.ok);
          setResult(r.ok);
        }}
      />
    </div>
  );
}
