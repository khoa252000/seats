import 'dotenv/config';
import { db } from '../src/server/db';
import { signUp } from '../src/server/registrations';

const DAY = 24 * 60 * 60 * 1000;

const events = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    title: 'Intro to TypeScript workshop',
    capacity: 10,
    startsInDays: 14,
    people: ['Ana', 'Ben', 'Chi'],
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    title: 'Friday dinner (full, with a waitlist)',
    capacity: 3,
    startsInDays: 7,
    people: ['Dan', 'Eve', 'Finn', 'Gia', 'Hugo'],
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    title: 'Last month’s meetup',
    capacity: 5,
    startsInDays: -30,
    people: ['Ivy', 'Jon'],
  },
];

for (const { id, title, capacity, startsInDays, people } of events) {
  // Fixed ids make this safe to run on every start: an event that exists is left alone.
  if (await db().event.findUnique({ where: { id } })) continue;

  // People sign up through the real use case, which needs an event that is still open.
  await db().event.create({
    data: { id, title, capacity, startsAt: new Date(Date.now() + DAY) },
  });
  for (const name of people) {
    await signUp(id, { name, email: `${name.toLowerCase()}@example.com` });
  }
  await db().event.update({
    where: { id },
    data: { startsAt: new Date(Date.now() + startsInDays * DAY) },
  });
  console.log(`Seeded "${title}"`);
}

await db().$disconnect();
