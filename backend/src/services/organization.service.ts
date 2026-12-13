import { Event, Organization, OrganizationMembership, Prisma } from '@prisma/client';
import {
  MembershipWithOrg,
  OrganizationMemberDetails,
  OrganizationRepository,
} from '../repositories/organization.repository';
import { UserRepository } from '../repositories/user.repository';
import { AuthUser } from '../types/express';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../utils/errors';
import {
  AddMemberInput,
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

  private async assertOrgManager(
    organizationId: string,
    actor: AuthUser,
  ): Promise<'ADMIN' | 'OWNER' | 'CO_ADMIN'> {
    const org = await this.orgRepo.findById(organizationId);
    if (!org) {
      throw new NotFoundError('Organization not found', 'ORGANIZATION_NOT_FOUND');
    }

    if (actor.role === 'ADMIN') {
      return 'ADMIN';
    }

    const membership = await this.orgRepo.findMembership(actor.id, organizationId);
    if (
      !membership ||
      membership.status !== 'ACTIVE' ||
      (membership.memberRole !== 'OWNER' && membership.memberRole !== 'CO_ADMIN')
    ) {
      throw new ForbiddenError(
        'Only organization owners or co-admins can manage organization members',
      );
    }

    return membership.memberRole as 'OWNER' | 'CO_ADMIN';
  }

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
    if (actor.role !== 'ADMIN') {
      if (!myMembership) {
        throw new ForbiddenError(
          'You must belong to or follow this organization to view its details',
          'ORG_MEMBERSHIP_REQUIRED',
        );
      }
      if (myMembership.status === 'BLOCKED') {
        throw new ForbiddenError(
          'You have been blocked from this organization',
          'ORG_BLOCKED',
        );
      }
    }

    const myRole = myMembership?.memberRole || 'ADMIN';
    const isManager =
      actor.role === 'ADMIN' || myRole === 'OWNER' || myRole === 'CO_ADMIN';

    const activeMemberships = details.memberships.filter((m) => m.status === 'ACTIVE');
    const admins = activeMemberships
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
      memberCount: activeMemberships.length,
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

    if (existing?.status === 'BLOCKED') {
      throw new ForbiddenError('You have been blocked from this organization', 'ORG_BLOCKED');
    }

    const roleToKeep =
      existing && (existing.memberRole === 'OWNER' || existing.memberRole === 'CO_ADMIN')
        ? (existing.memberRole as 'OWNER' | 'CO_ADMIN')
        : 'FOLLOWER';

    return this.orgRepo.upsertMembership({
      userId,
      organizationId: org.id,
      memberRole: roleToKeep,
      status: 'ACTIVE',
      department: input.department ?? existing?.department ?? null,
    });
  }

  async assignCoAdmin(
    organizationId: string,
    actor: AuthUser,
    input: AssignCoAdminInput,
  ): Promise<OrganizationMembership> {
    const actorRole = await this.assertOrgManager(organizationId, actor);
    if (actorRole !== 'ADMIN' && actorRole !== 'OWNER') {
      throw new ForbiddenError(
        'Only organization owners or platform admins can assign co-admins',
      );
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
      status: 'ACTIVE',
    });
  }

  async addMember(
    organizationId: string,
    actor: AuthUser,
    input: AddMemberInput,
  ): Promise<OrganizationMembership> {
    const actorRole = await this.assertOrgManager(organizationId, actor);
    const requestedRole = input.memberRole || 'FOLLOWER';

    if (requestedRole === 'CO_ADMIN' && actorRole !== 'ADMIN' && actorRole !== 'OWNER') {
      throw new ForbiddenError('Only organization owners can add co-admins');
    }

    const targetUser = await this.userRepo.findByEmail(input.email);
    if (!targetUser) {
      throw new NotFoundError(
        `No user found with email '${input.email}'`,
        'USER_NOT_FOUND',
      );
    }

    const existing = await this.orgRepo.findMembership(targetUser.id, organizationId);
    const finalRole =
      existing?.memberRole === 'OWNER' ? 'OWNER' : requestedRole;

    return this.orgRepo.upsertMembership({
      userId: targetUser.id,
      organizationId,
      memberRole: finalRole,
      status: 'ACTIVE',
      department: input.department ?? existing?.department ?? null,
    });
  }

  async setMemberStatus(
    organizationId: string,
    actor: AuthUser,
    targetUserId: string,
    status: 'BLOCKED' | 'ACTIVE',
  ): Promise<OrganizationMembership> {
    const actorRole = await this.assertOrgManager(organizationId, actor);
    const target = await this.orgRepo.findMembership(targetUserId, organizationId);
    if (!target) {
      throw new NotFoundError('Organization member not found', 'MEMBER_NOT_FOUND');
    }

    if (target.memberRole === 'OWNER') {
      throw new ValidationError('Cannot block or modify the organization owner');
    }

    if (target.memberRole === 'CO_ADMIN' && actorRole === 'CO_ADMIN') {
      throw new ForbiddenError('Co-admins cannot block other co-admins');
    }

    return this.orgRepo.updateMembershipStatus(targetUserId, organizationId, status);
  }

  async removeMember(
    organizationId: string,
    actor: AuthUser,
    targetUserId: string,
  ): Promise<void> {
    const actorRole = await this.assertOrgManager(organizationId, actor);
    const target = await this.orgRepo.findMembership(targetUserId, organizationId);
    if (!target) {
      throw new NotFoundError('Organization member not found', 'MEMBER_NOT_FOUND');
    }

    if (target.memberRole === 'OWNER') {
      throw new ValidationError('Cannot remove the organization owner');
    }

    if (target.memberRole === 'CO_ADMIN' && actorRole === 'CO_ADMIN') {
      throw new ForbiddenError('Co-admins cannot remove other co-admins');
    }

    await this.orgRepo.deleteMembership(targetUserId, organizationId);
  }
}
