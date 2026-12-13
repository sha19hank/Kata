import { ArrowRight, Building2, CalendarCheck2, ShieldCheck, Sparkles, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';

export function LandingPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-16">
      <section className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 p-8 text-white shadow-lg sm:p-12">
        <div className="max-w-2xl space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">
            <Sparkles className="h-3.5 w-3.5" />
            Campus & Organization Event Platform
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Find Events across your campus. Welcome to Karyakram.
          </h1>
          <p className="text-base text-indigo-100 sm:text-lg">
            Discover tech fests, auditorium talks, cultural carnivals, and internal company
            gatherings. Reserve seats in seconds or create your own organization to host events.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/auth?mode=register"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm hover:bg-indigo-50"
            >
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Ticket className="h-7 w-7 text-indigo-600" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">Instant Ticket Booking</h2>
          <p className="mt-1 text-sm text-slate-600">
            Browse upcoming public and campus events with live seat counts, booking windows, and
            one-click cancellation before start.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Building2 className="h-7 w-7 text-indigo-600" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">Organization Communities</h2>
          <p className="mt-1 text-sm text-slate-600">
            Follow clubs, colleges, or companies via their custom Organization Code to unlock
            members-only sessions.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <ShieldCheck className="h-7 w-7 text-indigo-600" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">Create Org → Unlock Admin</h2>
          <p className="mt-1 text-sm text-slate-600">
            Start as a standard attendee anytime. Create an organization to activate your Admin
            Console, invite co-admins, and track attendees.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Organizer Tiers (Product Showcase)</h2>
            <p className="text-sm text-slate-600">
              Planned subscription model to prevent event spam while keeping attendee access free.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <CalendarCheck2 className="h-3.5 w-3.5" />
            Free during assessment demo
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-5">
            <h3 className="font-bold text-slate-900">Campus Starter</h3>
            <p className="mt-1 text-2xl font-extrabold text-indigo-600">₹0 / month</p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
              <li>• Create 1 verified organization with custom code</li>
              <li>• Public & member-only event hosting</li>
              <li>• Real-time attendee list & seat management</li>
            </ul>
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5">
            <h3 className="font-bold text-slate-900">Enterprise / University Pro</h3>
            <p className="mt-1 text-2xl font-extrabold text-indigo-600">₹999 / month</p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
              <li>• Unlimited co-admins & sub-organizers</li>
              <li>• Scheduled booking open/close windows</li>
              <li>• Custom event banners & department targeting</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}

