import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { testDatabaseUrl } from './tests/database-url.ts';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    env: { DATABASE_URL: testDatabaseUrl },
    globalSetup: './tests/global-setup.ts',
    setupFiles: './tests/setup.ts',
    include: ['tests/**/*.test.ts'],
    // All files share one database.
    fileParallelism: false,
  },
});
