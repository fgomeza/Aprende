'use client';

import { useEffect, useRef, useState } from 'react';
import type { Change, MatterTopic, StateId } from '@/content/types';
import { calm, say } from '@/lib/speech';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';

// Position of each state and each arrow button, in % of the board; the third number turns the arrow.
const AT: Record<StateId, readonly [number, number]> = { gas: [50, 11], solido: [13, 88], liquido: [87, 88] };
const SPOT: Record<string, readonly [number, number, number]> = {
  sublimacion: [11, 45, -60],
  deposicion: [36, 60, 120],
  evaporacion: [64, 60, -120],
  condensacion: [89, 45, 60],
  fusion: [50, 80, 0],
  solidificacion: [50, 98, 180],
};
const pos = (k: StateId) => ({ left: `${AT[k][0]}%`, top: `${AT[k][1]}%` });

type Selected = { kind: 'state'; id: StateId } | { kind: 'change'; change: Change } | null;

// La materia only: triangle of states with six tappable arrows. Gaining heat is 🔥 with a solid
// line; losing it is ❄️ with a dashed line.
export function Cambios({ topic }: { topic: MatterTopic }) {
  const [sel, setSel] = useState<Selected>(null);
  const info = useRef<HTMLDivElement>(null);
  const mover = useRef<HTMLSpanElement>(null);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  function showChange(c: Change) {
    setSel({ kind: 'change', change: c });
    const f = topic.states[c.from];
    const t = topic.states[c.to];
    say(`${c.name}. ${c.example}`);
    // Let the new text render, then bring it into view on short screens.
    requestAnimationFrame(() => info.current?.scrollIntoView({ block: 'nearest' }));
    const m = mover.current;
    if (!calm() && m?.animate) {
      m.getAnimations().forEach((a) => a.cancel());
      m.textContent = f.emoji;
      m.animate(
        [
          { opacity: 1, ...pos(c.from) },
          { opacity: 1, ...pos(c.to) },
        ],
        { duration: 1100, easing: 'ease-in-out' },
      );
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        m.textContent = t.emoji;
      }, 600);
    }
  }

  const on = (k: string) => (sel?.kind === 'state' ? sel.id === k : sel?.change.id === k);

  return (
    <>
      <Line as="h1" text="¿Cómo cambia la materia?" focus />
      <div className="split">
        <div className="board">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {topic.changes.map((c) => {
              const p = SPOT[c.id]!;
              return (
                <polyline
                  key={c.id}
                  className={`link-${c.heat}`}
                  points={[AT[c.from], p.slice(0, 2), AT[c.to]].map((xy) => xy.join(',')).join(' ')}
                />
              );
            })}
          </svg>
          {(Object.keys(AT) as StateId[]).map((k) => {
            const s = topic.states[k];
            return (
              <button
                key={k}
                type="button"
                className={on(k) ? 'state on' : 'state'}
                style={pos(k)}
                aria-pressed={on(k)}
                onClick={() => setSel({ kind: 'state', id: k })}
              >
                <Emoji>{s.emoji}</Emoji>
                <span>{s.name}</span>
              </button>
            );
          })}
          {topic.changes.map((c) => {
            const p = SPOT[c.id]!;
            return (
              <button
                key={c.id}
                type="button"
                className={`arrow ${c.heat}${on(c.id) ? ' on' : ''}`}
                style={{ left: `${p[0]}%`, top: `${p[1]}%` }}
                aria-label={`${c.name}: de ${topic.states[c.from].name} a ${topic.states[c.to].name}`}
                aria-pressed={on(c.id)}
                onClick={() => showChange(c)}
              >
                <span className="tip" style={{ transform: `rotate(${p[2]}deg)` }}>
                  ➜
                </span>
                <span>{topic.heat[c.heat][0]}</span>
              </button>
            );
          })}
          <span className="mover" aria-hidden="true" ref={mover} />
        </div>
        <div className="card info" aria-live="polite" ref={info}>
          <Info topic={topic} sel={sel} />
        </div>
      </div>
    </>
  );
}

function Info({ topic, sel }: { topic: MatterTopic; sel: Selected }) {
  if (!sel) return <Line text="Toca una flecha." />;
  if (sel.kind === 'state') {
    const s = topic.states[sel.id];
    return (
      <>
        <strong>
          {s.emoji} {s.name}
        </strong>
        <Line text={s.rule} />
        <Line text={`${s.examples.map((e) => e[1]).join(', ')}.`} />
      </>
    );
  }
  const c = sel.change;
  const f = topic.states[c.from];
  const t = topic.states[c.to];
  const h = topic.heat[c.heat];
  return (
    <>
      <Line as="h2" text={c.name} />
      <p className="path">
        {f.emoji} {f.name} ➜ {t.emoji} {t.name}
      </p>
      <Line text={`${h[0]} ${h[1]}.`} className={c.heat} />
      <Line text={`${c.emoji} ${c.example}`} />
      {c.aliases.length > 0 && <Line text={`También se llama: ${c.aliases.join(', ')}.`} className="small" />}
    </>
  );
}
