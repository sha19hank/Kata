import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  Clock,
  Lock,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { isAuthenticated, canAccessAdmin } = useAuth();

  return (
    <main className="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
      <section className="relative overflow-hidden rounded-3xl border border-indigo-200/40 bg-gradient-to-br from-slate-900 via-indigo-900 to-indigo-700 p-8 text-white shadow-xl sm:p-12">
        <div className="max-w-3xl space-y-5">
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-indigo-100">
            Campus &amp; Organization Event Platform
          </span>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Where Every Campus Moment Finds Its Crowd.
          </h1>

          <p className="text-base leading-relaxed text-indigo-100 sm:text-lg">
            Welcome to <span className="font-semibold text-white">Karyakram</span> — your single
            destination to discover campus fests, reserve auditorium seats in seconds, follow your
            favorite clubs or companies, and launch your own events without spreadsheet chaos.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-900 shadow-sm hover:bg-indigo-50"
                >
                  Explore Upcoming Events
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/bookings"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
                >
                  My Bookings
                </Link>
                <Link
                  to="/organizations"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
                >
                  Organizations
                </Link>
                {canAccessAdmin && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-400"
                  >
                    Admin Console
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/auth?mode=register"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-900 shadow-sm hover:bg-indigo-50"
                >
                  Join Free &amp; Explore Events
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Built for Both Sides of the Stage
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Whether you are grabbing front-row seats for a robotics talk or coordinating a 500-seat
            college festival, Karyakram keeps seats, schedules, and communities in sync.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <Ticket className="h-7 w-7 text-indigo-600" />
            <h3 className="mt-3 text-lg font-bold text-slate-900">No More Last-Minute FOMO</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              See exact seats remaining, filter events by venue, category, date, or price, lock in
              your ticket rate at booking time, and cancel seamlessly before kickoff.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <Building2 className="h-7 w-7 text-indigo-600" />
            <h3 className="mt-3 text-lg font-bold text-slate-900">Your Org, Your Rules</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Create your society, campus, or company hub with a unique custom code. Organize by
              department, appoint co-admins, moderate members, and host public or members-only
              events.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <ShieldCheck className="h-7 w-7 text-indigo-600" />
            <h3 className="mt-3 text-lg font-bold text-slate-900">Every Seat Accounted For</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Upload custom event banners, define live booking open/close windows, inspect who
              booked in real time, and top up auditorium capacity with zero overselling.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">How Karyakram Works</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="flex gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
              1
            </span>
            <div>
              <h3 className="font-semibold text-slate-900">Create One Unified Account</h3>
              <p className="mt-1 text-sm text-slate-600">
                Sign up once to browse public events and manage your bookings from a single profile.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
              2
            </span>
            <div>
              <h3 className="font-semibold text-slate-900">Connect or Launch an Org</h3>
              <p className="mt-1 text-sm text-slate-600">
                Follow a club using its Organization Code—or create your own organization to
                immediately unlock the Admin Console.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
              3
            </span>
            <div>
              <h3 className="font-semibold text-slate-900">Book &amp; Host Confidently</h3>
              <p className="mt-1 text-sm text-slate-600">
                Atomic seat locking prevents overbooking during peak drops while organizers get live
                attendee visibility.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-6 sm:grid-cols-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Lock className="h-4 w-4 text-indigo-600" />
            Atomic Seat Locking
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Clock className="h-4 w-4 text-indigo-600" />
            Live Booking Windows
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Users className="h-4 w-4 text-indigo-600" />
            Attendee &amp; Member Control
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <CalendarCheck2 className="h-4 w-4 text-indigo-600" />
            Instant Seat Restoration
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Organizer Plans (Product Showcase)</h2>
            <p className="text-sm text-slate-600">
              Designed with tiered organizer workspaces to keep spam off the platform while keeping
              attendee access 100% free.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <CalendarCheck2 className="h-3.5 w-3.5" />
            Unlocked free for evaluation
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-5">
            <h3 className="font-bold text-slate-900">Campus Starter</h3>
            <p className="mt-1 text-2xl font-extrabold text-indigo-600">₹0 / month</p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
              <li>• Verified organization workspace with custom code</li>
              <li>• Public &amp; organization-only event hosting</li>
              <li>• Live attendee list, seat top-ups &amp; member moderation</li>
            </ul>
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5">
            <h3 className="font-bold text-slate-900">Enterprise / University Pro</h3>
            <p className="mt-1 text-2xl font-extrabold text-indigo-600">₹999 / month</p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
              <li>• Unlimited co-admins &amp; department-scoped hosts</li>
              <li>• Scheduled booking open &amp; close windows</li>
              <li>• Custom event banners &amp; priority campus discovery</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
