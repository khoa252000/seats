# Testing setup

- Tests run against a real Postgres: `DATABASE_URL` points at a `seats_test` database in the
  compose `db` service. `globalSetup` runs `prisma migrate deploy` once.
- Each test file truncates `registrations, events` in `beforeEach` (`truncate ... cascade`).
- Vitest runs test files one at a time (`fileParallelism: false`) because they share one database.

## Concurrency tests must be able to fail
A concurrency test that runs on one connection proves nothing: the calls queue up and never
race. Before trusting a green run:
1. The Prisma pool must allow at least as many connections as parallel calls
   (`connection_limit` in the URL, or the adapter's pool size).
2. Fire the calls with `Promise.allSettled`, not a loop with `await`.
3. Prove the test can fail: temporarily remove `for update`, run it, watch it go red,
   put it back. Note that check in `docs/ai-log.md` if it happened.

## The tests and why
| Test | Guards |
|---|---|
| 20 parallel sign-ups, capacity 5 -> exactly 5 confirmed, 15 waitlisted, positions 1..15 | Invariant 1 and 2 |
| Cancel a confirmed seat -> the lowest `seq` waitlisted is promoted | Invariant 2 and 3 |
| Same token cancelled twice in parallel -> exactly one promotion | Invariant 3 |
| `A@x.com` then `a@x.com`, also in parallel -> one succeeds, one gets AlreadySignedUp | Invariant 4 |
| Cancel from the waitlist -> no promotion, positions behind shift up | State table |
| Sign-up or cancel after `starts_at` -> rejected | State table |
| Public event data contains no email field | Invariant 6 |
