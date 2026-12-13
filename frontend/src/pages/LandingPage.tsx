import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Lock,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HoloMosaic } from '../components/ui/HoloMosaic';
import { useAuth } from '../context/AuthContext';

type PersonaKey = 'attendees' | 'clubs' | 'organizers';

const PERSONA_DATA: Record<
  PersonaKey,
  {
    label: string;
    eyebrow: string;
    headline: string;
    summary: string;
    bullets: string[];
    previewTitle: string;
    previewBadge: string;
    previewRows: Array<{ label: string; value: string; accent?: boolean }>;
  }
> = {
  attendees: {
    label: 'Attendees',
    eyebrow: 'For Students & Guests',
    headline: 'Spot every event worth showing up for, before seats vanish.',
    summary:
      'Filter across campus fests, concerts, sports finals, and company talks in seconds. Lock your ticket price at checkout and cancel cleanly if plans change.',
    bullets: [
      'Filter by name, venue, custom category, date window, and budget',
      'Live seat availability and clear booking open/close countdowns',
      'Instant ticket receipts with price-lock protection and 1-click cancel',
    ],
    previewTitle: 'Building Craft-Driven Software Systems',
    previewBadge: 'BOOKING LIVE • ₹150.00',
    previewRows: [
      { label: 'Venue', value: 'Main Campus Auditorium' },
      { label: 'Seats Remaining', value: '498 / 500 available', accent: true },
      { label: 'Booking Window', value: 'Open until event start' },
    ],
  },
  clubs: {
    label: 'Clubs & Societies',
    eyebrow: 'For Campus Chapters & Communities',
    headline: 'Give your members one verified home with a custom org code.',
    summary:
      'Launch your club or college workspace with a custom code like KIIT-TECH. Share events publicly across campus or restrict sessions exclusively to your members.',
    bullets: [
      'Mandatory custom Organization Code so members find you effortlessly',
      'Optional department tags and full member moderation (add, block, remove)',
      'Dedicated Organization Detail Hub showing admins, members, and events',
    ],
    previewTitle: 'KIIT Tech & Cultural Campus',
    previewBadge: 'ORG CODE: KIIT-TECH',
    previewRows: [
      { label: 'Admins & Co-Admins', value: 'Owner + Delegated Hosts' },
      { label: 'Audience Control', value: 'Public or Members-Only', accent: true },
      { label: 'Member Moderation', value: 'Add, Block & Remove Controls' },
    ],
  },
  organizers: {
    label: 'Organizations & Admins',
    eyebrow: 'For Event Heads & Companies',
    headline: 'Create an organization once—unlock your full Admin Console.',
    summary:
      'No separate admin signup loopholes. Any member who creates an organization automatically gets scoped Admin tools to host events, upload banners, and inspect attendees.',
    bullets: [
      'Upload custom event banners and define custom event categories',
      'Schedule exact booking open & close windows for smooth registration buffer',
      'Click any event in Admin Console to inspect every attendee & revenue stat',
    ],
    previewTitle: 'Admin Event Insights',
    previewBadge: 'LIVE INVENTORY SYNC',
    previewRows: [
      { label: 'Confirmed Bookings', value: '42 attendees • ₹12,600.00', accent: true },
      { label: 'Capacity Action', value: '+50 seats added in 1 click' },
      { label: 'Concurrency Guard', value: 'Zero oversell under peak traffic' },
    ],
  },
};

