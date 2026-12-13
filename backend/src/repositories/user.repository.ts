import { Prisma, User } from '@prisma/client';
import { getPrisma } from '../config/prisma';

export interface CreateUserParams {
  name: string;
  email: string;
  passwordHash: string;
  role: 'USER' | 'ADMIN';
}

export interface UserActivityStats {
  totalBookings: number;
  confirmedBookings: number;
  upcomingBookings: number;
  totalSpent: number;
  organizationsCount: number;
  manageableOrganizationsCount: number;
}

export class UserRepository {
  async findByEmail(email: string): Promise<User | null> {
    return getPrisma().user.findUnique({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return getPrisma().user.findUnique({ where: { id } });
  }

  async create(params: CreateUserParams): Promise<User> {
    return getPrisma().user.create({
      data: {
        name: params.name,
        email: params.email,
        passwordHash: params.passwordHash,
        role: params.role,
      },
    });
  }

  async updateProfile(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return getPrisma().user.update({ where: { id }, data });
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await getPrisma().user.update({
      where: { id },
      data: { passwordHash },
    });
  }

  async getUserStats(userId: string, now = new Date()): Promise<UserActivityStats> {
    const prisma = getPrisma();
    const [bookings, memberships] = await Promise.all([
      prisma.booking.findMany({
        where: { userId },
        include: { event: { select: { dateTime: true } } },
      }),
      prisma.organizationMembership.findMany({
        where: { userId, status: 'ACTIVE' },
        select: { memberRole: true },
      }),
    ]);

    const confirmed = bookings.filter((b) => b.status === 'confirmed');
    const upcoming = confirmed.filter((b) => b.event.dateTime.getTime() > now.getTime());
    const totalSpent =
      Math.round(confirmed.reduce((sum, b) => sum + b.totalPrice, 0) * 100) / 100;
    const manageableOrganizationsCount = memberships.filter(
      (m) => m.memberRole === 'OWNER' || m.memberRole === 'CO_ADMIN',
    ).length;

    return {
      totalBookings: bookings.length,
      confirmedBookings: confirmed.length,
      upcomingBookings: upcoming.length,
      totalSpent,
      organizationsCount: memberships.length,
      manageableOrganizationsCount,
    };
  }
}
