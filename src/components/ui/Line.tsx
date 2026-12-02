'use client';

import { useEffect, useRef, type ElementType } from 'react';
import { SpeakButton } from './SpeakButton';

// Text with its 🔊 button (old UI.line). `focus` moves focus here when the screen appears,
// as the old app did with each screen's heading, so screen readers start at the top.
export function Line({
  as: Tag = 'p',
  text,
  className,
  focus,
}: {
  as?: ElementType;
  text: string;
  className?: string;
  focus?: boolean;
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
      <SpeakButton text={text} />
    </div>
  );
}
