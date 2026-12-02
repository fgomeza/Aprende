# Aprende

A study web app that helps a child aged 6-8 understand and remember school material. It covers one subject, *Ciencias*, in eight topics: la piel, fuerza y máquinas, la materia, ciclos de vida, animales que hacen daño, ambientes naturales, los alimentos, and salud y convivencia. It also has an **Examen** over several topics and **Mis resultados**, which shows what the child knows and what needs practice.

## Requirements

Every change must keep these true:

- **Phone, tablet and computer.** Everything works from 360px wide up, by touch, mouse and keyboard. Nothing depends on hover, and touch targets are at least 56px.
- **Spanish.** All text the user sees or hears is in Spanish. Code and comments are in English.
- **Ages 6-8.** One idea per screen, sentences of about 10 words, a kind tone. No timers, lives or lost points.
- **Opens by double-clicking `index.html`, offline.** Plain HTML, CSS and JavaScript: no framework, build step, dependencies or backend. Use classic scripts, because ES modules and `fetch` fail on `file://`. No remote requests.
- **Read-aloud.** Instructions, questions and answer choices get a 🔊 button. It uses only Spanish voices installed on the device, and is hidden when there are none, so the app must work without it.
- **Accessible.** Color is never the only signal, focus is visible, and animation respects `prefers-reduced-motion`.
- **Private.** No accounts, analytics or personal data.

## Content

**`contenido/ciencias.html` is the source of truth.** It is the school material rewritten for a child, and it is not loaded by the app. Everything the app teaches or asks must appear there. If the app needs a new fact or example, add it to that page first, then to the topic file. Its "Notas para adultos" section lists the corrections made to the school notes.

Content is organized as grade → subject → topic in `js/curriculum.js`. With one grade and one subject, the home screen lists the topics directly. Grade and subject headings appear on their own once there are more.

**Topic ids are global.** Saved progress ids start with the topic id (`materia.nombre.fusion`), so a topic id must be unique across all grades and subjects and must never be renamed.

### Topic file shape

Each topic is one file, `js/topics/<id>.js`, that sets `TOPICS[id]`. `Q.mc`, `Q.cat` and `Q.vf` (in `js/content.js`) build quiz items. Choices and groups are `[id, text]`, with no emoji: answers are text only. Sort examples are `[id, text, groupId, why?]`, also with no emoji: a picture can contradict the answer (an olive for *el aceite*, a crane for *la polea*).

```js
TOPICS.piel = {
  id: 'piel', title: 'La piel', emoji: '🖐️', source: 'u1',      // anchor in contenido/ciencias.html
  lessons: [{ emoji, title, lines: ['Frase corta.', …] }],        // Conocer: 1 to 3 lines per card
  quiz: [Q.mc(id, q, answer, choices, why),         // 4+ choices; shows the answer + 2 random others
         Q.cat(id, q, answer, categories, why),     // closed set (sólido/líquido/gaseoso…): all shown
         Q.vf(id, [[sentence, true], [sentence, false]], why)],  // one wording picked each time
  sort: [{ id, title, emoji, groups: [[id, name], …],
           items: [[id, text, groupId, why?], …] }],             // Clasificar
  order: [{ id, title, emoji, steps: ['First step', …] }],        // Ordenar, steps in the right order
  extras: ['cambios', 'explorar']                                  // topic-specific activities
};
Q.subs(TOPICS.piel, [['color', 'El color y la melanina', [quiz ids…]], …],   // subtopics for Mis resultados
  { cuidar: 'cuidados' });                                         // sort/order set id → subtopic
```

Subtopics are named after the headings in `contenido/ciencias.html`. Every quiz id belongs to exactly one subtopic, and every sort and order set names one (`tests.html` checks this).

Progress ids: quiz `<topic>.<id>`, sort `<topic>.sort.<set>.<item>`, order `<topic>.orden.<set>`. *La materia* keeps its older ids: its states sort uses `prefix: 'estado'` (`materia.estado.hielo`), and its `nombre.*`, `calor.*` and `camino.*` questions are generated from `changes`.

### Against memorizing answers

The child should remember facts, not where an answer was or what picture it had:

