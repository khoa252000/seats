'use client';

import { useActionState } from 'react';
import { signUpAction } from '@/app/actions';
import { Field, FormMessage, SubmitButton } from '@/components/form';

export function SignUpForm({ eventId, isFull }: { eventId: string; isFull: boolean }) {
  const [state, submit, pending] = useActionState(signUpAction, {});

  return (
    <form action={submit} className="space-y-5">
      <input type="hidden" name="eventId" value={eventId} />
      <FormMessage>{state.message}</FormMessage>
      <Field
        label="Name"
        name="name"
        autoComplete="name"
        required
        maxLength={100}
        hint="Shown publicly on this page."
        defaultValue={state.values?.name}
        errors={state.fieldErrors?.name}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        maxLength={254}
        hint="Never shown publicly. We do not send email."
        defaultValue={state.values?.email}
        errors={state.fieldErrors?.email}
      />
      <SubmitButton pending={pending}>{isFull ? 'Join the waitlist' : 'Sign up'}</SubmitButton>
    </form>
  );
}
