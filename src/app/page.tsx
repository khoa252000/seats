import Link from 'next/link';
import { LocalTime } from '@/components/local-time';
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
        <h1 className="text-2xl font-bold">Events</h1>
        <Link
          href="/events/new"
          className="rounded-md bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800"
        >
          Create event
        </Link>
      </div>

      {upcoming.length === 0 ? (
        <p className="text-slate-600">No upcoming events. Create the first one.</p>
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
    <ul className="space-y-3">
      {events.map((event) => (
        <li key={event.id}>
          <Link
            href={`/events/${event.id}`}
            className="flex flex-wrap justify-between gap-x-4 gap-y-1 rounded-lg border border-slate-200 bg-white p-4 hover:border-indigo-700"
          >
            <span className="min-w-0">
              <span className="block font-medium break-words">{event.title}</span>
              <span className="text-sm text-slate-600">
                <LocalTime iso={event.startsAt.toISOString()} />
              </span>
            </span>
            <span className="text-sm text-slate-700">{seatsLabel(event)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function seatsLabel(event: { hasStarted: boolean; seatsLeft: number; capacity: number }) {
  if (event.hasStarted) return 'Closed';
  if (event.seatsLeft === 0) return 'Full, waitlist open';
  return `${event.seatsLeft} of ${event.capacity} seats left`;
}
