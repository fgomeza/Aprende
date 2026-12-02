'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { initSpeech, stopSpeech } from '@/lib/speech';

// Finds a Spanish voice once, and stops reading aloud whenever the screen changes.
export function SpeechRoot() {
  const path = usePathname();
  useEffect(() => {
    initSpeech();
  }, []);
  useEffect(() => stopSpeech, [path]);
  return null;
}
