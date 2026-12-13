import { ImagePlus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { resolveAssetUrl, uploadImage } from '../../api/client';
import { CreateEventPayload, EventItem, OrganizationMembershipItem } from '../../types/api';
import { Alert } from '../ui/Alert';

interface EventFormModalProps {
  initialEvent?: EventItem | null;
  manageableOrgs?: OrganizationMembershipItem[];
  isGlobalAdmin?: boolean;
  onClose: () => void;
  onSave: (payload: CreateEventPayload) => Promise<void>;
}

const PRESET_CATEGORIES = ['conference', 'concert', 'sports', 'theatre'];

function toLocalDateTimeInput(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function EventFormModal({
  initialEvent,
  manageableOrgs = [],
  isGlobalAdmin = false,
  onClose,
  onSave,
}: EventFormModalProps) {
  const initialCat = initialEvent?.category?.toLowerCase() || 'conference';
  const isInitialPreset = PRESET_CATEGORIES.includes(initialCat);

  const [eventCode, setEventCode] = useState(initialEvent?.eventCode || '');
  const [name, setName] = useState(initialEvent?.name || '');
  const [venue, setVenue] = useState(initialEvent?.venue || '');
  const [categoryChoice, setCategoryChoice] = useState(isInitialPreset ? initialCat : '__custom__');
  const [customCategory, setCustomCategory] = useState(isInitialPreset ? '' : initialCat);
  const [dateTime, setDateTime] = useState(toLocalDateTimeInput(initialEvent?.dateTime));
  const [endDateTime, setEndDateTime] = useState(toLocalDateTimeInput(initialEvent?.endDateTime));
  const [bookingOpenAt, setBookingOpenAt] = useState(
    toLocalDateTimeInput(initialEvent?.bookingOpenAt),
  );
  const [bookingCloseAt, setBookingCloseAt] = useState(
    toLocalDateTimeInput(initialEvent?.bookingCloseAt),
  );
  const [ticketPrice, setTicketPrice] = useState(String(initialEvent?.ticketPrice ?? 0));
  const [seatsAvailable, setSeatsAvailable] = useState(
    String(initialEvent?.seatsAvailable ?? 100),
  );
  const [bannerUrl, setBannerUrl] = useState(initialEvent?.bannerUrl || '');
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [description, setDescription] = useState(initialEvent?.description || '');
  const [organizationId, setOrganizationId] = useState(
    initialEvent?.organizationId ||
      (!isGlobalAdmin && manageableOrgs.length > 0 ? manageableOrgs[0].organizationId : ''),
  );
  const [visibility, setVisibility] = useState<'PUBLIC' | 'ORG_ONLY'>(
    initialEvent?.visibility || 'PUBLIC',
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleBannerFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadingBanner(true);
    try {
      const uploaded = await uploadImage('/uploads/banner', file);
      setBannerUrl(uploaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Banner upload failed');
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const finalCategory =
      categoryChoice === '__custom__' ? customCategory.trim() : categoryChoice;
    if (finalCategory.length < 2) {
      setError('Please enter a valid category (at least 2 characters)');
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        eventCode: eventCode.trim(),
        name: name.trim(),
        venue: venue.trim(),
        category: finalCategory,
        dateTime: new Date(dateTime).toISOString(),
        endDateTime: endDateTime ? new Date(endDateTime).toISOString() : null,
        bookingOpenAt: bookingOpenAt ? new Date(bookingOpenAt).toISOString() : null,
        bookingCloseAt: bookingCloseAt ? new Date(bookingCloseAt).toISOString() : null,
        ticketPrice: Number(ticketPrice),
        seatsAvailable: Number(seatsAvailable),
        bannerUrl: bannerUrl.trim() || null,
        description: description.trim() || undefined,
        organizationId: organizationId || null,
        visibility,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save event');
    } finally {
      setSubmitting(false);
    }
  };

  const previewUrl = resolveAssetUrl(bannerUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {initialEvent ? 'Update Event' : 'Create New Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4">
            <Alert variant="error" message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Event Code</label>
              <input
                required
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                placeholder="TECH-2026-01"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Category</label>
              <select
                value={categoryChoice}
                onChange={(e) => setCategoryChoice(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="conference">Conference</option>
                <option value="concert">Concert</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
                <option value="__custom__">Custom category...</option>
              </select>
            </div>
          </div>

          {categoryChoice === '__custom__' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Custom Category Name
              </label>
              <input
                required
                minLength={2}
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="e.g. Robotics Hackathon, Workshop, Cultural Fest"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Event Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Annual Robotics Symposium"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Venue</label>
            <input
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Main Auditorium"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Price (₹)</label>
              <input
                type="number"
                min={0}
                step="0.01"
                required
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Available Seats
              </label>
              <input
                type="number"
                min={0}
                step={1}
                required
                value={seatsAvailable}
                onChange={(e) => setSeatsAvailable(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Event Start Date & Time
              </label>
              <input
                type="datetime-local"
                required
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Event End Time (Optional)
              </label>
              <input
                type="datetime-local"
                value={endDateTime}
                onChange={(e) => setEndDateTime(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="mb-2 text-xs font-semibold text-slate-700">
              Booking Window (Optional — leave blank to keep booking open until event start)
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-600">Booking Opens At</label>
                <input
                  type="datetime-local"
                  value={bookingOpenAt}
                  onChange={(e) => setBookingOpenAt(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-600">Booking Closes At</label>
                <input
                  type="datetime-local"
                  value={bookingCloseAt}
                  onChange={(e) => setBookingCloseAt(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Banner Image (Optional)
              </span>
              {bannerUrl && (
                <button
                  type="button"
                  onClick={() => setBannerUrl('')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                >
                  <Trash2 className="h-3 w-3" /> Remove
                </button>
              )}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                <ImagePlus className="h-4 w-4 text-indigo-600" />
                {uploadingBanner ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleBannerFile}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
                placeholder="Or paste image URL (https://...)"
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Banner preview"
                className="mt-2 h-28 w-full rounded-lg border border-slate-200 object-cover"
              />
            )}
          </div>

          {(manageableOrgs.length > 0 || isGlobalAdmin) && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Organization {isGlobalAdmin ? '(Optional)' : '(Required)'}
                </label>
                <select
                  required={!isGlobalAdmin}
                  value={organizationId}
                  onChange={(e) => setOrganizationId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {isGlobalAdmin && <option value="">Platform-wide (No Org)</option>}
                  {manageableOrgs.map((m) => (
                    <option key={m.organizationId} value={m.organizationId}>
                      {m.organization.name} ({m.organization.orgCode})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Audience</label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as 'PUBLIC' | 'ORG_ONLY')}
                  disabled={!organizationId}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
                >
                  <option value="PUBLIC">Public (All Users)</option>
                  <option value="ORG_ONLY">Organization Members Only</option>
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Description (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploadingBanner}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : initialEvent ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
