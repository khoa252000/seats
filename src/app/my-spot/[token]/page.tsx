import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LocalTime } from '@/components/local-time';
import { RegistrationNotFound } from '@/server/errors';
import { getRegistration } from '@/server/registrations';
import { CancelForm } from './cancel-form';
import { PrivateLink } from './private-link';

export const metadata: Metadata = { title: 'Your spot' };

async function loadRegistration(token: string) {
  try {
    return await getRegistration(token);
  } catch (error) {
    if (error instanceof RegistrationNotFound) notFound();
    throw error;
  }
}

/** Only shows the sign-up. Cancelling is a POST, so link previews and scanners cannot do it. */
export default async function MySpotPage({ params }: PageProps<'/my-spot/[token]'>) {
  const { token } = await params;
  const { name, status, position, event } = await loadRegistration(token);

  const heading = {
    confirmed: 'Your seat is confirmed',
    waitlisted: `You are number ${position} on the waitlist`,
    cancelled: 'Your sign-up is cancelled',
  }[status];

  return (
    <div className="space-y-8">
      <div role="status">
        <h1 className="text-2xl font-semibold">{heading}</h1>
        <p className="mt-2 break-words">
          {name}, for{' '}
          <Link href={`/events/${event.id}`} className="font-medium text-indigo-700 underline">
            {event.title}
          </Link>
        </p>
        <p className="text-slate-600">
          <LocalTime iso={event.startsAt.toISOString()} />
        </p>
      </div>

      {status !== 'cancelled' && (
        <section className="space-y-3 rounded-lg border border-amber-300 bg-amber-50 p-5">
          <h2 className="text-lg font-semibold">Save this link now</h2>
          <p>
            We do not send email, so this page is the only way to cancel or to see your current
            status{status === 'waitlisted' && ', including whether you got a seat'}. A lost link
            cannot be recovered. Anyone who has it can cancel your spot.
          </p>
          <PrivateLink />
        </section>
      )}

      {status !== 'cancelled' &&
        (event.hasStarted ? (
          <p>This event has started, so it is too late to cancel.</p>
        ) : (
          <CancelForm token={token} hasSeat={status === 'confirmed'} />
        ))}
    </div>
  );
}
