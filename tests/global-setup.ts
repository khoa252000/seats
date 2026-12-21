import { execSync } from 'node:child_process';
import { testDatabaseUrl } from './database-url';

// Creates the test database if it is missing, then applies the real migrations.
export default function setup() {
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: testDatabaseUrl },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
}
