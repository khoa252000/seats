import type { ComponentProps } from 'react';

export function Field({
  label,
  name,
  hint,
  errors,
  ...input
}: { label: string; name: string; hint?: string; errors?: string[] } & ComponentProps<'input'>) {
  const noteId = `${name}-note`;
  const error = errors?.[0];
  // The error takes the hint's place, so the two never stack.
  const note = error ?? hint;

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? noteId : undefined}
        className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 aria-invalid:border-red-600"
        {...input}
      />
      {note && (
        <p
          id={noteId}
          role={error ? 'alert' : undefined}
          className={`mt-1 text-sm ${error ? 'text-red-700' : 'text-slate-600'}`}
        >
          {note}
        </p>
      )}
    </div>
  );
}

export function FormMessage({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-red-800">
      {children}
    </p>
  );
}

export const buttonStyles = {
  primary: 'bg-indigo-700 text-white hover:bg-indigo-800',
  secondary: 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-50',
  danger: 'bg-red-700 text-white hover:bg-red-800',
};

export const buttonBase =
  'inline-flex w-full items-center justify-center rounded-md px-4 py-2 font-medium sm:w-auto';

/** Disabled only while the request runs, so a double click cannot send it twice. */
export function SubmitButton({
  pending,
  variant = 'primary',
  children,
}: {
  pending: boolean;
  variant?: keyof typeof buttonStyles;
  children: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={`${buttonBase} ${buttonStyles[variant]} disabled:cursor-wait disabled:opacity-70`}
    >
      {pending ? 'Please wait…' : children}
    </button>
  );
}
