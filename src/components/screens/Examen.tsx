'use client';

import { useReducer, useState } from 'react';
import { EXAM_SHOW_RESULTS_WHILE_TAKING } from '@/config';
import { build, MAX_QUESTIONS, maxFor, MIN_QUESTIONS, MIN_TOPICS, repeat, score, STEP } from '@/domain/exam';
import type { PoolEntry } from '@/domain/quiz';
import { index } from '@/domain/quiz';
import { subjectEvents, topicScores } from '@/domain/stats';
import type { SavedExam } from '@/domain/types';
import { stopSpeech } from '@/lib/speech';
import {
  advance,
  answerCurrent,
  endSession,
  examSession,
  rememberChoice,
  startSession,
} from '@/state/exam-session';
import { useLeaveGuard } from '@/state/leave-guard';
import { useMission, useStores, useSubject } from '@/state/StoresContext';
import { SubjectTag } from '../ui/SubjectTag';
import { EntryQuestion } from '../ask/EntryQuestion';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';
import { TopicRows } from '../ui/TopicRows';
import { ExamReport } from './ExamReport';

type View = { kind: 'setup' } | { kind: 'take' } | { kind: 'report'; exam: SavedExam };

// Examen: choose topics (2+) of the current subject and how many questions (20+), answer each
// once with instant feedback, then see the nota and review every answer. Untimed, like the rest
// of the app.
// An unfinished exam stays in memory while the page is open, so it can be continued.
export function Examen() {
  const { progress, history } = useStores();
  const [subject] = useSubject();
  const [view, setView] = useState<View>({ kind: 'setup' });

  function start(topics: string[], items: PoolEntry[]) {
    startSession({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      subject: subject.id,
      topics,
      items,
      answers: [],
      i: 0,
    });
    setView({ kind: 'take' });
  }

  function take() {
    const x = examSession.current;
    if (!x) return;
    // Left after answering, before "Siguiente": go on to the next question.
    if (x.answers[x.i] && !advance()) finish();
    else if (x.i >= x.items.length) finish();
    else setView({ kind: 'take' });
  }

  function finish() {
    const x = examSession.current;
    if (!x) return;
    const answers = x.answers.filter((a) => !!a);
    const s = score(answers);
    const exam: SavedExam = {
      id: x.id,
      date: history.today(),
      topics: x.topics,
      points: s.points,
      max: s.max,
      nota: s.nota,
      answers,
    };
    history.saveExam(exam);
    endSession();
    setView({ kind: 'report', exam });
  }

  if (view.kind === 'report') {
    const exam = view.exam;
    return (
      <ExamReport
        exam={exam}
        onAnother={() => setView({ kind: 'setup' })}
        onRepeat={() => start(exam.topics, repeat(exam))}
      />
    );
  }
  if (view.kind === 'take' && examSession.current) {
    return <Take onFinish={finish} />;
  }
  return (
    <Setup
      onStart={(ids, count) => start(ids, build(ids, count, progress))}
      onContinue={take}
    />
  );
}

