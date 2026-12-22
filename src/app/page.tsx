import Link from 'next/link';
import { LocalTime } from '@/components/local-time';
import { SeatMeter } from '@/components/seat-meter';
import { listEvents } from '@/server/events';

// Without this the list would be rendered once, at build time.
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const events = await listEvents();
  const upcoming = events.filter((event) => !event.hasStarted);
  const past = events.filter((event) => event.hasStarted).reverse();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Events</h1>
        <Link
          href="/events/new"
          className="rounded-md bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800"
        >
          Create event
        </Link>
      </div>

      {upcoming.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-8 text-center">
          <h2 className="font-semibold">No upcoming events</h2>
          <p className="mt-1 text-slate-600">
            Create one, then share its page so people can sign up.
          </p>
          <Link
            href="/events/new"
            className="mt-4 inline-block rounded-md bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800"
          >
            Create event
          </Link>
        </div>
      ) : (
        <EventList events={upcoming} />
      )}

      {past.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Past events</h2>
          <EventList events={past} />
        </section>
      )}
    </div>
  );
}

function EventList({ events }: { events: Awaited<ReturnType<typeof listEvents>> }) {
  return (
    <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
      {events.map((event) => (
        <li key={event.id}>
          <Link
            href={`/events/${event.id}`}
            className="grid gap-3 p-4 hover:bg-slate-50 sm:grid-cols-[1fr_12rem] sm:items-center"
          >
            <span className="min-w-0">
              <span className="block font-medium break-words text-indigo-700">{event.title}</span>
              <span className="text-sm text-slate-600">
                <LocalTime iso={event.startsAt.toISOString()} />
              </span>
            </span>
            {event.hasStarted ? (
              <span className="text-sm text-slate-600">Closed</span>
            ) : (
              <SeatMeter capacity={event.capacity} seatsLeft={event.seatsLeft} />
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
