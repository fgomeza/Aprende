'use client';

import { useEffect, useRef, useState } from 'react';
import { getTopic } from '@/content';
import { fmtDate } from '@/domain/dates';
import { message, PASS } from '@/domain/exam';
import { index, type PoolEntry } from '@/domain/quiz';
import { unitOf } from '@/domain/racha';
import type { SavedExam } from '@/domain/types';
import { focusOnMount } from '@/lib/focus';
import { useStores } from '@/state/StoresContext';
import { EntryQuestion } from '../ask/EntryQuestion';
import { PracticeRounds } from '../ask/PracticeRounds';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';

export type ReportBack = { label: string; onClick: () => void };

// The exam report, and "Practicar mis errores" from it. `back` adds a way back (from Mis resultados).
export function ExamReport({
  exam,
  back,
  onAnother,
  onRepeat,
  onDelete,
}: {
  exam: SavedExam;
  back?: ReportBack;
  onAnother: () => void;
  /** Adds "Repetir este examen": the same questions, reshuffled. */
  onRepeat?: () => void;
  /** Adds "Borrar este examen" (from Mis resultados); called after the exam is deleted. */
  onDelete?: () => void;
}) {
  const [mistakes, setMistakes] = useState<PoolEntry[] | null>(null);
  if (mistakes) return <MistakesPractice entries={mistakes} onReport={() => setMistakes(null)} />;
  return (
    <Report
      exam={exam}
      back={back}
      onAnother={onAnother}
      onRepeat={onRepeat}
      onDelete={onDelete}
      onPractice={() => {
        const entries = missedEntries(exam);
        if (entries.length) setMistakes(entries);
      }}
    />
  );
}

/** The pool entries behind an exam's missed answers, once each. */
export function missedEntries(exam: SavedExam): PoolEntry[] {
  const idx = index();
  const out: PoolEntry[] = [];
  for (const a of exam.answers) {
    const e = a.pts < a.max ? idx.get(a.pid) : undefined;
    if (e && !out.includes(e)) out.push(e);
  }
  return out;
}

type RevState = 'right' | 'partial' | 'wrong';
const revState = (a: { pts: number; max: number }): RevState =>
  a.pts === a.max ? 'right' : a.pts ? 'partial' : 'wrong';

