import { User } from '@prisma/client';
import { getPrisma } from '../config/prisma';

export interface CreateUserParams {
  name: string;
  email: string;
  passwordHash: string;
  role: 'USER' | 'ADMIN';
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
}
