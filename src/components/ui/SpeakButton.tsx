'use client';

import { say } from '@/lib/speech';

export function SpeakButton({ text }: { text: string }) {
  return (
    <button className="speak" type="button" aria-label={`Escuchar: ${text}`} onClick={() => say(text)}>
      🔊
    </button>
  );
}
