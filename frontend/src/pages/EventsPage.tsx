import { useCallback, useEffect, useState } from 'react';
import { bookTickets } from '../api/bookings.api';
import { listUpcomingEvents, searchEvents } from '../api/events.api';
import { EventCard } from '../components/events/EventCard';
import { EventFilters } from '../components/events/EventFilters';
import { Alert } from '../components/ui/Alert';
import { EventItem, SearchEventsParams } from '../types/api';

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingEventId, setBookingEventId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadUpcoming = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listUpcomingEvents();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUpcoming();
  }, [loadUpcoming]);

  const handleSearch = async (params: SearchEventsParams) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const data = await searchEvents(params);
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (eventId: string, tickets: number) => {
    setBookingEventId(eventId);
    setError(null);
    setSuccess(null);
    try {
      const booking = await bookTickets(eventId, tickets);
      setEvents((prev) =>
        prev.map((evt) =>
          evt.id === eventId
            ? { ...evt, seatsAvailable: Math.max(0, evt.seatsAvailable - tickets) }
            : evt,
        ),
      );
      setSuccess(
        `Booking confirmed for ${booking.tickets} ticket(s). Total paid: ₹${booking.totalPrice.toFixed(2)}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setBookingEventId(null);
    }
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Upcoming Events
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse, filter, and reserve seats for upcoming campus, community, and organization
            events.
          </p>
        </div>
        {!loading && (
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {events.length} event{events.length === 1 ? '' : 's'} available
          </span>
        )}
      </div>

      <EventFilters onSearch={handleSearch} onReset={loadUpcoming} />

      {error && <Alert variant="error" message={error} />}
      {success && <Alert variant="success" message={success} />}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-medium text-slate-700">
            No upcoming events match your search.
          </p>
          <p className="mt-1 text-sm text-slate-500">Try clearing filters or check back later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onBook={handleBook}
              isBooking={bookingEventId === event.id}
            />
          ))}
        </div>
      )}
    </main>
  );
}
