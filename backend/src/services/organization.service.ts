import { Event, Organization, OrganizationMembership, Prisma } from '@prisma/client';
import {
  MembershipWithOrg,
  OrganizationMemberDetails,
  OrganizationRepository,
} from '../repositories/organization.repository';
import { UserRepository } from '../repositories/user.repository';
import { AuthUser } from '../types/express';
import { ConflictError, ForbiddenError, NotFoundError } from '../utils/errors';
import {
  AssignCoAdminInput,
  CreateOrganizationInput,
  FollowOrganizationInput,
} from '../validators/organization.validator';

export interface OrganizationDetailsResponse {
  organization: Organization;
  myRole: string;
  memberCount: number;
  admins: Array<{
    userId: string;
    name: string;
    email: string;
    avatarUrl: string | null;
    memberRole: string;
    department: string | null;
  }>;
  members?: OrganizationMemberDetails[];
  events: Event[];
}

export class OrganizationService {
  constructor(
    private readonly orgRepo = new OrganizationRepository(),
    private readonly userRepo = new UserRepository(),
  ) {}

  async createOrganization(
    input: CreateOrganizationInput,
    ownerId: string,
  ): Promise<Organization> {
    const orgCode = input.orgCode;
    const existing = await this.orgRepo.findByOrgCode(orgCode);
    if (existing) {
      throw new ConflictError(
        `Organization code '${orgCode}' is already in use`,
        'DUPLICATE_ORG_CODE',
      );
    }

    try {
      return await this.orgRepo.createWithOwner({
        name: input.name,
        orgCode,
        description: input.description || null,
        ownerId,
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictError(
          `Organization code '${orgCode}' is already in use`,
          'DUPLICATE_ORG_CODE',
        );
      }
      throw err;
    }
  }

  async getMyOrganizations(userId: string): Promise<MembershipWithOrg[]> {
    return this.orgRepo.findUserMemberships(userId);
  }

  async getByOrgCode(orgCode: string): Promise<Organization> {
    const org = await this.orgRepo.findByOrgCode(orgCode.trim().toUpperCase());
    if (!org) {
      throw new NotFoundError('Organization not found', 'ORGANIZATION_NOT_FOUND');
    }
    return org;
  }

  async getOrganizationDetails(
    orgCode: string,
    actor: AuthUser,
  ): Promise<OrganizationDetailsResponse> {
    const details = await this.orgRepo.findDetailsByOrgCode(orgCode.trim().toUpperCase());
    if (!details) {
      throw new NotFoundError('Organization not found', 'ORGANIZATION_NOT_FOUND');
    }

    const myMembership = details.memberships.find((m) => m.userId === actor.id);
    if (!myMembership && actor.role !== 'ADMIN') {
      throw new ForbiddenError(
        'You must belong to or follow this organization to view its details',
        'ORG_MEMBERSHIP_REQUIRED',
      );
    }

    const myRole = myMembership?.memberRole || 'ADMIN';
    const isManager =
      actor.role === 'ADMIN' || myRole === 'OWNER' || myRole === 'CO_ADMIN';

    const admins = details.memberships
      .filter((m) => m.memberRole === 'OWNER' || m.memberRole === 'CO_ADMIN')
      .map((m) => ({
        userId: m.userId,
        name: m.user.name,
        email: m.user.email,
        avatarUrl: m.user.avatarUrl,
        memberRole: m.memberRole,
        department: m.department,
      }));

    const { memberships, events, ...orgOnly } = details;

    return {
      organization: orgOnly,
      myRole,
      memberCount: memberships.length,
      admins,
      ...(isManager ? { members: memberships } : {}),
      events,
    };
  }

  async followOrganization(
    orgCode: string,
    userId: string,
    input: FollowOrganizationInput,
  ): Promise<OrganizationMembership> {
    const org = await this.getByOrgCode(orgCode);
    const existing = await this.orgRepo.findMembership(userId, org.id);

    const roleToKeep =
      existing && (existing.memberRole === 'OWNER' || existing.memberRole === 'CO_ADMIN')
        ? (existing.memberRole as 'OWNER' | 'CO_ADMIN')
        : 'FOLLOWER';

    return this.orgRepo.upsertMembership({
      userId,
      organizationId: org.id,
      memberRole: roleToKeep,
      department: input.department ?? existing?.department ?? null,
    });
  }

  async assignCoAdmin(
    organizationId: string,
    actor: AuthUser,
    input: AssignCoAdminInput,
  ): Promise<OrganizationMembership> {
    const org = await this.orgRepo.findById(organizationId);
    if (!org) {
      throw new NotFoundError('Organization not found', 'ORGANIZATION_NOT_FOUND');
    }

    if (actor.role !== 'ADMIN') {
      const actorMembership = await this.orgRepo.findMembership(actor.id, organizationId);
      if (!actorMembership || actorMembership.memberRole !== 'OWNER') {
        throw new ForbiddenError(
          'Only organization owners or platform admins can assign co-admins',
        );
      }
    }

    const targetUser = await this.userRepo.findByEmail(input.email);
    if (!targetUser) {
      throw new NotFoundError(
        `No user found with email '${input.email}'`,
        'USER_NOT_FOUND',
      );
    }

    return this.orgRepo.upsertMembership({
      userId: targetUser.id,
      organizationId,
      memberRole: 'CO_ADMIN',
    });
  }
}