- **Questions and answers are text only** in Recordar, Clasificar (the example and its groups) and Ordenar, also in Examen. Pictures stay only on lesson cards, menus, end screens, and Cambios/Explorar.
- **Every option list is shuffled** each time, including Verdadero/Falso and the heat choices. Clasificar shuffles its groups once per round.
- **`Q.mc` needs at least 4 choices**, so the three shown change. Use `Q.cat` only for a closed set of categories.
- **Ask key facts both ways**, e.g. "¿Qué transmite el Aedes aegypti?" and "¿Qué animal transmite el dengue?".
- **Every V/F fact has a true and a false wording**, so a sentence is never always "Verdadero".
- **A missed question returns after at least two others** (`Quiz.requeue`).

## Code map

| File | Role |
|---|---|
| `index.html` | Page shell. Loads scripts in order; new files must be added here |
| `contenido/ciencias.html` | Source of truth for all content (not loaded by the app) |
| `js/content.js` | `Q.mc` / `Q.vf` shorthands for topic files |
| `js/topics/*.js` | One file per topic: lessons, quiz, sort and order sets |
| `js/curriculum.js` | Grade → subject → topic order |
| `js/quiz.js` | Round picking, item building, retry spacing, and `Quiz.pool` / `Quiz.index` (every question with its topic, subtopic, kind and points). No DOM |
| `js/questions.js` | `Ask.quiz`, `Ask.sort`, `Ask.order`: one question on screen, shared by practice and Examen |
| `js/practice.js` | Practice rounds (stars, retries, spacing) for Recordar, Clasificar and "Practicar mis errores" |
| `js/exam.js` | Building and scoring an exam, no DOM |
| `js/stats.js` | Totals for Mis resultados, no DOM |
| `js/history.js` | `Historial`: dated answer log and saved exams in `localStorage` |
| `js/screens/examen.js` | Examen: setup, questions, report, practicing mistakes |
| `js/screens/resultados.js` | Mis resultados |
| `js/app.js` | Home, topic screen and hash navigation |
| `js/activities/conocer.js` | Lesson cards |
| `js/activities/clasificar.js` | Sorting into groups |
| `js/activities/ordenar.js` | Putting steps in order |
| `js/activities/recordar.js` | Quiz |
| `js/activities/cambios.js` | *La materia* only: triangle of states with six tappable arrows |
| `js/activities/explorar.js` | *La materia* only: water particles that respond to temperature |
| `js/progress.js` | History in `localStorage` |
| `js/speech.js` | Read-aloud |
| `js/ui.js` | DOM helpers. Use `UI.line` for text that needs a 🔊 button |
| `css/styles.css` | All styles |
| `tests.html`, `js/tests.js` | Automated checks, opened by double-click |

Each activity registers `ACTIVITIES[id] = { title, emoji, has(topic), render(root, topic) }`. Screens that aren't tied to a topic register `SCREENS[id] = { title, emoji, render(root) }`; their ids (`examen`, `resultados`) can't be used as topic ids. The topic screen lists the activities whose `has` is true. `render` may return a cleanup function, called on leaving the screen; use it to stop timers and animation.

Routes: `#/` (topics, then Examen and Mis resultados), `#/<topic>` (its activities), `#/<topic>/<activity>`, `#/examen`, `#/resultados`. The old routes `#/cambios`, `#/explorar` and `#/recordar` redirect to *La materia*. Anything else goes to `#/`.

## Behavior to preserve

