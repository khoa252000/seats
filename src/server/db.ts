import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is not set. See .env.example.');

  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, max: 20 }),
    // Sign-ups for one event queue on its row lock, so allow a burst some time to drain.
    transactionOptions: { maxWait: 5_000, timeout: 10_000 },
  });
}

// Created on first use, so `next build` does not need a database URL. Kept on globalThis
// because hot reload re-runs this module and would otherwise leak a pool each time.
const store = globalThis as unknown as { prisma?: PrismaClient };

export function db(): PrismaClient {
  return (store.prisma ??= createClient());
}
