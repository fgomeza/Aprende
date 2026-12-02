# Backlog

Ideas for improving Aprende. Every item must still meet the **Requirements** in [README.md](README.md): offline from `file://`, no dependencies or backend, Spanish UI, ages 6-8, accessible, private. Items that strain one of those say so.

**Priority:** P1 = next, P2 = soon, P3 = later. **Size:** S = under an hour, M = a session, L = several sessions.

## 1. Bugs and polish

| ID | Item | Pri | Size |
|---|---|---|---|
| B1 | **A missed question can come back right away.** `recordar.js` puts a missed item at position 2 in the queue, or at the end if fewer remain. When it was the last question, the child sees it again immediately and can just tap the ✅ answer they were shown. Keep at least one other question in between, or show a short "Vamos a repasar" screen before it. | P1 | S |
| B2 | **The Explorar canvas is blurry on high-DPI screens.** The canvas is 480×280 px and stretched with CSS. Scale its backing store by `devicePixelRatio` and redraw when that changes. | P2 | S |
| B3 | **Read-aloud is inconsistent.** In Cambios, tapping an arrow speaks but tapping a state doesn't. Recordar speaks the feedback, but not the question. Choose one rule, such as "speak on tap, never on load", and apply it everywhere. | P2 | S |
| B4 | **The end-of-round message has no total.** Change "Recordaste 4 a la primera." to "Recordaste 4 de 6 a la primera." and show the six stars filled in. | P3 | S |
| B5 | **Unknown hashes keep their URL.** `#/foo` shows the home screen but leaves `#/foo` in the address bar. Replace it with `#/`. | P3 | S |
| B6 | **The favicon is blank** (`data:,`). Use an inline SVG emoji favicon so the tab is easy to find. | P3 | S |

## 2. Learning quality

| ID | Item | Pri | Size |
|---|---|---|---|
| L1 | **Add a "Conocer" activity that comes first.** Right now the child goes straight to the diagram or the quiz. Add a short guided intro: one screen per state, with its rule, an example and a "Siguiente" button, then one screen on heat (gaining vs. losing). Keep it to one idea per screen. | P1 | M |
| L2 | **Add a sorting game.** The child places examples (🧊 🪨 🥛 🎈…) into three boxes: Sólido, Líquido, Gaseoso. It works by tapping an example and then a box, so it needs no drag-and-drop and works with a keyboard. Record each placement as the existing `estado.*` item. | P1 | M |
| L3 | **Add the reverse question type.** Today the quiz asks example → name of the change. Also ask "¿Qué pasa en la fusión?" with path choices (🧊➜💧, 💧➜💨, …). This tests the same fact from the other side. | P2 | S |
| L4 | **Make wrong-answer feedback explain the answer.** "Casi. Se llama condensación." only names it. Add the path and the heat, for example "💨➜💧, pierde calor", so the child sees why. | P2 | S |
| L5 | **Use spaced review across days.** Picking by miss rate alone keeps showing old mistakes and never revisits mastered items. Move to simple Leitner boxes (1 → 2 → 3 days). This changes the progress format: add `v: 2` with a migration from `v: 1`, and keep the README's rules on invalid data. | P2 | M |
| L6 | **Add more examples.** Each state has 3 examples, so the state questions repeat quickly. Add 3-5 more per state from daily life, such as la mantequilla, la sopa and el aire de una pelota. Avoid confusing examples: smoke is not only a gas, and visible steam is droplets. Have an adult check them against the school notebook. | P2 | S |
| L7 | **Add a mission to Explorar.** Add optional goals such as "Haz que el agua hierva" and "Congela el agua", with a ⭐ when done. There are still no timers and nothing to lose. | P3 | S |
| L8 | **Mark 0 °C and 100 °C on the slider.** Use a `<datalist>` or labels under the slider so the child links the change to the temperature. | P3 | S |

## 3. Ease of use and accessibility

