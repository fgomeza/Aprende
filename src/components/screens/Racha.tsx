'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { getTopic } from '@/content';
import { fmtDate } from '@/domain/dates';
import { index } from '@/domain/quiz';
import {
  answerRun,
  newRun,
  nextUnit,
  questionStats,
  startUnit,
  takeNext,
  unitQuestions,
  unitOf,
  units,
  type Run,
  type Unit,
} from '@/domain/racha';
import { useIdleCountdown } from '@/lib/idle';
import { stopSpeech } from '@/lib/speech';
import { requestUpdateCheck } from '@/lib/update';
import { useLeaveGuard } from '@/state/leave-guard';
import { useStores, useSubject } from '@/state/StoresContext';
import type { RachaRun } from '@/state/stores';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EntryQuestion } from '../ask/EntryQuestion';
import type { AskResult } from '../ask/types';
import { BackToMaterial, UnitMaterial } from '../ask/UnitMaterial';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';

// "Aprende y practica": read a subtopic (its reading or lesson cards), then answer its questions
// one at a time. Every right answer adds 1 to the streak. After its questions (up to 5), right or
// wrong, a new subtopic comes (domain/racha.ts picks it). A wrong answer never lowers the streak; a
// missed question comes back later in the run. Only leaving ends the run, which is saved as it grows;
// "Terminar" and "Inicio" ask first, so a stray tap doesn't end it. Until a question is answered,
// "Volver a leer" shows its subtopic's material again, from the start; "¡A responder!" returns to it.
// A breadcrumb (subject › topic › subtopic) names where the reading or question on screen comes from.
// A run left alone ends: after 24 minutes with no taps, a one-minute countdown shows; if it runs out,
// the app goes home (the run is already saved) and checks for an update, since no one is using it.
export function Racha() {
  const [runKey, setRunKey] = useState(0);
  return <RunScreen key={runKey} onRestart={() => setRunKey((k) => k + 1)} />;
}

type View = 'read' | 'ask' | 'end';
/** `answered`: the question on screen was answered. `material`: what "Volver a leer" shows. */
type State = { view: View; run: Run; step: number; answered: boolean; material?: Unit };

const newRunId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function RunScreen({ onRestart }: { onRestart: () => void }) {
  const { history, progress, racha } = useStores();
  const [subject] = useSubject();
  const [idx] = useState(index);
  const [list] = useState(() =>
    units(
      subject.topics.map((t) => t.id),
      idx,
    ),
  );
  const [runId] = useState(newRunId);
  const [bestBefore] = useState(() => racha.best(subject.id));

  // The next subtopic and its questions, from the log as it is now (this run's answers included).
  function pick(recent: string[], waiting: string[]): { unit: Unit; queue: string[] } | null {
    const events = history.events();
    const unit = nextUnit({
      units: list,
      events,
      index: idx,
      today: history.today(),
      recent,
      rng: Math.random,
    });
    if (!unit) return null;
    return { unit, queue: unitQuestions(unit, idx, questionStats(events), Math.random, new Set(waiting)) };
  }

  const [state, setState] = useState<State | null>(() => {
    const p = pick([], []);
    return p && { view: 'read', run: newRun(p.unit, p.queue), step: 0, answered: false };
  });
  const [confirming, setConfirming] = useState(false);
  const router = useRouter();

  const secondsLeft = useIdleCountdown(!!state && state.view !== 'end', () => {
    stopSpeech();
    router.push('/');
    requestUpdateCheck();
  });

  // Leaving mid-run ends it: "Inicio" asks first (see GuardedBack), as "Terminar" does.
  const streakNow = state?.run.streak ?? 0;
  const endText = streakNow ? `Si sales, tu racha de ${streakNow} termina.` : 'Si sales, esta racha termina.';
  useLeaveGuard(
    state && state.view !== 'end'
      ? { title: '¿Terminar tu racha?', text: endText, stay: 'Seguir aprendiendo', leave: 'Sí, salir' }
      : null,
  );

  if (!state) {
    return (
      <>
        <Emoji>📚</Emoji>
        <Line as="h1" text="Aquí todavía no hay nada para leer" focus />
        <Link className="big" href="/">
          Volver al inicio
        </Link>
      </>
    );
  }

  const { run, view, step } = state;
  const go = (s: State) => {
    stopSpeech();
    setState(s);
  };
  const toNewUnit = (r: Run) => {
    const p = pick(
      r.recent,
      r.comeback.map((c) => c.pid),
    );
    go({ view: 'read', run: p ? startUnit(r, p.unit, p.queue) : r, step: step + 1, answered: false });
  };
  const toQuestion = (r: Run) => {
    const t = takeNext(r);
    if (t) go({ view: 'ask', run: t, step: step + 1, answered: false });
    else toNewUnit(r);
  };
  // From the material: back to the question left unanswered, or on to the next one.
  const fromMaterial = () => {
    if (run.cur && !state.answered) go({ ...state, view: 'ask', step: step + 1, material: undefined });
    else toQuestion(run);
  };
  const onAnswer = (res: AskResult) => {
    if (!run.cur) return;
    progress.record(run.cur, res.ok, 'p', res.givenId);
    const next = answerRun(run, res.ok);
    if (res.ok) racha.save(subject.id, runId, next.streak);
    setState({ ...state, run: next, answered: true });
  };
  const onNext = () => toQuestion(run);

  if (view === 'end') {
    return (
      <EndView
        streak={run.streak}
        bestBefore={bestBefore}
        runs={racha.runs(subject.id)}
        best={racha.best(subject.id)}
        onRestart={onRestart}
      />
    );
  }

  const material = state.material ?? run.unit;
  const entry = run.cur ? idx.get(run.cur) : undefined;
  // A question's own material: a comeback may be from another subtopic than the one just read.
  const entryUnit = entry?.sub ? unitOf(entry.topic, entry.sub) : null;
  const newRecord = !!bestBefore && run.streak > bestBefore.n;

  let body;
  if (view === 'read') {
    body = <UnitMaterial unit={material} onDone={fromMaterial} />;
  } else if (entry) {
    const opts = {
      onAnswer,
      onNext,
      doubt: { topic: entry.topic, sub: entry.sub, pid: entry.pid, lesson: false },
    };
    // Right after reading a text, its questions show it collapsed (as in Lecturas); a comeback shows it open.
    body = (
      <>
        <EntryQuestion entry={entry} readingClosed={!!run.unit.reading && !run.curComeback} {...opts} />
        {!state.answered && (
          <BackToMaterial
            onClick={() => go({ ...state, view: 'read', step: step + 1, material: entryUnit ?? run.unit })}
          />
        )}
      </>
    );
  }

  return (
    <>
      <div className="racha-bar">
        <p className="racha-count" aria-live="polite">
          🔥 Racha: {run.streak}
        </p>
        <p className="small racha-best">
          {newRecord ? '⭐ ¡Nuevo récord!' : bestBefore ? `Tu récord: ${bestBefore.n}` : '¡Tu primera racha!'}
        </p>
        <button type="button" className="big plain racha-end" onClick={() => setConfirming(true)}>
          Terminar
        </button>
      </div>
      {secondsLeft !== null ? (
        <IdleNotice secondsLeft={secondsLeft} />
      ) : (
        confirming && (
          <ConfirmDialog
            title="¿Terminar tu racha?"
            text={endText}
            stay="Seguir aprendiendo"
            leave="Sí, terminar"
            onStay={() => setConfirming(false)}
            onLeave={() => {
              setConfirming(false);
              go({ ...state, view: 'end' });
            }}
          />
        )
      )}
      <Crumbs
        subject={`${subject.emoji} ${subject.label}`}
        topicId={view === 'ask' && entry ? entry.topic : material.topic}
        subId={view === 'ask' && entry ? entry.sub : material.sub}
      />
      <div className="ask" key={`${view}-${step}`}>
        {body}
      </div>
    </>
  );
}

