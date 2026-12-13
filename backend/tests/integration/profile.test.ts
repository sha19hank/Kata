import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { env } from '../../src/config/env';
import { getPrisma } from '../../src/config/prisma';
import {
  clearTestDatabase,
  setupTestDatabase,
  teardownTestDatabase,
} from '../helpers/testDb';

// Minimal valid 1x1 PNG buffer
const TINY_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex',
);

describe('User Profile & Uploads API (/api/users, /api/uploads)', () => {
  const app = createApp();
  let userToken: string;
  let userId: string;

  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
    const prisma = getPrisma();
    const hash = await bcrypt.hash('OldPassword1!', 10);
    const user = await prisma.user.create({
      data: {
        name: 'Shashank Demo',
        email: 'shashank@example.com',
        passwordHash: hash,
        role: 'USER',
      },
    });
    userId = user.id;
    userToken = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: 'USER' },
      env.jwtSecret,
      { expiresIn: '1h' },
    );
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('returns profile details and activity stats on GET /api/users/me', async () => {
    const res = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.profile).toMatchObject({
      id: userId,
      name: 'Shashank Demo',
      email: 'shashank@example.com',
      role: 'USER',
    });
    expect(res.body.data.profile.passwordHash).toBeUndefined();
    expect(res.body.data.stats).toMatchObject({
      totalBookings: 0,
      confirmedBookings: 0,
      upcomingBookings: 0,
      totalSpent: 0,
      organizationsCount: 0,
      manageableOrganizationsCount: 0,
    });
  });

  it('updates profile fields via PUT /api/users/me', async () => {
    const res = await request(app)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Shashank Updated',
        bio: 'Final year CS student and robotics enthusiast',
        phone: '+91-9876543210',
        affiliation: 'College University',
        department: 'Computer Science',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.profile).toMatchObject({
      name: 'Shashank Updated',
      bio: 'Final year CS student and robotics enthusiast',
      phone: '+91-9876543210',
      affiliation: 'College University',
      department: 'Computer Science',
    });
  });

  it('changes password only when currentPassword matches', async () => {
    const badRes = await request(app)
      .put('/api/users/me/password')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ currentPassword: 'WrongPassword!', newPassword: 'NewPassword1!' });
    expect(badRes.status).toBe(401);

    const okRes = await request(app)
      .put('/api/users/me/password')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ currentPassword: 'OldPassword1!', newPassword: 'NewPassword1!' });
    expect(okRes.status).toBe(200);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'shashank@example.com',
      password: 'NewPassword1!',
    });
    expect(loginRes.status).toBe(200);
  });

  it('uploads PNG banner/avatar images and rejects invalid file types', async () => {
    const bannerRes = await request(app)
      .post('/api/uploads/banner')
      .set('Authorization', `Bearer ${userToken}`)
      .attach('file', TINY_PNG, { filename: 'banner.png', contentType: 'image/png' });

    expect(bannerRes.status).toBe(201);
    expect(bannerRes.body.data.url).toMatch(/^\/uploads\/banners\/.+\.png$/);

    const avatarRes = await request(app)
      .post('/api/uploads/avatar')
      .set('Authorization', `Bearer ${userToken}`)
      .attach('file', TINY_PNG, { filename: 'avatar.png', contentType: 'image/png' });

    expect(avatarRes.status).toBe(201);
    expect(avatarRes.body.data.url).toMatch(/^\/uploads\/avatars\/.+\.png$/);

    const badFile = await request(app)
      .post('/api/uploads/banner')
      .set('Authorization', `Bearer ${userToken}`)
      .attach('file', Buffer.from('not an image'), {
        filename: 'exploit.txt',
        contentType: 'text/plain',
      });

    expect(badFile.status).toBe(400);
  });
});

