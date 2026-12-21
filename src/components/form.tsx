import type { ComponentProps } from 'react';

export function Field({
  label,
  name,
  hint,
  errors,
  ...input
}: { label: string; name: string; hint?: string; errors?: string[] } & ComponentProps<'input'>) {
  const hintId = `${name}-hint`;
  const errorId = `${name}-error`;
  const describedBy = [hint && hintId, errors && errorId].filter(Boolean).join(' ');

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={errors ? true : undefined}
        aria-describedby={describedBy || undefined}
        className="mt-1 block w-full rounded-md border border-slate-400 bg-white px-3 py-2 aria-invalid:border-red-600"
        {...input}
      />
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-slate-600">
          {hint}
        </p>
      )}
      {errors && (
        <p id={errorId} role="alert" className="mt-1 text-sm text-red-700">
          {errors[0]}
        </p>
      )}
    </div>
  );
}

export function FormMessage({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-red-800">
      {children}
    </p>
  );
}

const variants = {
  primary: 'bg-indigo-700 text-white hover:bg-indigo-800',
  danger: 'bg-red-700 text-white hover:bg-red-800',
};

export function SubmitButton({
  pending,
  variant = 'primary',
  children,
}: {
  pending: boolean;
  variant?: keyof typeof variants;
  children: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={`w-full rounded-md px-4 py-2 font-medium disabled:opacity-60 sm:w-auto ${variants[variant]}`}
    >
      {pending ? 'Please wait…' : children}
    </button>
  );
}
