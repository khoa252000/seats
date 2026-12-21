# Seats

Take-home for MOVIQ CONNECT: a small event sign-up app with capacity, a waitlist and
automatic promotion on cancel. The brief caps the work at **3 hours**. Judged on judgement,
correctness and quality, not feature count. Small, working, well-explained beats big.

## Stack (pinned, see `.claude/skills/seats-domain/stack.md` for why)
- Node.js 26 LTS, TypeScript strict, npm
- Next.js 16.5.x (>= 16.5.2, December 2026 security release), App Router, React 19, Tailwind 4
- PostgreSQL 18 in Docker, Prisma ORM **7** (always `prisma@7`; `prisma@latest` is the v8 RC)
- Zod 4 for input validation, Vitest for tests against a real Postgres

## Commands
- `docker compose up` - whole app + db + migrations + seed (the one command reviewers run)
- `npm run dev` - app only, needs `docker compose up db`
- `npm run typecheck` / `npm run lint` / `npm test`
- `npm run db:migrate` (dev) / `npm run db:seed`

## Layout
- `src/server/` - domain logic. All writes go through here, inside a transaction.
- `src/app/` - pages and Server Actions. Thin: validate with Zod, call `src/server`, map errors.
- `prisma/` - schema, migrations (hand-edited SQL where Prisma can't express it), seed
- `tests/` - integration tests on a real database. No mocking the database.
- `docs/ai-log.md` - the few AI-usage moments worth telling in the README. The user picks them.

## Invariants (never break; tests guard each one)
1. Confirmed count for an event never exceeds its capacity, under any concurrency.
2. Waitlist is first come, first served, by an insert sequence, not by timestamp.
3. Cancel + promote is one transaction. Cancelling twice promotes at most one person.
4. One active sign-up per (event, lower(email)), enforced by a partial unique index.
5. Cancelling needs the secret cancel token. Only its SHA-256 hash is stored.
6. Attendee emails are never sent to the browser. Public lists show names only.
7. Every write transaction locks the event row first (`SELECT ... FOR UPDATE`). Same lock
   order everywhere means no deadlocks.

Details, schema and the locking pattern: skill `seats-domain`.

## Working rules
- Write the failing test for an invariant before the code that keeps it.
- Keep changes small enough to review in one read. One concern per commit, Conventional Commits.
- Run `npm run typecheck && npm test` before saying a task is done. Report real output.
- Record assumptions in README "Assumptions" the moment you make them.
- Out of scope unless the user says so: auth for organizers, real email, editing events,
  i18n. Note them under "Not done" instead.
- Commits follow Conventional Commits (`type(scope): summary`, imperative, <= 72 chars,
  body says why). Run the `git-reviewer` agent before committing.
- Review agents only read and report. They never edit files or change git state.
- Never push, force anything, or rewrite history. The user pushes.
- Never edit `PART1.md`: only the user does. Suggest changes in chat.
- `docs/ai-log.md`: only moments that mattered (skill `ai-log`), only what really happened,
  and only after the user agrees. Everything else goes unlogged.
