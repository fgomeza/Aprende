# Behavior spec

The learning rules, the behavior to preserve and the manual checklist. [README.md](../README.md) has the requirements and the code map.

## Content

**Each subject's material is its source of truth:** `public/contenido/ciencias.html`, `public/contenido/espanol.html` and `public/contenido/hogar.html`. Each is the school material rewritten for a child. The app serves them at `/contenido/<subject>.html` only so lessons can link to their section. Everything the app teaches or asks must appear in its subject's material. If the app needs a new fact or example, add it to that page first, then to the topic file. The corrections made to the school notes are in `ciencias.html` › "Notas para adultos", `docs/espanol-notas.md` and `docs/hogar-notas.md`.

Content is organized as grade → subject → topic in `src/content/curriculum.ts`, the only place topics are registered. With one subject, the home screen shows no subject switch. With more, see *Subjects* below.

**Topic ids are global.** Saved progress ids start with the topic id (`materia.nombre.fusion`), so a topic id must be unique across all grades and subjects and must never be renamed. Subject ids share the route space with topic ids, so no subject id may equal a topic id.

### Topic file shape

Each topic is one file, `src/content/topics/<subject>/<id>.ts`, that exports a `Topic` (`src/content/types.ts`). `Q.mc`, `Q.cat` and `Q.vf` (in `src/content/q.ts`) build quiz items. Choices and groups are `[id, text]`, with no emoji: answers are text only. Sort examples are `[id, text, groupId, why?]`, also with no emoji: a picture can contradict the answer (an olive for *el aceite*, a crane for *la polea*).

```ts
export const piel: Topic = {
  id: 'piel', title: 'La piel', emoji: '🖐️', source: 'u1',      // anchor in public/contenido/ciencias.html
  lessons: [{ sub, emoji, title, lines: ['Frase corta.', …],     // Conocer: one paragraph or table per card; `sub` = its subtopic
              table?: { head: ['Color', 'Alimentos'], rows: [['Rojos', 'fresa, tomate'], …] } }],
  quiz: [Q.mc(id, q, answer, choices, why),         // 4+ choices; shows the answer + 2 random others
         Q.cat(id, q, answer, categories, why),     // closed set (sólido/líquido/gaseoso…): all shown
         Q.vf(id, [[sentence, true], [sentence, false]], why)],  // one wording picked each time
  sort: [{ id, title, emoji, groups: [[id, name], …],
           items: [[id, text, groupId, why?], …] }],             // Clasificar
  order: [{ id, title, emoji, steps: ['First step', …], spell? }],  // Ordenar, steps in the right order (spell: syllables, see below)
  match: [{ id, title, emoji, left: 'Profesión', right: 'Qué hace', ask: '¿Qué hace {}?',
            pairs: [[id, 'El bombero', 'Apaga incendios'], …] }],  // Une con una línea
  extras: ['cambios', 'explorar']                                  // topic-specific activities
};
Q.subs(piel, [['color', 'El color y la melanina', [quiz ids…], 'piel-color'], …],   // subtopics + anchor in the material
  { cuidar: 'cuidados' });                                         // sort/order set id → subtopic
Q.terms(piel, [['melanina', 'Melanina', 'Sustancia que da color a la piel…', [quiz ids…], alias?], …]);  // "Mis palabras"
```

Then add the topic to its subject in `src/content/curriculum.ts`.

More shapes, used by Hogar:

- **`Q.recall(Q.mc(…), 'carne, pollo, pescado…')`** (Respuesta corta): practice asks it with no options and reveals that text, every accepted answer; the exam asks the multiple choice. Write the question so it works both ways ("¿Qué alimentos van en el congelador?").
- **`...Q.ficha(id, 'Limón', 'el limón', { color: [answer, choices, why?], sabor: [answer, why?], tamano: [answer, why?] }, { sabor, tamano })`** (Ficha del alimento): three `Q.cat` (`<id>-color`, `-sabor`, `-tamano`), each also a plain question elsewhere ("¿Qué sabor tiene el limón?").
- **A fridge sort set:** `layout: 'refri'`, the 7 zone ids as groups (`congelador`, `superior`, `central`, `inferior`, `puerta-arriba`, `puerta-medio`, `puerta-abajo`, in that order) and `rules` (zone → what goes there). The test checks every zone has a rule and an example.
- **Syllables in Ordenar:** `spell: 'Ordena las sílabas de la profesión que…'`; 🔊 reads it, never the word, and the syllables get no 🔊. The set's title is the clue, never the word.
- **Une con una línea:** each pair is a progress id, `<topic>.par.<set>.<pair>`; the left, right and id of each pair are unique in its set, with 4+ pairs. No two right sides may both fit one left (*hospital* for both médico and enfermera).

**Readings** (`Topic.readings`, the Lecturas activity): `{ id, title, emoji, sub, text: [sentence, …] }`, sentences of 15 words or fewer. Its questions are wrapped in `Q.read('<reading id>', [ … ])` and belong to the reading's subtopic; each reading has 3+ questions. An order set taken from a reading sets `reading: '<reading id>'`. **Spelling questions** use `Q.spell(question, say)`: 🔊 reads `say` (an instruction, never the word, which would give the answer away) and the options get no 🔊 (voices misread bare syllables like *güe*). Gaps are written `___`.

