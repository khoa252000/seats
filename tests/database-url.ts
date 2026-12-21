// The tests truncate every table, so they get their own database and refuse any other.
export const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ?? 'postgresql://seats:seats@localhost:5433/seats_test';

if (!new URL(testDatabaseUrl).pathname.endsWith('_test')) {
  throw new Error('TEST_DATABASE_URL must point at a database whose name ends in "_test".');
}
