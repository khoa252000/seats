import { z } from 'zod';

/** Single-line text. Control characters are refused; Postgres rejects NUL outright. */
const line = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} must be ${max} characters or fewer.`)
    .regex(/^\P{Cc}*$/u, `${label} contains characters that are not allowed.`);

export const createEventSchema = z.object({
  title: line('Title', 200),
  startsAt: z.iso
    .datetime({ error: 'Choose a valid date and time.' })
    .transform((value) => new Date(value))
    .refine((date) => date.getTime() > Date.now(), 'Choose a time in the future.'),
  capacity: z
    .string()
    .trim()
    .regex(/^\d{1,5}$/, 'Capacity must be a whole number.')
    .transform(Number)
    .pipe(
      z
        .number()
        .min(1, 'Capacity must be at least 1.')
        .max(10_000, 'Capacity must be 10,000 or fewer.'),
    ),
});

export const signUpSchema = z.object({
  name: line('Name', 100),
  email: z
    .string()
    .trim()
    .max(254, 'Email is too long.')
    .pipe(z.email('Enter an email address like name@example.com.')),
});

export const eventIdSchema = z.uuid();
