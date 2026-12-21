'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { DomainError } from '@/server/errors';
import { createEvent } from '@/server/events';
import { createEventSchema } from '@/server/validation';
import type { FormState } from './form-state';

// redirect() works by throwing, so every call to it stays outside try/catch.

export async function createEventAction(_: FormState, formData: FormData): Promise<FormState> {
  const values = textValues(formData, ['title', 'startsAt', 'startsAtLocal', 'capacity']);
  const input = createEventSchema.safeParse(values);
  if (!input.success) return invalid(input.error, values);

  let eventId: string;
  try {
    eventId = (await createEvent(input.data)).id;
  } catch (error) {
    return failed(error, values);
  }
  redirect(`/events/${eventId}`);
}

function textValues<K extends string>(formData: FormData, keys: K[]) {
  const text = (key: K) => {
    const value = formData.get(key);
    return typeof value === 'string' ? value : '';
  };
  return Object.fromEntries(keys.map((key) => [key, text(key)])) as Record<K, string>;
}

function invalid(error: z.ZodError, values: FormState['values']): FormState {
  return { fieldErrors: z.flattenError(error).fieldErrors, values };
}

/** Domain errors are written for people. Anything else is logged and stays on the server. */
function failed(error: unknown, values?: FormState['values']): FormState {
  if (error instanceof DomainError) return { message: error.message, values };
  console.error(error);
  return { message: 'Something went wrong on our side. Please try again.', values };
}
