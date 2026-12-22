import type { Metadata } from 'next';
import { CreateEventForm } from './create-event-form';

export const metadata: Metadata = { title: 'Create event' };

export default function NewEventPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Create event</h1>
      <CreateEventForm />
    </>
  );
}
