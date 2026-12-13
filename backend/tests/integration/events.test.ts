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

function futureIso(daysFromNow: number): string {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

function pastIso(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

describe('Events API (/api/events)', () => {
  const app = createApp();
  let adminToken: string;
  let userToken: string;
  let adminId: string;

  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
    const prisma = getPrisma();
    const hash = await bcrypt.hash('Password123!', 10);

    const admin = await prisma.user.create({
      data: {
        name: 'Org Admin',
        email: 'admin@example.com',
        passwordHash: hash,
        role: 'ADMIN',
      },
    });
    const user = await prisma.user.create({
      data: {
        name: 'Normal User',
        email: 'user@example.com',
        passwordHash: hash,
        role: 'USER',
      },
    });

    adminId = admin.id;
    adminToken = jwt.sign(
      { id: admin.id, email: admin.email, name: admin.name, role: 'ADMIN' },
      env.jwtSecret,
      { expiresIn: '1h' },
    );
    userToken = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: 'USER' },
      env.jwtSecret,
      { expiresIn: '1h' },
    );
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  describe('POST /api/events', () => {
    it('allows ADMIN to create a valid event with all required fields', async () => {
      const dateTime = futureIso(5);
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'CONF-2026-01',
          name: 'Incubyte Craft Summit',
          venue: 'Main Auditorium',
          category: 'conference',
          dateTime,
          ticketPrice: 499,
          seatsAvailable: 500,
          description: 'Annual engineering craft conference',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.event).toMatchObject({
        eventCode: 'CONF-2026-01',
        name: 'Incubyte Craft Summit',
        venue: 'Main Auditorium',
        category: 'conference',
        ticketPrice: 499,
        seatsAvailable: 500,
      });
      expect(res.body.data.event.id).toBeTypeOf('string');
    });

    it('forbids USER from creating an event (403)', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'CONF-2026-02',
          name: 'Unauthorized Event',
          venue: 'Hall A',
          category: 'conference',
          dateTime: futureIso(2),
          ticketPrice: 100,
          seatsAvailable: 50,
        });

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });

    it('rejects duplicate eventCode with 409 DUPLICATE_EVENT_CODE', async () => {
      const payload = {
        eventCode: 'UNIQ-101',
        name: 'First Concert',
        venue: 'Open Ground',
        category: 'concert',
        dateTime: futureIso(3),
        ticketPrice: 200,
        seatsAvailable: 100,
      };

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      const dupRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...payload, name: 'Duplicate Concert' });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.error.code).toBe('DUPLICATE_EVENT_CODE');
    });

    it('rejects invalid event fields (negative price, decimal seats, missing code) with 400', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: '',
          name: 'Bad Event',
          venue: 'Hall',
          category: 'sports',
          dateTime: 'not-a-date',
          ticketPrice: -10,
          seatsAvailable: 10.5,
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/events', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(401);
    });

    it('lists only upcoming events sorted chronologically', async () => {
      const prisma = getPrisma();
      await prisma.event.createMany({
        data: [
          {
            eventCode: 'PAST-01',
            name: 'Past Event',
            venue: 'Old Hall',
            category: 'theatre',
            dateTime: new Date(pastIso(2)),
            ticketPrice: 50,
            seatsAvailable: 10,
            createdById: adminId,
          },
          {
            eventCode: 'UP-02',
            name: 'Later Event',
            venue: 'Hall B',
            category: 'concert',
            dateTime: new Date(futureIso(10)),
            ticketPrice: 100,
            seatsAvailable: 20,
            createdById: adminId,
          },
          {
            eventCode: 'UP-01',
            name: 'Sooner Event',
            venue: 'Hall A',
            category: 'sports',
            dateTime: new Date(futureIso(2)),
            ticketPrice: 0,
            seatsAvailable: 30,
            createdById: adminId,
          },
        ],
      });

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      const codes = res.body.data.events.map((e: { eventCode: string }) => e.eventCode);
      expect(codes).toEqual(['UP-01', 'UP-02']);
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      const prisma = getPrisma();
      await prisma.event.createMany({
        data: [
          {
            eventCode: 'SRCH-1',
            name: 'Robotics Tech Fest',
            venue: 'Campus Auditorium',
            category: 'conference',
            dateTime: new Date('2026-12-20T10:00:00.000Z'),
            ticketPrice: 0,
            seatsAvailable: 200,
            createdById: adminId,
          },
          {
            eventCode: 'SRCH-2',
            name: 'Symphony Night',
            venue: 'City Opera House',
            category: 'concert',
            dateTime: new Date('2026-12-25T18:00:00.000Z'),
            ticketPrice: 750,
            seatsAvailable: 150,
            createdById: adminId,
          },
          {
            eventCode: 'SRCH-3',
            name: 'Intercollege Cricket Final',
            venue: 'Campus Stadium',
            category: 'sports',
            dateTime: new Date('2026-12-30T14:00:00.000Z'),
            ticketPrice: 150,
            seatsAvailable: 500,
            createdById: adminId,
          },
        ],
      });
    });

    it('filters by name, venue, category, date range, and price range', async () => {
      const byName = await request(app)
        .get('/api/events/search?name=robotics')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byName.status).toBe(200);
      expect(byName.body.data.events).toHaveLength(1);
      expect(byName.body.data.events[0].eventCode).toBe('SRCH-1');

      const byVenue = await request(app)
        .get('/api/events/search?venue=campus')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byVenue.body.data.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
        'SRCH-1',
        'SRCH-3',
      ]);

      const byCategory = await request(app)
        .get('/api/events/search?category=CONCERT')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byCategory.body.data.events).toHaveLength(1);
      expect(byCategory.body.data.events[0].eventCode).toBe('SRCH-2');

      const byDate = await request(app)
        .get(
          '/api/events/search?startDate=2026-12-21T00:00:00.000Z&endDate=2026-12-28T23:59:59.000Z',
        )
        .set('Authorization', `Bearer ${userToken}`);
      expect(byDate.body.data.events).toHaveLength(1);
      expect(byDate.body.data.events[0].eventCode).toBe('SRCH-2');

      const byPrice = await request(app)
        .get('/api/events/search?minPrice=0&maxPrice=200')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byPrice.body.data.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
        'SRCH-1',
        'SRCH-3',
      ]);
    });

    it('rejects invalid price or date ranges with 400', async () => {
      const res = await request(app)
        .get('/api/events/search?minPrice=500&maxPrice=100')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/events/:id, DELETE /api/events/:id, POST /api/events/:id/add-seats', () => {
    it('allows ADMIN to update an event and rejects duplicate eventCode on update', async () => {
      const e1 = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-A',
          name: 'Event A',
          venue: 'Venue A',
          category: 'theatre',
          dateTime: futureIso(4),
          ticketPrice: 100,
          seatsAvailable: 50,
        });
      const e2 = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-B',
          name: 'Event B',
          venue: 'Venue B',
          category: 'theatre',
          dateTime: futureIso(5),
          ticketPrice: 120,
          seatsAvailable: 60,
        });

      const id1 = e1.body.data.event.id;
      const id2 = e2.body.data.event.id;

      const okUpdate = await request(app)
        .put(`/api/events/${id1}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'EVT-A', name: 'Event A Updated', ticketPrice: 150 });
      expect(okUpdate.status).toBe(200);
      expect(okUpdate.body.data.event.name).toBe('Event A Updated');

      const dupUpdate = await request(app)
        .put(`/api/events/${id2}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'EVT-A' });
      expect(dupUpdate.status).toBe(409);
      expect(dupUpdate.body.error.code).toBe('DUPLICATE_EVENT_CODE');
    });

    it('allows ADMIN to add seats and rejects invalid seat counts or USER role', async () => {
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'SEAT-1',
          name: 'Auditorium Talk',
          venue: 'Hall 1',
          category: 'conference',
          dateTime: futureIso(3),
          ticketPrice: 0,
          seatsAvailable: 100,
        });
      const eventId = created.body.data.event.id;

      const userAttempt = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 50 });
      expect(userAttempt.status).toBe(403);

      const invalidAttempt = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 });
      expect(invalidAttempt.status).toBe(400);

      const okRes = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });
      expect(okRes.status).toBe(200);
      expect(okRes.body.data.event.seatsAvailable).toBe(150);
    });

    it('allows ADMIN to delete an event without confirmed bookings', async () => {
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'DEL-1',
          name: 'Temp Event',
          venue: 'Room 2',
          category: 'conference',
          dateTime: futureIso(3),
          ticketPrice: 10,
          seatsAvailable: 20,
        });
      const eventId = created.body.data.event.id;

      const delRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(delRes.status).toBe(200);

      const delMissing = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(delMissing.status).toBe(404);
    });
  });
});
