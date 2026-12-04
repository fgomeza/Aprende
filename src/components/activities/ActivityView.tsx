'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { getTopic } from '@/content';
import type { ActivityId } from '@/content/activities';
import { isMatterTopic } from '@/content/types';
import { ClientOnly } from '../ui/ClientOnly';
import { Cambios } from './Cambios';
import { Clasificar } from './Clasificar';
import { Conocer } from './Conocer';
import { Explorar } from './Explorar';
import { Ficha } from './Ficha';
import { Hoja } from './Hoja';
import { Lectura } from './Lectura';
import { Mezclado } from './Mezclado';
import { Ordenar } from './Ordenar';
import { Recordar } from './Recordar';
import { Unir } from './Unir';

// Renders one activity of one topic. The page has already checked that the topic has it.
// Client only: activities shuffle and read saved progress as they start.
export function ActivityView({ topicId, activity }: { topicId: string; activity: ActivityId }) {
  return (
    <ClientOnly>
      <Suspense>
        <Activity topicId={topicId} activity={activity} />
      </Suspense>
    </ClientOnly>
  );
}

function Activity({ topicId, activity }: { topicId: string; activity: ActivityId }) {
  // ?leccion=<sub> opens that micro-lesson in Conocer ("Leer la lección", Hoy).
  const params = useSearchParams();
  const leccion = params.get('leccion');
  // ?lectura=<id> opens that reading in Lecturas.
  const lectura = params.get('lectura');
  // A new `r` reopens the lesson even if the same one is open ("Leer la lección" from its own practice).
  const reopen = params.get('r') ?? '';
  const topic = getTopic(topicId);
  if (!topic) return null;
  switch (activity) {
    case 'conocer':
      return <Conocer key={`${leccion ?? ''}/${reopen}`} topic={topic} open={leccion} />;
    case 'lectura':
      return <Lectura key={`${lectura ?? ''}/${reopen}`} topic={topic} open={lectura} />;
    case 'clasificar':
      return <Clasificar topic={topic} />;
    case 'unir':
      return <Unir topic={topic} />;
    case 'ficha':
      return <Ficha topic={topic} />;
    case 'ordenar':
      return <Ordenar topic={topic} />;
    case 'recordar':
      return <Recordar topic={topic} />;
    case 'mezclado':
      return <Mezclado topic={topic} />;
    case 'cambios':
      return isMatterTopic(topic) ? <Cambios topic={topic} /> : null;
    case 'explorar':
      return isMatterTopic(topic) ? <Explorar topic={topic} /> : null;
    case 'hoja':
      return <Hoja topic={topic} />;
  }
}
