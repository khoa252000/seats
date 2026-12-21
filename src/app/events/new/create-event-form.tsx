'use client';

import { useActionState } from 'react';
import { createEventAction } from '@/app/actions';
import { Field, FormMessage, SubmitButton } from '@/components/form';

/** The picker's value has no time zone. Only the browser knows which one was meant. */
function toUtc(local: FormDataEntryValue | null) {
  const date = new Date(String(local));
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

export function CreateEventForm() {
  const [state, submit, pending] = useActionState(createEventAction, {});

  return (
    <form
      action={(formData) => {
        formData.set('startsAt', toUtc(formData.get('startsAtLocal')));
        submit(formData);
      }}
      className="space-y-5"
    >
      <FormMessage>{state.message}</FormMessage>
      <Field
        label="Title"
        name="title"
        required
        maxLength={200}
        defaultValue={state.values?.title}
        errors={state.fieldErrors?.title}
      />
      <Field
        label="Date and time"
        name="startsAtLocal"
        type="datetime-local"
        required
        hint="In your local time."
        defaultValue={state.values?.startsAtLocal}
        errors={state.fieldErrors?.startsAt}
      />
      <Field
        label="Capacity"
        name="capacity"
        type="number"
        min={1}
        max={10000}
        required
        hint="Once these seats are taken, new sign-ups join the waitlist."
        defaultValue={state.values?.capacity}
        errors={state.fieldErrors?.capacity}
      />
      <SubmitButton pending={pending}>Create event</SubmitButton>
    </form>
  );
}
