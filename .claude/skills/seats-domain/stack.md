# Stack review (December 2026)

Checked against current releases on 2026-12-21. Chosen for: the 3-hour limit, the author's
strongest tools, and what MOVIQ's job post lists (Node.js/TypeScript, PostgreSQL,
Next.js/React + Tailwind).

| Layer | Choice | Why | Rejected |
|---|---|---|---|
| Runtime | Node.js 26 LTS | Active LTS since October 2026. Node 24 left active support on 2026-10-20. | Bun/Deno: fine, but nothing gained here and more to explain. |
| Framework | Next.js 16.5.x, at least 16.5.2 | One app for UI and server logic, matches the JD. 16.5.2 is the December 15 security release. | NestJS API + Vite SPA: cleaner layering, but two apps eat the 3 hours. |
| Mutations | Server Actions calling `src/server` | No hand-written API layer to keep in sync; the domain layer stays testable without HTTP. | REST Route Handlers: worth adding only if time is left (an API is a fair "extra feature"). |
| Database | PostgreSQL 18 (Docker `postgres:18-alpine`) | Row locks, partial unique indexes, identity columns. PG 19 came out 2026-11-19; a .0 release brings nothing this app needs. | SQLite: no real row locking, so the concurrency story would be fake. MongoDB: no benefit for this relational data. |
| Data access | Prisma ORM 7 + `$queryRaw` for the lock | Author's daily tool, so every line can be defended in the interview. Prisma 7 has no Rust engine. | Prisma 8: still a release candidate. Drizzle: native `.for('update')` is nice, but v1 is also an RC and the stable 0.45 line is older. |
| Validation | Zod 4 | Same schema for the form and the server. | |
| UI | Tailwind 4, plain server components | Fast, no component library to learn. | shadcn/ui: fine but adds files that don't show judgement. |
| Tests | Vitest + real Postgres | Concurrency bugs only appear on a real database. | Mocked Prisma: would pass while the real app oversells. |
| E2E | One Playwright smoke test, only if time allows | Proves the happy path runs in a browser. | Full E2E suite: not worth the time budget. |

## Version traps
- `npx prisma@latest` installs the Prisma 8 RC. Use the local `npx prisma` or `prisma@7`.
- Next.js below 16.5.2 has published high-severity advisories. Pin `next@^16.5.2`.
- In the Docker image, run `prisma migrate deploy` then the seed before `next start`.
