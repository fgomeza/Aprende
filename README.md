# Aprende

A study web app that helps a child aged 6-8 understand and remember school material. The only topic so far is *La materia*: 3 states and 6 changes of state.

## Requirements

Every change must keep these true:

- **Phone, tablet and computer.** Everything works from 360px wide up, by touch, mouse and keyboard. Nothing depends on hover, and touch targets are at least 56px.
- **Spanish.** All text the user sees or hears is in Spanish. Code and comments are in English.
- **Ages 6-8.** One idea per screen, sentences of about 10 words, a kind tone. No timers, lives or lost points.
- **Opens by double-clicking `index.html`, offline.** Plain HTML, CSS and JavaScript: no framework, build step, dependencies or backend. Use classic scripts, because ES modules and `fetch` fail on `file://`. No remote requests.
- **Read-aloud.** Instructions, questions and answer choices get a 🔊 button. It uses only Spanish voices installed on the device, and is hidden when there are none, so the app must work without it.
- **Accessible.** Color is never the only signal, focus is visible, and animation respects `prefers-reduced-motion`.
- **Private.** No accounts, analytics or personal data.

## Code map

| File | Role |
|---|---|
| `index.html` | Page shell. Loads scripts in order; new files must be added here |
| `js/topics/materia.js` | The topic's facts, names and examples |
| `js/app.js` | Home screen and hash navigation (`#/cambios`) |
| `js/activities/cambios.js` | Triangle of states with six tappable arrows |
| `js/activities/explorar.js` | Water particles that respond to temperature |
| `js/activities/recordar.js` | Quiz |
| `js/progress.js` | Quiz history in `localStorage` |
| `js/speech.js` | Read-aloud |
| `js/ui.js` | DOM helpers. Use `UI.line` for text that needs a 🔊 button |
| `css/styles.css` | All styles |

Each activity registers `ACTIVITIES[id] = { title, emoji, render(root, topic) }`. `render` may return a cleanup function, called on leaving the screen; use it to stop timers and animation.

## Behavior to preserve

- **Cambios:** tapping an arrow shows its name, direction, heat and example. Gaining heat is 🔥 with a solid line, and losing it is ❄️ with a dashed line.
- **Explorar:** -20 to 120 °C. Solid below 0, liquid from 0, gas from 100. It represents water, so it has no sublimation or deposition.
- **Recordar:** 6 questions per round, 3 choices each. A missed question returns in the same round until answered correctly. Only the first answer in a round is recorded. Up to 3 places in each round go to the items with the highest miss rate.
- **Progress:** key `aprende.v1`, shaped `{ v: 1, items: { id: { seen, missed, last } } }`. Invalid data is ignored, and blocked storage falls back to memory. Item ids come from content ids (for example `materia.nombre.fusion`), so renaming an id loses its history. Changing a displayed `name` does not.
- **Borrar progreso:** under "Para adultos" on the home screen, confirmed in the page.

## Facts that must stay correct

| Change | From → to | Heat |
|---|---|---|
| Fusión | sólido → líquido | gana |
| Solidificación | líquido → sólido | pierde |
| Evaporación | líquido → gas | gana |
| Condensación | gas → líquido | pierde |
| Sublimación | sólido → gas | gana |
| Deposición | gas → sólido | pierde |

Use *Evaporación*, not *Vaporización*. *Sublimación inversa* is an alias of *Deposición*. Visible steam is tiny droplets; water vapor is invisible.

## Extending it

- **Edit content:** change `materia.js`. Examples are `[id, text, emoji]`, and their ids must be unique within the topic.
- **Add an activity:** create its file, load it in `index.html` before `app.js`, and add its id to `order` in `app.js`.
- **Add a topic:** this is more than a data file. `app.js` selects `materia` directly and has no topic menu. `cambios.js` and `explorar.js` are specific to states of matter, and `recordar.js` expects that data shape. Make topic selection and activities per topic first.

## Testing

There is no automated test suite. After any change, run the checks below in a browser from a double-clicked `index.html`. Use a private window so saved progress is not affected. Report which checks you ran and which you could not.

**Every change**
1. Open every screen, use the browser's Back button, and reload on each. There are no console errors, and the Network tab shows only local files.
2. At 360, 768 and 1200px wide, nothing is cut off, overlapping or scrolling sideways. Repeat with 🔊 visible; without a Spanish voice, run `document.documentElement.classList.add('has-voice')` in the console to check layout.
3. Complete each activity three ways: touch (a real device, or touch emulation, which does not replace one), mouse, and keyboard only (Tab, Enter, Space, arrow keys on the slider).
4. With reduced motion on, every activity is still usable.

**Cambios:** tap all six arrows and compare each with the facts table. On a short phone screen, the explanation scrolls into view.

**Explorar:** go from -20 to 120 °C and back with both the buttons and the slider. The four changes are named correctly, and each button is disabled at its limit.

**Recordar**
1. Miss all six questions once. Each returns, and the round ends at "¡Terminaste!".
2. Start another round. At least three of those six appear.
3. Reload. `localStorage.getItem('aprende.v1')` still has the history.
4. Set that key to `{bad` and reload. The app starts fresh.
5. Block site storage and reload. The app works, without saving.
6. In "Borrar progreso", Cancelar keeps the history and "Sí, borrar" removes it.

**Read-aloud:** on a device with a Spanish voice, each 🔊 reads its own text and leaving the screen stops it. Without one, the buttons are hidden and no text is lost.

**When adding a feature:** test it against every requirement above, rerun the checks for existing activities, and add its own checks to this section. If stored data changes shape, also test loading `aprende.v1` data saved by the previous version.

### Not yet verified

Remove each line once checked:

- 🔊 buttons and speech, on any device
- Real touch devices, and keyboard-only use
- Reduced motion
- "Borrar progreso"
- Browsers other than desktop Chrome

