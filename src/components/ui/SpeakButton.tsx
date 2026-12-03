'use client';

import { say } from '@/lib/speech';

/** 🔊 for `text`. `speak` replaces what is read aloud (spelling questions read an instruction). */
export function SpeakButton({ text, speak }: { text: string; speak?: string }) {
  const t = speak ?? text;
  return (
    <button className="speak" type="button" aria-label={`Escuchar: ${t}`} onClick={() => say(t)}>
      🔊
    </button>
  );
}
