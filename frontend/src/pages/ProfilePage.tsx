import { Building2, Calendar, Camera, KeyRound, Mail, Phone, Ticket, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyBookings } from '../api/bookings.api';
import { resolveAssetUrl, uploadImage } from '../api/client';
import { getMyOrganizations } from '../api/organizations.api';
import { changeMyPassword, updateMyProfile } from '../api/users.api';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../context/AuthContext';
import { BookingItem, OrganizationMembershipItem } from '../types/api';

export function ProfilePage() {
  const { profile, stats, refreshProfile } = useAuth();

  const [name, setName] = useState(profile?.name || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [affiliation, setAffiliation] = useState(profile?.affiliation || '');
  const [department, setDepartment] = useState(profile?.department || '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatarUrl || '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [memberships, setMemberships] = useState<OrganizationMembershipItem[]>([]);
  const [recentBookings, setRecentBookings] = useState<BookingItem[]>([]);

  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [changingPass, setChangingPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setBio(profile.bio || '');
      setPhone(profile.phone || '');
      setAffiliation(profile.affiliation || '');
      setDepartment(profile.department || '');
      setAvatarUrl(profile.avatarUrl || '');
    }
  }, [profile]);

  useEffect(() => {
    void refreshProfile();
    getMyOrganizations().then(setMemberships).catch(() => {});
    getMyBookings()
      .then((list) => setRecentBookings(list.slice(0, 5)))
      .catch(() => {});
  }, [refreshProfile]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setError(null);
    setSuccess(null);
    try {
      const uploadedUrl = await uploadImage('/uploads/avatar', file);
      setAvatarUrl(uploadedUrl);
      await updateMyProfile({ avatarUrl: uploadedUrl });
      await refreshProfile();
      setSuccess('Profile photo updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload profile photo');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await updateMyProfile({
        name: name.trim(),
        bio: bio.trim() || null,
        phone: phone.trim() || null,
        affiliation: affiliation.trim() || null,
        department: department.trim() || null,
        avatarUrl: avatarUrl || null,
      });
      await refreshProfile();
      setSuccess('Profile details saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPass(true);
    setError(null);
    setSuccess(null);
    try {
      await changeMyPassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setSuccess('Password changed successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to change password');
    } finally {
      setChangingPass(false);
    }
  };

  const resolvedAvatar = resolveAssetUrl(avatarUrl || profile?.avatarUrl);
  const initials = (profile?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <section className="flex flex-col justify-between gap-6 rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 p-7 text-white shadow-lg sm:flex-row sm:items-center sm:p-9">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className="relative">
            {resolvedAvatar ? (
              <img
                src={resolvedAvatar}
                alt={profile?.name}
                className="h-22 w-22 rounded-full border-2 border-indigo-300/60 object-cover shadow-md"
              />
            ) : (
              <div className="flex h-22 w-22 items-center justify-center rounded-full border-2 border-indigo-400/40 bg-indigo-500/30 font-display text-2xl font-bold text-indigo-100">
                {initials}
              </div>
            )}
            <label
              htmlFor="avatar-upload"
              title="Upload profile photo"
              className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-slate-900 bg-indigo-500 text-white shadow hover:bg-indigo-400"
            >
              <Camera className="h-3.5 w-3.5" />
              <input
                id="avatar-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold text-white sm:text-3xl">
                {profile?.name || 'User Profile'}
              </h1>
              {(stats?.manageableOrganizationsCount ?? 0) > 0 && (
                <span className="rounded-full border border-emerald-400/30 bg-emerald-500/20 px-3 py-0.5 font-mono text-xs font-semibold text-emerald-200">
                  Organization Organizer
                </span>
              )}
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-indigo-100">
              <Mail className="h-4 w-4 text-indigo-300" />
              {profile?.email}
            </p>
            {profile?.affiliation && (
              <p className="mt-1 text-xs text-slate-300">
                {profile.affiliation}
                {profile.department ? ` ~ ${profile.department}` : ''}
              </p>
            )}
            {profile?.createdAt && (
              <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                Member since {new Date(profile.createdAt).toLocaleDateString()}
              </p>
            )}
            {uploadingAvatar && <p className="mt-1 text-xs text-indigo-200">Uploading photo...</p>}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <div className="rounded-2xl border border-indigo-200/70 bg-indigo-50/75 p-5 shadow-2xs">
          <p className="font-mono text-xs font-medium text-indigo-700">Total Bookings</p>
          <p className="mt-1.5 font-display text-3xl font-bold text-slate-900">
            {stats?.totalBookings ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <p className="font-mono text-xs font-medium text-slate-500">Upcoming Events</p>
          <p className="mt-1.5 font-display text-3xl font-bold text-indigo-600">
            {stats?.upcomingBookings ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-5 shadow-2xs">
          <p className="font-mono text-xs font-medium text-emerald-800">Organizations</p>
          <p className="mt-1.5 font-display text-3xl font-bold text-slate-900">
            {stats?.organizationsCount ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-white shadow-2xs">
          <p className="font-mono text-xs font-medium text-slate-300">Total Spent</p>
          <p className="mt-1.5 font-display text-3xl font-bold text-emerald-400">
            ₹{(stats?.totalSpent ?? 0).toFixed(2)}
          </p>
        </div>
      </section>

      {error && <Alert variant="error" message={error} />}
      {success && <Alert variant="success" message={success} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2"
        >
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <User className="h-5 w-5 text-indigo-600" />
            <h2>Personal Information</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="mb-1 block text-xs font-medium text-slate-700">
                Full Name
              </label>
              <input
                id="prof-name"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-phone" className="mb-1 block text-xs font-medium text-slate-700">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="prof-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91-9876543210"
                  className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-affil" className="mb-1 block text-xs font-medium text-slate-700">
                College / Company
              </label>
              <input
                id="prof-affil"
                value={affiliation}
                onChange={(e) => setAffiliation(e.target.value)}
                placeholder="e.g. KIIT University or Incubyte"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-dept" className="mb-1 block text-xs font-medium text-slate-700">
                Department / Team
              </label>
              <input
                id="prof-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Computer Science"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-bio" className="mb-1 block text-xs font-medium text-slate-700">
              Bio
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell organizers or peers about yourself..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        <form
          onSubmit={handleChangePassword}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <KeyRound className="h-5 w-5 text-indigo-600" />
            <h2>Security</h2>
          </div>
          <div>
            <label htmlFor="curr-pass" className="mb-1 block text-xs font-medium text-slate-700">
              Current Password
            </label>
            <input
              id="curr-pass"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="new-pass" className="mb-1 block text-xs font-medium text-slate-700">
              New Password
            </label>
            <input
              id="new-pass"
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={changingPass}
            className="w-full rounded-xl border border-slate-300 bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {changingPass ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-slate-900">
              <Building2 className="h-5 w-5 text-indigo-600" />
              My Organizations
            </h2>
            <Link to="/organizations" className="text-xs font-semibold text-indigo-600">
              Manage all →
            </Link>
          </div>
          {memberships.length === 0 ? (
            <p className="text-sm text-slate-500">Not connected to any organization yet.</p>
          ) : (
            <ul className="space-y-2">
              {memberships.map((m) => (
                <li key={m.id}>
                  <Link
                    to={`/organizations/${m.organization.orgCode}`}
                    className="flex items-center justify-between rounded-xl border border-slate-100 p-3 hover:bg-slate-50"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {m.organization.name}
                      </p>
                      <p className="font-mono text-xs text-slate-500">{m.organization.orgCode}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {m.memberRole}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-slate-900">
              <Ticket className="h-5 w-5 text-indigo-600" />
              Recent Bookings
            </h2>
            <Link to="/bookings" className="text-xs font-semibold text-indigo-600">
              View all →
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <p className="text-sm text-slate-500">No bookings yet.</p>
          ) : (
            <ul className="space-y-2">
              {recentBookings.map((b) => (
                <li
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {b.event?.name || b.eventId}
                    </p>
                    <p className="text-xs text-slate-500">
                      {b.tickets} ticket(s) • ₹{b.totalPrice.toFixed(2)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                      b.status === 'confirmed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {b.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

