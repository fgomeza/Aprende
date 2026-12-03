'use client';

import Link from 'next/link';
import { getTopic } from '@/content';
import { fmtDate } from '@/domain/dates';
import { facts } from '@/domain/hoy';
import { next } from '@/domain/plan';
import { index } from '@/domain/quiz';
import { useMission, useStores, useSubject } from '@/state/StoresContext';
import { Line } from '../ui/Line';
import { Tile } from '../ui/Tile';

// "Hoy" at the top of the home screen: one suggested next step (plan.next), the review count and
// the optional exam goal, all within the current subject. It only suggests: every topic, activity
// and exam stays one tap away.
export function HoySection() {
  const { history, review } = useStores();
  const [subject] = useSubject();
  const mission = useMission();
  const today = history.today();
  const m = mission.get();
  const f = facts({
    today,
    topics: subject.topics.map((t) => t.id),
    index: index(),
    events: history.events(),
    exams: history.exams(),
    due: review.due,
    mission: { topics: m.topics, daysLeft: mission.daysLeft(today) },
  });
  const nx = next(f);

  let tile;
  let why: string;
  if (nx.kind === 'repaso') {
    tile = (
      <Tile className="hoy-main" href="/repaso" emoji="🔁" text={`Repaso de hoy: ${nx.count} preguntas`} />
    );
    why = 'Repasar a tiempo ayuda a no olvidar.';
  } else if (nx.kind === 'examen') {
    tile = <Tile className="hoy-main" href="/examen" emoji="📝" text="Examen de práctica" />;
    why = nx.soon
      ? f.daysLeft === 0
        ? '¡Tu examen es hoy! Pruébate una vez más.'
        : 'Tu examen es pronto. ¡Pruébate!'
      : '¡Ya dominas todas las lecciones! Pruébate con un examen.';
  } else if (nx.kind === 'leccion') {
    const t = getTopic(nx.topic)!;
    const reading = nx.reading ? t.readings?.find((r) => r.id === nx.reading) : undefined;
    const name = t.subs?.find((s) => s.id === nx.sub)?.name ?? nx.sub;
    tile = reading ? (
      <Tile
        className="hoy-main"
        href={`/${t.id}/lectura?lectura=${encodeURIComponent(reading.id)}`}
        emoji={reading.emoji}
        text={`Lectura: ${reading.title}`}
      />
    ) : (
      <Tile
        className="hoy-main"
        href={`/${t.id}/conocer?leccion=${encodeURIComponent(nx.sub)}`}
        emoji={t.emoji}
        text={`Lección: ${name}`}
      />
    );
    why =
      t.title +
      (nx.status === 'aprendiendo'
        ? ' · Ya empezaste: ¡sigue hasta dominarla!'
        : ' · Algo nuevo para aprender.');
  } else {
    const t = nx.topic ? getTopic(nx.topic) : undefined;
    tile = t && (
      <Tile className="hoy-main" href={`/${t.id}/mezclado`} emoji="🔀" text={`Mezclado: ${t.title}`} />
    );
    why = f.examToday
      ? 'Ya hiciste un examen hoy. Practica lo que más te cuesta.'
      : 'Practica lo que más te cuesta.';
  }

  return (
    <section className="hoy" aria-label="Hoy">
      <Line as="h2" text="Hoy te toca" />
      {tile}
      <p className="small hoy-why">{why}</p>
      {nx.kind !== 'repaso' && f.due > 0 && (
        <Link className="hoy-link" href="/repaso">
          🔁 Repaso de hoy ({f.due} {f.due === 1 ? 'pregunta' : 'preguntas'})
        </Link>
      )}
      <MissionCard date={m.date} topics={m.topics} left={mission.daysLeft(today)} />
    </section>
  );
}

function MissionCard({ date, topics, left }: { date: string; topics: string[]; left: number | null }) {
  if (!date && !topics.length) {
    return (
      <div className="mision-card">
        <Link className="hoy-link" href="/mision">
          📅 Mi examen (opcional): agregar fecha
        </Link>
      </div>
    );
  }
  const text = !date
    ? 'Mi examen: sin fecha'
    : left! > 1
      ? `Mi examen: en ${left} días (${fmtDate(date)})`
      : left === 1
        ? 'Mi examen: ¡mañana!'
        : left === 0
          ? 'Mi examen: ¡hoy!'
          : `Mi examen ya pasó (${fmtDate(date)})`;
  return (
    <div className="mision-card">
      <p className="mision-text">📅 {text}</p>
      {topics.length > 0 && (
        <p className="small">Temas: {topics.map((id) => getTopic(id)?.title ?? id).join(', ')}</p>
      )}
      <Link className="hoy-link" href="/mision">
        Cambiar
      </Link>
    </div>
  );
}
