# Adding Supabase

**Status: parked.** The app saves progress in the browser's `localStorage`. The Supabase code is in the repo but switched off (`PROFILES_ENABLED = false` in `src/lib/features.ts`). This document explains why we want Supabase, what is already built, and the work left to turn it on.

## Why we want it

`localStorage` keeps the app simple and private, but it limits where Aprende can go:

| Today (`localStorage`) | With Supabase |
|---|---|
| Progress lives in one browser on one device. A new tablet, another browser or cleared site data starts from zero. | Progress follows the child to any device. |
| One learner per browser. Siblings sharing a tablet mix their history. | One profile per child: tap your name, no password. |
| Mis resultados and practice picking only see what this browser recorded. | Every answer from every device feeds the stats and spaced practice. |
| Data can't grow: the answer log is capped at 20 000 events and 50 exams. | Postgres keeps the whole history. Server-side queries filter by date. |
| No path to adult features: parent accounts, a teacher view, comparing children. | Those become schema and policy work, not a rewrite. |
| Changing the stored shape means writing browser-side migrations (`v: 1 → v: 2`). | Schema changes are SQL migrations in `supabase/migrations/`, reviewed and versioned. |

What we give up: the app needs a network connection to save, and the browser no longer holds the only copy of the data. Offline use could return later with a queue (backlog T3).

## What is already built (inactive)

| Piece | Where | Notes |
|---|---|---|
| Schema | `supabase/migrations/20261202000000_init.sql` | `profiles`, `item_progress` (localStorage `aprende.v1`), `answer_events` (localStorage `aprende.log.v1`), `exams` (localStorage `aprende.examenes.v1`), the RPC `record_answers` (one transaction per batch). RLS is on with no policies, so only the server's secret key can read or write |
| Local stack config | `supabase/config.jsonc` | Only Postgres + REST enabled, to save memory |
| Server client | `src/server/supabase.ts` | `server-only`, secret key, never shipped to the browser |
| Local vs cloud switch | `src/lib/supabase-target.ts`, `.env.example` | `SUPABASE_TARGET=local\|cloud` in `.env.local`. Unit-tested |
| Env sync | `scripts/sync-local-env.mjs` | Run by `npm run db:start`. Writes the local URL and key into `.env.local` |
| Profiles | `src/server/profiles.ts`, `session.ts`, `actions.ts` | List, create (zod: 1-30 chars), select (httpOnly cookie `aprende_profile`), leave |
| Profile UI | `src/app/perfiles/`, `src/components/ProfilePicker.tsx`, `ProfileBar.tsx` | Tap a name, or ➕ and type a name. Redirects home while profiles are off |
| Routing guard | `src/proxy.ts`, `src/app/(app)/layout.tsx` | No-ops while profiles are off |
| Hand-written DB types | `src/server/database.types.ts` | Replace with generated ones (`npm run db:types`) |
| npm scripts | `package.json` | `docker:start/stop`, `db:start/stop/reset/status/types`, `db:push:cloud` |
| E2E | `e2e/profiles.spec.ts`, `e2e/db.ts` | Skipped while profiles are off. Guarded so it only ever writes to a localhost database |

Decisions already made with the user:
- **Local Supabase in Docker for dev and tests**; the one free cloud project is for production. Switch dev to the cloud with one line: `SUPABASE_TARGET=cloud`.
- **Docker Engine inside WSL, started by hand** (`npm run docker:start`). It does not start with WSL. Install steps are below.
- **Profiles have no password** for now. Parent accounts (backlog U2) come later.

## The seam: progress storage

The app reads and writes progress only through two interfaces in `src/state/` (`ProgressStore`: per-item totals, and `HistoryStore`: dated answer log and saved exams). Today both are backed by `localStorage`. Adding Supabase means adding a second implementation, not touching activities or screens.

Constraints that implementation must keep:
- **Synchronous reads.** Round picking (`pickRound`) reads `get(pid)` synchronously for every item. Load the profile's `item_progress` once when the app starts (Server Component → client store), then read from memory.
- **Writes don't block the child.** Update the in-memory store at once and queue the answer. Flush the queue with the `record_answers` RPC through a Server Action at the end of a round, on `visibilitychange`, and every N answers, retrying on failure. An answer must never be lost because a request failed or the tab closed.
- **Same validation rules** as `progress.js` / `history.js`: `missed ≤ seen`, dates `YYYY-MM-DD`, `src` is `p` or `e`, exams with `points ≤ max`. The DB has matching checks; validate in the Server Action too (zod).
- **Unfinished exam stays in memory only**, as today.

