import { ArrowLeft, Calendar, Clock, MapPin, Tag, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bookTickets } from '../api/bookings.api';
import { resolveAssetUrl } from '../api/client';
import { getEventById } from '../api/events.api';
import { getBookingWindowState } from '../components/events/EventCard';
import { Alert } from '../components/ui/Alert';
import { EventItem } from '../types/api';

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getEventById(id)
      .then(setEvent)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load event'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      </main>
    );
  }

  if (!event) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Alert variant="error" message={error || 'Event not found'} />
        <Link to="/events" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600">
          <ArrowLeft className="h-4 w-4" /> Back to Events
        </Link>
      </main>
    );
  }

  const state = getBookingWindowState(event);
  const isDisabled = !state.isBookable || booking;
  const bannerSrc = resolveAssetUrl(event.bannerUrl);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setBooking(true);
    setError(null);
    setSuccess(null);
    try {
      const created = await bookTickets(event.id, tickets);
      setEvent((prev) =>
        prev ? { ...prev, seatsAvailable: Math.max(0, prev.seatsAvailable - tickets) } : prev,
      );
      setSuccess(
        `Booked ${created.tickets} ticket(s) successfully! Total: ₹${created.totalPrice.toFixed(2)}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-6">
      <Link to="/events" className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600">
        <ArrowLeft className="h-4 w-4" /> Back to Upcoming Events
      </Link>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {bannerSrc && (
          <div className="h-56 w-full bg-slate-100 sm:h-72">
            <img src={bannerSrc} alt={event.name} className="h-full w-full object-cover" />
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase text-indigo-700">
              <Tag className="h-3.5 w-3.5" />
              {event.category}
            </span>
            <span className="font-mono text-xs text-slate-500">{event.eventCode}</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{event.name}</h1>

          {event.description && <p className="mt-3 text-slate-600">{event.description}</p>}

          <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-2 text-slate-700">
              <Calendar className="h-4 w-4 text-indigo-500" />
              <dd>
                {new Date(event.dateTime).toLocaleString()}
                {event.endDateTime ? ` — ${new Date(event.endDateTime).toLocaleString()}` : ''}
              </dd>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <MapPin className="h-4 w-4 text-indigo-500" />
              <dd>{event.venue}</dd>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Users className="h-4 w-4 text-indigo-500" />
              <dd>{state.isSoldOut ? 'Sold out' : `${event.seatsAvailable} seats available`}</dd>
            </div>
            <div className="font-bold text-slate-900">
              Ticket Price: {event.ticketPrice === 0 ? 'Free' : `₹${event.ticketPrice.toFixed(2)}`}
            </div>
            {(event.bookingOpenAt || event.bookingCloseAt) && (
              <div className="flex items-center gap-2 text-xs text-slate-600 sm:col-span-2">
                <Clock className="h-4 w-4 text-indigo-500" />
                <dd>
                  Booking window:{' '}
                  {event.bookingOpenAt
                    ? new Date(event.bookingOpenAt).toLocaleString()
                    : 'Immediately'}{' '}
                  →{' '}
                  {event.bookingCloseAt
                    ? new Date(event.bookingCloseAt).toLocaleString()
                    : 'Event start'}
                </dd>
              </div>
            )}
          </dl>

          {error && (
            <div className="mt-4">
              <Alert variant="error" message={error} />
            </div>
          )}
          {success && (
            <div className="mt-4">
              <Alert variant="success" message={success} />
            </div>
          )}

          <form onSubmit={handleBook} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label htmlFor="detail-tickets" className="text-sm font-medium text-slate-700">
              Tickets:
            </label>
            <input
              id="detail-tickets"
              type="number"
              min={1}
              max={Math.max(1, event.seatsAvailable)}
              value={tickets}
              disabled={isDisabled}
              onChange={(e) => setTickets(Math.max(1, Number(e.target.value) || 1))}
              className="w-24 rounded-xl border border-slate-300 px-3 py-2 text-center text-sm"
            />
            <button
              type="submit"
              disabled={isDisabled}
              className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
            >
              {booking ? 'Booking...' : state.buttonLabel === 'Book' ? 'Book Tickets' : state.buttonLabel}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
