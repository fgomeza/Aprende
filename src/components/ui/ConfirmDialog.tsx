'use client';

import { useEffect, useId, useRef } from 'react';

// "Are you sure?" before leaving. The safe choice (stay) is the big button and has the focus;
// Escape or tapping outside also stays. Rendered by React (no <dialog>), so tests can see it.
export function ConfirmDialog({
  title,
  text,
  stay,
  leave,
  onStay,
  onLeave,
}: {
  title: string;
  text: string;
  stay: string;
  leave: string;
  onStay: () => void;
  onLeave: () => void;
}) {
  const id = useId();
  const stayRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    stayRef.current?.focus();
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onStay();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
    };
  }, [onStay]);

  return (
    <div className="confirm-backdrop" onClick={onStay}>
      <div
        className="confirm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-d`}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id={`${id}-t`}>{title}</h2>
        <p id={`${id}-d`}>{text}</p>
        <div className="confirm-actions">
          <button ref={stayRef} type="button" className="big" onClick={onStay}>
            {stay}
          </button>
          <button type="button" className="big plain" onClick={onLeave}>
            {leave}
          </button>
        </div>
      </div>
    </div>
  );
}
