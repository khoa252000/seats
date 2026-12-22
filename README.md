# Seats

A small event sign-up app. Events have limited seats. When an event is full, new sign-ups join a
waitlist, and when someone cancels, the first person waiting gets the seat automatically.

Next.js 16 (App Router, Server Actions), TypeScript, PostgreSQL 18, Prisma 7, Tailwind 4.

Answers to the written questions: [PART1.md](PART1.md)

## Setup and run

You need Docker. Nothing else, and no `.env` file.

```sh
docker compose up --build
```

Open http://localhost:3000. This starts Postgres, applies the migrations, adds sample data and
starts the app. The sample data has one event with room, one full event with a waitlist and one
past event. Seeding runs on every start but only adds events that are missing.

If port 3000 or 5433 is taken, set `APP_PORT` or `DB_PORT`. To remove everything, including the
data: `docker compose down -v`.

### Development and tests

Needs Node.js 26.

```sh
npm install
cp .env.example .env
docker compose up -d db
npm run db:deploy && npm run db:seed
npm run dev
```

| Command | What it does |
|---|---|
| `npm test` | Integration tests on a real Postgres. Needs the `db` container. Uses its own `seats_test` database. |
| `npm run test:smoke` | Posts the forms without JavaScript to the running app from `docker compose up`. |
| `npm run typecheck`, `npm run lint` | Static checks |

If you changed `DB_PORT`, use the same port in `DATABASE_URL` in `.env`, and set `TEST_DATABASE_URL`
for `npm test` (default `postgresql://seats:seats@localhost:5433/seats_test`). If you changed
`APP_PORT`, set `BASE_URL` for the smoke test.

## Try it

1. Create an event with capacity 1.
2. Sign up twice with different emails. The second person is number 1 on the waitlist. Keep both
   private links.
3. Open the first link, press **Cancel my spot…**, then **Yes, cancel my spot**. Reload the second
   link: that person now has the seat.

## Assumptions

- **One active sign-up per email per event**, ignoring upper and lower case. After cancelling, the
  same email can sign up again, at the back of the queue.
- **The waitlist is first come, first served.** Someone promoted gets the seat at once and does not
  have to accept it.
- **People can leave the waitlist** as well as give up a confirmed seat. Those behind move up.
- **Sign-up and cancelling close when the event starts.** Promoting someone into an event that has
  already begun helps nobody.
- **No accounts.** Anyone can create an event. A private link, shown after sign-up, proves that a
  spot is yours.
- **No email is sent.** The private page shows the current status, so that is where a person sees
  that they were promoted. A lost link cannot be recovered.
- **Attendee names are public, emails are not.** The form says so next to each field.
- **Capacity is 1 to 10,000** and cannot be changed after the event is created.
- **Times are stored in UTC** and shown in the viewer's own time zone. An event must start in the
  future when it is created.

## Key decisions and trade-offs

**A row lock keeps the seat count right.** Counting the taken seats and then adding a sign-up is a
race: two people can both see the last seat. Every sign-up and cancel first locks the event's row
(`SELECT … FOR UPDATE`), so changes to one event happen one at a time, while different events do not
block each other. The cost is that sign-ups for a very popular event wait for each other, and in a big
enough burst the last ones time out and are asked to try again. I preferred
this to `SERIALIZABLE` transactions, which need retry logic around every write, and to a stored seat
counter, which can drift away from the actual sign-ups.

**Cancel and promote are one transaction.** The status is read again after taking the lock, so using
the same link twice, even at the same moment, promotes one person at most.

**A sequence number orders the waitlist,** not a timestamp, because two timestamps can be equal. The
position is counted when it is shown, so there are no stored positions to keep up to date.

**The database refuses duplicate emails.** A partial unique index on the event and the lower-case
email covers active sign-ups only. Checking first in code would have the same race as the seats.
Prisma cannot describe this index, so it is written by hand in the migration.

**The private link works like a password.** It holds 32 random bytes and the database keeps only a
SHA-256 hash. Opening the link never cancels anything. Cancelling takes two clicks, a confirm step
and then a POST, so link
previews and email scanners cannot do it. Sign-up redirects to this page, so a refresh does not lose
the link. The trade-off is that the link stays in the browser history.

