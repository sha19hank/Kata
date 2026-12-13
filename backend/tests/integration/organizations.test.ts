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

function futureIso(days = 5): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

describe('Organizations & Delegated Scope Extension (/api/organizations)', () => {
  const app = createApp();
  let ownerToken: string;
  let coAdminToken: string;
  let attendeeToken: string;
  let outsiderToken: string;

  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
    const prisma = getPrisma();
    const hash = await bcrypt.hash('Password123!', 10);

    const owner = await prisma.user.create({
      data: { name: 'Org Owner', email: 'owner@org.com', passwordHash: hash, role: 'USER' },
    });
    const coAdmin = await prisma.user.create({
      data: { name: 'Co Admin', email: 'coadmin@org.com', passwordHash: hash, role: 'USER' },
    });
    const attendee = await prisma.user.create({
      data: { name: 'Attendee', email: 'attendee@org.com', passwordHash: hash, role: 'USER' },
    });
    const outsider = await prisma.user.create({
      data: { name: 'Outsider', email: 'outsider@other.com', passwordHash: hash, role: 'USER' },
    });

    const sign = (u: { id: string; email: string; name: string; role: string }) =>
      jwt.sign({ id: u.id, email: u.email, name: u.name, role: u.role }, env.jwtSecret, {
        expiresIn: '1h',
      });

    ownerToken = sign(owner);
    coAdminToken = sign(coAdmin);
    attendeeToken = sign(attendee);
    outsiderToken = sign(outsider);
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('requires mandatory orgCode, creates an organization, and assigns creator as OWNER', async () => {
    const missingCode = await request(app)
      .post('/api/organizations')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ name: 'Missing Code Org' });
    expect(missingCode.status).toBe(400);

    const res = await request(app)
      .post('/api/organizations')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        name: 'College Robotics Society',
        orgCode: 'COLLEGE-ROBO',
        description: 'Campus robotics club',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.organization).toMatchObject({
      name: 'College Robotics Society',
      orgCode: 'COLLEGE-ROBO',
    });

    const dup = await request(app)
      .post('/api/organizations')
      .set('Authorization', `Bearer ${outsiderToken}`)
      .send({ name: 'Another Org', orgCode: 'COLLEGE-ROBO' });
    expect(dup.status).toBe(409);
  });

  it('allows users to follow by orgCode, owner to add co-admin, and restricts delegated scope', async () => {
    const orgA = await request(app)
      .post('/api/organizations')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ name: 'Org Alpha', orgCode: 'ALPHA-1' });
    const orgAId = orgA.body.data.organization.id;

    const orgB = await request(app)
      .post('/api/organizations')
      .set('Authorization', `Bearer ${outsiderToken}`)
      .send({ name: 'Org Beta', orgCode: 'BETA-1' });
    const orgBId = orgB.body.data.organization.id;

    // Attendee follows Org Alpha with optional department
    const followRes = await request(app)
      .post('/api/organizations/ALPHA-1/follow')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({ department: 'Robotics' });
    expect(followRes.status).toBe(200);
    expect(followRes.body.data.membership.memberRole).toBe('FOLLOWER');

    // Follower cannot assign co-admins
    const badAssign = await request(app)
      .post(`/api/organizations/${orgAId}/co-admins`)
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({ email: 'outsider@other.com' });
    expect(badAssign.status).toBe(403);

    // Owner assigns co-admin
    const assignRes = await request(app)
      .post(`/api/organizations/${orgAId}/co-admins`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ email: 'coadmin@org.com' });
    expect(assignRes.status).toBe(200);
    expect(assignRes.body.data.membership.memberRole).toBe('CO_ADMIN');

    // Co-admin can create an ORG_ONLY event in Org Alpha
    const createOrgAEvent = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${coAdminToken}`)
      .send({
        eventCode: 'ALPHA-EVT-1',
        name: 'Alpha Internal Workshop',
        venue: 'Lab 3',
        category: 'conference',
        dateTime: futureIso(4),
        ticketPrice: 0,
        seatsAvailable: 30,
        organizationId: orgAId,
        visibility: 'ORG_ONLY',
      });
    expect(createOrgAEvent.status).toBe(201);
    const alphaEventId = createOrgAEvent.body.data.event.id;

    // Co-admin of Org Alpha CANNOT create an event in Org Beta
    const crossOrgCreate = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${coAdminToken}`)
      .send({
        eventCode: 'BETA-HACK-1',
        name: 'Unauthorized Beta Event',
        venue: 'Hall',
        category: 'conference',
        dateTime: futureIso(4),
        ticketPrice: 0,
        seatsAvailable: 10,
        organizationId: orgBId,
      });
    expect(crossOrgCreate.status).toBe(403);

    // Follower cannot create events even for Org Alpha
    const followerCreate = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        eventCode: 'ALPHA-EVT-2',
        name: 'Follower Event',
        venue: 'Hall',
        category: 'conference',
        dateTime: futureIso(4),
        ticketPrice: 0,
        seatsAvailable: 10,
        organizationId: orgAId,
      });
    expect(followerCreate.status).toBe(403);

    // Outsider cannot see or book ORG_ONLY event of Org Alpha
    const outsiderEvents = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${outsiderToken}`);
    expect(
      outsiderEvents.body.data.events.some((e: { id: string }) => e.id === alphaEventId),
    ).toBe(false);

    const outsiderBook = await request(app)
      .post(`/api/events/${alphaEventId}/book`)
      .set('Authorization', `Bearer ${outsiderToken}`)
      .send({ tickets: 1 });
    expect(outsiderBook.status).toBe(403);

    // Follower CAN see and book ORG_ONLY event of Org Alpha
    const attendeeEvents = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${attendeeToken}`);
    expect(
      attendeeEvents.body.data.events.some((e: { id: string }) => e.id === alphaEventId),
    ).toBe(true);

    const attendeeBook = await request(app)
      .post(`/api/events/${alphaEventId}/book`)
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({ tickets: 1 });
    expect(attendeeBook.status).toBe(201);

    // Organization details: outsider blocked (403), follower sees admins/count/events, owner sees member list
    const outsiderDetails = await request(app)
      .get('/api/organizations/ALPHA-1/details')
      .set('Authorization', `Bearer ${outsiderToken}`);
    expect(outsiderDetails.status).toBe(403);

    const followerDetails = await request(app)
      .get('/api/organizations/ALPHA-1/details')
      .set('Authorization', `Bearer ${attendeeToken}`);
    expect(followerDetails.status).toBe(200);
    expect(followerDetails.body.data.memberCount).toBe(3);
    expect(followerDetails.body.data.admins.length).toBe(2);
    expect(followerDetails.body.data.events.some((e: { id: string }) => e.id === alphaEventId)).toBe(
      true,
    );
    expect(followerDetails.body.data.members).toBeUndefined();

    const ownerDetails = await request(app)
      .get('/api/organizations/ALPHA-1/details')
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(ownerDetails.status).toBe(200);
    expect(ownerDetails.body.data.members).toHaveLength(3);

    // Owner adds outsider as a member directly
    const addMemberRes = await request(app)
      .post(`/api/organizations/${orgAId}/members`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ email: 'outsider@other.com', department: 'Design' });
    expect(addMemberRes.status).toBe(200);
    expect(addMemberRes.body.data.membership.status).toBe('ACTIVE');
    const addedUserId = addMemberRes.body.data.membership.userId;

    // Owner blocks that member -> blocked user cannot view details, follow, or book ORG_ONLY events
    const blockRes = await request(app)
      .post(`/api/organizations/${orgAId}/members/${addedUserId}/block`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(blockRes.status).toBe(200);
    expect(blockRes.body.data.membership.status).toBe('BLOCKED');

    const blockedFollow = await request(app)
      .post('/api/organizations/ALPHA-1/follow')
      .set('Authorization', `Bearer ${outsiderToken}`)
      .send({});
    expect(blockedFollow.status).toBe(403);

    const blockedDetails = await request(app)
      .get('/api/organizations/ALPHA-1/details')
      .set('Authorization', `Bearer ${outsiderToken}`);
    expect(blockedDetails.status).toBe(403);

    const blockedBook = await request(app)
      .post(`/api/events/${alphaEventId}/book`)
      .set('Authorization', `Bearer ${outsiderToken}`)
      .send({ tickets: 1 });
    expect(blockedBook.status).toBe(403);

    // Unblock restores access, and remove deletes membership
    const unblockRes = await request(app)
      .post(`/api/organizations/${orgAId}/members/${addedUserId}/unblock`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(unblockRes.status).toBe(200);
    expect(unblockRes.body.data.membership.status).toBe('ACTIVE');

    const removeRes = await request(app)
      .delete(`/api/organizations/${orgAId}/members/${addedUserId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(removeRes.status).toBe(200);

    const afterRemoveDetails = await request(app)
      .get('/api/organizations/ALPHA-1/details')
      .set('Authorization', `Bearer ${outsiderToken}`);
    expect(afterRemoveDetails.status).toBe(403);
  });
});