// The idle countdown. Any tap or key (this button too) counts as activity, which closes it.
function IdleNotice({ secondsLeft }: { secondsLeft: number }) {
  const id = useId();
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div className="confirm-backdrop">
      <div
        className="confirm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-d`}
      >
        <h2 id={`${id}-t`}>¿Sigues ahí?</h2>
        <p id={`${id}-d`}>
          Tu racha terminará en {secondsLeft} {secondsLeft === 1 ? 'segundo' : 'segundos'}.
        </p>
        <div className="confirm-actions">
          <button ref={ref} type="button" className="big">
            Seguir aprendiendo
          </button>
        </div>
      </div>
    </div>
  );
}

// Where the reading or question on screen comes from. Plain text: a link would leave the run.
function Crumbs({
  subject,
  topicId,
  subId,
}: {
  subject: string;
  topicId: string;
  subId: string | undefined;
}) {
  const t = getTopic(topicId);
  const name = t?.subs?.find((s) => s.id === subId)?.name;
  const items = [subject, t ? `${t.emoji} ${t.title}` : topicId, ...(name ? [name] : [])];
  return (
    <nav aria-label="Dónde estás">
      <ol className="crumbs">
        {items.map((x, i) => (
          <li key={i} aria-current={i === items.length - 1 ? 'location' : undefined}>
            {x}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function EndView({
  streak,
  bestBefore,
  runs,
  best,
  onRestart,
}: {
  streak: number;
  bestBefore: RachaRun | null;
  runs: RachaRun[];
  best: RachaRun | null;
  onRestart: () => void;
}) {
  const title = streak ? `¡Racha de ${streak}!` : '¡Gracias por leer!';
  return (
    <>
      <Emoji>{streak ? '🔥' : '📚'}</Emoji>
      <Line as="h1" text={title} focus />
      {bestBefore && streak > bestBefore.n && <Line text="⭐ ¡Nuevo récord!" />}
      {!streak && <Line text="La próxima vez, ¡a sumar respuestas!" />}
      {runs.length > 0 && (
        <>
          <Line as="h2" text="Mis rachas" />
          <RunList runs={runs} best={best} />
        </>
      )}
      <div className="row wrap">
        <button type="button" className="big" onClick={onRestart}>
          Seguir aprendiendo
        </button>
        <Link className="big plain" href="/">
          Volver al inicio
        </Link>
      </div>
    </>
  );
}

/** Every run, newest first (not ranked); the record is marked ⭐ in place. Also in Mis resultados. */
export function RunList({ runs, best }: { runs: RachaRun[]; best: RachaRun | null }) {
  return (
    <ul className="racha-list">
      {runs
        .slice()
        .reverse()
        .map((r) => (
          <li key={r.id} className={best?.id === r.id ? 'top' : undefined}>
            <span>{fmtDate(r.date)}</span>
            <span>
              🔥 {r.n}
              {best?.id === r.id ? ' ⭐ récord' : ''}
            </span>
          </li>
        ))}
    </ul>
  );
}