**Next.js Server Actions instead of a separate API.** The rules live in `src/server` and do not know
about Next.js, so the tests call them directly and an API could be added on top. For now there is no
public API.

**The "already signed up" message reveals that an email is registered** for that event. Hiding it
would need email confirmation. I chose the clear message for this scope.

## Tests, and why these

I tested what would hurt people if it broke and is hard to notice by hand: who gets a seat. The tests
run on a real Postgres, because the locking and the unique index are the things being tested and a
mock would hide mistakes in them.

- 20 people race for 5 seats: exactly 5 get in, and the rest queue 1 to 15.
- Cancelling promotes the first person waiting. Three people cancelling at once promote the next
  three, in order.
- The same link used 10 times at once promotes one person.
- The same email in different case, one after the other and at the same moment, gets one sign-up.
- Leaving the waitlist promotes nobody, and those behind move up.
- Sign-up and cancel are refused after the start.
- The public event data contains no email or token.

The race tests were checked by removing `FOR UPDATE`: the first, the three-cancel and the
same-link tests fail without it (all 20 people got one of the 5 seats).

The smoke test covers a bug found during review: a failed sign-up sent without JavaScript made the
server render forever. It runs against a production build and has a hard timeout.

There are no automated browser tests in the repo.

## Not done, and what I would do next

1. **Email**: confirm the address, send the private link and tell people when they are promoted. This
   is the biggest gap, because today a promoted person must look at their page to find out.
2. **Organizer accounts**, then editing and cancelling events. Raising the capacity should promote
   people from the waitlist.
3. **Rate limiting.** Today a script could fill an event with made-up emails.
4. **Paging** for the event list and long attendee lists.
5. **A browser test in CI** for the main flow.

Known issue: `npm audit` reports a high-severity advisory in `effect`, which comes in through the
Prisma command-line tool (`prisma` → `@prisma/config` → `effect`). The app image does not contain it;
the one-off migration image does. The fix npm offers is a downgrade to Prisma 6, so I left it.

## AI usage notes

I built this with Claude Code. One Claude session wrote the code. A second Claude session reviewed
each slice on its own and ran the app itself, and read-only review agents (concurrency, security,
submission, git) checked the changes. The project rules in `CLAUDE.md` require tests on a real
database, proof that the concurrency tests can fail, and a review before each commit. Three times
the AI's output was rejected or changed:

1. **A failed form submit hung the server.** The AI bound the event id to the Server Action during
   render (`signUpAction.bind(null, eventId)`). With JavaScript on, everything worked and the
   manual browser check passed. The reviewing session then posted the form the way a browser does before the
   page's JavaScript has loaded. One invalid email made the request hang forever and left the server
   at 100% CPU. A CPU profile pointed into React's `useActionState`: each render created a new bound
   action, so React kept retrying. The id is now a hidden field, and `tests/smoke.mjs` posts the forms
   without JavaScript, with a hard timeout (commit `d499474`).
2. **A concurrency test that could not fail.** The first double-cancel test still passed with the
   `FOR UPDATE` lock removed, so it proved nothing. The calls were not really parallel: each one waited
   for its own database connection to open. The tests now open the connections first. With the lock
   removed, three tests fail (all 20 people got one of the 5 seats).
3. **A status page that could say "position 0".** The private page read the status, then counted the
   waitlist position in a second query. A review agent pointed out that a promotion in between gives
   "waitlisted, position 0". Both reads now share one snapshot.

Not trusted, and checked:

- Concurrency: the lock-removal check above, plus 30 parallel sign-ups over HTTP against the running
  app (exactly the free seats were confirmed).
- "Runs with one command": a fresh clone, started with `docker compose up` under its own project name.
- The full flow in headless Chrome at phone width and in a non-UTC time zone, including a
  double-clicked sign-up, the two-step cancel and the database going down.
- Data exposure: the page HTML and the server logs were searched for emails and private links.

## Time spent

About 2 to 3 hours of work in total, spread over several sittings, so the commit times cover a longer
period.
