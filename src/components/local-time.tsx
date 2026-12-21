'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

function format(iso: string, timeZone?: string) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
    timeZone,
  }).format(new Date(iso));
}

/**
 * The server cannot know the viewer's time zone, so it renders UTC, labelled as such, and the
 * browser swaps in local time right after hydration. The time shown is correct at every point.
 */
export function LocalTime({ iso }: { iso: string }) {
  const text = useSyncExternalStore(
    subscribe,
    () => format(iso),
    () => format(iso, 'UTC'),
  );
  return <time dateTime={iso}>{text}</time>;
}
