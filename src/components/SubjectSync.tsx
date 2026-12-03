'use client';

import { useEffect } from 'react';
import { subjectOf } from '@/content';
import { useStores } from '@/state/StoresContext';

// On a topic's pages: makes the topic's subject the current one, so a link from elsewhere (a
// bookmark, Hoy) followed by "Inicio" lands on the right subject. Renders nothing.
export function SubjectSync({ topic }: { topic: string }) {
  const { subject } = useStores();
  useEffect(() => {
    const s = subjectOf(topic);
    if (s) subject.set(s.id);
  }, [subject, topic]);
  return null;
}
