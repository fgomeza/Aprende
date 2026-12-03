'use client';

import { useEffect, useEffectEvent, useState } from 'react';
import { idlePhase } from '@/domain/racha';

const ACTIVITY = ['pointerdown', 'keydown', 'wheel', 'scroll'] as const;

/**
 * While `active`, watches for taps, keys and scrolling. Returns the seconds left in the idle
 * countdown (null when not in it) and calls `onEnd` once when it runs out. Time is measured with
 * timestamps, not ticks, so a phone that paused the app ends the run as soon as it comes back.
 */
export function useIdleCountdown(active: boolean, onEnd: () => void): number | null {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const end = useEffectEvent(onEnd);

  useEffect(() => {
    if (!active) return undefined;
    let last = Date.now();
    let ended = false;
    const check = () => {
      if (ended) return;
      const p = idlePhase(Date.now() - last);
      if (p.kind === 'end') {
        ended = true;
        setSecondsLeft(null);
        end();
      } else {
        setSecondsLeft(p.kind === 'warn' ? p.secondsLeft : null);
      }
    };
    const touch = () => {
      last = Date.now();
      check();
    };
    for (const t of ACTIVITY) window.addEventListener(t, touch, { capture: true, passive: true });
    document.addEventListener('visibilitychange', check);
    const timer = setInterval(check, 1000);
    return () => {
      for (const t of ACTIVITY) window.removeEventListener(t, touch, { capture: true });
      document.removeEventListener('visibilitychange', check);
      clearInterval(timer);
      setSecondsLeft(null);
    };
  }, [active]);

  return active ? secondsLeft : null;
}