// Nota, summary per topic and an accordion to review each answer.
function Report({
  exam,
  back,
  onAnother,
  onRepeat,
  onPractice,
  onDelete,
}: {
  exam: SavedExam;
  back?: ReportBack;
  onAnother: () => void;
  onRepeat?: () => void;
  onPractice: () => void;
  onDelete?: () => void;
}) {
  const review = useRef<HTMLDivElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const pass = exam.nota >= PASS;
  const byTopic = new Map<string, { pts: number; max: number }>();
  for (const a of exam.answers) {
    const t = byTopic.get(a.topic) ?? { pts: 0, max: 0 };
    t.pts += a.pts;
    t.max += a.max;
    byTopic.set(a.topic, t);
  }
  const missed = exam.answers.some((a) => a.pts < a.max);

  return (
    <>
      <Emoji>{exam.nota >= 90 ? '🏆' : pass ? '🎉' : '💪'}</Emoji>
      <Line as="h1" text={`Tu nota: ${exam.nota}`} focus />
      <p className={`grade ${pass ? 'pass' : 'fail'}`}>
        {pass ? '✓ Aprobado' : '✗ No aprobado'} · {exam.points} de {exam.max} puntos
      </p>
      <Line text={message(exam.nota)} />
      {back && <p className="small">Examen del {fmtDate(exam.date)}</p>}

      <div className="row wrap">
        {missed && (
          <button type="button" className="big" onClick={onPractice}>
            Practicar mis errores
          </button>
        )}
        {onRepeat && (
          <button type="button" className={missed ? 'big plain' : 'big'} onClick={onRepeat}>
            Repetir este examen
          </button>
        )}
        <button type="button" className="big plain" onClick={onAnother}>
          Otro examen
        </button>
        {back && (
          <button type="button" className="big plain" onClick={back.onClick}>
            {back.label}
          </button>
        )}
      </div>

      <Line as="h2" text="Por tema" />
      <ul className="topic-sum">
        {[...byTopic].map(([id, b]) => {
          const t = getTopic(id);
          return (
            <li key={id}>
              <Emoji>{t ? t.emoji : '❔'}</Emoji>
              <span>
                {t ? t.title : id}: {b.pts} de {b.max} puntos
              </span>
            </li>
          );
        })}
      </ul>

      <Line as="h2" text="Revisa tus respuestas" />
      <div className="review" ref={review}>
        {exam.answers.map((a, k) => {
          const state = revState(a);
          return (
            <details
              key={k}
              className={`rev ${state}`}
              name="repaso"
              onToggle={(e) => {
                // Only one open at a time, also where <details name> isn't supported.
                const d = e.currentTarget;
                if (d.open) {
                  review.current?.querySelectorAll('details[open]').forEach((o) => {
                    if (o !== d) (o as HTMLDetailsElement).open = false;
                  });
                }
              }}
            >
              <summary>
                <span className="mark" aria-hidden="true">
                  {state === 'right' ? '✅' : state === 'partial' ? '🟡' : '❌'}
                </span>
                <span className="num">{k + 1}.</span>
                <span className="lbl">{a.q}</span>
                <span className="sr">
                  {state === 'right' ? ' (bien)' : state === 'partial' ? ' (la mitad)' : ' (mal)'}
                </span>
              </summary>
              <div className="rev-body">
                <p>{a.q}</p>
                <p>
                  <strong>Tu respuesta: </strong>
                  <span>{a.given}</span>
                </p>
                {(state !== 'right' || a.kind === 'order') && (
                  <p>
                    <strong>{a.kind === 'order' ? 'El orden es: ' : 'Respuesta correcta: '}</strong>
                    <span>{a.answer}</span>
                  </p>
                )}
                {a.why && <p className="small">{a.why}</p>}
                {a.max === 2 && <p className="small">{a.pts} de 2 puntos</p>}
              </div>
            </details>
          );
        })}
      </div>

      {onDelete && <DeleteExam exam={exam} onDeleted={onDelete} />}
    </>
  );
}

// "Borrar este examen", with an in-page confirmation. Its answers stop counting in the results.
function DeleteExam({ exam, onDeleted }: { exam: SavedExam; onDeleted: () => void }) {
  const { history } = useStores();
  const [asking, setAsking] = useState(false);
  const [returned, setReturned] = useState(false);
  return (
    <div className="delete-exam">
      {asking ? (
        <>
          <p>¿Borrar este examen? Sus respuestas ya no contarán en tus resultados.</p>
          <div className="row">
            <button
              type="button"
              className="big plain"
              ref={focusOnMount}
              onClick={() => {
                setAsking(false);
                setReturned(true);
              }}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="big"
              onClick={() => {
                history.deleteExam(exam);
                onDeleted();
              }}
            >
              Sí, borrar
            </button>
          </div>
        </>
      ) : (
        <button
          type="button"
          className="big plain"
          ref={returned ? focusOnMount : undefined}
          onClick={() => setAsking(true)}
        >
          Borrar este examen
        </button>
      )}
    </div>
  );
}

const materialOf = (e: PoolEntry) => (e.sub ? unitOf(e.topic, e.sub) : null);

// The missed questions of an exam as one practice round, subtopic by subtopic: its material
// (reading or lesson cards), then its questions, as in Aprende y practica.
function MistakesPractice({ entries, onReport }: { entries: PoolEntry[]; onReport: () => void }) {
  return (
    <PracticeRounds
      items={entries}
      size={entries.length}
      material={materialOf}
      // The material was just read: a reading question shows its text collapsed.
      show={(e, opts) => <EntryQuestion entry={e} readingClosed={!!materialOf(e)?.reading} {...opts} />}
      doneTitle="¡Repasaste tus errores!"
      againLabel="Repasar otra vez"
      end={(first, size) => `Acertaste ${first} de ${size} a la primera.`}
      extra={
        <button type="button" className="big plain" onClick={onReport}>
          Ver mi examen
        </button>
      }
    />
  );
}
