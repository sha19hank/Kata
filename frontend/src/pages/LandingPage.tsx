import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Lock,
  Mail,
  MapPin,
  Send,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import HoloMosaic from '../components/ui/HoloMosaic';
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
    previewBadge: 'BOOKING LIVE ~ ₹150.00',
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
      'Launch your club or college workspace with a custom code like COLLEGE-TECH. Share events publicly across campus or restrict sessions exclusively to your members.',
    bullets: [
      'Mandatory custom Organization Code so members find you effortlessly',
      'Optional department tags and full member moderation (add, block, remove)',
      'Dedicated Organization Detail Hub showing admins, members, and events',
    ],
    previewTitle: 'College Tech & Cultural Campus',
    previewBadge: 'ORG CODE: COLLEGE-TECH',
    previewRows: [
      { label: 'Admins & Co-Admins', value: 'Owner + Delegated Hosts' },
      { label: 'Audience Control', value: 'Public or Members-Only', accent: true },
      { label: 'Member Moderation', value: 'Add, Block & Remove Controls' },
    ],
  },
  organizers: {
    label: 'Orgs & Admins',
    eyebrow: 'For Event Heads & Companies',
    headline: 'Create an organization once, and unlock your full Admin Console.',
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
      { label: 'Confirmed Bookings', value: '42 attendees ~ ₹12,600.00', accent: true },
      { label: 'Capacity Action', value: '+50 seats added in 1 click' },
      { label: 'Concurrency Guard', value: 'Zero oversell under peak traffic' },
    ],
  },
};

