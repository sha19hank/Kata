import { Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getEventBookings } from '../../api/events.api';
import { EventBookingsResponse, EventItem } from '../../types/api';
import { Alert } from '../ui/Alert';

interface EventAttendeesModalProps {
  event: EventItem;
  onClose: () => void;
}

export function EventAttendeesModal({ event, onClose }: EventAttendeesModalProps) {
  const [data, setData] = useState<EventBookingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getEventBookings(event.id)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load attendees'))
      .finally(() => setLoading(false));
  }, [event.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-indigo-600">{event.eventCode}</p>
            <h2 className="text-xl font-bold text-slate-900">{event.name} ~ Bookings</h2>
            <p className="text-xs text-slate-500">
              {event.venue} • {new Date(event.dateTime).toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <div className="h-40 animate-pulse rounded-xl bg-slate-100" />
        ) : error ? (
          <Alert variant="error" message={error} />
        ) : data ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Confirmed Bookings</p>
                <p className="text-lg font-bold text-slate-900">{data.summary.confirmedBookings}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Tickets Booked</p>
                <p className="text-lg font-bold text-indigo-600">
                  {data.summary.totalTicketsBooked}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Seats Remaining</p>
                <p className="text-lg font-bold text-slate-900">{data.summary.seatsAvailable}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Revenue</p>
                <p className="text-lg font-bold text-emerald-700">
                  ₹{data.summary.totalRevenue.toFixed(2)}
                </p>
              </div>
            </div>

            {data.bookings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                <Users className="mx-auto mb-2 h-6 w-6 text-slate-400" />
                No tickets have been booked for this event yet.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-2.5">Attendee</th>
                      <th className="px-3 py-2.5">User ID</th>
                      <th className="px-3 py-2.5">Tickets</th>
                      <th className="px-3 py-2.5">Total</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Booked At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="px-3 py-2.5">
                          <p className="font-semibold text-slate-900">{b.user.name}</p>
                          <p className="text-xs text-slate-500">{b.user.email}</p>
                        </td>
                        <td className="px-3 py-2.5 font-mono text-xs text-slate-500">
                          {b.user.id}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-slate-900">{b.tickets}</td>
                        <td className="px-3 py-2.5 text-slate-700">₹{b.totalPrice.toFixed(2)}</td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                              b.status === 'confirmed'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-xs text-slate-500">
                          {new Date(b.bookedAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

