'use client';

import { useEffect, useRef, type ElementType } from 'react';
import { SpeakButton } from './SpeakButton';

// Text with its 🔊 button. `focus` moves focus here when the screen appears (each screen's
// heading uses it), so screen readers start at the top.
export function Line({
  as: Tag = 'p',
  text,
  className,
  focus,
  speak,
}: {
  as?: ElementType;
  text: string;
  className?: string;
  focus?: boolean;
  /** What 🔊 reads instead of `text`. */
  speak?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (focus) ref.current?.focus({ preventScroll: true });
  }, [focus]);
  return (
    <div className={className ? `line ${className}` : 'line'}>
      <Tag ref={ref} tabIndex={-1}>
        {text}
      </Tag>
      <SpeakButton text={text} speak={speak} />
    </div>
  );
}
