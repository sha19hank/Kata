import { Event, Organization, OrganizationMembership } from '@prisma/client';
import { getPrisma } from '../config/prisma';

export type MembershipWithOrg = OrganizationMembership & { organization: Organization };

export interface OrganizationMemberDetails {
  id: string;
  userId: string;
  memberRole: string;
  status: string;
  department: string | null;
  joinedAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl: string | null;
  };
}

export type OrganizationWithDetails = Organization & {
  memberships: OrganizationMemberDetails[];
  events: Event[];
};

export class OrganizationRepository {
  async findById(id: string): Promise<Organization | null> {
    return getPrisma().organization.findUnique({ where: { id } });
  }

  async findByOrgCode(orgCode: string): Promise<Organization | null> {
    return getPrisma().organization.findUnique({ where: { orgCode } });
  }

  async findDetailsByOrgCode(orgCode: string): Promise<OrganizationWithDetails | null> {
    return getPrisma().organization.findUnique({
      where: { orgCode },
      include: {
        memberships: {
          orderBy: { joinedAt: 'asc' },
          select: {
            id: true,
            userId: true,
            memberRole: true,
            status: true,
            department: true,
            joinedAt: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
              },
            },
          },
        },
        events: {
          orderBy: { dateTime: 'asc' },
        },
      },
    });
  }

  async findMembership(
    userId: string,
    organizationId: string,
  ): Promise<OrganizationMembership | null> {
    return getPrisma().organizationMembership.findUnique({
      where: {
        userId_organizationId: { userId, organizationId },
      },
    });
  }

  async findUserMemberships(userId: string): Promise<MembershipWithOrg[]> {
    return getPrisma().organizationMembership.findMany({
      where: { userId, status: 'ACTIVE' },
      include: { organization: true },
      orderBy: { joinedAt: 'desc' },
    });
  }

  async findUserOrganizationIds(userId: string): Promise<string[]> {
    const rows = await getPrisma().organizationMembership.findMany({
      where: { userId, status: 'ACTIVE' },
      select: { organizationId: true },
    });
    return rows.map((r) => r.organizationId);
  }

  async createWithOwner(data: {
    name: string;
    orgCode: string;
    description?: string | null;
    ownerId: string;
  }): Promise<Organization> {
    return getPrisma().$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: data.name,
          orgCode: data.orgCode,
          description: data.description || null,
          ownerId: data.ownerId,
        },
      });

      await tx.organizationMembership.create({
        data: {
          userId: data.ownerId,
          organizationId: org.id,
          memberRole: 'OWNER',
          status: 'ACTIVE',
        },
      });

      return org;
    });
  }

  async upsertMembership(data: {
    userId: string;
    organizationId: string;
    memberRole: 'OWNER' | 'CO_ADMIN' | 'FOLLOWER';
    status?: 'ACTIVE' | 'BLOCKED';
    department?: string | null;
  }): Promise<OrganizationMembership> {
    return getPrisma().organizationMembership.upsert({
      where: {
        userId_organizationId: {
          userId: data.userId,
          organizationId: data.organizationId,
        },
      },
      update: {
        memberRole: data.memberRole,
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.department !== undefined ? { department: data.department } : {}),
      },
      create: {
        userId: data.userId,
        organizationId: data.organizationId,
        memberRole: data.memberRole,
        status: data.status || 'ACTIVE',
        department: data.department || null,
      },
    });
  }

  async updateMembershipStatus(
    userId: string,
    organizationId: string,
    status: 'ACTIVE' | 'BLOCKED',
  ): Promise<OrganizationMembership> {
    return getPrisma().organizationMembership.update({
      where: {
        userId_organizationId: { userId, organizationId },
      },
      data: { status },
    });
  }

  async deleteMembership(userId: string, organizationId: string): Promise<void> {
    await getPrisma().organizationMembership.delete({
      where: {
        userId_organizationId: { userId, organizationId },
      },
    });
  }
}
