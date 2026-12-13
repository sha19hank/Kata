import { Calendar, Clock, MapPin, Tag, Ticket, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { resolveAssetUrl } from '../../api/client';
import { EventItem } from '../../types/api';

interface EventCardProps {
  event: EventItem;
  onBook: (eventId: string, tickets: number) => Promise<void>;
  isBooking?: boolean;
}

export function getBookingWindowState(event: EventItem, nowMs = Date.now()) {
  const hasStarted = new Date(event.dateTime).getTime() <= nowMs;
  const openMs = event.bookingOpenAt ? new Date(event.bookingOpenAt).getTime() : null;
  const closeMs = event.bookingCloseAt ? new Date(event.bookingCloseAt).getTime() : null;
  const notOpenYet = openMs !== null && nowMs < openMs;
  const windowClosed = closeMs !== null && nowMs > closeMs;
  const isSoldOut = event.seatsAvailable <= 0;

  let buttonLabel = 'Book';
  if (hasStarted) buttonLabel = 'Started';
  else if (isSoldOut) buttonLabel = 'Sold Out';
  else if (notOpenYet) buttonLabel = 'Opens Soon';
  else if (windowClosed) buttonLabel = 'Booking Closed';

  return {
    hasStarted,
    notOpenYet,
    windowClosed,
    isSoldOut,
    isBookable: !hasStarted && !isSoldOut && !notOpenYet && !windowClosed,
    buttonLabel,
  };
}

export function EventCard({ event, onBook, isBooking = false }: EventCardProps) {
  const [tickets, setTickets] = useState(1);
  const state = getBookingWindowState(event);
  const isDisabled = !state.isBookable || isBooking;
  const bannerSrc = resolveAssetUrl(event.bannerUrl);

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
    <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div>
        {bannerSrc ? (
          <Link to={`/events/${event.id}`} className="block h-40 w-full overflow-hidden bg-slate-100">
            <img
              src={bannerSrc}
              alt={event.name}
              className="h-full w-full object-cover transition duration-300 hover:scale-105"
            />
          </Link>
        ) : (
          <div className="flex h-20 items-center justify-between bg-gradient-to-r from-indigo-50 via-slate-50 to-indigo-100 px-5">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700 shadow-xs">
              <Tag className="h-3 w-3" />
              {event.category}
            </span>
            <span className="font-mono text-xs font-medium text-slate-500">{event.eventCode}</span>
          </div>
        )}

        <div className="p-5">
          {bannerSrc && (
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-indigo-700">
                <Tag className="h-3 w-3" />
                {event.category}
              </span>
              <span className="font-mono text-xs text-slate-500">{event.eventCode}</span>
            </div>
          )}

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
            {(event.bookingOpenAt || event.bookingCloseAt) && (
              <div className="flex items-start gap-2 text-xs text-slate-500">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-400" />
                <dd>
                  {state.notOpenYet && event.bookingOpenAt
                    ? `Booking opens ${new Date(event.bookingOpenAt).toLocaleString()}`
                    : state.windowClosed
                      ? 'Booking window closed'
                      : event.bookingCloseAt
                        ? `Booking closes ${new Date(event.bookingCloseAt).toLocaleString()}`
                        : 'Booking live'}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between pt-1">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <Users className="h-4 w-4 text-slate-400" />
                {state.isSoldOut ? (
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
      </div>

      <form
        onSubmit={handleSubmit}
        className="mx-5 mb-5 flex items-center gap-2 border-t border-slate-100 pt-4"
      >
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
          {isBooking ? 'Booking...' : state.buttonLabel}
        </button>
      </form>
    </article>
  );
}
