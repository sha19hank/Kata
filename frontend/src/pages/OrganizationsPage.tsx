import { Building2, Plus, UserPlus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  assignCoAdmin,
  createOrganization,
  followOrganization,
  getMyOrganizations,
} from '../api/organizations.api';
import { Alert } from '../components/ui/Alert';
import { OrganizationMembershipItem } from '../types/api';

export function OrganizationsPage() {
  const [memberships, setMemberships] = useState<OrganizationMembershipItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [followCode, setFollowCode] = useState('');
  const [department, setDepartment] = useState('');

  const [orgName, setOrgName] = useState('');
  const [orgCode, setOrgCode] = useState('');
  const [orgDesc, setOrgDesc] = useState('');

  const [coAdminEmails, setCoAdminEmails] = useState<Record<string, string>>({});

  const loadOrgs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMyOrganizations();
      setMemberships(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load organizations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrgs();
  }, [loadOrgs]);

  const handleFollow = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await followOrganization(followCode, department);
      setFollowCode('');
      setDepartment('');
      await loadOrgs();
      setSuccess('Connected to organization successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to follow organization');
    }
  };

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      const created = await createOrganization({
        name: orgName.trim(),
        orgCode: orgCode.trim() || undefined,
        description: orgDesc.trim() || undefined,
      });
      setOrgName('');
      setOrgCode('');
      setOrgDesc('');
      await loadOrgs();
      setSuccess(`Created organization "${created.name}" (${created.orgCode}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create organization');
    }
  };

  const handleAssignCoAdmin = async (orgId: string) => {
    const email = (coAdminEmails[orgId] || '').trim();
    if (!email) return;
    setError(null);
    setSuccess(null);
    try {
      await assignCoAdmin(orgId, email);
      setCoAdminEmails((prev) => ({ ...prev, [orgId]: '' }));
      setSuccess(`Assigned ${email} as Co-Admin.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign co-admin');
    }
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Organizations</h1>
        <p className="mt-1 text-sm text-slate-600">
          Connect with an organization using its unique ID to unlock organization-only events, or create your own organization.
        </p>
      </div>

      {error && <Alert variant="error" message={error} />}
      {success && <Alert variant="success" message={success} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleFollow}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Building2 className="h-5 w-5 text-indigo-600" />
            <h2>Follow / Connect to an Organization</h2>
          </div>
          <div>
            <label htmlFor="follow-code" className="mb-1 block text-xs font-medium text-slate-700">
              Organization ID / Code
            </label>
            <input
              id="follow-code"
              required
              placeholder="e.g. KIIT-TECH"
              value={followCode}
              onChange={(e) => setFollowCode(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase"
            />
          </div>
          <div>
            <label htmlFor="follow-dept" className="mb-1 block text-xs font-medium text-slate-700">
              Department (Optional)
            </label>
            <input
              id="follow-dept"
              placeholder="e.g. Engineering, Robotics, HR"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Connect to Organization
          </button>
        </form>

        <form
          onSubmit={handleCreateOrg}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Plus className="h-5 w-5 text-indigo-600" />
            <h2>Create an Organization</h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="org-name" className="mb-1 block text-xs font-medium text-slate-700">
                Organization Name
              </label>
              <input
                id="org-name"
                required
                placeholder="e.g. Acme Tech Club"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="org-code" className="mb-1 block text-xs font-medium text-slate-700">
                Custom Code (Optional)
              </label>
              <input
                id="org-code"
                placeholder="ACME-CLUB"
                value={orgCode}
                onChange={(e) => setOrgCode(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase"
              />
            </div>
          </div>
          <div>
            <label htmlFor="org-desc" className="mb-1 block text-xs font-medium text-slate-700">
              Description (Optional)
            </label>
            <input
              id="org-desc"
              placeholder="Short summary of your organization"
              value={orgDesc}
              onChange={(e) => setOrgDesc(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Create Organization
          </button>
        </form>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">My Connected Organizations</h2>
        {loading ? (
          <div className="h-32 animate-pulse rounded-2xl bg-slate-200" />
        ) : memberships.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            You have not joined or created any organizations yet. Try connecting to <span className="font-mono font-semibold">KIIT-TECH</span>.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {memberships.map((m) => (
              <div
                key={m.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-indigo-700">
                      {m.organization.orgCode}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {m.memberRole}
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">
                    {m.organization.name}
                  </h3>
                  {m.organization.description && (
                    <p className="mt-1 text-sm text-slate-600">{m.organization.description}</p>
                  )}
                  {m.department && (
                    <p className="mt-2 text-xs text-slate-500">Department: {m.department}</p>
                  )}
                </div>

                {m.memberRole === 'OWNER' && (
                  <div className="flex gap-2 border-t border-slate-100 pt-3">
                    <input
                      type="email"
                      placeholder="Assign co-admin email"
                      value={coAdminEmails[m.organizationId] || ''}
                      onChange={(e) =>
                        setCoAdminEmails((prev) => ({
                          ...prev,
                          [m.organizationId]: e.target.value,
                        }))
                      }
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleAssignCoAdmin(m.organizationId)}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Add Co-Admin
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
