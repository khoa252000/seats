import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { LocalTime } from '@/components/local-time';
import { EventNotFound } from '@/server/errors';
import { getPublicEvent } from '@/server/events';
import { SignUpForm } from './sign-up-form';

type Props = PageProps<'/events/[id]'>;

// cache(): the title and the page share one query per request.
const loadEvent = cache(async (id: string) => {
  try {
    return await getPublicEvent(id);
  } catch (error) {
    if (error instanceof EventNotFound) notFound();
    throw error;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await loadEvent((await params).id)).title };
}

export default async function EventPage({ params }: Props) {
  const event = await loadEvent((await params).id);
  const isFull = event.seatsLeft === 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold break-words">{event.title}</h1>
        <p className="mt-1 text-slate-600">
          <LocalTime iso={event.startsAt.toISOString()} />
        </p>
        <p className="mt-3 text-lg font-medium">
          {isFull
            ? `Full (capacity ${event.capacity})`
            : `${event.seatsLeft} of ${event.capacity} seats left`}
        </p>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold">
          {isFull && !event.hasStarted ? 'Join the waitlist' : 'Sign up'}
        </h2>
        {event.hasStarted ? (
          <p>This event has started, so sign-ups are closed.</p>
        ) : (
          <>
            {isFull && (
              <p className="mb-4 text-slate-600">
                If someone cancels, the first person on the waitlist gets the seat automatically.
              </p>
            )}
            <SignUpForm eventId={event.id} isFull={isFull} />
          </>
        )}
      </section>

      <div className="grid gap-8 sm:grid-cols-2">
        <NameList title="Attendees" names={event.attendees} empty="Nobody has signed up yet." />
        <NameList title="Waitlist" names={event.waitlist} empty="Nobody is waiting." />
      </div>
    </div>
  );
}

function NameList({ title, names, empty }: { title: string; names: string[]; empty: string }) {
  return (
    <section>
      <h2 className="text-lg font-semibold">
        {title} ({names.length})
      </h2>
      {names.length === 0 ? (
        <p className="mt-2 text-slate-600">{empty}</p>
      ) : (
        <ol className="mt-2 list-decimal space-y-1 pl-6">
          {names.map((name, index) => (
            <li key={index} className="break-words">
              {name}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
