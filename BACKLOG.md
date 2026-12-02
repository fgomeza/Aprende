# Backlog

Ideas for improving Aprende. Every item must still meet the **Requirements** in [README.md](README.md): offline from `file://`, no dependencies or backend, Spanish UI, ages 6-8, accessible, private. Items that strain one of those say so.

**Priority:** P1 = next, P2 = soon, P3 = later. **Size:** S = under an hour, M = a session, L = several sessions.

## 1. Bugs and polish

| ID | Item | Pri | Size |
|---|---|---|---|
| B1 | **A missed question can come back right away.** `recordar.js` puts a missed item at position 2 in the queue, or at the end if fewer remain. When it was the last question, the child sees it again immediately and can just tap the ✅ answer they were shown. Keep at least one other question in between, or show a short "Vamos a repasar" screen before it. | P1 | S |
| B2 | **The Explorar canvas is blurry on high-DPI screens.** The canvas is 480×280 px and stretched with CSS. Scale its backing store by `devicePixelRatio` and redraw when that changes. | P2 | S |
| B3 | **Read-aloud is inconsistent.** In Cambios, tapping an arrow speaks but tapping a state doesn't. Recordar speaks the feedback, but not the question. Choose one rule, such as "speak on tap, never on load", and apply it everywhere. | P2 | S |

## 2. Learning quality

| ID | Item | Pri | Size |
|---|---|---|---|
| L3 | **Add the reverse question type.** Today the quiz asks example → name of the change. Also ask "¿Qué pasa en la fusión?" with path choices (🧊➜💧, 💧➜💨, …). This tests the same fact from the other side. | P2 | S |
| L4 | **Make wrong-answer feedback explain the answer.** "Casi. Se llama condensación." only names it. Add the path and the heat, for example "💨➜💧, pierde calor", so the child sees why. | P2 | S |
| L5 | **Use spaced review across days.** Picking by miss rate alone keeps showing old mistakes and never revisits mastered items. Move to simple Leitner boxes (1 → 2 → 3 days). This changes the progress format: add `v: 2` with a migration from `v: 1`, and keep the README's rules on invalid data. | P2 | M |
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
| Q5 | **Add optional browser tests.** Playwright tests for the README checklist (Back button, 360/768/1200 px, keyboard-only, reduced motion). They are dev-only and never shipped. They add a dev dependency, so decide first whether that's acceptable. | P3 | M |
| Q6 | **Add repo basics.** `.editorconfig`, a LICENSE, and a short CHANGELOG. | P3 | S |

## 6. Growth

| ID | Item | Pri | Size |
|---|---|---|---|
| T2 | Publish to GitHub Pages so the app can be opened on a tablet without copying files. Optionally add a web manifest and service worker there; they don't work on `file://`, so the app must still work without them. | P3 | S |

## Suggested order

1. **Quick wins:** B1, A1.
2. **Learning:** L4, L3, then P1 so adults can see whether it helps.
3. **Growth:** T2, and new subjects or grades as the school material arrives (add them to `contenido/` first).
