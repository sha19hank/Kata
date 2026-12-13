import { Pencil, Plus, PlusCircle, RefreshCw, Trash2, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  listManagedEvents,
  updateEvent,
} from '../api/events.api';
import { getMyOrganizations } from '../api/organizations.api';
import { AddSeatsModal } from '../components/admin/AddSeatsModal';
import { EventAttendeesModal } from '../components/admin/EventAttendeesModal';
import { EventFormModal } from '../components/admin/EventFormModal';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../context/AuthContext';
import { CreateEventPayload, EventItem, OrganizationMembershipItem } from '../types/api';

export function AdminEventsPage() {
  const { isAdmin } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [manageableOrgs, setManageableOrgs] = useState<OrganizationMembershipItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);
  const [attendeesTarget, setAttendeesTarget] = useState<EventItem | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [list, orgs] = await Promise.all([listManagedEvents(), getMyOrganizations()]);
      setEvents(list);
      setManageableOrgs(
        orgs.filter((m) => m.memberRole === 'OWNER' || m.memberRole === 'CO_ADMIN'),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  // Keep seat counts synchronized when user switches tabs or returns from booking
  useEffect(() => {
    const onFocus = () => {
      void loadAll();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void loadAll();
      }
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [loadAll]);

  const handleSave = async (payload: CreateEventPayload) => {
    if (editingEvent) {
      const updated = await updateEvent(editingEvent.id, payload);
      setEvents((prev) =>
        prev.map((e) =>
          e.id === updated.id
            ? { ...updated, confirmedTicketsBooked: e.confirmedTicketsBooked }
            : e,
        ),
      );
      setSuccess(`Updated "${updated.name}".`);
    } else {
      const created = await createEvent(payload);
      setEvents((prev) => [...prev, { ...created, confirmedTicketsBooked: 0 }]);
      setSuccess(`Created "${created.name}".`);
    }
  };

  const handleAddSeats = async (eventId: string, seats: number) => {
    const updated = await addEventSeats(eventId, seats);
    setEvents((prev) =>
      prev.map((e) =>
        e.id === updated.id
          ? { ...updated, confirmedTicketsBooked: e.confirmedTicketsBooked }
          : e,
      ),
    );
    setSuccess(`Added ${seats} seat(s) to "${updated.name}".`);
  };

  const handleDelete = async (event: EventItem) => {
    setError(null);
    setSuccess(null);
    try {
      await deleteEvent(event.id);
      setEvents((prev) => prev.filter((e) => e.id !== event.id));
      setSuccess(`Deleted "${event.name}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event');
    }
  };

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-indigo-200/70 bg-indigo-50/70 p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Admin Event Console
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, edit, delete events, add seats, and click any event to inspect who booked
            tickets.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadAll()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingEvent(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Event
          </button>
        </div>
      </div>

      {error && <Alert variant="error" message={error} />}
      {success && <Alert variant="success" message={success} />}

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-medium text-slate-700">No managed events created yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Event (Click for Attendees)</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Seats Left</th>
                <th className="px-4 py-3">Booked</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((event) => (
                <tr key={event.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600">
                    {event.eventCode}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setAttendeesTarget(event)}
                      className="text-left font-semibold text-indigo-700 hover:underline"
                    >
                      {event.name}
                    </button>
                    <p className="text-xs text-slate-500">
                      {event.venue} • {event.category}
                      {event.visibility === 'ORG_ONLY' ? ' • Org Only' : ''}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {new Date(event.dateTime).toLocaleString()}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                    {event.ticketPrice === 0 ? 'Free' : `₹${event.ticketPrice.toFixed(2)}`}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                    {event.seatsAvailable}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-indigo-600">
                    {event.confirmedTicketsBooked ?? 0}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setAttendeesTarget(event)}
                        title="View Bookings & Attendees"
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                      >
                        <Users className="h-3.5 w-3.5" />
                        Bookings
                      </button>
                      <button
                        type="button"
                        onClick={() => setSeatsTarget(event)}
                        title="Add Seats"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                        Seats
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEvent(event);
                          setFormOpen(true);
                        }}
                        title="Edit Event"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(event)}
                        title="Delete Event"
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formOpen && (
        <EventFormModal
          initialEvent={editingEvent}
          manageableOrgs={manageableOrgs}
          isGlobalAdmin={isAdmin}
          onClose={() => setFormOpen(false)}
          onSave={handleSave}
        />
      )}

      {seatsTarget && (
        <AddSeatsModal
          event={seatsTarget}
          onClose={() => setSeatsTarget(null)}
          onConfirm={handleAddSeats}
        />
      )}

      {attendeesTarget && (
        <EventAttendeesModal
          event={attendeesTarget}
          onClose={() => setAttendeesTarget(null)}
        />
      )}
    </main>
  );
}
