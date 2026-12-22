'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="mt-2">This is a problem on our side. Please try again in a moment.</p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-md bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800"
      >
        Try again
      </button>
    </>
  );
}
