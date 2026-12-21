---
name: seats-domain
description: Domain model, database schema, transaction and locking pattern, and assumptions for the Seats app (events, sign-ups, waitlist, cancel and promote). Use when writing or reviewing anything in src/server, prisma/, or tests, or when a question touches capacity, waitlist order, cancellation or concurrency.
paths:
  - "src/server/**"
  - "prisma/**"
  - "tests/**"
---

# Seats domain

## States
A registration is `confirmed`, `waitlisted` or `cancelled`.

| From | Event | To | Side effect |
|---|---|---|---|
| (new) | sign up, seats left | confirmed | |
| (new) | sign up, full | waitlisted | position shown |
| confirmed | cancel | cancelled | promote first waitlisted, if any |
| waitlisted | cancel | cancelled | positions behind shift up |
| cancelled | cancel | cancelled | no-op, idempotent, nothing promoted |

Anything else is rejected. Sign-up and cancel both close at `starts_at`: promoting someone
into an event that has already begun helps nobody.

## Schema (PostgreSQL)
```sql
create table events (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (length(title) between 1 and 200),
  starts_at   timestamptz not null,
  capacity    int not null check (capacity between 1 and 10000),
  created_at  timestamptz not null default now()
);

create type registration_status as enum ('confirmed', 'waitlisted', 'cancelled');

create table registrations (
  id                uuid primary key default gen_random_uuid(),
  seq               bigint generated always as identity,   -- FCFS order, never a timestamp
  event_id          uuid not null references events(id) on delete cascade,
  name              text not null check (length(name) between 1 and 100),
  email             text not null,                        -- stored as typed, compared lower()
  status            registration_status not null,
  cancel_token_hash text not null unique,                 -- sha256 hex of the token
  created_at        timestamptz not null default now(),
  promoted_at       timestamptz,
  cancelled_at      timestamptz
);

-- Invariant 4: one active sign-up per event and email. Prisma cannot express this
-- partial expression index: add it by hand in the migration (migrate dev --create-only).
create unique index registrations_active_email
  on registrations (event_id, lower(email))
  where status <> 'cancelled';

create index registrations_queue on registrations (event_id, status, seq);
```

## Write pattern (every mutating use case)
```ts
await prisma.$transaction(async (tx) => {
  // 1. Lock the event row first. Always first, in every use case (no deadlocks).
  const [event] = await tx.$queryRaw<EventRow[]>`
    select id, capacity, starts_at from events where id = ${eventId}::uuid for update`;
  if (!event) throw new NotFound();
  // 2. Read counts / queue under the lock. 3. Write. 4. Return a plain result object.
});
```
- Sign up: lock event, reject if started, count confirmed, insert confirmed or waitlisted.
  Catch unique violation `P2002` / SQLSTATE `23505` -> `AlreadySignedUp` (409). Catch it
  outside the transaction: after the error Postgres refuses more queries inside it.
- Cancel: hash the token, find the registration, lock its event, re-read the registration
  under the lock. Already cancelled -> return no-op. Event started -> reject. Was confirmed -> mark cancelled, then
  promote `min(seq)` among waitlisted in the same transaction.
- Waitlist position = `count(*) where event_id = mine.event_id and status = 'waitlisted' and seq <= mine.seq`, computed on read.

### Why row lock, not the alternatives
- `SERIALIZABLE` + retry also works but needs a retry loop around every write and makes
  failures harder to explain. The event row lock is simple and the contention is per event.
- A conditional `update ... where confirmed < capacity` counter column duplicates state
  that can drift from the rows. Counting under the lock keeps one source of truth.
- Advisory locks work too, but `FOR UPDATE` on a real row is easier to read and review.

## Tokens
`crypto.randomBytes(32).toString('base64url')`, shown once after sign-up as a link
`/cancel/<token>`. Store `sha256(token)` hex. Compare by looking up the hash, so no timing
issue on comparison. Cancel is a POST (Server Action) from that page, never a GET side effect.

## Error mapping
Domain errors are classes in `src/server/errors.ts`. Server Actions map them to a typed
result `{ ok: false, code, message }`. No raw database errors reach the client.

## Tests that matter (see `testing.md`)
Concurrency for the last seat, promotion order, double cancel, duplicate email
(case-insensitive and concurrent), cancel from the waitlist, sign-up or cancel after start.

## Assumptions to keep in the README
One active sign-up per email per event, case-insensitive. Times stored in UTC, shown in the
viewer's local time. FCFS waitlist. Cancel from waitlist allowed. Sign-up and cancel close when the event starts. No organizer accounts,
no real email (the cancel link is shown on screen), capacity fixed after creation.

More: [stack.md](stack.md) for technology choices, [testing.md](testing.md) for test setup.
