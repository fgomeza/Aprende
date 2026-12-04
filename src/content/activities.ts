// Activities a topic can have, in the order the topic screen lists them, and the screens
// that aren't tied to a topic. No components here (see src/components/activities).
import { pool } from '@/domain/quiz';
import type { Topic } from './types';

export type ActivityId =
  | 'conocer'
  | 'lectura'
  | 'clasificar'
  | 'unir'
  | 'ficha'
  | 'ordenar'
  | 'recordar'
  | 'mezclado'
  | 'cambios'
  | 'explorar'
  | 'hoja';

export type ActivityMeta = { title: string; emoji: string; has: (t: Topic) => boolean };

export const ACTIVITY_ORDER: ActivityId[] = [
  'conocer',
  'lectura',
  'clasificar',
  'unir',
  'ficha',
  'ordenar',
  'recordar',
  'mezclado',
  'cambios',
  'explorar',
  'hoja',
];

export const ACTIVITIES: Record<ActivityId, ActivityMeta> = {
  conocer: { title: 'Conocer', emoji: '📖', has: (t) => t.lessons.length > 0 },
  lectura: { title: 'Lecturas', emoji: '📜', has: (t) => !!t.readings?.length },
  clasificar: { title: 'Clasificar', emoji: '🗂️', has: (t) => !!t.sort?.length },
  unir: { title: 'Une con una línea', emoji: '🧩', has: (t) => !!t.match?.length },
  ficha: {
    title: 'Ficha del alimento',
    emoji: '📋',
    has: (t) => t.quiz.some((q) => !('vf' in q) && !!q.ficha),
  },
  ordenar: { title: 'Ordenar', emoji: '🔢', has: (t) => !!t.order?.length },
  recordar: { title: 'Recordar', emoji: '🧠', has: (t) => t.quiz.length > 0 },
  // Only in topics with at least two kinds of question.
  mezclado: { title: 'Mezclado', emoji: '🔀', has: (t) => new Set(pool(t).map((e) => e.kind)).size >= 2 },
  cambios: { title: 'Cambios', emoji: '🔄', has: (t) => !!t.extras?.includes('cambios') },
  explorar: { title: 'Explorar', emoji: '🔬', has: (t) => !!t.extras?.includes('explorar') },
  hoja: { title: 'Hoja de repaso', emoji: '🖨️', has: (t) => t.lessons.length > 0 },
};

/** Screens not tied to a topic. Their ids can't be used as topic ids. */
export const SCREENS = {
  examen: { title: 'Examen', emoji: '📝' },
  resultados: { title: 'Mis resultados', emoji: '📊' },
  repaso: { title: 'Repaso de hoy', emoji: '🔁' },
  mision: { title: 'Mi examen', emoji: '📅' },
  palabras: { title: 'Mis palabras', emoji: '📒' },
  racha: { title: 'Aprende y practica', emoji: '🔥' },
} as const;

export function isActivityId(id: string): id is ActivityId {
  return (ACTIVITY_ORDER as string[]).includes(id);
}

export function activitiesFor(t: Topic): ActivityId[] {
  return ACTIVITY_ORDER.filter((id) => ACTIVITIES[id].has(t));
}
