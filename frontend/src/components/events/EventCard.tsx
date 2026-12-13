import { Calendar, MapPin, Tag, Ticket, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EventItem } from '../../types/api';

interface EventCardProps {
  event: EventItem;
  onBook: (eventId: string, tickets: number) => Promise<void>;
  isBooking?: boolean;
}

export function EventCard({ event, onBook, isBooking = false }: EventCardProps) {
  const [tickets, setTickets] = useState(1);
  const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = hasStarted || isSoldOut || isBooking;

  const formattedDate = new Date(event.dateTime).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDisabled) return;
    await onBook(event.id, tickets);
  };

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
            <Tag className="h-3 w-3" />
            {event.category}
          </span>
          <span className="font-mono text-xs text-slate-500">{event.eventCode}</span>
        </div>

        <Link
          to={`/events/${event.id}`}
          className="text-lg font-bold text-slate-900 hover:text-indigo-600"
        >
          {event.name}
        </Link>

        {event.description && (
          <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{event.description}</p>
        )}

        <dl className="mt-4 space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <dd>{formattedDate}</dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <dd>{event.venue}</dd>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <Users className="h-4 w-4 text-slate-400" />
              {isSoldOut ? (
                <span className="text-red-600">Sold out</span>
              ) : (
                <span>{event.seatsAvailable} seats left</span>
              )}
            </span>
            <span className="text-base font-bold text-slate-900">
              {event.ticketPrice === 0 ? 'Free' : `₹${event.ticketPrice.toFixed(2)}`}
            </span>
          </div>
        </dl>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
        <label htmlFor={`qty-${event.id}`} className="sr-only">
          Tickets for {event.name}
        </label>
        <input
          id={`qty-${event.id}`}
          type="number"
          min={1}
          max={Math.max(1, event.seatsAvailable)}
          value={tickets}
          disabled={isDisabled}
          onChange={(e) => setTickets(Math.max(1, Number(e.target.value) || 1))}
          className="w-20 rounded-xl border border-slate-300 px-3 py-2 text-center text-sm font-medium text-slate-900 disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={isDisabled}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
        >
          <Ticket className="h-4 w-4" />
          {hasStarted ? 'Started' : isSoldOut ? 'Sold Out' : isBooking ? 'Booking...' : 'Book'}
        </button>
      </form>
    </article>
  );
}