Glossary words come from the subject's material › Palabras clave: one name per idea (other names go in the alias, e.g. *deposición*), short definitions, and the quiz ids that unlock each word (`tests/unit/content.test.ts` checks that each topic has 3+ words, tied to real questions; Ciencias topics have 5+).

Subtopics are named after the headings in the subject's material; the 4th element is the `id` of that heading, which each micro-lesson links to (the test checks it exists in that subject's file). A subtopic's lesson cards (at most 8) form one micro-lesson. Every quiz id belongs to exactly one subtopic, and every sort, order and match set names one. `tests/unit/content.test.ts` checks that every lesson card names an existing subtopic, has lines or a table, and that micro-lessons have 1 to 8 cards and a material link.

**Cards are as complete as the material** (backlog L11): after a subtopic's cards the child shouldn't need the material. Every fact, example and term of the section is on a card, in the material's words: **one paragraph, list or table of the material per card**, each 📌 Recuerda box on its own card, sentences of about 10 words. A long table may be split over several cards (Hogar's professions). 💬 Piensa boxes become questions, not cards. Hogar follows this; Ciencias and Español still have shorter cards until their pass.

Progress ids: quiz `<topic>.<id>`, sort `<topic>.sort.<set>.<item>`, order `<topic>.orden.<set>`. *La materia* keeps its older ids: its states sort uses `prefix: 'estado'` (`materia.estado.hielo`), and its `nombre.*`, `calor.*` and `camino.*` questions are generated from `changes`.

### Against memorizing answers

The child should remember facts, not where an answer was or what picture it had:

- **Questions and answers are text only** in Recordar, Clasificar (the example and its groups) and Ordenar, also in Examen. Pictures stay only on lesson cards, menus, end screens, and Cambios/Explorar.
- **Every option list is shuffled** each time, including Verdadero/Falso and the heat choices. Clasificar shuffles its groups once per round. **One exception:** the zones of the fridge (`layout: 'refri'`) keep their place, in El refrigerador and asked alone, because where a food goes is what is learned; its foods are picked and shuffled each round. Une con una línea shuffles both columns.
- **`Q.mc` needs at least 4 choices**, so the three shown change. Use `Q.cat` only for a closed set of categories.
- **Options of similar length:** within a question, the longest option is at most 1.5× the shortest (in characters) or at most 2 words longer, so the right answer isn't the long, careful one. `tests/unit/content.test.ts` enforces it.
- **Ask key facts both ways**, e.g. "¿Qué transmite el Aedes aegypti?" and "¿Qué animal transmite el dengue?".
- **Every V/F fact has a true and a false wording**, so a sentence is never always "Verdadero".
- **A missed question returns after at least two others** (`requeue` in `src/domain/quiz.ts`).

## Behavior to preserve

