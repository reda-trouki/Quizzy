# Quizzy

Create quizzes, share them with a link or a 6-character code, play with speed and streak bonuses, earn XP and badges, and climb the leaderboard.

## Stack

- **Next.js 16** (App Router, server components, server actions), **React 19**, **TypeScript**
- **Tailwind CSS v4** with shadcn/ui-style components on **Radix** (`src/components/ui`)
- **SQLite via libSQL + Drizzle ORM** (a local file by default; works unchanged with Turso)
- **Zod** validation, **Vitest** unit tests, **ESLint**

One Next.js app is enough: route handlers and server actions are the backend, so there is no Turborepo. A monorepo becomes worthwhile when live host-driven rooms need a separate realtime server (see Roadmap).

## Getting started

```bash
npm install
cp .env.example .env     # optional, defaults work locally
npm run db:setup         # migrate + seed demo data (once)
npm run dev              # http://localhost:3000 (applies pending migrations first)
```

Demo login: `maya@demo.quizzy` / `quizzy123`. Sample codes: `SOLAR7`, `CAPIT4`, `MOVIE9`, `FOOD55`, `CODE88`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Develop, build, serve |
| `npm run lint` / `typecheck` / `test` | Quality checks |
| `npm run db:generate` | Create a migration after editing `schema.ts` |
| `npm run db:migrate` / `db:seed` / `db:setup` | Apply migrations, seed, or both |

## Structure

```
src/app                  routes (thin: fetch data, compose features)
src/components/ui        shadcn-style primitives
src/components/{brand,layout,shared}
src/features/<name>/     actions, queries, schemas, components per feature
src/lib/game             pure scoring, levels, streaks, badges (unit-tested)
src/server/{db,auth,lib} database, sessions, rate limiting
```

## Design decisions

- **Server-authoritative play.** Questions sent to the browser never include answers. The server times each answer, scores it, and enforces the time limit (plus 1.5 s grace), so scores can't be faked.
- **Scoring.** Base points + speed bonus (up to 50%) + streak bonus (10 per consecutive correct answer, capped at 5). XP, levels (`50·L·(L-1)`), UTC daily streaks and six badges are pure functions in `src/lib/game`.
- **Auth.** Email + password (bcrypt, cost 12). Sessions are random tokens stored as SHA-256 hashes, sent in an httpOnly, SameSite=Lax cookie for 30 days. Server actions get Next's built-in origin check. Login and sign-up are rate limited.
- **Privacy.** Players can hide themselves from all leaderboards. Drafts are visible only to their author.
- **Accessibility.** Skip link, labelled fields with linked errors, visible focus, answer letters (not colour alone), 1–4 keyboard shortcuts while playing, reduced-motion support.

## Known limitations

- Reloading mid-round abandons that round (it is not resumed).
- Editing a published quiz replaces its questions and resets its answer history.
- The rate limiter is in memory, so it is per server instance. Use a shared store (Redis) when scaling out.
- Guests can play and appear on a quiz's board but don't earn XP or badges.
- No email verification or password reset yet.

## Roadmap

Live host-driven rooms with a lobby (needs a websocket service, which is the natural point to adopt Turborepo), image questions, quiz ratings and bookmarks, friends, social login, dark mode.
