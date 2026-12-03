'use client';

import { useSyncExternalStore } from 'react';

// Hides the browser's URL bar on phones and tablets, where the Fullscreen API exists
// (Android, iPad; not iPhone). Installed to the home screen, the app has no URL bar and
// this button stays hidden.

type WebkitDocument = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type WebkitElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

type State = 'hidden' | 'off' | 'on';

const ENTER = 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6';
const EXIT = 'M9 3v6H3M21 9h-6V3M15 21v-6h6M3 15h6v6';

function fullscreenElement(): Element | null {
  const doc = document as WebkitDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function installed(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return nav.standalone === true || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
}

function snapshot(): State {
  if (fullscreenElement()) return 'on';
  const doc = document as WebkitDocument;
  if (!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled) || installed()) return 'hidden';
  return 'off';
}

function subscribe(onChange: () => void) {
  document.addEventListener('fullscreenchange', onChange);
  document.addEventListener('webkitfullscreenchange', onChange);
  return () => {
    document.removeEventListener('fullscreenchange', onChange);
    document.removeEventListener('webkitfullscreenchange', onChange);
  };
}

function toggle() {
  const doc = document as WebkitDocument;
  if (fullscreenElement()) {
    if (doc.exitFullscreen) void doc.exitFullscreen();
    else void doc.webkitExitFullscreen?.();
    return;
  }
  const root = document.documentElement as WebkitElement;
  if (root.requestFullscreen) void root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  else void root.webkitRequestFullscreen?.();
}

export function FullscreenToggle() {
  const state = useSyncExternalStore(subscribe, snapshot, (): State => 'hidden');
  if (state === 'hidden') return null;
  const on = state === 'on';
  return (
    <button
      className="fullscreen no-print"
      type="button"
      aria-label={on ? 'Salir de pantalla completa' : 'Pantalla completa'}
      aria-pressed={on}
      onClick={toggle}
    >
      {/* Corner brackets: pointing out to enter, pointing in to leave. */}
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
        <path d={on ? EXIT : ENTER} />
      </svg>
    </button>
  );
}