- **Subjects:** with 2+ subjects, the home screen starts with a row of subject buttons (emoji + name, `aria-pressed`, ✓ on the chosen one). The choice is saved and the app reopens on it. Everything follows the chosen subject: Hoy, the topic list, Repaso de hoy, Examen (topics, "Continuar mi examen" only in the subject it was started in), Mi examen, Mis palabras and Mis resultados (answers, exams, confusions, "No entendí"). Those screens show the subject under their heading. Opening a topic page (a bookmark, a Hoy link) makes its subject the current one, so "Inicio" lands on the right subject.
- **Lecturas** (topics with readings): pick a reading, read it (🔊 on each sentence, "Ver esto en el material"), then "Ya leí, ¡a responder!" runs a round of its questions with the usual round rules; the text stays above the options, collapsed. The end screen offers the next reading. A reading question asked anywhere else (Recordar, Mezclado, Repaso, Examen) shows the text, open. A sequence taken from a story (`OrderSet.reading`, e.g. *La historia de Topito*) shows that story above its steps, in Ordenar, Mezclado and Examen. No question may depend on a text the app doesn't show. Hoy suggests readings like lessons ("Lectura: …"); "No entendí" offers "Leer la lectura".
- **Conocer:** a path of micro-lessons, one per subtopic, each with its status (○ Nuevo, ◐ Aprendiendo, ● Dominado). A lesson is that subtopic's cards (Anterior / Siguiente), a "Ver esto en el material" link on the last card (opens its section of `public/contenido/ciencias.html`), then a short practice round (up to 4 questions of that subtopic, the usual round rules). The end screen offers the next lesson. "Leer todo el tema" still reads every card in order, as before, and links to the practice activities.
- **Mastery** (`mastery` / `status` in `src/domain/stats.ts`, from the dated log, all time): a subtopic is *Dominado* when at least min(3, its questions) were answered, 80 % of them right the last time, with right answers on 2 or more different days; *Aprendiendo* once anything was answered; otherwise *Nuevo*. One good afternoon isn't enough: it has to hold the next day.
- **Topic score** (`topicScores` in `src/domain/stats.ts`, all answers, all time): the grade the child would get if the exam were today, not the % right. Each subtopic scores (questions right on their latest answer ÷ questions seen) × min(1, seen ÷ min(3, its questions)), and the topic is the mean of its subtopics weighted by their number of questions. Material never practiced counts as 0, so one right answer doesn't make a topic 100 %. Example: 5 equal subtopics, 3 of 3 right in one → 20 %. A topic is flagged "🕒 Repasar" when a subtopic with answers was last answered `STALE_DAYS` (14, in `src/config.ts`) or more days ago. Knowledge doesn't fade: only the flag shows time.
- **"No entendí":** a small button on every lesson card and on answer feedback (practice, Ordenar, Examen). It saves the subtopic (and question) to the history and says "Anotado ✓". In practice it also offers "Leer la lección", which opens that subtopic's micro-lesson; the exam only records it.
- **El refrigerador** (Clasificar › a set with `layout: 'refri'`): a fridge drawn with its 7 zones, each named in text (body: congelador, estantes superior, central e inferior y cajones; door: arriba, en medio, abajo; the door goes under the body below 520px). A tray holds one food per zone, picked from the set (missed ones first), shuffled. The child taps a food then a zone, or a zone then a food; the first tap is marked (`aria-pressed`, 👉) and tapping it again unmarks it. Right: the food stays in its zone as a word with ✅. Wrong: "Casi. Puerta, abajo: las bebidas." (what goes in the zone tapped, not where the food goes), and the food waits ("(después)", disabled) until another one is placed. Only each food's first try is recorded. 🔊 on a zone reads only its name (reading what it holds would give the answer away). Asked alone (Mezclado, Examen) it is a Clasificar question with the zones in order.
- **Une con una línea** (topics with `match`): pick a set, then two columns (e.g. *Profesión* / *Qué hace*, stacked below 560px) of 5 pairs from the set, missed ones first, each column shuffled. Tap one card on each side, in either order (the first is marked, and tapping it again unmarks it). Right: the pair leaves the columns and is listed joined with ✅. Wrong: "Casi. El chef: Prepara alimentos." (what the left card goes with) and both stay. The left card is the question: its first try is recorded, with the picked pair as the given answer (Lo que confundes). The end screen lists the pairs. Asked alone, a pair is a multiple choice: "¿Qué hace el bombero?", its right side and two others of the set.
- **Ficha del alimento** (topics with `Q.ficha`): a food and its three rows (Color, Sabor, Tamaño), each with its options, filled in any order; a filled row shows its answer ("Era: Ácido" when missed) and focus moves to the next. Each row's answer is recorded. Then the full card in a sentence and "Otra ficha"; the foods go in a random order, then start over.
- **Respuesta corta** (`Q.recall`): in every practice (Recordar, Mezclado, Conocer, Aprende y practica, Repaso, Practicar mis errores) it comes as "Respuesta corta" with no options: think or say it, "Ver respuesta" shows every accepted answer, then "Lo sabía" / "No lo sabía". In the exam it is a multiple choice.
- **Clasificar:** 6 examples per round, one at a time; the child taps the group it belongs in. Group order is shuffled each round. Examples already sorted stay in their group as words ("La polea"). A miss returns later in the round. Only the first try is recorded. With several sets, the child picks one first.
- **Ordenar:** the steps appear shuffled; the child taps them in order. A wrong tap shows a hint and costs nothing. The set is recorded once, as right only if there were no wrong taps.
- **Recordar:** 6 questions per round, 2 or 3 text-only choices each, shuffled. A missed question returns in the same round, after at least two other questions, until answered correctly (an Ordenar sequence returns only once). If fewer than two are left, extra questions from the topic are added first; they are recorded but earn no stars. Only the first answer in a round is recorded. Up to 3 places in each round go to the items with the highest miss rate. Clasificar uses the same round rules.
- **Hoy** (top of the home screen): **Parked (`HOY_ENABLED = false`).** It suggests one next step; it never locks anything, every topic and activity stays below. In order: Repaso de hoy when 5+ questions are due → a practice exam when the exam date is 0–3 days away (unless one was taken today) → the next lesson not yet ● Dominado, in the exam's topics (all topics if none were chosen), in order → once everything is mastered, a practice exam (if none today) → else Mezclado on the weakest topic (lowest topic score; never practiced counts as 0). It also links to Repaso de hoy when anything is due, and shows "Mi examen".
- **Aprende y practica** (`/racha`, a tile under Hoy with "Tu récord: N (fecha)"): no choosing. It shows something to read, a subtopic's reading if it has one, otherwise its lesson cards. Then "¡A responder!" asks that subtopic's questions, one at a time, any kind. Until a question is answered, "📖 Volver a leer" shows its own subtopic's material again from the start (first card, or the whole reading), and "¡A responder!" there returns to that same question (answered ones are never reopened); once answered, right or wrong, the button is gone. Each right answer adds 1 to the **racha**, shown with "Tu récord" (or "⭐ ¡Nuevo récord!") and a "Terminar" button. After its questions (up to 5), right or wrong, a new subtopic comes, with its reading. A wrong answer shows the answer and why, then the subtopic's next question; it never lowers the streak: only leaving ends the run. Leaving mid-run ("Terminar" or "⬅ Inicio") first asks "¿Terminar tu racha?" ("Seguir aprendiendo" is the big, focused button; Escape or tapping outside also stays), and reloading or closing the page warns. Under the streak bar, a breadcrumb (plain text) names the subject › topic › subtopic of what is on screen. Every answer is recorded as practice, comebacks too. A run left alone ends: after 24 minutes with no tap, key or scroll, a dialog asks "¿Sigues ahí?" and counts down one minute ("Seguir aprendiendo", or any tap, keeps the run). When it runs out, the app goes home (the run is already saved) and checks for an update, reloading into it if there is one. Time is measured by the clock, so a phone that paused the app for longer ends the run as soon as it comes back. This keeps a screen left open from growing a streak no one can beat.
  - **Which subtopic** (`src/domain/racha.ts`): weighted at random. The weight grows with a low % right, misses in its last 5 answers, days since it was practiced (up to 14), and the weight of its questions. It drops for ● Dominado. The last 3 picked are skipped while others are left.
  - **Which questions**: drawn by weight. Missed last time → 4; never answered → 1.5; right n times in a row → 1/2ⁿ, never below 0.05. Known questions keep coming up, less often the more times in a row they're right.
  - **Comebacks**: a missed question comes back in the same run after 3 other answers. If it's due, it comes first at the next question, but never two comebacks in a row while the subtopic still has questions. It looks like any other question.
  - **Records**: each run is saved as it grows (per subject, with the day it started). "Terminar" shows "¡Racha de N!", "⭐ ¡Nuevo récord!" when the run beat the best, and "Mis rachas": every run, newest first, not ranked, with the record marked "⭐ récord". Mis resultados › "Mi racha" shows the record and every run.