export function LandingPage() {
  const { isAuthenticated, canAccessAdmin } = useAuth();
  const [activePersona, setActivePersona] = useState<PersonaKey>('attendees');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);

  const persona = PERSONA_DATA[activePersona];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  return (
    <main className="mx-auto max-w-6xl space-y-24 px-4 py-10 sm:px-6 sm:py-16">
      {/* Section 1: Dark Slate Hero with Mobbin HoloMosaic in Slate + Indigo + Emerald */}
      <section className="relative flex min-h-[540px] items-center overflow-hidden rounded-3xl border border-indigo-400/25 bg-[#0f172a] p-8 text-white shadow-2xl sm:p-14 lg:p-20">
        <HoloMosaic
          color="#0f172a"
          metalColor="#e0e7ff"
          spectrum="full"
          tileSize={1}
          gap={0.08}
          scatter={0.3}
          tilt={0.35}
          saturation={0.14}
          intensity={1.25}
          ripple={0.6}
          glitter={0.85}
          sheen={0.8}
          grain={0.08}
          speed={0.5}
          intro={true}
          mouseInteraction={true}
          flipOnClick={true}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_left,rgba(15,23,42,0.94)_0%,rgba(15,23,42,0.8)_55%,rgba(15,23,42,0.52)_100%)]"
        />

        <div className="relative z-10 max-w-3xl space-y-7">
          <span className="inline-flex items-center rounded-full border border-indigo-400/35 bg-indigo-950/75 px-4 py-1.5 font-mono text-xs font-medium tracking-wide text-indigo-200 backdrop-blur-sm">
            Campus &amp; Organization Event Platform
          </span>

          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-6xl">
            Where Every Campus Moment Finds Its{' '}
            <span className="font-editorial text-5xl font-normal italic text-indigo-200 sm:text-7xl">
              Crowd.
            </span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
            Welcome to <span className="font-semibold text-white">Karyakram</span> ~ discover live
            fests and auditorium talks, reserve seats with zero overselling, follow clubs by custom
            code, and unlock your organization&apos;s Admin Console in one unified space.
          </p>

          <div className="flex flex-wrap gap-3.5 pt-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-indigo-500"
                >
                  Explore Upcoming Events
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/bookings"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-slate-900/65 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-slate-800/80"
                >
                  My Bookings
                </Link>
                <Link
                  to="/organizations"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-slate-900/65 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-slate-800/80"
                >
                  Organizations
                </Link>
                {canAccessAdmin && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-500"
                  >
                    Admin Console
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/auth?mode=register"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-indigo-500"
                >
                  Join Free &amp; Explore Events
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-slate-900/65 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-slate-800/80"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-2 pt-3 font-mono text-xs text-slate-300">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Atomic Seat Locking
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-indigo-400" />
              Custom Org Codes
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-slate-300" />
              Click or hover tiles to flip
            </span>
          </div>
        </div>
      </section>

      {/* Section 2: Soft Pastel Indigo Interactive Workflow Showcase */}
      <section className="space-y-8 rounded-3xl border border-indigo-200/70 bg-indigo-50/75 p-7 shadow-xs sm:p-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl space-y-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-700">
              Built for Every Role
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              One Platform,{' '}
              <span className="font-editorial text-4xl font-normal italic text-indigo-700 sm:text-5xl">
                Tailored
              </span>{' '}
              Workflows
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Platform workflows"
            className="inline-flex w-fit max-w-full shrink-0 flex-nowrap items-center gap-1 overflow-x-auto rounded-2xl border border-indigo-200/70 bg-white/95 p-1.5 shadow-xs"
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
                  className={`shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-900'
                  }`}
                >
                  {PERSONA_DATA[key].label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-10">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-block rounded-full bg-indigo-50 px-3.5 py-1 font-mono text-xs font-semibold text-indigo-700">
              {persona.eyebrow}
            </span>
            <h3 className="text-2xl font-bold leading-snug text-slate-900">{persona.headline}</h3>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">{persona.summary}</p>
            <ul className="space-y-3 pt-2">
              {persona.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-emerald-200/70 bg-emerald-50/55 p-6 lg:col-span-5">
            <div>
              <span className="inline-block rounded-md bg-white px-2.5 py-1 font-mono text-xs font-semibold text-emerald-800 shadow-2xs">
                {persona.previewBadge}
              </span>
              <h4 className="mt-4 text-lg font-bold text-slate-900">{persona.previewTitle}</h4>
              <dl className="mt-5 space-y-3.5 border-t border-emerald-200/60 pt-4 text-sm">
                {persona.previewRows.map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-3">
                    <dt className="text-slate-600">{row.label}</dt>
                    <dd
                      className={`font-semibold ${
                        row.accent ? 'text-emerald-800' : 'text-slate-900'
                      }`}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-7 border-t border-emerald-200/60 pt-4">
              <Link
                to={isAuthenticated ? '/events' : '/auth?mode=register'}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:text-indigo-800"
              >
                {isAuthenticated ? 'Try this workflow now' : 'Create a free account to try'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Dark Slate 4-Pillar Engineering Craft Band */}
      <section className="space-y-8 rounded-3xl bg-slate-900 p-8 text-white shadow-xl sm:p-12">
        <div className="max-w-2xl space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Crafted Under the Hood
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Built for Reliability Under Peak Demand
          </h2>
          <p className="text-sm text-slate-300 sm:text-base">
            Every booking, cancellation, and permission boundary is backed by atomic database rules.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="group rounded-2xl border border-slate-700/80 bg-slate-800/75 p-6 transition duration-200 hover:-translate-y-1 hover:border-indigo-400/60 hover:bg-slate-800">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 transition group-hover:bg-indigo-600 group-hover:text-white">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-base font-bold text-white">Atomic Seat Locking</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Conditional database transactions ensure simultaneous checkouts never oversell the
              final seat.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-700/80 bg-slate-800/75 p-6 transition duration-200 hover:-translate-y-1 hover:border-indigo-400/60 hover:bg-slate-800">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 transition group-hover:bg-indigo-600 group-hover:text-white">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-base font-bold text-white">Live Booking Windows</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Announce events early and schedule exact opening and closing times so organizers get
              clean buffer time.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-700/80 bg-slate-800/75 p-6 transition duration-200 hover:-translate-y-1 hover:border-emerald-400/60 hover:bg-slate-800">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 transition group-hover:bg-emerald-600 group-hover:text-white">
              <Ticket className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-base font-bold text-white">Price-Locked Receipts</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Your booked unit and total price are snapshotted permanently, even if ticket prices
              change later.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-700/80 bg-slate-800/75 p-6 transition duration-200 hover:-translate-y-1 hover:border-emerald-400/60 hover:bg-slate-800">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 transition group-hover:bg-emerald-600 group-hover:text-white">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-base font-bold text-white">Scoped Org Governance</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Delegate co-admins, moderate members (add, block, remove), and track live attendee
              rosters per event.
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: Pastel Mint & Indigo How It Works + Organizer Plans */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-3xl border border-emerald-200/75 bg-emerald-50/65 p-8 shadow-xs sm:p-10 lg:col-span-5">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Simple Onboarding
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">How Karyakram Works</h2>
          <div className="mt-6 space-y-6">
            <div className="flex gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-mono text-xs font-bold text-white">
                01
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Register Once as an Attendee</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  Browse public campus events and manage your personal profile and bookings.
                </p>
              </div>
            </div>
            <div className="flex gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 font-mono text-xs font-bold text-white">
                02
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Follow or Create an Org</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  Connect using a custom org code, or create your own organization to activate the
                  Admin Console.
                </p>
              </div>
            </div>
            <div className="flex gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 font-mono text-xs font-bold text-white">
                03
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Book &amp; Host Seamlessly</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  Cancel eligible tickets anytime before start to automatically restore seats.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10 lg:col-span-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Organizer Plans (Anti-Spam Showcase)
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Tiered organizer model to keep spam off the platform while keeping attendee ticketing
                100% free.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1 font-mono text-xs font-semibold text-emerald-700">
              <CalendarCheck2 className="h-3.5 w-3.5" />
              Unlocked free for evaluation
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/75 p-6 transition hover:border-slate-300">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">Campus Starter</h3>
                <Building2 className="h-4 w-4 text-slate-400" />
              </div>
              <p className="mt-3 text-3xl font-bold text-indigo-600">₹0 / month</p>
              <ul className="mt-4 space-y-2 text-sm text-slate-600">
                <li>• Verified org with custom code</li>
                <li>• Public &amp; org-only events</li>
                <li>• Attendee list &amp; member moderation</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6 transition hover:border-indigo-300">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">Enterprise / Uni Pro</h3>
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
              </div>
              <p className="mt-3 text-3xl font-bold text-indigo-700">₹999 / month</p>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                <li>• Unlimited co-admins &amp; hosts</li>
                <li>• Scheduled booking windows</li>
                <li>• Custom banners &amp; priority placement</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: About & Contact Us */}
      <section
        id="contact"
        className="grid grid-cols-1 gap-8 rounded-3xl border border-slate-800 bg-slate-900 p-8 text-white shadow-xl sm:p-12 lg:grid-cols-12"
      >
        <div className="space-y-5 lg:col-span-6">
          <span className="inline-block rounded-full border border-indigo-400/30 bg-indigo-950/70 px-3.5 py-1 font-mono text-xs font-semibold text-indigo-200">
            About &amp; Contact
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Built for Campus Communities &amp; Modern Organizers
          </h2>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Karyakram brings college clubs, auditorium talks, cultural fests, and company gatherings
            onto one dependable ticketing platform. Designed with strict test-driven engineering so
            organizers never worry about overselling or unauthorized access.
          </p>

          <div className="space-y-3 pt-2 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-indigo-400" />
              <span>hello@karyakram.dev</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-emerald-400" />
              <span>Built for Colleges, Societies &amp; Organizations</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-700/80 bg-slate-800/75 p-6 lg:col-span-6">
          <h3 className="text-lg font-bold text-white">Send us a message</h3>
          <p className="mt-1 text-xs text-slate-400">
            Questions about onboarding your college society or organization? Drop a note below.
          </p>

          {contactSent ? (
            <div className="mt-5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 p-5 text-sm text-emerald-200">
              <p className="font-semibold">Message received!</p>
              <p className="mt-1 text-xs text-emerald-100/90">
                Thank you for reaching out to Karyakram. Our team will follow up via email.
              </p>
              <button
                type="button"
                onClick={() => setContactSent(false)}
                className="mt-3 text-xs font-semibold text-white underline"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1 block text-xs text-slate-300">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full rounded-xl border border-slate-600 bg-slate-900/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-1 block text-xs text-slate-300">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="you@college.edu"
                    className="w-full rounded-xl border border-slate-600 bg-slate-900/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-msg" className="mb-1 block text-xs text-slate-300">
                  Message
                </label>
                <textarea
                  id="contact-msg"
                  rows={3}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Tell us about your event or organization..."
                  className="w-full rounded-xl border border-slate-600 bg-slate-900/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                <Send className="h-4 w-4" />
                Send Message
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
