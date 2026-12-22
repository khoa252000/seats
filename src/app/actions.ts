'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { DomainError } from '@/server/errors';
import { createEvent } from '@/server/events';
import { cancelRegistration, signUp } from '@/server/registrations';
import { createEventSchema, signUpSchema } from '@/server/validation';
import type { FormState } from './form-state';

// redirect() works by throwing, so every call to it stays outside try/catch.
//
// Ids and tokens arrive as hidden fields, not through action.bind(). Binding during render gives
// React a new promise on every attempt, and rendering a failed submit without client JavaScript
// then never finishes (tests/smoke.mjs).

export async function createEventAction(_: FormState, formData: FormData): Promise<FormState> {
  const values = textValues(formData, ['title', 'startsAt', 'startsAtLocal', 'capacity']);
  if (values.startsAtLocal && !values.startsAt) {
    return {
      message:
        'Creating an event needs JavaScript, to know your time zone. Turn it on, or let the page finish loading, then try again.',
      values,
    };
  }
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

export async function signUpAction(_: FormState, formData: FormData): Promise<FormState> {
  const { eventId, ...values } = textValues(formData, ['eventId', 'name', 'email']);
  const input = signUpSchema.safeParse(values);
  if (!input.success) return invalid(input.error, values);

  let token: string;
  try {
    token = (await signUp(eventId, input.data)).cancelToken;
  } catch (error) {
    return failed(error, values);
  }
  // Redirecting puts the private link in the address bar, so a refresh cannot lose it.
  redirect(`/my-spot/${token}`);
}

export async function cancelAction(_: FormState, formData: FormData): Promise<FormState> {
  const { token } = textValues(formData, ['token']);
  try {
    const { eventId } = await cancelRegistration(token);
    revalidatePath(`/events/${eventId}`);
    return {};
  } catch (error) {
    return failed(error);
  }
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
  return {
    message: values
      ? 'Something went wrong on our side. What you typed is still here, so please try again.'
      : 'Something went wrong on our side. Please try again.',
    values,
  };
}
