# Backlog

Every item must still meet the **Requirements** in [README.md](README.md).

**Priority:** P1 = next, P2 = soon, P3 = later. **Size:** S = under an hour, M = a session, L = several sessions.

**IDs:** the section's letter plus a number, e.g. B2 is in Bugs and polish. Numbers are never reused.

## Bugs and polish (B)

| ID | Item | Pri | Size |
|---|---|---|---|
| B2 | **Explorar canvas is blurry on high-DPI screens.** Scale its backing store by `devicePixelRatio` and redraw when that changes. | P2 | S |
| B3 | **Read-aloud is inconsistent.** In Cambios, tapping an arrow speaks but tapping a state doesn't; Recordar speaks the feedback but not the question. Pick one rule ("speak on tap, never on load") and apply it everywhere. | P2 | S |

## Learning quality (L)

| ID | Item | Pri | Size |
|---|---|---|---|
| L4 | **Wrong-answer feedback explains the answer.** "Casi. Se llama condensación." only names it. Add the path and the heat, e.g. "💨➜💧, pierde calor". | P2 | S |
| L7 | **Missions in Explorar**, e.g. "Haz que el agua hierva", "Congela el agua", with a ⭐ when done. No timers, nothing to lose. | P3 | S |
| L8 | **Mark 0 °C and 100 °C on the Explorar slider** (`<datalist>` or labels), so the child links the change to the temperature. | P3 | S |
| L9 | **Bring back Hoy and Mi examen.** Parked behind `HOY_ENABLED` in `src/lib/features.ts` (code, tests and saved `aprende.mision.*` data kept). Before turning it on: decide whether Aprende y practica should also follow Mi examen's topics, and whether the Repaso de hoy home tile stays next to Hoy's link. | P3 | S |
| L10 | **Tipos de ambientes asks what it doesn't teach.** The lesson is one card ("acuáticos: cubiertos de agua; terrestres: tierra firme"), but its practice is mostly the 11-item sort *Agua salada / Agua dulce / Terrestre*, taught only in the later Ambientes terrestres and Ambientes acuáticos lessons. Its one quiz item (`acuaticos`, ríos y océanos) isn't on the card either. Fix both sides: (a) **Cards:** rewrite `tipos` from `#ambientes-tipos` (2–3 cards): the environment gives agua, alimento y refugio to sobrevivir; acuáticos = ríos, lagos, océanos, animals that nadan, algas; terrestres = desiertos, selvas, pastizales, animals that caminan, vuelan o se arrastran, plantas. (b) **Questions:** map the `ambientes` sort set to `acuaticos` (the set→subtopic map isn't a progress id; old log entries keep `sub: tipos`) and give `tipos` its own questions from the new cards, e.g. a sort *¿Acuático o terrestre?*, "¿Qué nos da el ambiente?", "Un animal que nada vive en un ambiente…". New facts go in `ciencias.html` first. (c) **Guard:** add to spec "every question of a subtopic is answerable from its cards or an earlier lesson's", and to the manual checklist: per subtopic, read the cards, then answer its whole pool. | P1 | S |
| L11 | **Lesson cards as complete as the material.** Cards often shrink a section to a slogan (e.g. L10). After a subtopic's cards the child shouldn't need the material: every fact, example and term of the section is on a card, in child-friendly words. **First in Hogar**, writing its cards section by section from `hogar.html` as it enters the app; **then a retroactive pass over Ciencias and Español**, comparing each subtopic's cards with its `source` section. Decide first about the limits that push toward slogans: 1–3 lines per card and at most 5 cards per lesson (spec, `tests/unit/content.test.ts`), and Hoja de repaso on one A4 page. Loosen them or split long sections into more subtopics; keep sub ids and progress ids. | P1 | L |

## Ease of use and accessibility (A)

| ID | Item | Pri | Size |
|---|---|---|---|
| A2 | **Announce temperature changes in Explorar.** The ❄️/🔥 buttons change it silently unless the state changes. Make the °C reading a polite live region. | P2 | S |
| A3 | **Settings under "Para adultos":** auto read-aloud, speech speed, larger text, uppercase-only mode for early readers. Store per profile. | P2 | M |
| A4 | **"Next activity" button** at the end of each activity, so the child doesn't have to go back home to choose. | P3 | S |
| A5 | **High-contrast / dark theme** (`prefers-color-scheme`, `prefers-contrast`), plus a switch in settings (A3). Check warm and cold colors still pass contrast. | P3 | M |
| A6 | **School-style font** (single-story "a"), self-hosted with `next/font/local`. Check its license first. | P3 | S |

## For parents and teachers (P)

| ID | Item | Pri | Size |
|---|---|---|---|
| P4 | **Let adults choose the notebook's terms.** Some schools say *Vaporización* or *Sublimación inversa*. The `aliases` exist; let an adult pick which name is shown, without changing ids. | P3 | M |
| P5 | **Whole-app stats.** A stats screen across all subjects, starting with usage: "¿Cuándo uso Aprende?" for every subject (`<Uso subject={null} />`; the marks in `aprende.uso.v1` already hold every subject). | P3 | S |

## Profiles and accounts (U)

| ID | Item | Pri | Size |
|---|---|---|---|
| U1 | **Profile pictures.** Let a child pick an avatar (emoji or a small drawing set) when creating a profile; show it on the picker and in the profile bar. Add an `avatar` column. | P2 | S |
| U2 | **Parent accounts with password** (Supabase Auth). A parent owns the child profiles. Then add RLS policies per parent and stop using the secret key for user data. Until then, anyone with the URL can open any profile. | P2 | L |
| U3 | **Rename and delete a profile**, adult-only (behind U2, or an in-page "Para adultos" confirmation). Deleting cascades to all history. | P3 | S |

## Platform (T)

| ID | Item | Pri | Size |
|---|---|---|---|
| T1 | Netlify deploy is configured (`netlify.toml`, README › Deploy). With Supabase on: production project and env vars in Netlify. | P2 | S |
| T3 | PWA / offline mode with a service worker, queueing answers while offline. | P3 | L |
| T4 | Adopt `cacheComponents` (Suspense around profile reads once profiles are on). | P3 | M |
| T5 | **Turn on Supabase**: profiles and progress in Postgres. Plan and steps in [docs/supabase.md](docs/supabase.md). | P2 | L |

## Done

- **A1** `aria-pressed` on the selected arrow/state in Cambios.
- **L5** Spaced review across days: Repaso de hoy (Leitner boxes).
- **P2** Printable sheet: Hoja de repaso.

## Declined

- From a `/teach` review (Dec 2026), proposed and not wanted: a starting-level check per topic, home missions (real-world tasks), and "ask an adult" prompts in lessons.
- **U4** Import progress saved by the earlier `file://` version: it needed an export button in that version, which is retired.