- **Mi examen**: **Parked (`HOY_ENABLED = false`):** `/mision` goes home and a saved goal is ignored but kept. It is optional and kept per subject. Without it the app works as before: no countdown, Hoy uses all topics and never suggests an exam because of a date. With it, Hoy shows "en N días", prefers its topics, and Examen starts with them selected. "Quitar fecha y temas" clears it.
- **Repaso de hoy:** every recorded answer (practice, lessons, exam) moves a question between boxes: right → up one box, back after 1, 3, 7 or 14 days; wrong → box 1, tomorrow. The review asks up to 10 questions due today (the exam's topics first), mixed, with the usual round rules, and no "play again" (they're no longer due). With nothing due it says so.
- **Piensa y revela** (in Repaso de hoy): a multiple-choice question already answered right before (box 2+) sometimes (about 1 in 3) comes without options: the child thinks or says the answer, taps "Ver respuesta", then says "Lo sabía" or "No lo sabía", recorded like any answer. Never in the exam.
- **Mezclado** (in each topic with at least two kinds of question): one round of 8 mixing that topic's questions, sorting examples and sequences, with the usual round rules. Clasificar, Ordenar and Recordar still practice one kind at a time.
- **Topic list** (home screen, below Hoy): one row per topic of the current subject, at every screen size (the same rows as Examen's topics): emoji, title ("🕒 Repasar" under it when flagged), stars and the topic score (colored green ≥ 90, yellow ≥ 65, red below), "Sin datos" before any answer, 🔊 beside each (it also says "Hace tiempo que no lo repasas" when flagged). Examen, Mis resultados and Mis palabras stay tiles; while Hoy is parked, Repaso de hoy is a tile too.
- **Mis palabras** (home screen tile): each topic's key words. A word unlocks the first time one of its questions is answered right; locked words are only counted ("Te faltan 4 palabras"), with a link to practice the topic.
- **Lo que confundes** (Mis resultados): when a wrong option was picked at least twice for the same pair, e.g. "Confundes "evaporación" con "condensación" (2 veces)", with "Practicar esto" (a short round of the questions involved). Works for multiple choice and Clasificar, not for V/F or Ordenar.
- **Hoja de repaso** (in each topic): one page with every lesson card (its title in bold, then its lines), grouped by subtopic, the sorting tables, the sequences in order and the topic's words; "Imprimir" opens the print dialog. The print layout fits most topics on one A4 page (small type, 3 columns); Hogar's topics, whose cards hold whole tables, may take two. Card tables, the fridge's 7 zones (one row per zone) and the pairs print as tables.
- **Examen:** the child picks at least 2 topics from the topic list (the same rows as Home, with stars and colored %, each a toggle with ✓ and `aria-pressed`) and 20 to 50 questions (steps of 5, up to what the topics have). Questions come from the same pools as Recordar, Clasificar and Ordenar, split evenly across the topics, favoring items missed before, shuffled. Each is asked once, with instant feedback; a row of circles under the question, wrapping to fit the width, fills in blue as each question is answered, showing progress but not whether it was right (the score is still kept; `EXAM_SHOW_RESULTS_WHILE_TAKING` in `src/config.ts` brings back green ✓, red ✗ or amber ½) (the question comes first; on small screens scroll down to see all the circles). Ordenar is worth 2 points (2 with no wrong taps, 1 with one, 0 with more); everything else 1. Untimed. Leaving keeps the unfinished exam in memory while the page is open ("Continuar mi examen"). While taking it, "⬅ Inicio" first asks "¿Salir del examen?" with how many questions are answered ("Seguir con el examen" stays), and reloading or closing the page warns; setup and the report leave directly.
- **Exam report:** nota = round(100 × points / max), **pass at 65**; points, a kind message, points per topic, and a review accordion (green / red / amber with ✅ ❌ 🟡, only one open at a time) showing the question, the child's answer, the right answer and why. The action buttons ("Practicar mis errores", "Repetir este examen", "Otro examen" and, from Mis resultados, the way back) come right after the nota and message, before the per-topic summary; "Borrar este examen" stays at the end. "Practicar mis errores" runs the missed questions as a practice round, subtopic by subtopic as in Aprende y practica: the subtopic's material (its reading, or its lesson cards) first, then its missed questions; "📖 Volver a leer" works the same way until a question is answered. A miss comes back (after at least 2 others) until right, preceded by its material again; the ⭐ dots on top fill with each right answer. Right after an exam, "Repetir este examen" retakes the same questions and topics in a new order, with the options reshuffled, saved as a new exam (from Mis resultados there is no such button). Exam answers also count as practice for round picking.
- **Mis resultados:** all answers, no period filter except in ¿Cuánto mejoré?. For the child: "¿Cuánto mejoré?" (the topic scores themselves, with stars, are on Home): period buttons "30 min", "1 hora", "3 horas", "Hoy", "3 días", "1 semana", "1 mes" (minutes and hours count back from now; days are calendar days, today included, so "Hoy" is since midnight). It opens on "Hoy" when today has answers, otherwise on the first longer period that has some ("Hoy" when none does). For the chosen period: "En este tiempo: N respuestas, X % bien." (plus "¡Subiste en N temas!" when any went up), then each topic answered in it, biggest gain first: its topic score when the period started (only the answers before it; 0 with none) → now, the change as "▲ +N", "▼ −N" or "= igual", and a bar (gray before, green gain, striped loss). Each row links to its topic; 🔊 reads "de A a B por ciento". Nothing answered: "No practicaste en este tiempo." Answers logged before times were kept count at the start of their day: they work for the day periods but are always before "30 min" to "3 horas". Then "Practica esto" (up to 3 subtopics under 65 % with at least 3 answers) and "¡Ya sabes!". In "Detalle para adultos": each subtopic's status (○ ◐ ●) and the recent "No entendí" grouped by subtopic. Then "¿Cuándo uso Aprende?" (see Usage below). Then exams: a bar chart of each nota with the 65 line, and a list that reopens each report. Then "Detalle para adultos": by activity, and per topic ("Nota estimada" = the topic score, "Aciertos" = % right, answers) by subtopic (practice vs exam, last answered) with the most-missed questions.
- **Cambios:** tapping an arrow shows its name, direction, heat and example. Gaining heat is 🔥 with a solid line, and losing it is ❄️ with a dashed line. The selected arrow or state has `aria-pressed`.
- **Explorar:** -20 to 120 °C. Solid below 0, liquid from 0, gas from 100. It represents water, so it has no sublimation.
- **Borrar progreso:** hidden for now; there is no "Para adultos" section. `progress.clear()` exists in the store (`src/state/stores.ts`), ready for one with an in-page confirmation.
- **Progress:** key `aprende.v1`, shaped `{ v: 1, items: { id: { seen, missed, last } } }`. It decides what comes up in practice. Invalid data is ignored, and blocked storage falls back to memory. Renaming an item id loses its history; changing displayed text does not.
- **History** (`src/state/stores.ts`), same rules: `aprende.log.v1` = `{ v: 1, e: [[date, id, ok 0/1, 'p'|'e', given, exam, at], …] }` (`given`, the id of the wrong option picked, or ''; `exam`, the exam's id, or ''; `at`, when it was answered, in epoch seconds, the clock of the usage marks; older 4-, 5- and 6-field entries, without `at`, stay valid), the last 20 000 answers, dated for mastery and the "Repasar" flag, timed for ¿Cuánto mejoré?. A tab still running a build from before `at` would drop the 7-field entries on its next write (like any two tabs overwriting each other); `aprende.examenes.v1` = `{ v: 1, exams: [{ date, topics, points, max, nota, answers: [{ pid, kind, topic, pts, max, q, given, answer, why }] }] }`, the last 50 exams. Every `ProgressStore.record` also logs to the history. Answers from before the log existed are only in `aprende.v1`, so Mis resultados doesn't show them. `aprende.dudas.v1` = `{ v: 1, d: [[date, topic, sub, pid or ''], …] }`, the last 500 "No entendí". `aprende.repaso.v1` = `{ v: 1, items: { id: { box 1-4, due } } }` (`ReviewStore`). `aprende.mision.v1` = `{ v: 1, date or '', topics }` (`MissionStore`) is Ciencias' exam goal (the key predates subjects); any other subject uses `aprende.mision.<subject>.v1`, same shape, and keeps only its own topics. `aprende.materia.v1` = `{ v: 1, id }` (`SubjectStore`), the chosen subject; missing, invalid or unknown → the first subject. `aprende.racha.v1` = `{ v: 1, r: [[date, subject, n, id], …] }` (`RachaStore`), the last 500 runs of Aprende y practica (n ≥ 1, the day the run started). `aprende.uso.v1` = `{ v: 1, m: [[epochSeconds, subject, act], …] }` (`UsageStore`), the last 30 000 usage marks. All of these are independent: missing, invalid or blocked → the app behaves as with no history.
- **Usage** (`src/domain/usage.ts`, `UsageStore`, `Track`): one mark per screen opened (each activity, Examen, Aprende y practica, Repaso, Mis palabras, Mis resultados; not Home or a topic's menu) and one per answer (`ProgressStore.record`), with the subject and the activity or screen. Nothing else is recorded. Marks are grouped into sessions (a gap over 10 minutes starts a new one); a session lasts from its first to its last mark plus 1 minute, and counts whole on the local day and hour it starts. Mis resultados shows, for the current subject: this week's days and minutes, the last day of use, the last day without use and the average session; then "Últimas 24 horas", the sessions overlapping the last 24 hours, to scale: a line "N sesiones · M min · descanso más largo X.", then one row per local hour, from the hour of the first session to the current one, minutes running left to right (guides at :15, :30, :45). Each session is split into runs of the same activity (consecutive marks with the same act; a run lasts until the next run's first mark, the last one until the session's last mark plus 1 minute, so the runs add up to the session); each run is a block at its minutes, going on in the next row when it crosses the hour. Several activities in one hour sit side by side. Colours follow the order the activities first appear (8 colours), with a legend under the chart. A block's label is the first that fits: "📝 Examen · 15 min", "📝 15 min", "📝"; its tooltip has the name, times and length. Breaks are the empty track between blocks, labelled "Descanso N min" where there is room (not under 3 minutes). A session that started before the window is cut at its start. Nothing in the window: "Sin uso en las últimas 24 horas." The parent's own visit to Mis resultados shows there as a short block. Then buttons "12 semanas" (the default: the last 12 weeks, from Monday) and "Este año" (from 1 January) pick the period of all three charts: a calendar (shades: none, under 10, under 30, 30+ minutes); minutes per week (with many weeks, the numbers above the bars are left out; each bar keeps its tooltip); and minutes by weekday × time of day (four 6-hour rows starting 6:00, 12:00, 18:00 and 0:00, labelled in the `TIME_FORMAT` set in `src/config.ts`, 12-hour by default), shaded relative to the busiest cell. Use before this was added isn't known.

## Facts that must stay correct

| Change | From → to | Heat |
|---|---|---|
| Fusión | sólido → líquido | gana |
| Solidificación | líquido → sólido | pierde |
| Evaporación | líquido → gas | gana |
| Condensación | gas → líquido | pierde |
| Sublimación | sólido → gas | gana |
| Sublimación inversa | gas → sólido | pierde |

The school notes say *Sublimación inversa*, so it is the name shown; *Deposición* is its alias (id `deposicion`). Use *Evaporación*, not *Vaporización*. Visible steam is tiny droplets; water vapor is invisible.

## Español: facts that must stay correct

From `docs/espanol-notas.md` › Correcciones; the school book gets some of these wrong.

- At the start of a word the **r sounds strong but is written with one r** (rosa, ratón). The rr only goes between two vocales.
- **ga, go, gu, gue, gui** are the soft g; **ge, gi** are strong, like j. In güe, güi the u sounds (diéresis).
- A **sílaba** is a golpe de voz with at least one vocal, not "consonante + vocal".
- **The sílaba tónica does not always have a tilde.** Never write "la tónica coincide con el acento ortográfico".
- Don't name the tense of -aba, -abas, -ábamos, -aban; say "lo que pasaba antes".
- Polisílabas have **4 sílabas o más**. The abecedario has **27 letras**: 5 vocales, 22 consonantes.
- Don't ask whether the perezosos text is narrative, expository or descriptive.

## Testing

`npm run check` runs lint, typecheck and Vitest: content rules (`tests/unit/content.test.ts`), kept progress ids (`progress-ids.test.ts`), mastery, confusions and Hoy's plan (`learning.test.ts`), the storage rules for history, spaced review and Mi examen (`stores.test.ts`), and components (`tests/component/`). Tests use in-memory stores, so saved progress is never touched. `npm run test:e2e` runs Playwright at 360, 768 and 1280px.

Then run the checks below in a browser, with `npm run dev` or a deployed build. Use a private window so saved progress is not affected. Report which checks you ran and which you could not.

**Every change**
1. Open every screen, use the browser's Back button, and reload on each. There are no console errors, and the Network tab shows no third-party requests.
2. At 360, 768 and 1200px wide, nothing is cut off, overlapping or scrolling sideways. Repeat with 🔊 visible; without a Spanish voice, run `document.documentElement.classList.add('has-voice')` in the console to check layout.
3. Complete each activity three ways: touch (a real device, or touch emulation, which does not replace one), mouse, and keyboard only (Tab, Enter, Space, arrow keys on the slider).
4. With reduced motion on, every activity is still usable.

**Navigation:** `/cambios` opens *La materia* › Cambios; `/foo` and `/piel/cambios` go to the home screen. The back link goes up one level.

**Conocer:** the path lists one lesson per subtopic, all ○ Nuevo on a fresh start. Open a lesson, go through its cards and back (Anterior disabled on the first), "Ver esto en el material" opens the right section of the material, "Practicar" runs a short round and ends with "¡Aprendiste…!" and the next lesson. Answer a subtopic right today and again tomorrow: it turns ● Dominado. "Leer todo el tema" reads every card and ends with the practice links. "No entendí" on a card and on an answer says "Anotado"; in practice "Leer la lección" opens that lesson; the doubt shows in Mis resultados › Detalle para adultos.

**Clasificar:** in a topic with several sets, the chooser appears and "Elegir otro" returns to it. Missed examples come back; placed ones stay in their group.

**Ordenar:** a wrong tap shows a hint; after a right tap, focus moves to the remaining steps. The end screen shows the full order.

**Subjects:** the switch shows Ciencias, Español and Hogar; switching changes the topics (and Hoy, when on), and reloading keeps the choice. Open each screen in both subjects: only that subject's topics, words, results and exams appear. Open `/piel` while Español is chosen, then "Inicio": Ciencias is chosen. With `HOY_ENABLED`, set a different Mi examen in each subject: each Hoy shows its own.

**Lecturas:** in *Leer y entender*, read a text, answer its questions with the text collapsed above them, go to the next reading. The same question in Recordar, Repaso or Examen shows the text open. On a spelling question (*Normas ortográficas*), 🔊 reads the instruction, never the word, and the options have no 🔊.

**Hoy** (only with `HOY_ENABLED`; off, the home screen has no Hoy, a Repaso de hoy tile opens `/repaso`, and `/mision` goes home)**:** in a fresh private window, it suggests "Lección: Qué es la piel" and offers "Mi examen (opcional)". Tapping the suggestion opens that lesson. After missing 5+ questions, the next day it suggests Repaso de hoy.

**Aprende y practica:** in a fresh window, the home tile says "¡Empieza tu racha!". Open it: something to read comes first, then "¡A responder!" asks one question at a time. On the second question, "Volver a leer" shows the first card again; reading through to "¡A responder!" brings back that same question, and once answered the button is gone. Right answers raise "Racha"; a wrong one shows why, then the next question of the same subtopic, with the streak unchanged; that question returns after 3 other answers. A new reading comes only when the subtopic's questions (up to 5) are done. The breadcrumb names subject › topic › subtopic; a returning question names its own subtopic. At 360px it wraps cleanly. Tap "Terminar" mid-run: a dialog asks; "Seguir aprendiendo" (or Escape) keeps the run. Tap "⬅ Inicio": it asks too; "Sí, salir" goes home, and the home tile shows the record with today's date, and Mis resultados › Mi racha lists the run. Start again, beat it, and "Terminar" shows "¡Nuevo récord!" and both runs, newest first. Switch subject: its record and list are its own. Start a run, answer one right and leave it alone: at 24 minutes "¿Sigues ahí?" counts down; a tap closes it. Leave it again: at 25 minutes it goes home and the tile shows the run (to test quickly, lower `IDLE_WARN_MS`/`IDLE_END_MS` locally). In Español, a subtopic with a reading shows that text, collapsed above its questions.

**Mi examen** (only with `HOY_ENABLED`)**:** set a date 2 days ahead and two topics: Hoy shows "en 2 días" and suggests a practice exam; Examen starts with those two topics selected. "Quitar fecha y temas" brings back the plain behavior.

**Repaso de hoy:** with nothing due it says so; with questions due it runs them and ends with "¡Repaso listo!" and no "play again"; questions known before sometimes come as "Piensa y revela".

**Mezclado:** a round mixes questions, sorting examples and sequences of the topic.

**Mis palabras:** in a fresh window all words are locked; answer "¿Qué le da color a la piel?" right and "Melanina" appears with its definition.

**Lo que confundes:** pick "Condensación" twice for "Un charco se seca al sol": Mis resultados shows the confusion, and "Practicar esto" runs those questions.

**Hoja de repaso:** open it in two topics; every card's title and lines, the tables, sequences and words are there. Print preview shows one page (two at most for Hogar's topics).

**Card tables** (Hogar): at 360px a table card shows each row as a block with its labels, no sideways scroll; at 768px it is a table. Each row's 🔊 reads the row.

**El refrigerador** (*Conservar* › Clasificar › El refrigerador): food → zone and zone → food both work; a marked card unmarks on a second tap; a wrong zone shows what goes there and the food waits until another is placed; the round ends with "Acertaste N de 7". Asked in Mezclado, the zones are in fridge order. At 360px the door is under the body.

**Une con una línea** (*Profesiones*): pick a set; join a pair starting from each side; a wrong pair says what the left card goes with; joined pairs list under the columns. Miss one, play again: it comes back. In Mezclado a pair is "¿Qué hace …?".

**Ficha del alimento** (*Características*): fill the three rows in any order, miss one: "Era: …"; the full card and "Otra ficha" follow.

**Respuesta corta:** in Recordar of *Conservar*, "¿Qué alimentos se guardan en el congelador?" has no options and reveals every accepted answer; in an exam it has three options.

**Ordenar sílabas** (*Profesiones*): 🔊 reads the instruction, the syllables have no 🔊, and the title never shows the word.

**Examen:** each topic shows its stars and colored % as on Home, and tapping a row toggles its ✓. With 0 or 1 topic, "Empezar" is disabled and says why; the count can't go below 20 or above the topics' total (max 50). Take an exam with some wrong answers: circles fill in blue as you answer without showing right or wrong, nothing repeats, an Ordenar with one wrong tap counts ½ in the report. Tap "⬅ Inicio" mid-exam: a dialog asks; "Seguir con el examen" stays on the same question, "Sí, salir" goes home; reloading warns. Come back: "Continuar mi examen" resumes. On setup and the report, "Inicio" leaves without asking. On the report, the buttons are above "Por tema"; opening one row closes the other; "Practicar mis errores" only asks missed questions, a subtopic's material before its questions; "Volver a leer" goes to the first card and "¡A responder!" comes back to the same question; after answering, the button is gone; a missed one returns after its material. "Repetir este examen" starts the same number of questions, the same ones, in another order with reshuffled options; finishing it adds a second exam to Mis resultados. The circles are under the question, in rows, at every width.

**Home:** a fresh start lists each topic with "Sin datos"; after one right answer that topic shows a low % (not 100 %), and it climbs as more subtopics are practiced. Set an entry of `aprende.log.v1` 14+ days back: its topic shows "🕒 Repasar" on Home and Examen.

**Mis resultados:** with no data it says so. After practice and an exam: "Practica esto" links to the topic, the chart shows each exam with the 65 line, tapping an exam opens its report with a way back, and the adult detail shows "Nota estimada", "Aciertos" and each subtopic's last date.

**¿Cuánto mejoré?:** answer a few questions of one topic, wait a few minutes, answer more of it. Mis resultados › ¿Cuánto mejoré? opens on "Hoy": the topic goes from its morning score (0 if first practiced today) to the Home %, with "▲ +N". "30 min" starts from the score before the latest answers. A miss on a question that was right before can show "▼". Edit an `aprende.log.v1` entry's date 2 days back (and drop its 7th field): it counts in "3 días" and "1 semana", and before "Hoy". A period with no answers says "No practicaste en este tiempo." With answers only from 2 days ago, it opens on "3 días"; with none in the last month, on "Hoy", empty. At 360px the buttons and rows wrap cleanly.

**¿Cuándo uso Aprende?:** open a reading and answer a few questions: `aprende.uso.v1` gets a mark for the opening and one per answer, with the subject and activity. Mis resultados shows today in the calendar, this week's bar and the right time of day. Set some marks' seconds back a few days and hours: the calendar shows the gaps, "Último día sin usarla" names the latest day without use, and the weekday × time of day grid moves. Switch to "Este año": the calendar starts on 1 January and all three captions say "(este año)". Another subject's marks don't show. "Últimas 24 horas" shows the reading and then the questions side by side in the current hour's row, in two colours named in the legend, with their times in the tooltips; set the reading's marks back 2 hours: they move two rows up with "Descanso" after them and empty rows between; back 25 hours: they leave the view.

**Cambios:** tap all six arrows and compare each with the facts table. On a short phone screen, the explanation scrolls into view.

**Explorar:** go from -20 to 120 °C and back with both the buttons and the slider. The four changes are named correctly, and each button is disabled at its limit.

**Recordar**
1. Miss all six questions once. Each returns after at least two other questions (miss the last one too), and the round ends at "¡Terminaste!".
2. Open the same question several times: the option order and the distractors change, and a V/F fact appears in both wordings.
3. Start another round. At least three of those six appear.
4. Reload. `localStorage.getItem('aprende.v1')` still has the history.
5. Set that key to `{bad` and reload. The app starts fresh.
6. Block site storage and reload. The app works, without saving.
7. (Not possible yet: there is no "Para adultos" section.) In "Borrar progreso", Cancelar keeps the history and "Sí, borrar" removes it.

**Full screen:** `/manifest.webmanifest` loads, and DevTools › Application › Manifest shows no errors. On desktop Chrome, the corner button enters full screen and its icon flips. Esc leaves full screen and the icon flips back. The button covers nothing at 360px. Android Chrome: the button works, and "Añadir a pantalla de inicio" opens the app with no browser bar. iPad Safari: the button works, and "Añadir a pantalla de inicio" opens without the URL bar. iPhone: no button, and the home-screen app has no URL bar. Installed, the button is hidden, and in landscape the content stays clear of the notch.

**Updates:** with the app open inside a topic, deploy a change (locally: rebuild with another `DEPLOY_ID` and restart `next start`), then switch away and back. Nothing happens. Tap "⬅ Inicio": the page reloads into the new version, with progress intact. With no new deploy, coming back never reloads. An Aprende y practica run that times out also lands home and reloads into a new deploy.

**Read-aloud:** on a device with a Spanish voice, each 🔊 reads its own text and leaving the screen stops it. Without one, the buttons are hidden and no text is lost.

**When adding a feature:** test it against every requirement above, rerun the checks for existing activities, and add its own checks to this section. If stored data changes shape, also test loading `aprende.v1` data saved by the previous version.

### Not yet verified

Remove each line once checked:

- 🔊 buttons and speech, on any device
- Real touch devices, and keyboard-only use
- Reduced motion
- "Borrar progreso"
- Browsers other than desktop Chrome
- Full screen and installing to the home screen, on Android, iPad and iPhone
- Silent updates in the installed app after a real Netlify deploy
- Aprende y practica idle timeout in the installed app, including coming back after the phone paused it
