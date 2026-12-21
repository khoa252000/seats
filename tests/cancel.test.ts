import { expect, test } from 'vitest';
import { cancelRegistration, getRegistration, signUp } from '@/server/registrations';
import { attendee, makeEvent, namesByStatus, race, startEvent } from './helpers';

async function signUpAll(eventId: string, names: string[]) {
  const tokens: Record<string, string> = {};
  for (const name of names) {
    tokens[name] = (await signUp(eventId, attendee(name))).cancelToken;
  }
  return (name: string) => tokens[name]!;
}

test('cancelling a confirmed seat promotes the first person waiting', async () => {
  const event = await makeEvent({ capacity: 2 });
  const tokenOf = await signUpAll(event.id, ['Ana', 'Ben', 'Cat', 'Dan']);

  await cancelRegistration(tokenOf('Ana'));

  expect(await namesByStatus(event.id)).toEqual({
    confirmed: ['Ben', 'Cat'],
    waitlisted: ['Dan'],
    cancelled: ['Ana'],
  });
});

test('the same link used many times at once promotes only one person', async () => {
  const event = await makeEvent({ capacity: 1 });
  const waiting = Array.from({ length: 10 }, (_, i) => `Waiting${i}`);
  const tokenOf = await signUpAll(event.id, ['Ana', ...waiting]);

  const { values: results, errors } = await race(
    Array.from({ length: 10 }, () => () => cancelRegistration(tokenOf('Ana'))),
  );

  expect(errors).toEqual([]);
  expect(results.filter((r) => !r.alreadyCancelled)).toHaveLength(1);
  expect(await namesByStatus(event.id)).toEqual({
    confirmed: ['Waiting0'],
    waitlisted: waiting.slice(1),
    cancelled: ['Ana'],
  });
});

test('confirmed people cancelling at once each hand over their seat, in queue order', async () => {
  const event = await makeEvent({ capacity: 3 });
  const tokenOf = await signUpAll(event.id, ['Ana', 'Ben', 'Cat', 'Dan', 'Eve', 'Fay', 'Gus']);

  const { errors } = await race(
    ['Ana', 'Ben', 'Cat'].map((name) => () => cancelRegistration(tokenOf(name))),
  );

  expect(errors).toEqual([]);
  expect(await namesByStatus(event.id)).toMatchObject({
    confirmed: ['Dan', 'Eve', 'Fay'],
    waitlisted: ['Gus'],
  });
});

test('leaving the waitlist promotes nobody and moves later people up', async () => {
  const event = await makeEvent({ capacity: 1 });
  const tokenOf = await signUpAll(event.id, ['Ana', 'Ben', 'Cat']);
  expect(await getRegistration(tokenOf('Cat'))).toMatchObject({ position: 2 });

  await cancelRegistration(tokenOf('Ben'));

  expect(await getRegistration(tokenOf('Ana'))).toMatchObject({ status: 'confirmed' });
  expect(await getRegistration(tokenOf('Cat'))).toMatchObject({
    status: 'waitlisted',
    position: 1,
  });
});

test('someone who cancels can sign up again, at the back of the queue', async () => {
  const event = await makeEvent({ capacity: 1 });
  const tokenOf = await signUpAll(event.id, ['Ana', 'Ben', 'Cat']);

  await cancelRegistration(tokenOf('Ana'));

  await expect(signUp(event.id, attendee('Ana'))).resolves.toMatchObject({
    status: 'waitlisted',
    position: 2,
  });
});

test('cancelling is refused once the event has started', async () => {
  const event = await makeEvent({ capacity: 1 });
  const tokenOf = await signUpAll(event.id, ['Ana', 'Ben']);
  await startEvent(event.id);

  await expect(cancelRegistration(tokenOf('Ana'))).rejects.toMatchObject({
    code: 'EVENT_STARTED',
  });
  expect(await namesByStatus(event.id)).toMatchObject({ confirmed: ['Ana'], waitlisted: ['Ben'] });
});

test('an unknown token is refused', async () => {
  await expect(cancelRegistration('not-a-real-token')).rejects.toMatchObject({
    code: 'NOT_FOUND',
  });
});
