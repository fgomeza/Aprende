# Aprende

A study web app that helps a child aged 6-8 understand and remember school material. It covers three subjects, *Ciencias* (8 topics), *Español* (9 topics) and *Educación para el Hogar* (*Hogar*, 4 topics), chosen on the home screen; every screen follows the chosen subject. It also has **Aprende y practica** (read, then answer, building a streak), a daily spaced **Repaso de hoy**, **Mis palabras**, an **Examen** over several topics and **Mis resultados**. **Hoy** (a suggested next step) and an optional exam goal (**Mi examen**) are built but parked (`HOY_ENABLED = false`).

It is a Next.js app and keeps progress in the browser's `localStorage`. Supabase (child profiles, progress on any device) is built but switched off: see [docs/supabase.md](docs/supabase.md).

**Status:**
1. **Scaffolding** ✅
2. **Features** ✅: subjects (switch on the home screen), micro-lessons, Lecturas, Aprende y practica, Repaso, Mis palabras, Mezclado, Hoja de repaso, Lo que confundes, No entendí, borrar examen. Parked (`HOY_ENABLED`): Hoy, Mi examen (one per subject). Content: 21 topics in 3 subjects and 961 progress ids, kept by `tests/unit/`. Hogar adds El refrigerador, Une con una línea, Ficha del alimento and Respuesta corta.
3. **Tests:** next.

## Requirements

Every change must keep these true:

- **Phone, tablet and computer.** Everything works from 360px wide up, by touch, mouse and keyboard. Nothing depends on hover, and touch targets are at least 56px.
- **Full screen.** The app installs to the home screen and opens without the browser's URL bar. In a browser tab, a corner button (`FullscreenToggle`) does the same where the browser allows it (Android, iPad; not iPhone). Installed, it updates silently: after a deploy, the next visit to the home screen reloads into the new version.
- **Spanish.** All text the user sees or hears is in Spanish. Code and comments are in English.
- **Ages 6-8.** One idea per screen, sentences of about 10 words, a kind tone. No timers, lives or lost points (the one exception: the idle countdown that ends an abandoned Aprende y practica run).
- **Read-aloud.** Instructions, questions and answer choices get a 🔊 button. It uses only Spanish voices installed on the device, and is hidden when there are none.
- **Accessible.** Color is never the only signal, focus is visible, and animation respects `prefers-reduced-motion`.
- **Private.** No accounts, analytics or third-party requests. Progress stays in the browser.

The learning rules (content, anti-memorizing, round rules, exam scoring, facts tables) and the manual checklist are in [docs/spec.md](docs/spec.md). **Each subject's material, `public/contenido/<subject>.html`, is the source of truth for its content** (`ciencias.html`, `espanol.html`, `hogar.html`). It is served at `/contenido/<subject>.html`, so lessons can link to their section ("Ver esto en el material"). [docs/espanol-notas.md](docs/espanol-notas.md) and [docs/hogar-notas.md](docs/hogar-notas.md) have the adult notes for Español and Hogar.

## Setup

Requires Node 24+ (`.nvmrc` pins 24, the LTS Netlify builds with; newer versions work too). The project uses npm, since corepack and pnpm aren't bundled with Node 25+.

```sh
npm install
npm run dev            # http://localhost:3000
```

For browser tests, also run `npx playwright install chromium` and, once, `sudo npx playwright install-deps chromium` (WSL lacks some libraries Chromium needs).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on :3000 |
| `npm run build` / `start` | Production build / serve it |
| `npm run check` | lint + typecheck + Vitest |
| `npm test` | Vitest: `tests/unit` (node) and `tests/component` (jsdom) |
| `npm run test:e2e` | Builds and starts the app on :3100, then runs Playwright at 360, 768 and 1280px |

The `docker:*` and `db:*` scripts are for Supabase ([docs/supabase.md](docs/supabase.md)).

## Deploy

Netlify builds and deploys from GitHub (`fgomeza/Aprende`), configured by [netlify.toml](netlify.toml):

