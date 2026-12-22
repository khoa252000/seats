/** Seats taken, as text and as a bar. The bar repeats the text, so screen readers skip it. */
export function SeatMeter({ capacity, seatsLeft }: { capacity: number; seatsLeft: number }) {
  const taken = capacity - seatsLeft;
  return (
    <div className="space-y-1">
      <p className="text-sm text-slate-700">
        {seatsLeft === 0
          ? `Full: ${capacity === 1 ? 'the only seat is' : `all ${capacity} seats are`} taken, waitlist open`
          : `${seatsLeft} of ${capacity} ${capacity === 1 ? 'seat' : 'seats'} left`}
      </p>
      <div aria-hidden className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full ${seatsLeft === 0 ? 'bg-slate-700' : 'bg-indigo-700'}`}
          style={{ width: `${(taken / capacity) * 100}%` }}
        />
      </div>
    </div>
  );
}
