import bcrypt from 'bcryptjs';
import { UserRepository, UserActivityStats } from '../repositories/user.repository';
import { NotFoundError, UnauthorizedError } from '../utils/errors';
import { ChangePasswordInput, UpdateProfileInput } from '../validators/user.validator';

export interface UserProfileView {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
  bio: string | null;
  phone: string | null;
  affiliation: string | null;
  department: string | null;
  createdAt: Date;
}

const SALT_ROUNDS = 10;

export class UserService {
  constructor(private readonly userRepo = new UserRepository()) {}

  private toProfileView(user: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatarUrl: string | null;
    bio: string | null;
    phone: string | null;
    affiliation: string | null;
    department: string | null;
    createdAt: Date;
  }): UserProfileView {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      phone: user.phone,
      affiliation: user.affiliation,
      department: user.department,
      createdAt: user.createdAt,
    };
  }

  async getMyProfile(
    userId: string,
  ): Promise<{ profile: UserProfileView; stats: UserActivityStats }> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }

    const stats = await this.userRepo.getUserStats(userId);
    return {
      profile: this.toProfileView(user),
      stats,
    };
  }

  async updateMyProfile(
    userId: string,
    input: UpdateProfileInput,
  ): Promise<{ profile: UserProfileView; stats: UserActivityStats }> {
    const existing = await this.userRepo.findById(userId);
    if (!existing) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }

    const updated = await this.userRepo.updateProfile(userId, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.bio !== undefined ? { bio: input.bio || null } : {}),
      ...(input.phone !== undefined ? { phone: input.phone || null } : {}),
      ...(input.affiliation !== undefined ? { affiliation: input.affiliation || null } : {}),
      ...(input.department !== undefined ? { department: input.department || null } : {}),
      ...(input.avatarUrl !== undefined
        ? { avatarUrl: input.avatarUrl ? input.avatarUrl : null }
        : {}),
    });

    const stats = await this.userRepo.getUserStats(userId);
    return {
      profile: this.toProfileView(updated),
      stats,
    };
  }

  async changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }

    const matches = await bcrypt.compare(input.currentPassword, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedError('Current password is incorrect', 'INVALID_PASSWORD');
    }

    const nextHash = await bcrypt.hash(input.newPassword, SALT_ROUNDS);
    await this.userRepo.updatePassword(userId, nextHash);
  }
}

