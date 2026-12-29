# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**This repository is retired.** The apps moved to `sudharsanan54/namma-trichy`, `sudharsanan54/pulse` and `sudharsanan54/velora` on 29 December 2026. Make changes there, not here, unless the user says otherwise.

## Layout

Three independent Next.js 16 apps (TypeScript, Tailwind 4, npm): `pulse`, `velora`, `namma-trichy`. There is no root package or workspace; run every command inside an app folder. Don't scaffold anything at the root.

Each app's README covers setup, modes and limits. `BUILD_STATUS.md` lists what is untested; update it when that changes. Skills in `.claude/skills` cover the recurring jobs; keep them and the root README in step with the code.

Some skills are third-party copies, listed in `.claude/skills/THIRD_PARTY.md`. Where one conflicts with this file, a project skill or an app's existing design, the project wins. In particular:

- Keep each app's current look, sentence-case headings and Velora's test-mode-only rule unless the user asks for a change.
- Pulse uses hand-written migrations; follow `change-pulse-database`.
- Don't post feedback, issues or project details to a skill's maintainers unless the user asks.

## Commands

```sh
npm install
npm run dev
npm run build
npm run lint
npm run typecheck                 # generates route types first
npm test
npx vitest run -t "part of name"  # one test
npm run test:rls                  # pulse only; needs Postgres server binaries
```

## Architecture

- **pulse:** components talk to the `Backend` interface in `src/lib/types.ts`, implemented by `supabase-backend.ts` (live) and `demo-backend.ts` (no env vars). Change both together. Location must stay off by default. `location-sharer.ts` and the RLS policies in `supabase/migrations` enforce that, so run `test:rls` after touching SQL.
- **velora:** prices and products live in `src/lib/catalogue.ts`; the server never trusts a price from the browser. `orders.ts` holds all order and stock changes (SQLite through `@libsql/client`: a file locally, hosted Turso online; each change is one statement or one batch). Only a signed webhook may mark an order paid.
- **namma-trichy:** content is typed data in `src/data`. Every claim needs English, Tamil, a source that was actually read, and a certainty. Never add a fact or coordinate from memory. Drawings are in `src/components/art.tsx`; looping motion belongs in `src/app/motion.css`, where reduced motion and the pause button stop it.

MapLibre 6 loads its worker from `public/maplibre`, copied there by each app's `postinstall`. Its CSS forces `position: relative` on the map container, so size the map from a wrapper element.

## Undecided

Ask the user when a task depends on this, then record the decision here.

Nothing at the moment.

## Hosting

These are the old projects; each new repository records its current one. Each is its own project with its folder as the root, deployed from `main`:

- `namma-trichy`: project `three-websites`, https://three-websites.vercel.app
- `pulse`: project `trichy-pulse`, https://trichy-pulse.vercel.app, in demo mode until its Supabase variables are set
- `velora`: project `velora-watches`, https://velora-watches.vercel.app, can't take orders until a Turso database is connected
