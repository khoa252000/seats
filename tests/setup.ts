import { afterAll, beforeEach } from 'vitest';
import { db } from '@/server/db';
import { resetDatabase } from './helpers';

beforeEach(resetDatabase);
afterAll(() => db().$disconnect());
