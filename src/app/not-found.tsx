import Link from 'next/link';

export default function NotFound() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2">The link may be incomplete or no longer valid.</p>
      <Link href="/" className="mt-4 inline-block font-medium text-indigo-700 underline">
        See all events
      </Link>
    </>
  );
}