- **Conocer:** one card at a time, with Anterior and Siguiente. The last screen links to the topic's practice activities. Nothing is recorded.
- **Clasificar:** 6 examples per round, one at a time; the child taps the group it belongs in. Group order is shuffled each round. Examples already sorted stay in their group as words ("La polea"). A miss returns later in the round. Only the first try is recorded. With several sets, the child picks one first.
- **Ordenar:** the steps appear shuffled; the child taps them in order. A wrong tap shows a hint and costs nothing. The set is recorded once, as right only if there were no wrong taps.
- **Recordar:** 6 questions per round, 2 or 3 text-only choices each, shuffled. A missed question returns in the same round, after at least two other questions, until answered correctly. If fewer than two are left, extra questions from the topic are added first; they are recorded but earn no stars. Only the first answer in a round is recorded. Up to 3 places in each round go to the items with the highest miss rate. Clasificar uses the same round rules.
- **Examen:** the child picks at least 2 topics and 20 to 50 questions (steps of 5, up to what the topics have). Questions come from the same pools as Recordar, Clasificar and Ordenar, split evenly across the topics, favoring items missed before, shuffled. Each is asked once, with instant feedback; circles in as many rows as fit the screen height and as many columns as needed, so they don't scroll (columns use at most 40 % of the width; a wrapped row on phones) turns green ✓, red ✗ or amber ½. Ordenar is worth 2 points (2 with no wrong taps, 1 with one, 0 with more); everything else 1. Untimed. Leaving keeps the unfinished exam in memory while the page is open ("Continuar mi examen").
- **Exam report:** nota = round(100 × points / max), **pass at 65**; points, a kind message, points per topic, and a review accordion (green / red / amber with ✅ ❌ 🟡, only one open at a time) showing the question, the child's answer, the right answer and why. "Practicar mis errores" runs the missed questions as a practice round. Exam answers also count as practice for round picking.
- **Mis resultados:** filter "Todo" / "Últimas 2 semanas". For the child: stars per topic (★★★ ≥ 90 %, ★★ ≥ 65 %, ★ ≥ 40 %), "Practica esto" (up to 3 subtopics under 65 % with at least 3 answers) and "¡Ya sabes!". Then exams: a bar chart of each nota with the 65 line, and a list that reopens each report. Then "Detalle para adultos": by activity, and per topic by subtopic (practice vs exam) with the most-missed questions.
- **Cambios:** tapping an arrow shows its name, direction, heat and example. Gaining heat is 🔥 with a solid line, and losing it is ❄️ with a dashed line.
- **Explorar:** -20 to 120 °C. Solid below 0, liquid from 0, gas from 100. It represents water, so it has no sublimation.
- **Borrar progreso:** hidden for now. `parents()` in `app.js` builds the "Para adultos" section with an in-page confirmation, and `Progress.clear()` still works; `home()` just doesn't show it. To bring it back, add `root.append(parents())` at the end of `home()`.
- **Progress:** key `aprende.v1`, shaped `{ v: 1, items: { id: { seen, missed, last } } }`. It decides what comes up in practice. Invalid data is ignored, and blocked storage falls back to memory. Renaming an item id loses its history; changing displayed text does not.
- **History** (`js/history.js`), same rules: `aprende.log.v1` = `{ v: 1, e: [[date, id, ok 0/1, 'p'|'e'], …] }`, the last 20 000 answers, dated so Mis resultados can filter by time; `aprende.examenes.v1` = `{ v: 1, exams: [{ date, topics, points, max, nota, answers: [{ pid, kind, topic, pts, max, q, given, answer, why }] }] }`, the last 50 exams. Every `Progress.record` also logs to the history. Answers from before the log existed are only in `aprende.v1`, so Mis resultados doesn't show them.

## Facts that must stay correct

| Change | From → to | Heat |
|---|---|---|
| Fusión | sólido → líquido | gana |
| Solidificación | líquido → sólido | pierde |
| Evaporación | líquido → gas | gana |
| Condensación | gas → líquido | pierde |
| Sublimación | sólido → gas | gana |
| Sublimación inversa | gas → sólido | pierde |

The school notes say *Sublimación inversa*, so it is the name shown; *Deposición* is its alias (id `deposicion`). Use *Evaporación*, not *Vaporización*. Visible steam is tiny droplets; water vapor is invisible. `tests.html` checks this table.

## Extending it

- **Edit content:** add it to `contenido/ciencias.html`, then to the topic file. Keep sentences short and ids unchanged.
- **Add a topic:** create `js/topics/<id>.js`, load it in `index.html` and `tests.html` before `curriculum.js`, and add its id to `js/curriculum.js`.
- **Add a subject or grade:** add it to `js/curriculum.js`. Its topic ids must not repeat any existing one.
- **Add an activity:** create its file with a `has(topic)` test, load it in `index.html` and `tests.html` before `app.js`, add its id to `ORDER` in `app.js`, and add a smoke test in `js/tests.js` if it needs more than rendering.

