# Aprende

A study web app that helps a child aged 6-8 understand and remember school material. It covers one subject, *Ciencias*, in eight topics. It also has **Hoy** (a suggested next step), a daily spaced **Repaso de hoy**, an optional exam goal (**Mi examen**), **Mis palabras**, an **Examen** over several topics and **Mis resultados**.

It is the Next.js rewrite of the HTML app in `../aprende`, at parity with its commit `ac4033b` (first ported at `9419a60`; `git diff ac4033b HEAD` there shows what to carry over next). It behaves the same way and keeps progress in the browser's `localStorage`, under the same keys. Supabase (child profiles, progress on any device) is built but switched off: see [docs/supabase.md](docs/supabase.md).

**Status:**
1. **Scaffolding** ✅
2. **Full migration** ✅, then caught up with `ac4033b` (micro-lessons, Hoy, Repaso, Mi examen, Mis palabras, Mezclado, Hoja de repaso, Lo que confundes, No entendí, borrar examen). Content is identical to the HTML app (every topic field, the 76 key words and all 358 progress ids), checked by a script and by `tests/unit/`.
3. **Tests:** next.

## Requirements

Every change must keep these true:

- **Phone, tablet and computer.** Everything works from 360px wide up, by touch, mouse and keyboard. Nothing depends on hover, and touch targets are at least 56px.
- **Spanish.** All text the user sees or hears is in Spanish. Code and comments are in English.
- **Ages 6-8.** One idea per screen, sentences of about 10 words, a kind tone. No timers, lives or lost points.
- **Read-aloud.** Instructions, questions and answer choices get a 🔊 button. It uses only Spanish voices installed on the device, and is hidden when there are none.
- **Accessible.** Color is never the only signal, focus is visible, and animation respects `prefers-reduced-motion`.
- **Private.** No accounts, analytics or third-party requests. Progress stays in the browser.

Changed from the HTML app: it no longer opens from `file://`. It needs `npm run dev` or a deployed build, and it may use dependencies.

The learning rules (content, anti-memorizing, round rules, exam scoring, facts table) and the manual checklist are in [docs/old-app-spec.md](docs/old-app-spec.md) and still apply. **`public/contenido/ciencias.html` remains the source of truth for content.** It is served at `/contenido/ciencias.html`, so lessons can link to their section ("Ver esto en el material").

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
| `src/content/types.ts` | Content shapes: `Topic`, `Question`, `SortSet`, `OrderSet`, `MatterTopic` |
| `src/content/q.ts` | `Q.mc` / `Q.cat` / `Q.vf` / `Q.subs` (with the material anchor) / `Q.terms` (key words) for topic files |
| `src/content/topics/*.ts` | One file per topic, ported verbatim (not Prettier-formatted, to keep them compact) |
| `src/content/curriculum.ts`, `index.ts` | Grade → subject → topic order; `getTopic`, `allTopics`, `topicGroups` |
| `src/content/activities.ts` | Activity metadata and `has(topic)`, in menu order; `SCREENS` |
| `src/domain/` | No DOM, no storage: `quiz.ts` (round picking, `ask`, pool, `requeue`), `exam.ts`, `stats.ts` (totals, mastery, confusions), `plan.ts` (what Hoy suggests), `hoy.ts` (its facts), `random.ts` (seedable), `dates.ts` |
| `src/state/stores.ts` | `ProgressStore`, `HistoryStore` (log, exams, doubts), `ReviewStore` (Leitner boxes), `MissionStore` (Mi examen) over `localStorage`: the seam where Supabase will plug in |
| `src/state/StoresContext.tsx` | `useStores()`; tests can provide in-memory stores |
| `src/state/exam-session.ts` | Unfinished exam and Examen choices, kept while the page is open |
| `src/components/ask/` | One question on screen (`AskQuiz`, `AskSort`, `AskOrder`, `AskRecall` "Piensa y revela", `EntryQuestion`), `DoubtButton` ("No entendí"), `PracticeRounds`, `Chooser` |
| `src/components/activities/` | Conocer (micro-lessons; `?leccion=<sub>` opens one), Clasificar, Ordenar, Recordar, Mezclado, Cambios, Explorar, Hoja; `ActivityView` picks one |
| `src/components/screens/` | `HoySection` (home), `Repaso`, `Mision`, `Palabras`, `Examen`, `ExamReport` (also "Practicar mis errores", "Borrar este examen"), `Resultados` |
| `src/components/ui/` | `Line` (text + 🔊, can take focus), `Tile`, `Emoji`, `Back`, `Screen`, `ClientOnly` |
| `src/lib/speech.ts` | Read-aloud; `SpeechRoot` finds a voice and stops speech on every route change |
| `src/app/(app)/` | Routes: `/`, `/[topic]`, `/[topic]/[activity]`, `/examen`, `/resultados`, `/repaso`, `/mision`, `/palabras` |
| `src/app/globals.css` | The old `styles.css` at `ac4033b`, verbatim (including the print layout for Hoja de repaso), plus new rules at the end |
| `src/lib/features.ts` | `PROFILES_ENABLED` (off). Supabase code is parked under `src/server/`, `src/app/perfiles/`, `supabase/` |
| `public/contenido/ciencias.html` | Source of truth for content; served for the lessons' material links |
| `tests/unit/` | Domain and store rules ported from the HTML app's `tests.js`, content rules, and `progress-ids.test.ts` |
| `tests/fixtures/progress-ids.json` | Every progress id the HTML app saved. Ids may be added, never removed |