| ID | Item | Pri | Size |
|---|---|---|---|
| A1 | **Expose the selected item in Cambios.** The selected arrow or state is shown only by a yellow ring. Add `aria-pressed` so screen readers announce it. | P1 | S |
| A2 | **Announce temperature changes in Explorar.** The ❄️/🔥 buttons change the temperature silently unless the state changes. Make the °C reading a polite live region, or update the info card on every step. | P2 | S |
| A3 | **Add a settings panel under "Para adultos".** Settings: auto read-aloud on or off, speech speed, larger text, and an uppercase-only mode for early readers. Save them in `localStorage` under a separate key from progress. | P2 | M |
| A4 | **Add a "next activity" button.** When a round or activity ends, suggest what to do next (Conocer → Cambios → Explorar → Recordar) so the child doesn't have to go back home and choose. | P3 | S |
| A5 | **Add a high-contrast or dark theme.** Use the system setting (`prefers-color-scheme`, `prefers-contrast`), plus a manual switch in settings (A3). Check that the warm and cold colors still pass contrast. | P3 | M |
| A6 | **Use a school-style font.** A font with a single-story "a", served as a local file with no remote request. Check its license first. | P3 | S |

## 4. For parents and teachers

| ID | Item | Pri | Size |
|---|---|---|---|
| P1 | **Add a progress view.** Under "Para adultos", list each item with times seen, times missed and last practiced, plus a "needs practice" group. The data is already in `aprende.v1`. | P1 | M |
| P2 | **Add a printable sheet.** A print stylesheet that turns the states triangle and the facts table into one A4/Letter page to stick in the notebook. | P3 | S |
| P3 | **Add export and import of progress.** Save to and load from a JSON file, to move between devices with no account or server. Validate imported data with the same rules as `progress.js`. | P3 | S |
| P4 | **Let adults set the notebook's terms.** Some schools say *Vaporización* or *Sublimación inversa*. The `aliases` already exist; let an adult choose which name is shown. This needs care, because ids must not change (see the README on progress). | P3 | M |

## 5. Code quality and testing

| ID | Item | Pri | Size |
|---|---|---|---|
| Q1 | **Add a dependency-free test page.** `tests.html` loads the scripts and runs plain assertions on `Progress` (bad data, blocked storage, `missed ≤ seen`), `pickRound` (at most 3 missed items, no duplicates), the facts table in `materia.js` against the README, and unique example ids. It opens by double-click like the app. This replaces part of the manual checklist. | P1 | M |
| Q2 | **Make the quiz logic testable.** Move item building and `pickRound` out of `render` into a `Quiz` object (`js/quiz.js`) so Q1 can test them without the DOM. | P1 | S |
| Q3 | **Support topics before adding a second one.** Add a topic menu, `#/<topic>/<activity>` routes, and a list of activities for each topic. Generalize `recordar.js` so its items come from the topic data instead of being built for *materia*. This is required before any new topic (see README, "Add a topic"). | P2 | L |
| Q4 | **Remove the function-property timer.** `cambios.js` stores its timeout on `showChange.t`, which is shared across renders. Use a local variable in `render`. | P3 | S |
| Q5 | **Add optional browser tests.** Playwright tests for the README checklist (Back button, 360/768/1200 px, keyboard-only, reduced motion). They are dev-only and never shipped. They add a dev dependency, so decide first whether that's acceptable. | P3 | M |
| Q6 | **Add repo basics.** `.editorconfig`, a LICENSE, and a short CHANGELOG. | P3 | S |

## 6. New topics (after Q3)

| ID | Item | Pri | Size |
|---|---|---|---|
| T1 | Next topic from the school program. Candidates: the water cycle (it reuses evaporation and condensation), living vs. non-living things, plants, and the five senses. Choose by what the class covers next. | P3 | L |
| T2 | Publish to GitHub Pages so the app can be opened on a tablet without copying files. Optionally add a web manifest and service worker there; they don't work on `file://`, so the app must still work without them. | P3 | S |

## Suggested order

1. **Quick wins:** B1, A1, B4, Q4.
2. **Foundation:** Q2, then Q1, so later changes have tests.
3. **Learning:** L1, L2, L4, then P1 so adults can see whether it helps.
4. **Growth:** Q3, then T1.