## Work to turn it on

### 1. Machine setup (once, needs the user's sudo)

Docker Engine in WSL. Docker's apt repo supports Ubuntu 26.04 (`resolute`).

```sh
sudo apt-get update && sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
sudo tee /etc/apt/sources.list.d/docker.sources >/dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Signed-By: /etc/apt/keyrings/docker.asc
EOF
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl disable --now docker.service docker.socket containerd.service   # on demand only
sudo usermod -aG docker $USER   # then `wsl --shutdown` from Windows and reopen
```

Then `npm run docker:start && npm run db:start`. The first start downloads the images.

### 2. Verify the parked code (S)
- `npm run db:types` and diff against the hand-written `database.types.ts`.
- Set `PROFILES_ENABLED = true`, run `npm run test:e2e` (profile create → home → reload; empty name rejected), then try it by hand.
- Check that `record_answers` grants work: the secret key can call it, the publishable key can't.

### 3. Supabase progress store (M)
- `src/server/progress.ts`: load a profile's `item_progress`; call `record_answers`.
- `src/server/history.ts`: events and exams for a profile, filtered by date on the server for Mis resultados.
- Server Actions `recordAnswers(rows)` and `saveExam(exam)`, zod-validated, reading the profile from the cookie (never from the client's payload).
- Client: a `ProgressStore` / `HistoryStore` implementation with the in-memory cache and flush queue described above, chosen when `PROFILES_ENABLED` is on.
- Mis resultados: fetch summaries on the server instead of reading the whole log in the browser.

### 3b. Data added since the schema was written (M)
The app now stores more than the first migration covers. A new migration must add:
- `answer_events.given` (text, nullable): the wrong option picked, for "Lo que confundes".
- `answer_events.exam_id` and `exams.client_id` (or a uuid the client generates): so deleting an exam removes its answers (`HistoryStore.deleteExam`).
- `doubts` (profile_id, day, topic, sub, pid): "No entendí", last 500 per profile is enough.
- `review_items` (profile_id, pid, box 1-4, due date): the Leitner boxes. `record_answers` should update them in the same transaction, as `ProgressStore.record` does.
- `missions` (profile_id, date nullable, topics text[]): "Mi examen", one row per profile.
- An RPC or action for deleting an exam with its answers, in one transaction.
- `usage_marks` (profile_id, at timestamptz, subject, act): "¿Cuándo uso Aprende?", one row per screen opened and per answer (`UsageStore`). `record_answers` can add the answers' marks in the same transaction.

`localStorage` keys to import (step 4) then also include `aprende.dudas.v1`, `aprende.repaso.v1`, `aprende.mision.v1` and `aprende.uso.v1`.

### 4. Moving existing progress (S–M, optional)
Data saved in `localStorage` (`aprende.v1`, `aprende.log.v1`, `aprende.examenes.v1`) can be offered for import on a profile's first visit: "¿Usar el progreso guardado en este dispositivo?". Validate with the same rules, send through `record_answers` and `saveExam`, then remove the keys.

### 5. Tests (M)
- **Integration** (Vitest, node, local Supabase only): `record_answers` increments atomically under concurrent batches and keeps `missed ≤ seen`; Server Actions reject bad input; date filters; deleting a profile cascades. Each test creates its own profile and deletes it.
- **E2E:** profile isolation (a second profile sees none of the first one's data); progress survives reload and shows in Mis resultados.
- Run the same suites as for `localStorage`, against the Supabase store.

### 6. Production (S)
- `npx supabase link --project-ref <ref>` and `npm run db:push:cloud`.
- Deploy target env: `SUPABASE_TARGET=cloud`, `SUPABASE_CLOUD_URL`, `SUPABASE_CLOUD_SECRET_KEY`.
- Free-tier projects pause after a week without traffic; note this for whoever uses the app.

### 7. Docs
Update README (Requirements → Private, Setup, Scripts), AGENTS.md and BACKLOG (U1-U4 become possible).

## Risks

- **No real privacy boundary** while profiles have no password: anyone with the URL can open any profile. Fine for a family; not for a school. Parent accounts (U2) with RLS per parent fix it.
- **Network dependence:** a dropped request must not lose answers (queue and retry), and the UI must not wait on the network between questions.
- **Memory on WSL** (~6.4 GB): the slimmed stack plus `next dev` plus Playwright fits; re-enabling Studio costs a few hundred MB more.