function Setup({
  onStart,
  onContinue,
}: {
  onStart: (ids: string[], count: number) => void;
  onContinue: () => void;
}) {
  const [subject] = useSubject();
  const { history } = useStores();
  const topics = subject.topics;
  const mission = useMission();
  // Start from the last choice in this subject, else the exam goal's topics ("Mi examen").
  const [chosen, setChosen] = useState(() => {
    const mine = [...examSession.chosen].filter((id) => topics.some((t) => t.id === id));
    return new Set(mine.length ? mine : mission.get().topics);
  });
  const [count, setCount] = useState(examSession.count);
  const ids = topics.filter((t) => chosen.has(t.id)).map((t) => t.id);
  const max = Math.max(MIN_QUESTIONS, maxFor(ids));
  const x = examSession.current?.subject === subject.id ? examSession.current : null;

  // Keeps the count within 20…max (steps of 5), and remembers the choices for next time.
  function update(nextChosen: Set<string>, nextCount: number) {
    const nextIds = topics.filter((t) => nextChosen.has(t.id)).map((t) => t.id);
    const nextMax = Math.max(MIN_QUESTIONS, maxFor(nextIds));
    const c = Math.max(MIN_QUESTIONS, Math.min(nextMax, MAX_QUESTIONS, nextCount));
    setChosen(nextChosen);
    setCount(c);
    rememberChoice(nextChosen, c);
  }
  function toggle(id: string) {
    const next = new Set(chosen);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    update(next, count);
  }

  const enough = ids.length >= MIN_TOPICS;
  // Each topic's expected grade over all answers, as on Home, to help choose.
  const idx = index();
  const all = topics.map((t) => t.id);
  const scores = topicScores(subjectEvents(history.events(), idx, new Set(all)), idx, all, history.today());
  return (
    <>
      <Emoji>📝</Emoji>
      <Line as="h1" text="Examen" focus />
      <SubjectTag />
      {x && (
        <button type="button" className="big" onClick={onContinue}>
          Continuar mi examen (pregunta {x.i + 1} de {x.items.length})
        </button>
      )}
      <Line as="h2" text="1. Elige los temas (al menos 2)" />
      <TopicRows
        topics={topics}
        scores={scores}
        label="Temas del examen"
        selected={chosen}
        onToggle={toggle}
      />
      <div className="row">
        <button
          type="button"
          className="big plain"
          onClick={() => update(new Set(topics.map((t) => t.id)), count)}
        >
          Elegir todos
        </button>
        <button type="button" className="big plain" onClick={() => update(new Set(), count)}>
          Quitar todos
        </button>
      </div>
      <Line as="h2" text="2. ¿Cuántas preguntas?" />
      <div className="stepper">
        <button
          type="button"
          className="big plain step"
          aria-label="Menos preguntas"
          disabled={count <= MIN_QUESTIONS}
          onClick={() => update(chosen, count - STEP)}
        >
          −
        </button>
        <output className="count-out" aria-live="polite">
          {count} preguntas
        </output>
        <button
          type="button"
          className="big plain step"
          aria-label="Más preguntas"
          disabled={count >= max}
          onClick={() => update(chosen, count + STEP)}
        >
          +
        </button>
      </div>
      <p className="hint" aria-live="polite">
        {enough
          ? `${ids.length} temas y ${count} preguntas. Ordenar vale 2 puntos; lo demás, 1.`
          : 'Elige al menos 2 temas para empezar.'}
      </p>
      <button type="button" className="big" disabled={!enough} onClick={() => onStart(ids, count)}>
        Empezar examen ➜
      </button>
    </>
  );
}

type Mark = 'pending' | 'answered' | 'right' | 'wrong' | 'partial';
const LABEL: Record<Mark, string> = {
  pending: 'sin responder',
  answered: 'respondida',
  right: 'bien',
  wrong: 'mal',
  partial: 'la mitad',
};

// One question at a time, each asked once, with a row of circles under it. The circles show
// progress (answered or not); right/wrong/half only with EXAM_SHOW_RESULTS_WHILE_TAKING. Answers
// are scored and saved the same either way.
function Take({ onFinish }: { onFinish: () => void }) {
  const { progress } = useStores();
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  // Module state (see exam-session.ts): read here, changed only through its writers.
  const x = examSession.current!;
  const n = x.items.length;
  const e = x.items[x.i]!;
  const last = x.i === n - 1;
  const done = x.answers.filter((a) => !!a).length;
  // Only while taking it: "Inicio" asks first (see GuardedBack), and reload warns.
  useLeaveGuard({
    title: '¿Salir del examen?',
    text: `Llevas ${done} de ${n} preguntas. Si sales, el examen queda a medias.`,
    stay: 'Seguir con el examen',
    leave: 'Sí, salir',
  });

  return (
    <div className="exam">
      <div className="qa">
        <p className="count">
          Pregunta {x.i + 1} de {n}
          {e.max === 2 ? ' · vale 2 puntos' : ''}
        </p>
        <div className="ask" key={x.i}>
          <EntryQuestion
            entry={e}
            exam
            nextLabel={last ? 'Ver mi nota ➜' : 'Siguiente ➜'}
            doubt={{ topic: e.topic, sub: e.sub, pid: e.pid, lesson: false }}
            onAnswer={(r) => {
              answerCurrent({
                pid: e.pid,
                kind: e.kind,
                topic: e.topic,
                pts: r.pts,
                max: e.max,
                q: r.q,
                given: r.given,
                answer: r.answer,
                why: r.why || '',
              });
              progress.record(e.pid, r.ok, 'e', r.givenId, x.id);
              rerender();
            }}
            onNext={() => {
              stopSpeech();
              if (advance()) rerender();
              else onFinish();
            }}
          />
        </div>
      </div>
      <ol className="track" aria-label="Preguntas del examen">
        {x.items.map((_, k) => {
          const a = x.answers[k];
          const mark: Mark = !a
            ? 'pending'
            : !EXAM_SHOW_RESULTS_WHILE_TAKING
              ? 'answered'
              : a.pts === a.max
                ? 'right'
                : a.pts
                  ? 'partial'
                  : 'wrong';
          const now = k === x.i && !a;
          return (
            <li
              key={k}
              className={mark + (now ? ' now' : '')}
              aria-label={`Pregunta ${k + 1}: ${now ? 'ahora' : LABEL[mark]}`}
              aria-current={now ? 'step' : undefined}
            >
              {mark === 'right' ? '✓' : mark === 'wrong' ? '✗' : mark === 'partial' ? '½' : k + 1}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
