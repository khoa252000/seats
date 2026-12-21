import { db } from './db';
import { EventNotFound } from './errors';
import { eventIdSchema } from './validation';

export async function createEvent(input: { title: string; startsAt: Date; capacity: number }) {
  return db().event.create({ data: input, select: { id: true } });
}

/** Soonest first. `isPast` events are for the archive section of the home page. */
export async function listEvents() {
  const events = await db().event.findMany({
    select: {
      id: true,
      title: true,
      startsAt: true,
      capacity: true,
      _count: { select: { registrations: { where: { status: 'confirmed' } } } },
    },
    orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
  });

  const now = new Date();
  return events.map(({ _count, ...event }) => ({
    ...event,
    seatsLeft: event.capacity - _count.registrations,
    hasStarted: event.startsAt <= now,
  }));
}

/** Everything the public event page shows. Names only: emails must not leave the server. */
export async function getPublicEvent(id: string) {
  // A malformed id is just an unknown event; Postgres would raise a cast error.
  if (!eventIdSchema.safeParse(id).success) throw new EventNotFound();

  const event = await db().event.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      startsAt: true,
      capacity: true,
      registrations: {
        where: { status: { not: 'cancelled' } },
        select: { name: true, status: true },
        orderBy: { seq: 'asc' },
      },
    },
  });
  if (!event) throw new EventNotFound();

  const { registrations, ...details } = event;
  const namesOf = (status: 'confirmed' | 'waitlisted') =>
    registrations.filter((r) => r.status === status).map((r) => r.name);

  const attendees = namesOf('confirmed');
  return {
    ...details,
    seatsLeft: event.capacity - attendees.length,
    hasStarted: event.startsAt <= new Date(),
    attendees,
    waitlist: namesOf('waitlisted'),
  };
}
