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
