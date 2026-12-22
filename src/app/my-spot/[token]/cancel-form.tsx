'use client';

import { useActionState } from 'react';
import { cancelAction } from '@/app/actions';
import { buttonBase, buttonStyles, FormMessage, SubmitButton } from '@/components/form';

/** Two steps, so one stray click cannot give a seat away. Works without JavaScript. */
export function CancelForm({ token, hasSeat }: { token: string; hasSeat: boolean }) {
  const [state, submit, pending] = useActionState(cancelAction, {});

  return (
    <div className="space-y-3">
      <FormMessage>{state.message}</FormMessage>
      <details className="group">
        <summary className={`${buttonBase} ${buttonStyles.secondary} cursor-pointer list-none`}>
          Cancel my spot…
        </summary>
        <form
          action={submit}
          className="mt-3 space-y-3 rounded-lg border border-red-200 bg-red-50 p-4"
        >
          <input type="hidden" name="token" value={token} />
          <p>
            {hasSeat
              ? 'Your seat goes to the first person on the waitlist. '
              : 'You leave the waitlist. '}
            This cannot be undone. If you sign up again, you join at the back.
          </p>
          <SubmitButton pending={pending} variant="danger">
            Yes, cancel my spot
          </SubmitButton>
        </form>
      </details>
    </div>
  );
}
