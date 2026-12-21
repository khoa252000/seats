import { expect, test } from 'vitest';
import { getPublicEvent } from '@/server/events';
import { signUp } from '@/server/registrations';
import { attendee, makeEvent, namesByStatus, race, startEvent } from './helpers';

test('20 people race for 5 seats: exactly 5 get in and the rest queue 1 to 15', async () => {
  const event = await makeEvent({ capacity: 5 });

  const { values: results, errors } = await race(
    Array.from({ length: 20 }, (_, i) => () => signUp(event.id, attendee(`Person${i}`))),
  );

  expect(errors).toEqual([]);
  expect(results.filter((r) => r.status === 'confirmed')).toHaveLength(5);
  const positions = results.flatMap((r) => (r.status === 'waitlisted' ? [r.position] : []));
  expect(positions.sort((a, b) => a - b)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));

  // The answers given to people must match what was stored.
  const stored = await namesByStatus(event.id);
  expect(stored.confirmed).toHaveLength(5);
  expect(stored.waitlisted).toHaveLength(15);
});

test('one email can hold one active sign-up per event, whatever its case', async () => {
  const event = await makeEvent({ capacity: 5 });
  await signUp(event.id, { name: 'Ana', email: 'Ana@Example.com' });

  await expect(signUp(event.id, { name: 'Ana', email: 'ana@example.com' })).rejects.toMatchObject({
    code: 'ALREADY_SIGNED_UP',
  });

  const otherEvent = await makeEvent();
  await expect(
    signUp(otherEvent.id, { name: 'Ana', email: 'ana@example.com' }),
  ).resolves.toMatchObject({ status: 'confirmed' });
});

test('the same email submitted twice at once gets one sign-up', async () => {
  const event = await makeEvent({ capacity: 5 });

  const { values, errors } = await race([
    () => signUp(event.id, { name: 'Ana', email: 'Ana@example.com' }),
    () => signUp(event.id, { name: 'Ana', email: 'ana@example.com' }),
  ]);

  expect(values).toHaveLength(1);
  expect(errors).toMatchObject([{ code: 'ALREADY_SIGNED_UP' }]);
  expect((await namesByStatus(event.id)).confirmed).toEqual(['Ana']);
});

test('sign-up is refused once the event has started', async () => {
  const event = await makeEvent({ capacity: 5 });
  await startEvent(event.id);

  await expect(signUp(event.id, attendee('Late'))).rejects.toMatchObject({
    code: 'EVENT_STARTED',
  });
});

test('the public event carries names but no emails or tokens', async () => {
  const event = await makeEvent({ capacity: 1 });
  const first = await signUp(event.id, attendee('Ana'));
  await signUp(event.id, attendee('Ben'));

  const publicEvent = await getPublicEvent(event.id);

  expect(publicEvent).toMatchObject({ seatsLeft: 0, attendees: ['Ana'], waitlist: ['Ben'] });
  const sent = JSON.stringify(publicEvent);
  expect(sent).not.toMatch(/email|@|token/i);
  expect(sent).not.toContain(first.cancelToken);
});
