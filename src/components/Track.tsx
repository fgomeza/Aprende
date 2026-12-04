'use client';

import { useEffect } from 'react';
import { subjectOf } from '@/content';
import { useStores } from '@/state/StoresContext';

// On every screen worth counting: saves a usage mark when it opens, and makes it the context of the
// answers given there (progress.record marks them). The subject is the topic's, else the current one.
// Renders nothing.
export function Track({ act, topic }: { act: string; topic?: string }) {
  const { usage, subject } = useStores();
  useEffect(() => {
    usage.enter((topic && subjectOf(topic)?.id) || subject.get(), act);
  }, [usage, subject, act, topic]);
  return null;
}
