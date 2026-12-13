import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UserRepository } from '../repositories/user.repository';
import { AuthUser, UserRole } from '../types/express';
import { ConflictError, UnauthorizedError } from '../utils/errors';
import { LoginInput, RegisterInput } from '../validators/auth.validator';

export interface AuthResult {
  user: AuthUser;
  token: string;
}

const SALT_ROUNDS = 10;

export class AuthService {
  constructor(private readonly userRepo = new UserRepository()) {}

  private signToken(user: AuthUser): string {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] },
    );
  }

  private toAuthUser(user: { id: string; email: string; name: string; role: string }): AuthUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as UserRole,
    };
  }

  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await this.userRepo.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('An account with this email already exists', 'EMAIL_ALREADY_EXISTS');
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    // Always enforce USER role on public registration regardless of client payload
    const created = await this.userRepo.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'USER',
    });

    const user = this.toAuthUser(created);
    const token = this.signToken(user);
    return { user, token };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const userRecord = await this.userRepo.findByEmail(input.email);
    if (!userRecord) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const isMatch = await bcrypt.compare(input.password, userRecord.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const user = this.toAuthUser(userRecord);
    const token = this.signToken(user);
    return { user, token };
  }
}
