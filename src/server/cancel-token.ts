import { createHash, randomBytes } from 'node:crypto';

export function createCancelToken() {
  const token = randomBytes(32).toString('base64url');
  return { token, hash: hashCancelToken(token) };
}

/** Only this hash is stored, so a leaked database cannot be used to cancel sign-ups. */
export function hashCancelToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}
