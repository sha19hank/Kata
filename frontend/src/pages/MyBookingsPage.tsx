import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelBooking, getMyBookings } from '../api/bookings.api';
import { Alert } from '../components/ui/Alert';
import { BookingItem } from '../types/api';

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    setError(null);
    setSuccess(null);
    try {
      const updated = await cancelBooking(bookingId);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, ...updated } : b)),
      );
      setSuccess('Booking cancelled and seats restored.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Your price-locked tickets and receipts. Cancel eligible bookings anytime before the
            event begins.
          </p>
        </div>
        <Link
          to="/events"
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-600 hover:bg-slate-50"
        >
          Browse More Events →
        </Link>
      </div>

      {error && <Alert variant="error" message={error} />}
      {success && <Alert variant="success" message={success} />}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Ticket className="mx-auto mb-2 h-8 w-8 text-slate-300" />
          <p className="font-medium text-slate-700">You have not booked any events yet.</p>
          <Link
            to="/events"
            className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:underline"
          >
            Explore upcoming events →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const eventStarted = booking.event
              ? new Date(booking.event.dateTime).getTime() <= Date.now()
              : false;
            const canCancel = booking.status === 'confirmed' && !eventStarted;

            return (
              <article
                key={booking.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:shadow-sm md:flex-row"
              >
                <div className="flex-1 space-y-2 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                        booking.status === 'confirmed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {booking.status}
                    </span>
                    {booking.event && (
                      <span className="font-mono text-xs text-slate-500">
                        {booking.event.eventCode}
                      </span>
                    )}
                    <span className="font-mono text-[11px] text-slate-400">
                      #{booking.id.slice(-8)}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">
                    {booking.event ? (
                      <Link to={`/events/${booking.event.id}`} className="hover:text-indigo-600">
                        {booking.event.name}
                      </Link>
                    ) : (
                      `Event ${booking.eventId}`
                    )}
                  </h2>

                  {booking.event && (
                    <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-indigo-500" />
                        {new Date(booking.event.dateTime).toLocaleString()}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-indigo-500" />
                        {booking.event.venue}
                      </span>
                    </div>
                  )}

                  <p className="text-xs text-slate-500">
                    Booked on {new Date(booking.bookedAt).toLocaleString()}
                  </p>
                </div>

                {/* Ticket Stub Right Panel */}
                <div
                  className={`flex flex-row items-center justify-between gap-4 border-t border-dashed p-5 md:w-64 md:flex-col md:items-end md:justify-center md:border-l md:border-t-0 ${
                    booking.status === 'confirmed'
                      ? 'border-indigo-200 bg-indigo-50/75'
                      : 'border-slate-200 bg-slate-100/80'
                  }`}
                >
                  <div className="md:text-right">
                    <p className="text-xs text-slate-500">
                      {booking.tickets} × ₹{booking.unitPrice.toFixed(2)}
                    </p>
                    <p className="text-xl font-extrabold text-slate-900">
                      ₹{booking.totalPrice.toFixed(2)}
                    </p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                    >
                      <XCircle className="h-4 w-4" />
                      {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
