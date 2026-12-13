import {
  OrganizationDetailsResponse,
  OrganizationItem,
  OrganizationMembershipItem,
} from '../types/api';
import { apiRequest } from './client';

export async function getMyOrganizations(): Promise<OrganizationMembershipItem[]> {
  const data = await apiRequest<{ memberships: OrganizationMembershipItem[] }>('/organizations/me');
  return data.memberships;
}

export async function getOrganizationDetails(orgCode: string): Promise<OrganizationDetailsResponse> {
  return apiRequest<OrganizationDetailsResponse>(
    `/organizations/${encodeURIComponent(orgCode.trim())}/details`,
  );
}

export async function createOrganization(input: {
  name: string;
  orgCode: string;
  description?: string;
}): Promise<OrganizationItem> {
  const data = await apiRequest<{ organization: OrganizationItem }>('/organizations', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.organization;
}

export async function followOrganization(
  orgCode: string,
  department?: string,
): Promise<OrganizationMembershipItem> {
  const data = await apiRequest<{ membership: OrganizationMembershipItem }>(
    `/organizations/${encodeURIComponent(orgCode.trim())}/follow`,
    {
      method: 'POST',
      body: JSON.stringify({ department: department?.trim() || undefined }),
    },
  );
  return data.membership;
}

export async function assignCoAdmin(
  organizationId: string,
  email: string,
): Promise<OrganizationMembershipItem> {
  const data = await apiRequest<{ membership: OrganizationMembershipItem }>(
    `/organizations/${organizationId}/co-admins`,
    {
      method: 'POST',
      body: JSON.stringify({ email }),
    },
  );
  return data.membership;
}

export async function addOrgMember(
  organizationId: string,
  input: { email: string; department?: string; memberRole?: 'FOLLOWER' | 'CO_ADMIN' },
): Promise<OrganizationMembershipItem> {
  const data = await apiRequest<{ membership: OrganizationMembershipItem }>(
    `/organizations/${organizationId}/members`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
  );
  return data.membership;
}

export async function blockOrgMember(organizationId: string, userId: string): Promise<void> {
  await apiRequest(`/organizations/${organizationId}/members/${userId}/block`, {
    method: 'POST',
  });
}

export async function unblockOrgMember(organizationId: string, userId: string): Promise<void> {
  await apiRequest(`/organizations/${organizationId}/members/${userId}/unblock`, {
    method: 'POST',
  });
}

export async function removeOrgMember(organizationId: string, userId: string): Promise<void> {
  await apiRequest(`/organizations/${organizationId}/members/${userId}`, {
    method: 'DELETE',
  });
}
