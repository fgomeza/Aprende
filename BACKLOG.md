# Backlog

Every item must still meet the **Requirements** in [README.md](README.md).

**Priority:** P1 = next, P2 = soon, P3 = later. **Size:** S = under an hour, M = a session, L = several sessions.

## Profiles and accounts

| ID | Item | Pri | Size |
|---|---|---|---|
| U1 | **Profile pictures.** Let a child pick an avatar (emoji or a small drawing set) when creating a profile; show it on the picker and in the profile bar. Add an `avatar` column. | P2 | S |
| U2 | **Parent accounts with password** (Supabase Auth). A parent owns the child profiles. Then add RLS policies per parent and stop using the secret key for user data. Until then, anyone with the URL can open any profile. | P2 | L |
| U3 | **Rename and delete a profile**, adult-only (behind U2, or the old "Para adultos" confirmation). Deleting cascades to all history. | P3 | S |
| U4 | **Import progress from the HTML app.** It runs on `file://`, so add an "Exportar" JSON button there and an import here, validated with the old rules (`progress.js`, `history.js`). | P3 | M |

## From the HTML app (still open)

| ID | Item | Pri | Size |
|---|---|---|---|
| B2 | Explorar canvas blurry on high-DPI screens: scale by `devicePixelRatio`. | P2 | S |
| B3 | Read-aloud inconsistent: pick one rule ("speak on tap, never on load") and apply it everywhere. | P2 | S |
| L4 | Wrong-answer feedback explains the answer (path and heat, e.g. "💨➜💧, pierde calor"). | P2 | S |
| L7 | Missions in Explorar ("Haz que el agua hierva"), ⭐ when done, no timers. | P3 | S |
| L8 | Mark 0 °C and 100 °C on the Explorar slider. | P3 | S |
| A2 | Announce temperature changes in Explorar (polite live region). | P2 | S |
| A3 | Settings under "Para adultos": auto read-aloud, speech speed, larger text, uppercase-only mode. Store per profile. | P2 | M |
| A4 | "Next activity" button at the end of each activity. | P3 | S |
| A5 | High-contrast / dark theme (`prefers-color-scheme`, `prefers-contrast`). | P3 | M |
| A6 | School-style font (single-story "a"), self-hosted with `next/font/local`. | P3 | S |
| P4 | Let adults choose the notebook's terms (aliases), without changing ids. | P3 | M |

## Done

- **A1** `aria-pressed` on the selected arrow/state in Cambios (done in the port).
- **L5** Spaced review across days: Repaso de hoy (Leitner boxes), from the HTML app at `ac4033b`.
- **P2** Printable sheet: Hoja de repaso, from the HTML app at `ac4033b`.

## Platform

| ID | Item | Pri | Size |
|---|---|---|---|
| T1 | Netlify deploy is configured (`netlify.toml`, README › Deploy). With Supabase on: production project and env vars in Netlify. | P2 | S |
| T3 | PWA / offline mode with a service worker, queueing answers while offline. This was a requirement of the HTML app and was dropped in the rewrite. | P3 | L |
| T4 | Adopt `cacheComponents` (Suspense around profile reads once profiles are on). | P3 | M |
| T5 | **Turn on Supabase**: profiles and progress in Postgres. Plan and steps in [docs/supabase.md](docs/supabase.md). | P2 | L |

## Declined

From the HTML app's `/teach` review (Dec 2026), proposed and not wanted: a starting-level check per topic, home missions (real-world tasks), and "ask an adult" prompts in lessons.