## Testing

Open `tests.html` by double-click. It checks every topic's shape (ids unique, answers among the choices, 4+ choices, true and false V/F wordings, groups with at least two examples, short lesson lines), shuffling, retry spacing, the facts table, kept progress ids and round picking. While playing, it checks that no answer has a picture. It then plays every activity of every topic in a hidden box. It also checks subtopics, exam building and scoring, the Mis resultados totals and the 2-week filter, and the history storage rules, then takes a whole exam by clicking, opens the report and Mis resultados. It replaces `Progress` and `Historial` with in-memory copies, so saved history is never touched. The page title is `OK 0/<n>` when everything passes.

Then run the checks below in a browser from a double-clicked `index.html`. Use a private window so saved progress is not affected. Report which checks you ran and which you could not.

**Every change**
1. Open every screen, use the browser's Back button, and reload on each. There are no console errors, and the Network tab shows only local files.
2. At 360, 768 and 1200px wide, nothing is cut off, overlapping or scrolling sideways. Repeat with 🔊 visible; without a Spanish voice, run `document.documentElement.classList.add('has-voice')` in the console to check layout.
3. Complete each activity three ways: touch (a real device, or touch emulation, which does not replace one), mouse, and keyboard only (Tab, Enter, Space, arrow keys on the slider).
4. With reduced motion on, every activity is still usable.

**Navigation:** `#/cambios` opens *La materia* › Cambios; `#/foo` and `#/piel/cambios` go to the home screen. The back link goes up one level.

**Conocer:** read a topic to the end and back; Anterior is disabled on the first card. The end screen links work.

**Clasificar:** in a topic with several sets, the chooser appears and "Elegir otro" returns to it. Missed examples come back; placed ones stay in their group.

**Ordenar:** a wrong tap shows a hint; after a right tap, focus moves to the remaining steps. The end screen shows the full order.

**Examen:** with 0 or 1 topic, "Empezar" is disabled and says why; the count can't go below 20 or above the topics' total (max 50). Take an exam with some wrong answers: circles change as you answer, nothing repeats, an Ordenar with one wrong tap shows ½. Leave mid-exam and come back: "Continuar mi examen" resumes. On the report, opening one row closes the other; "Practicar mis errores" only asks missed questions. On a phone the circles are a row on top; from 560px a column on the left.

**Mis resultados:** with no data it says so. After practice and an exam: stars and percentages per topic, "Practica esto" links to the topic, the chart shows each exam with the 65 line, tapping an exam opens its report with a way back, and "Últimas 2 semanas" hides older answers (set an old date in `aprende.log.v1` to check).

**Cambios:** tap all six arrows and compare each with the facts table. On a short phone screen, the explanation scrolls into view.

**Explorar:** go from -20 to 120 °C and back with both the buttons and the slider. The four changes are named correctly, and each button is disabled at its limit.

**Recordar**
1. Miss all six questions once. Each returns after at least two other questions (miss the last one too), and the round ends at "¡Terminaste!".
2. Open the same question several times: the option order and the distractors change, and a V/F fact appears in both wordings.
3. Start another round. At least three of those six appear.
4. Reload. `localStorage.getItem('aprende.v1')` still has the history.
5. Set that key to `{bad` and reload. The app starts fresh.
6. Block site storage and reload. The app works, without saving.
7. (When "Para adultos" is shown again) In "Borrar progreso", Cancelar keeps the history and "Sí, borrar" removes it.

**Read-aloud:** on a device with a Spanish voice, each 🔊 reads its own text and leaving the screen stops it. Without one, the buttons are hidden and no text is lost.

**When adding a feature:** test it against every requirement above, rerun the checks for existing activities, and add its own checks to this section. If stored data changes shape, also test loading `aprende.v1` data saved by the previous version.

### Not yet verified

Remove each line once checked:

- 🔊 buttons and speech, on any device
- Real touch devices, and keyboard-only use
- Reduced motion
- "Borrar progreso"
- Browsers other than desktop Chrome
