import { db } from '@/server/db';

const HOUR = 60 * 60 * 1000;

export async function resetDatabase() {
  await db().event.deleteMany(); // cascades to registrations
}

/**
 * Runs the calls truly in parallel. The pool's connections are opened first: otherwise each call
 * waits for its own connection, they start one after another, and a race test passes even with
 * the locking removed. All calls finish before this returns, so none leaks into the next test.
 */
export async function race<T>(calls: (() => Promise<T>)[]) {
  await Promise.all(calls.map(() => db().$queryRaw`select 1 from pg_sleep(0.1)`));
  const settled = await Promise.allSettled(calls.map((call) => call()));
  return {
    values: settled.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : [])),
    errors: settled.flatMap((r) => (r.status === 'rejected' ? [r.reason] : [])),
  };
}

export async function makeEvent({ capacity = 1, startsInHours = 24 } = {}) {
  return db().event.create({
    data: { title: 'Test event', capacity, startsAt: new Date(Date.now() + startsInHours * HOUR) },
  });
}

/** Moves an event into the past, for rules that apply once it has started. */
export async function startEvent(id: string) {
  await db().event.update({ where: { id }, data: { startsAt: new Date(Date.now() - HOUR) } });
}

/** Names per status in queue order, read straight from the table. */
export async function namesByStatus(eventId: string) {
  const rows = await db().registration.findMany({ where: { eventId }, orderBy: { seq: 'asc' } });
  const names = (status: string) => rows.filter((r) => r.status === status).map((r) => r.name);
  return {
    confirmed: names('confirmed'),
    waitlisted: names('waitlisted'),
    cancelled: names('cancelled'),
  };
}

export function attendee(name: string) {
  return { name, email: `${name.toLowerCase()}@example.com` };
}
