'use client';

import { useActionState } from 'react';
import { cancelAction } from '@/app/actions';
import { FormMessage, SubmitButton } from '@/components/form';

export function CancelForm({ token }: { token: string }) {
  const [state, submit, pending] = useActionState(cancelAction, {});

  return (
    <form action={submit} className="space-y-3">
      <input type="hidden" name="token" value={token} />
      <FormMessage>{state.message}</FormMessage>
      <SubmitButton pending={pending} variant="danger">
        Cancel my spot
      </SubmitButton>
      <p className="text-sm text-slate-600">
        This cannot be undone. You can sign up again, but you would join at the back.
      </p>
    </form>
  );
}