- **Push to `main`** → production. **Pull requests** → a deploy preview with its own URL. Other branches don't deploy.
- The build runs `npm run check && npm run build` on Node 24 (`.nvmrc`), so a failing lint, typecheck or test stops the deploy and the live site stays as it was.
- Next.js support comes from Netlify's OpenNext adapter, applied automatically. `src/proxy.ts` runs as an Edge Function.
- **Roll back:** Netlify › Deploys › pick an older deploy › "Publish deploy".
- When profiles are turned on ([docs/supabase.md](docs/supabase.md)), set `SUPABASE_TARGET=cloud`, `SUPABASE_CLOUD_URL` and `SUPABASE_CLOUD_SECRET_KEY` in Netlify › Project configuration › Environment variables (mark the key as secret).

## Code map

| Path | Role |
|---|---|
| `src/content/types.ts` | Content shapes: `Subject`, `Topic`, `Lesson` (lines and/or a `CardTable`), `Question`, `Reading`, `SortSet` (`layout: 'refri'`), `OrderSet`, `MatchSet`, `MatterTopic` |
| `src/content/q.ts` | `Q.mc` / `Q.cat` / `Q.vf` / `Q.subs` (with the material anchor) / `Q.terms` (key words) / `Q.read` (reading questions) / `Q.spell` (spelling: 🔊 reads an instruction) / `Q.recall` (Respuesta corta) / `Q.ficha` (Ficha del alimento) for topic files |
| `src/content/topics/<subject>/*.ts` | One file per topic (not Prettier-formatted, to keep them compact) |
| `src/content/curriculum.ts`, `index.ts` | Grade → subject → topics (the only place topics are registered); `getTopic`, `allTopics`, `subjects`, `getSubject`, `subjectOf`, `topicsOf` |
| `src/content/activities.ts` | Activity metadata and `has(topic)`, in menu order; `SCREENS` |
| `src/domain/` | No DOM, no storage: `quiz.ts` (round picking, `ask`, pool with quiz, sort, order and `par` entries, `requeue`), `exam.ts`, `stats.ts` (totals, mastery, topic score, ¿Cuánto mejoré? (periods, score before vs now), confusions), `plan.ts` (what Hoy suggests), `hoy.ts` (its facts), `racha.ts` (Aprende y practica: what to read and ask next), `usage.ts` (usage marks → sessions → minutes per day, week, weekday × time of day; the last 24 hours' sessions, activities and breaks), `random.ts` (seedable), `dates.ts` |
| `src/state/stores.ts` | `ProgressStore`, `HistoryStore` (log, exams, doubts), `ReviewStore` (Leitner boxes), `MissionStore` (Mi examen, one per subject), `SubjectStore` (the chosen subject), `RachaStore` (streak runs), `UsageStore` (usage marks) over `localStorage`: the seam where Supabase will plug in |
| `src/state/StoresContext.tsx` | `useStores()`, `useSubject()` (current subject, re-renders on change), `useMission()`; tests can provide in-memory stores |
| `src/state/exam-session.ts` | Unfinished exam and Examen choices, kept while the page is open |
| `src/state/leave-guard.ts` | `useLeaveGuard()`: a screen with progress to lose (racha run, exam) makes "Inicio" ask first and reload warn |
| `src/components/ask/` | One question on screen (`AskQuiz`, `AskSort`, `AskOrder`, `AskPair` (one pair alone), `AskRecall` "Piensa y revela" and Respuesta corta, `EntryQuestion`), `Refrigerador` (a fridge sort set's board), `ReadingPanel` (a reading question's text), `DoubtButton` ("No entendí"), `UnitMaterial` (a subtopic's reading or lesson cards before its questions, and "Volver a leer"), `PracticeRounds`, `Chooser` |
| `src/components/activities/` | Conocer (micro-lessons; `?leccion=<sub>` opens one), Lectura ("Lecturas"; `?lectura=<id>` opens one), Clasificar, Unir (Une con una línea), Ficha (Ficha del alimento), Ordenar, Recordar, Mezclado, Cambios, Explorar, Hoja; `ActivityView` picks one |
| `src/components/screens/` | `HomeMenu` (subject switch, Aprende y practica tile + topics), `HoySection` (home), `Racha` (Aprende y practica, `RunList`), `Repaso`, `Mision`, `Palabras`, `Examen`, `ExamReport` (also "Practicar mis errores", "Borrar este examen"), `Resultados`, `Uso` ("¿Cuándo uso Aprende?", for one subject or all) |
| `src/components/ui/` | `Line` (text + 🔊, can take focus), `LessonCards` (a micro-lesson's cards, with their tables), `ReadingView` (a reading's text), `SubjectTag`, `Tile`, `TopicRows` (the shared topic list: stars and colored %, links or toggles), `Improvement` (Mis resultados › ¿Cuánto mejoré?), `Emoji`, `Back`, `GuardedBack` (Back that asks first under a leave guard), `ConfirmDialog`, `Screen`, `ClientOnly` |
| `src/components/Track.tsx` | `<Track act topic?>`: on each counted screen, saves a usage mark when it opens and sets the context of the answers' marks |
| `src/components/FullscreenToggle.tsx`, `src/app/manifest.ts` | Full screen: the corner button (hidden where the Fullscreen API is missing or when installed) and the web app manifest; icons in `public/` (`icon.svg`, PNGs rendered from it) |
| `src/components/UpdateRoot.tsx`, `src/app/version.json/route.ts`, `src/lib/update.ts` | Silent updates: on coming back to the foreground (or when a screen calls `requestUpdateCheck()`), compares the deployed build id (`APP_BUILD_ID`, set in `next.config.ts`) with the running one, and reloads on the home screen only |
| `src/lib/idle.ts` | `useIdleCountdown()`: Aprende y practica's idle countdown (times in `domain/racha.ts`) |
| `src/lib/speech.ts` | Read-aloud; `SpeechRoot` finds a voice and stops speech on every route change |
| `src/app/(app)/` | Routes: `/`, `/[topic]`, `/[topic]/[activity]`, `/examen`, `/resultados`, `/repaso`, `/racha`, `/mision`, `/palabras` |
| `src/app/globals.css` | Base styles (including the print layout for Hoja de repaso); newer rules go at the end |
| `src/config.ts` | Tuning knobs, no UI: `STALE_DAYS` (when a topic says "🕒 Repasar"), `EXAM_SHOW_RESULTS_WHILE_TAKING`, `TIME_FORMAT` (12- or 24-hour times) |
| `src/lib/features.ts` | `PROFILES_ENABLED` (off). Supabase code is parked under `src/server/`, `src/app/perfiles/`, `supabase/`. `HOY_ENABLED` (off): Hoy and Mi examen; off, `/mision` goes home, `useMission()` is empty and Repaso de hoy is a home tile |
| `public/contenido/<subject>.html` | Each subject's source of truth for content; served for the lessons' material links |
| `tests/unit/` | Domain and store rules, content rules, and `progress-ids.test.ts` |
| `tests/fixtures/progress-ids.json` | Every progress id ever saved. Ids may be added, never removed |

Routes: `/<topic>` and `/<topic>/<activity>`. Short links `/cambios`, `/explorar` and `/recordar` redirect to `/materia/<x>` (`next.config.ts`). An unknown topic or activity redirects to `/`.

Activities and the Examen and Resultados screens render only in the browser (`ClientOnly`), since they shuffle and read `localStorage` as they start.

## Extending it

- **Edit content:** add it to the subject's material (`public/contenido/<subject>.html`), then to the topic file. Keep sentences short and ids unchanged.
- **Add a topic:** create `src/content/topics/<subject>/<id>.ts` and add it to its subject in `src/content/curriculum.ts`. Then append its progress ids to `tests/fixtures/progress-ids.json`.
- **Add a subject:** write its material, `public/contenido/<id>.html` (one `id` per section, a Palabras clave section), add its topic files in `src/content/topics/<id>/`, and add a `Subject` entry (`id`, `name`, `emoji`, `source`, `topics`) to `src/content/curriculum.ts`. The home switch, scoping of every screen, Mi examen and the content tests pick it up. Append its progress ids to the fixture. Subject ids share the route space with topic ids, so they must all differ (`content.test.ts` checks).
- **Add an activity:** add its metadata to `src/content/activities.ts` and its component to `ActivityView`.
- **Change stored data:** keep the store validation rules, and test loading data saved by the previous version.
