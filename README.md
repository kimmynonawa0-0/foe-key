# foe-key

A private little home for two — rooms to share across the distance.
Built as an installable PWA (iOS + Android) for one long-distance couple.

> **Status:** Day 0 foundation — scaffold, design tokens, PWA shell, test tooling,
> Supabase client, and the initial database migration. Pairing, presence, and the
> Photobooth / Walkie rooms come next.

## Stack

| Layer    | Choice                                                                  |
| -------- | ----------------------------------------------------------------------- |
| Frontend | React 19 + Vite 8 + TypeScript (strict), Tailwind CSS v4, framer-motion |
| PWA      | vite-plugin-pwa (manifest, service worker, offline shell)               |
| Backend  | Supabase — Auth, Postgres + row level security, Realtime, Storage       |
| Tests    | Vitest + Testing Library (unit), Playwright (e2e)                       |
| Quality  | Oxlint + Prettier, Conventional Commits                                 |
| Hosting  | Vercel (SPA rewrites via `vercel.json`)                                 |

## Getting started

Requires Node 22+ (built on 26) and npm.

```powershell
npm install
Copy-Item .env.example .env.local   # then fill in your Supabase credentials
npm run dev
```

## Scripts

| Command                           | What it does                                       |
| --------------------------------- | -------------------------------------------------- |
| `npm run dev`                     | Local dev server with hot reload                   |
| `npm run build`                   | Type-check (`tsc -b`) + production build           |
| `npm run preview`                 | Serve the production build locally                 |
| `npm run lint`                    | Oxlint                                             |
| `npm run format` / `format:check` | Prettier write / check                             |
| `npm test`                        | Unit tests (Vitest)                                |
| `npm run test:e2e`                | Playwright e2e (run `npx playwright install` once) |

## Supabase setup

1. Create a project at <https://supabase.com/dashboard>.
2. Open the SQL editor and run every file in `supabase/migrations/` in order
   (`0001_init.sql`, then `0002_space_creator_membership.sql`). This creates
   `profiles`, `spaces`, `space_members`, the `join_space()` invite flow, the
   creator-membership trigger, and row level security so only the two members
   of a space can read its data.
3. Copy **Project Settings → API** values into `.env.local`:

   ```
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon-public-key>
   ```

`.env.local` is git-ignored. Never commit real keys; the service-role key
must never reach the frontend.

## Deploying

Import the repo on Vercel — `vercel.json` already handles the SPA rewrites.
Add the same `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` environment
variables for preview and production. HTTPS is required for the PWA
install flow, camera, and microphone.

## Roadmap

- [x] Auth + pairing by invite code + presence (Day 1)
- [ ] Editable profile, dates, and meetup countdown (Day 2 polish)
- [ ] Photobooth room: upload & decorate, then synced live capture (Days 3–5)
- [ ] Walkie room: voice notes, time capsules, daily prompt (Days 6–7)
- [ ] Shared wall, heartbeat ping (Day 8)
- [ ] Stretch: live push-to-talk over WebRTC, web push notifications

## Commit convention

Conventional Commits — `type(scope): imperative summary`, lowercase, ≤ 72 chars.
Scopes: `setup`, `styles`, `pwa`, `supabase`, `db`, `deploy`, `auth`, `pairing`,
`ui`, `photobooth`, `walkie`, `wall`, `push`. Every commit passes
`lint` + `build` + `test`.
