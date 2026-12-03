// Feature switches. See docs/supabase.md for what turning PROFILES_ENABLED on requires.

// Child profiles stored in Supabase. Off until Supabase is set up: the app keeps progress in
// localStorage, and the profile picker, proxy redirect and profile bar are inert.
export const PROFILES_ENABLED = false;

// "Hoy" (the suggested next step on the home screen) and "Mi examen" (exam date and topics,
// `/mision`), one feature: Hoy shows and uses the exam goal. Off: no Hoy section, `/mision` goes
// home, Repaso de hoy gets a home tile instead, and a saved exam goal is ignored (Examen's default
// topics, Repaso's order) but kept in storage for when this is turned back on.
export const HOY_ENABLED = false;
