import { Prisma } from '@/generated/prisma/client';
import { createCancelToken, hashCancelToken } from './cancel-token';
import { db } from './db';
import { AlreadySignedUp, EventNotFound, EventStarted, RegistrationNotFound } from './errors';
import { eventIdSchema } from './validation';

type Tx = Prisma.TransactionClient;

export type SignUpResult = { cancelToken: string } & (
  { status: 'confirmed' } | { status: 'waitlisted'; position: number }
);

export async function signUp(
  eventId: string,
  person: { name: string; email: string },
): Promise<SignUpResult> {
  if (!eventIdSchema.safeParse(eventId).success) throw new EventNotFound();
  const { token, hash } = createCancelToken();

  try {
    return await db().$transaction(async (tx) => {
      const event = await lockOpenEvent(tx, eventId);

      const confirmed = await tx.registration.count({ where: { eventId, status: 'confirmed' } });
      const status = confirmed < event.capacity ? 'confirmed' : 'waitlisted';
      const { seq } = await tx.registration.create({
        data: { eventId, ...person, status, cancelTokenHash: hash },
        select: { seq: true },
      });

      return status === 'confirmed'
        ? { status, cancelToken: token }
        : { status, cancelToken: token, position: await waitlistPosition(tx, eventId, seq) };
    });
  } catch (error) {
    // The partial unique index on (event, lower(email)) decides, not a check beforehand.
    // Caught out here because Postgres refuses further queries in a failed transaction.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new AlreadySignedUp();
    }
    throw error;
  }
}

/** Frees the spot and, if it was a confirmed seat, gives it to the first person waiting. */
export async function cancelRegistration(token: string) {
  const cancelTokenHash = hashCancelToken(token);
  const found = await db().registration.findUnique({
    where: { cancelTokenHash },
    select: { id: true, eventId: true },
  });
  if (!found) throw new RegistrationNotFound();
  const { id, eventId } = found;

  return db().$transaction(async (tx) => {
    const event = await lockEvent(tx, eventId);

    // Read again under the lock: a parallel cancel or promotion may have changed the status.
    const { status } = await tx.registration.findUniqueOrThrow({
      where: { id },
      select: { status: true },
    });
    if (status === 'cancelled') return { eventId, alreadyCancelled: true };
    assertNotStarted(event);

    const now = new Date();
    await tx.registration.update({
      where: { id },
      data: { status: 'cancelled', cancelledAt: now },
    });

    if (status === 'confirmed') {
      const next = await tx.registration.findFirst({
        where: { eventId, status: 'waitlisted' },
        orderBy: { seq: 'asc' },
        select: { id: true },
      });
      if (next) {
        await tx.registration.update({
          where: { id: next.id },
          data: { status: 'confirmed', promotedAt: now },
        });
      }
    }
    return { eventId, alreadyCancelled: false };
  });
}

/** What the holder of a cancel link may see: their own sign-up and where it stands now. */
export async function getRegistration(token: string) {
  // One snapshot for both reads, or a promotion in between would give "waitlisted, position 0".
  return db().$transaction(
    async (tx) => {
      const registration = await tx.registration.findUnique({
        where: { cancelTokenHash: hashCancelToken(token) },
        select: {
          seq: true,
          name: true,
          status: true,
          event: { select: { id: true, title: true, startsAt: true } },
        },
      });
      if (!registration) throw new RegistrationNotFound();

      const { seq, event, name, status } = registration;
      return {
        name,
        status,
        event: { ...event, hasStarted: event.startsAt <= new Date() },
        position: status === 'waitlisted' ? await waitlistPosition(tx, event.id, seq) : null,
      };
    },
    { isolationLevel: 'RepeatableRead' },
  );
}

/**
 * Every write to an event's registrations takes this row lock first, so they run one at a
 * time per event and the counts read after it cannot go stale before the write.
 */
async function lockEvent(tx: Tx, eventId: string) {
  const [event] = await tx.$queryRaw<{ capacity: number; startsAt: Date }[]>`
    select capacity, starts_at as "startsAt" from events where id = ${eventId}::uuid for update`;
  if (!event) throw new EventNotFound();
  return event;
}

async function lockOpenEvent(tx: Tx, eventId: string) {
  const event = await lockEvent(tx, eventId);
  assertNotStarted(event);
  return event;
}

function assertNotStarted(event: { startsAt: Date }) {
  if (event.startsAt <= new Date()) throw new EventStarted();
}

/** Computed on read, so nobody's stored position has to change when someone leaves. */
function waitlistPosition(client: Tx, eventId: string, seq: bigint) {
  return client.registration.count({
    where: { eventId, status: 'waitlisted', seq: { lte: seq } },
  });
}
