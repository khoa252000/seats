// Posts the forms the way a browser does before hydration or with JavaScript off. Run it against
// a running production build with seed data: `docker compose up`, then `npm run test:smoke`.
//
// Why it exists: binding an action during render made React re-render forever on this path. One
// failed sign-up pinned the server's CPU, and nothing else noticed. It changes no data.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const base = process.env.BASE_URL ?? 'http://localhost:3000';
const openEvent = '/events/00000000-0000-4000-8000-000000000001';
const timeout = () => AbortSignal.timeout(5_000);

const entities = { '&quot;': '"', '&#x27;': "'", '&lt;': '<', '&gt;': '>', '&amp;': '&' };
const decode = (text = '') =>
  text.replace(/&(quot|#x27|lt|gt|amp);/g, (entity) => entities[entity]);

/** Submits the page's form with its own hidden fields plus `fields`. */
async function submitWithoutJs(path, fields) {
  const page = await (await fetch(base + path, { signal: timeout() })).text();
  const form = page.slice(page.indexOf('<form'), page.indexOf('</form>'));
  const body = new FormData();
  for (const [input] of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
    body.set(decode(/name="([^"]*)"/.exec(input)[1]), decode(/value="([^"]*)"/.exec(input)?.[1]));
  }
  for (const [name, value] of Object.entries(fields)) body.set(name, value);

  const response = await fetch(base + path, {
    method: 'POST',
    body,
    headers: { Origin: new URL(base).origin },
    redirect: 'manual',
    signal: timeout(),
  });
  return { status: response.status, html: await response.text() };
}

test('an invalid email comes back with an error and the typed values', async () => {
  const { status, html } = await submitWithoutJs(openEvent, { name: 'Zed', email: 'zed@bad' });
  assert.equal(status, 200);
  assert.match(html, /Enter an email address like/);
  assert.match(html, /value="Zed"/);
  assert.match(html, /value="zed@bad"/);
});

test('a duplicate email comes back with an error', async () => {
  const { status, html } = await submitWithoutJs(openEvent, {
    name: 'Ana',
    email: 'ANA@example.com',
  });
  assert.equal(status, 200);
  assert.match(html, /already signed up/);
});

test('an event is not created at a guessed time zone', async () => {
  const { status, html } = await submitWithoutJs('/events/new', {
    title: 'No JavaScript',
    startsAtLocal: '2099-06-01T10:00',
    capacity: '3',
  });
  assert.equal(status, 200);
  assert.match(html, /needs JavaScript/);
  assert.match(html, /value="No JavaScript"/);
});
