import { ArrowLeft, Calendar, Check, Copy, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bookTickets } from '../api/bookings.api';
import { assignCoAdmin, getOrganizationDetails } from '../api/organizations.api';
import { EventCard } from '../components/events/EventCard';
import { Alert } from '../components/ui/Alert';
import { OrganizationDetailsResponse } from '../types/api';

export function OrganizationDetailPage() {
  const { orgCode } = useParams<{ orgCode: string }>();
  const [details, setDetails] = useState<OrganizationDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [coAdminEmail, setCoAdminEmail] = useState('');
  const [bookingEventId, setBookingEventId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadDetails = useCallback(async () => {
    if (!orgCode) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getOrganizationDetails(orgCode);
      setDetails(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load organization details');
    } finally {
      setLoading(false);
    }
  }, [orgCode]);

  useEffect(() => {
    void loadDetails();
  }, [loadDetails]);

  const handleAssignCoAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!details || !coAdminEmail.trim()) return;
    setError(null);
    setSuccess(null);
    try {
      await assignCoAdmin(details.organization.id, coAdminEmail.trim());
      setCoAdminEmail('');
      await loadDetails();
      setSuccess('Co-Admin assigned successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign co-admin');
    }
  };

  const handleBook = async (eventId: string, tickets: number) => {
    setBookingEventId(eventId);
    setError(null);
    setSuccess(null);
    try {
      const booking = await bookTickets(eventId, tickets);
      setDetails((prev) =>
        prev
          ? {
              ...prev,
              events: prev.events.map((evt) =>
                evt.id === eventId
                  ? { ...evt, seatsAvailable: Math.max(0, evt.seatsAvailable - tickets) }
                  : evt,
              ),
            }
          : prev,
      );
      setSuccess(
        `Booked ${booking.tickets} ticket(s). Total paid: ₹${booking.totalPrice.toFixed(2)}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setBookingEventId(null);
    }
  };

  const copyOrgCode = async () => {
    if (!details) return;
    try {
      await navigator.clipboard.writeText(details.organization.orgCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
      </main>
    );
  }

  if (!details) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Alert variant="error" message={error || 'Organization not found'} />
        <Link
          to="/organizations"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Organizations
        </Link>
      </main>
    );
  }

  const isOwnerOrAdmin = details.myRole === 'OWNER' || details.myRole === 'ADMIN';

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <Link
        to="/organizations"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Organizations
      </Link>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={copyOrgCode}
                className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                {details.organization.orgCode}
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                Your Role: {details.myRole}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              {details.organization.name}
            </h1>
            {details.organization.description && (
              <p className="mt-1 text-sm text-slate-600">{details.organization.description}</p>
            )}
          </div>

          <div className="flex gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-center">
              <p className="text-xs text-slate-500">Members</p>
              <p className="text-xl font-bold text-slate-900">{details.memberCount}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-center">
              <p className="text-xs text-slate-500">Admins</p>
              <p className="text-xl font-bold text-indigo-600">{details.admins.length}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-center">
              <p className="text-xs text-slate-500">Events</p>
              <p className="text-xl font-bold text-slate-900">{details.events.length}</p>
            </div>
          </div>
        </div>
      </section>

      {error && <Alert variant="error" message={error} />}
      {success && <Alert variant="success" message={success} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 font-bold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
            Admins & Co-Admins
          </h2>
          <ul className="space-y-2">
            {details.admins.map((admin) => (
              <li
                key={admin.userId}
                className="flex items-center justify-between rounded-xl border border-slate-100 p-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{admin.name}</p>
                  <p className="text-xs text-slate-500">
                    {admin.email}
                    {admin.department ? ` • ${admin.department}` : ''}
                  </p>
                </div>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {admin.memberRole}
                </span>
              </li>
            ))}
          </ul>

          {isOwnerOrAdmin && (
            <form onSubmit={handleAssignCoAdmin} className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
              <input
                type="email"
                required
                placeholder="Assign co-admin by user email"
                value={coAdminEmail}
                onChange={(e) => setCoAdminEmail(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <UserPlus className="h-4 w-4" />
                Add Co-Admin
              </button>
            </form>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 font-bold text-slate-900">
            <Users className="h-5 w-5 text-indigo-600" />
            Members ({details.memberCount})
          </h2>
          {details.members ? (
            <ul className="max-h-64 space-y-2 overflow-y-auto">
              {details.members.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-900">{m.user.name}</p>
                    <p className="text-xs text-slate-500">
                      {m.user.email}
                      {m.department ? ` • ${m.department}` : ''}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {m.memberRole}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              This organization has <span className="font-bold">{details.memberCount}</span>{' '}
              connected member(s). Individual member emails are visible only to organization admins.
            </p>
          )}
        </section>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <Calendar className="h-5 w-5 text-indigo-600" />
            Organization Events
          </h2>
          {(details.myRole === 'OWNER' ||
            details.myRole === 'CO_ADMIN' ||
            details.myRole === 'ADMIN') && (
            <Link
              to="/admin"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Manage in Admin Console →
            </Link>
          )}
        </div>

        {details.events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No events have been published by this organization yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {details.events.map((evt) => (
              <EventCard
                key={evt.id}
                event={evt}
                onBook={handleBook}
                isBooking={bookingEventId === evt.id}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