Routes: `/<topic>` and `/<topic>/<activity>` replace the old `#/…` hash routes. `/cambios`, `/explorar` and `/recordar` redirect to `/materia/<x>` (`next.config.ts`). An unknown topic or activity redirects to `/`.

### How the port maps

| HTML app | Here |
|---|---|
| `window.TOPICS`, `Q` | `src/content/` (typed, same ids) |
| `Quiz`, `Exam`, `Stats` | `src/domain/` (randomness and progress passed in) |
| `Progress`, `Historial` | `src/state/stores.ts` (same keys, shapes and validation) |
| `Ask.*`, `Practice.*` | `src/components/ask/` |
| `ACTIVITIES[id].render` | Components in `src/components/activities/`; their effects replace the cleanup functions |
| `SCREENS`, `Examen`, `Resultados` | `src/components/screens/` |
| `UI.line` / `UI.tile` / `UI.emoji` | `Line` / `Tile` / `Emoji` |
| `Speech` | `src/lib/speech.ts` |
| `Repaso`, `Mision` | `ReviewStore`, `MissionStore` in `src/state/stores.ts` |
| `Plan`, `Hoy.facts` | `src/domain/plan.ts`, `src/domain/hoy.ts` |
| `ACTIVITIES.conocer.open` | `/<topic>/conocer?leccion=<sub>` |
| hash router in `app.js` | Next routes; focus moves to each screen's `<h1>` via `<Line focus>` |

Activities and the Examen and Resultados screens render only in the browser (`ClientOnly`), since they shuffle and read `localStorage` as they start.

## Differences from the HTML app

- **Cambios:** the selected arrow or state has `aria-pressed` (old backlog A1).
- **"Borrar progreso":** still hidden, as in the HTML app. `progress.clear()` exists in the store.
- Progress saved by the HTML app can't be read here: `file://` and `http://localhost` are different origins (backlog U4).

## Extending it

- **Edit content:** add it to `public/contenido/ciencias.html`, then to the topic file. Keep sentences short and ids unchanged.
- **Add a topic:** create `src/content/topics/<id>.ts`, add it to `ALL` in `src/content/index.ts` and its id to `src/content/curriculum.ts`.
- **Add an activity:** add its metadata to `src/content/activities.ts` and its component to `ActivityView`.
- **Change stored data:** keep the store validation rules, and test loading data saved by the previous version.
