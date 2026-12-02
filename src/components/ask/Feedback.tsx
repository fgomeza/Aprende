'use client';

import { focusOnMount } from '@/lib/focus';
import { Line } from '../ui/Line';
import { DoubtButton } from './DoubtButton';
import type { DoubtTarget } from './types';

// The live region under a question. It exists before the answer so screen readers announce it.
export function Feedback({
  msg,
  onNext,
  nextLabel,
  doubt,
}: {
  msg: string | null;
  onNext?: () => void;
  nextLabel?: string;
  /** Shown once there is an answer. */
  doubt?: DoubtTarget;
}) {
  return (
    <div className="feedback" aria-live="polite">
      {msg !== null && <Line text={msg} />}
      {msg !== null && onNext && (
        <button type="button" className="big" ref={focusOnMount} onClick={onNext}>
          {nextLabel ?? 'Seguir ➜'}
        </button>
      )}
      {msg !== null && doubt && <DoubtButton doubt={doubt} />}
    </div>
  );
}