export function LandingPage() {
  const { isAuthenticated, canAccessAdmin } = useAuth();
  const [activePersona, setActivePersona] = useState<PersonaKey>('attendees');
  const persona = PERSONA_DATA[activePersona];

  return (
    <main className="mx-auto max-w-6xl space-y-14 px-4 py-8 sm:px-6 sm:py-12">
      {/* Section 1: Hero with Interactive Holo Mosaic Backdrop (Slate + Indigo + Emerald) */}
      <section className="relative overflow-hidden rounded-3xl border border-indigo-500/30 bg-slate-900 p-7 text-white shadow-xl sm:p-12">
        <HoloMosaic tileSize={38} />
        {/* Protective radial scrim keeps foreground text razor-sharp without hiding the mosaic */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(15,23,42,0.92)_0%,rgba(15,23,42,0.78)_55%,rgba(15,23,42,0.58)_100%)]"
        />

        <div className="relative z-10 max-w-3xl space-y-5">
          <span className="inline-flex items-center rounded-full border border-indigo-400/30 bg-indigo-950/70 px-3.5 py-1 text-xs font-semibold tracking-wide text-indigo-200 backdrop-blur-sm">
            Campus &amp; Organization Event Platform
          </span>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            Where Every Campus Moment Finds Its Crowd.
          </h1>

          <p className="text-base leading-relaxed text-slate-200 sm:text-lg">
            Welcome to <span className="font-semibold text-white">Karyakram</span> — discover live
            fests and auditorium talks, reserve seats with zero overselling, follow clubs by custom
            code, and unlock your organization&apos;s Admin Console in one unified platform.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-500"
                >
                  Explore Upcoming Events
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/bookings"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-slate-900/60 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-slate-800/80"
                >
                  My Bookings
                </Link>
                <Link
                  to="/organizations"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-slate-900/60 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-slate-800/80"
                >
                  Organizations
                </Link>
                {canAccessAdmin && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-500"
                  >
                    Admin Console
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/auth?mode=register"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-500"
                >
                  Join Free &amp; Explore Events
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-slate-900/60 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-slate-800/80"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 pt-4 text-xs font-medium text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Atomic Concurrent Seat Locking
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-indigo-400" />
              Custom Org Codes &amp; Co-Admins
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-400" />
              Move cursor or click tiles for Holo Mosaic wave
            </span>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Stakeholder Showcase (Inspired by modular enterprise tabs) */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Built for Every Role
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              One Platform, Tailored Workflows
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Platform workflows"
            className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs"
          >
            {(Object.keys(PERSONA_DATA) as PersonaKey[]).map((key) => {
              const active = activePersona === key;
              return (
                <button
                  key={key}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActivePersona(key)}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {PERSONA_DATA[key].label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-8">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {persona.eyebrow}
            </span>
            <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">{persona.headline}</h3>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">{persona.summary}</p>
            <ul className="space-y-2.5 pt-1">
              {persona.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:col-span-5">
            <div>
              <span className="inline-block rounded-md bg-indigo-100 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-800">
                {persona.previewBadge}
              </span>
              <h4 className="mt-3 text-lg font-bold text-slate-900">{persona.previewTitle}</h4>
              <dl className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm">
                {persona.previewRows.map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500">{row.label}</dt>
                    <dd
                      className={`font-semibold ${
                        row.accent ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-4">
              <Link
                to={isAuthenticated ? '/events' : '/auth?mode=register'}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                {isAuthenticated ? 'Try this workflow now' : 'Create a free account to try'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Interactive 4-Pillar Engineering & Product Guarantees Grid */}
      <section className="space-y-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Crafted Under the Hood
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Built for Reliability Under Peak Demand
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-bold text-slate-900">Atomic Seat Locking</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Conditional database transactions ensure simultaneous checkouts never oversell the
              final seat.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-bold text-slate-900">Live Booking Windows</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Announce events early and schedule exact opening and closing times so organizers get
              clean buffer time.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
              <Ticket className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-bold text-slate-900">Price-Locked Receipts</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Your booked unit and total price are snapshotted permanently, even if ticket prices
              change later.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-bold text-slate-900">Scoped Org Governance</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Delegate co-admins, moderate members (add, block, remove), and track live attendee
              rosters per event.
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: How It Works + Organizer Plans Showcase */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-5">
          <h2 className="text-xl font-bold text-slate-900">How Karyakram Works</h2>
          <div className="mt-5 space-y-5">
            <div className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                1
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Register Once as an Attendee</h3>
                <p className="mt-0.5 text-sm text-slate-600">
                  Browse public campus events and manage your personal profile and bookings.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                2
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Follow or Create an Org</h3>
                <p className="mt-0.5 text-sm text-slate-600">
                  Connect using a custom org code, or create your own organization to activate the
                  Admin Console.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                3
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Book &amp; Host Seamlessly</h3>
                <p className="mt-0.5 text-sm text-slate-600">
                  Cancel eligible tickets anytime before start to automatically restore seats.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Organizer Plans (Anti-Spam Showcase)
              </h2>
              <p className="text-sm text-slate-600">
                Tiered organizer model to prevent spam while keeping attendee ticketing 100% free.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CalendarCheck2 className="h-3.5 w-3.5" />
              Unlocked free for evaluation
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-5 transition hover:border-slate-300">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">Campus Starter</h3>
                <Building2 className="h-4 w-4 text-slate-400" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-indigo-600">₹0 / month</p>
              <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                <li>• Verified org with custom code</li>
                <li>• Public &amp; org-only events</li>
                <li>• Attendee list &amp; member moderation</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 transition hover:border-indigo-300">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">Enterprise / Uni Pro</h3>
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-indigo-600">₹999 / month</p>
              <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                <li>• Unlimited co-admins &amp; hosts</li>
                <li>• Scheduled booking windows</li>
                <li>• Custom banners &amp; priority placement</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
