// Read-aloud with an on-device Spanish voice (no network). The 🔊 buttons stay hidden
// (CSS: `.has-voice .speak`) until one is found, so the app works without it.
let voice: SpeechSynthesisVoice | null = null;
let started = false;
const PREFER = ['es-cr', 'es-mx', 'es-us', 'es-419'];

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
}

function rank(v: SpeechSynthesisVoice) {
  const i = PREFER.indexOf(v.lang.toLowerCase().replace('_', '-'));
  return i < 0 ? 99 : i;
}

function pick() {
  const s = synth();
  if (!s) return;
  const list = s
    .getVoices()
    .filter((v) => /^es\b|^es_/i.test(v.lang) && v.localService)
    .sort((a, b) => rank(a) - rank(b));
  voice = list[0] ?? null;
  document.documentElement.classList.toggle('has-voice', !!voice);
}

/** Call once in the browser. Voices can arrive late, so listen for changes. */
export function initSpeech() {
  const s = synth();
  if (started || !s) return;
  started = true;
  pick();
  s.addEventListener?.('voiceschanged', pick);
}

export function say(text: string) {
  const s = synth();
  if (!s || !voice) return;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.9;
  s.speak(u);
}

export function stopSpeech() {
  synth()?.cancel();
}

/** Old `UI.calm()`: true when the user asked for reduced motion. */
export function calm(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
