import {
  ArrowLeft,
  Ban,
  Calendar,
  Check,
  Copy,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bookTickets } from '../api/bookings.api';
import {
  addOrgMember,
  assignCoAdmin,
  blockOrgMember,
  getOrganizationDetails,
  removeOrgMember,
  unblockOrgMember,
} from '../api/organizations.api';
import { EventCard } from '../components/events/EventCard';
import { Alert } from '../components/ui/Alert';
import { OrganizationDetailsResponse } from '../types/api';

export function OrganizationDetailPage() {
  const { orgCode } = useParams<{ orgCode: string }>();
  const [details, setDetails] = useState<OrganizationDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const [coAdminEmail, setCoAdminEmail] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberDept, setMemberDept] = useState('');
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

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!details || !memberEmail.trim()) return;
    setError(null);
    setSuccess(null);
    try {
      await addOrgMember(details.organization.id, {
        email: memberEmail.trim(),
        department: memberDept.trim() || undefined,
      });
      setMemberEmail('');
      setMemberDept('');
      await loadDetails();
      setSuccess('Member added to organization.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add member');
    }
  };

  const handleToggleBlock = async (userId: string, currentStatus: 'ACTIVE' | 'BLOCKED') => {
    if (!details) return;
    setError(null);
    setSuccess(null);
    try {
      if (currentStatus === 'BLOCKED') {
        await unblockOrgMember(details.organization.id, userId);
        setSuccess('Member unblocked.');
      } else {
        await blockOrgMember(details.organization.id, userId);
        setSuccess('Member blocked from this organization.');
      }
      await loadDetails();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update member status');
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!details) return;
    setError(null);
    setSuccess(null);
    try {
      await removeOrgMember(details.organization.id, userId);
      await loadDetails();
      setSuccess('Member removed from organization.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove member');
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

  const isOwnerOrGlobalAdmin = details.myRole === 'OWNER' || details.myRole === 'ADMIN';
  const isManager = isOwnerOrGlobalAdmin || details.myRole === 'CO_ADMIN';

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <Link
        to="/organizations"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Organizations
      </Link>

      <section className="rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 p-7 text-white shadow-lg">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={copyOrgCode}
                className="inline-flex items-center gap-1 rounded-md border border-indigo-300/30 bg-indigo-500/20 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-100 hover:bg-indigo-500/30"
              >
                {details.organization.orgCode}
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
              <span className="rounded-full bg-white/15 px-3 py-0.5 font-mono text-xs font-semibold text-white">
                Your Role: {details.myRole}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
              {details.organization.name}
            </h1>
            {details.organization.description && (
              <p className="mt-1.5 text-sm text-indigo-100">{details.organization.description}</p>
            )}
          </div>

          <div className="flex gap-3">
            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-xs text-indigo-200">Active Members</p>
              <p className="text-xl font-bold text-white">{details.memberCount}</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-xs text-indigo-200">Admins</p>
              <p className="text-xl font-bold text-emerald-300">{details.admins.length}</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-xs text-indigo-200">Events</p>
              <p className="text-xl font-bold text-white">{details.events.length}</p>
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

          {isOwnerOrGlobalAdmin && (
            <form
              onSubmit={handleAssignCoAdmin}
              className="mt-4 flex gap-2 border-t border-slate-100 pt-4"
            >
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

          {isManager && (
            <form onSubmit={handleAddMember} className="mb-4 flex flex-col gap-2 sm:flex-row">
              <input
                type="email"
                required
                placeholder="Add member email"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Dept (optional)"
                value={memberDept}
                onChange={(e) => setMemberDept(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm sm:w-32"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <UserPlus className="h-4 w-4" />
                Add
              </button>
            </form>
          )}

          {details.members ? (
            <ul className="max-h-72 space-y-2 overflow-y-auto">
              {details.members.map((m) => {
                const canModerate =
                  m.memberRole !== 'OWNER' &&
                  (isOwnerOrGlobalAdmin || m.memberRole !== 'CO_ADMIN');
                return (
                  <li
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-2.5 text-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-slate-900">{m.user.name}</p>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          {m.memberRole}
                        </span>
                        {m.status === 'BLOCKED' && (
                          <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                            BLOCKED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {m.user.email}
                        {m.department ? ` • ${m.department}` : ''}
                      </p>
                    </div>

                    {canModerate && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleToggleBlock(m.userId, m.status)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                            m.status === 'BLOCKED'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                          }`}
                        >
                          {m.status === 'BLOCKED' ? (
                            <>
                              <UserCheck className="h-3.5 w-3.5" /> Unblock
                            </>
                          ) : (
                            <>
                              <Ban className="h-3.5 w-3.5" /> Block
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRemoveMember(m.userId)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                        >
                          <UserX className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              This organization has <span className="font-bold">{details.memberCount}</span>{' '}
              active member(s). Member directory and moderation tools are available to organization
              admins.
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
          {isManager && (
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
