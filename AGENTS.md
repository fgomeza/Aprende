<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project rules

- Read `README.md` (requirements, code map) and `docs/spec.md` (learning rules, manual checklist) before changing behavior. Content changes start in the subject's material, `public/contenido/<subject>.html`.
- Progress ids (`<topic>.<id>`, `<topic>.sort.<set>.<item>`, `<topic>.orden.<set>`, materia's `estado.*`) are saved data: never rename or remove one. `tests/unit/progress-ids.test.ts` enforces it.
- `src/domain/` stays pure: no DOM, no storage. Pass randomness (`Rng`) and progress in.
- Activities read and write progress only through `useStores()` (`src/state/`), never `localStorage` directly.
- React Compiler lint is on: don't mutate props, state or module variables from components; use functions like those in `src/state/exam-session.ts`. Effects must return nothing or a cleanup function (use braces).
- Supabase is parked (`PROFILES_ENABLED = false`, see `docs/supabase.md`). Keep that code compiling; don't delete it. Database access only from `src/server/` (`import 'server-only'`); tests must only ever touch local Supabase.
- Docker is started by hand (`npm run docker:start`, needs the user's sudo). Don't start or stop it without asking.
- Run `npm run check` before finishing.
