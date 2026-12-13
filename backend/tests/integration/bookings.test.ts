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

function futureDate(daysFromNow: number): Date {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
}

function pastDate(hoursAgo: number): Date {
  return new Date(Date.now() - hoursAgo * 60 * 60 * 1000);
}

describe('Bookings & Cancellation API (/api/events/:id/book, /api/bookings)', () => {
  const app = createApp();
  let adminId: string;
  let adminToken: string;
  let user1Token: string;
  let user2Token: string;

  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
    const prisma = getPrisma();
    const hash = await bcrypt.hash('Password123!', 10);

    const admin = await prisma.user.create({
      data: { name: 'Admin', email: 'admin@example.com', passwordHash: hash, role: 'ADMIN' },
    });
    const user1 = await prisma.user.create({
      data: { name: 'User One', email: 'user1@example.com', passwordHash: hash, role: 'USER' },
    });
    const user2 = await prisma.user.create({
      data: { name: 'User Two', email: 'user2@example.com', passwordHash: hash, role: 'USER' },
    });

    adminId = admin.id;
    adminToken = jwt.sign(
      { id: admin.id, email: admin.email, name: admin.name, role: 'ADMIN' },
      env.jwtSecret,
      { expiresIn: '1h' },
    );
    user1Token = jwt.sign(
      { id: user1.id, email: user1.email, name: user1.name, role: 'USER' },
      env.jwtSecret,
      { expiresIn: '1h' },
    );
    user2Token = jwt.sign(
      { id: user2.id, email: user2.email, name: user2.name, role: 'USER' },
      env.jwtSecret,
      { expiresIn: '1h' },
    );
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('books tickets, decrements seats, and snapshots totalPrice accurately', async () => {
    const event = await getPrisma().event.create({
      data: {
        eventCode: 'BOOK-01',
        name: 'Jazz Evening',
        venue: 'Blue Note',
        category: 'concert',
        dateTime: futureDate(5),
        ticketPrice: 19.99,
        seatsAvailable: 10,
        createdById: adminId,
      },
    });

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.data.booking).toMatchObject({
      eventId: event.id,
      tickets: 3,
      unitPrice: 19.99,
      totalPrice: 59.97,
      status: 'confirmed',
    });

    const updatedEvent = await getPrisma().event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.seatsAvailable).toBe(7);
  });

  it('preserves historical booking price snapshot after event ticketPrice changes', async () => {
    const event = await getPrisma().event.create({
      data: {
        eventCode: 'SNAP-01',
        name: 'Tech Conference',
        venue: 'Hall A',
        category: 'conference',
        dateTime: futureDate(6),
        ticketPrice: 200,
        seatsAvailable: 50,
        createdById: adminId,
      },
    });

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 2 });

    await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ticketPrice: 500 });

    const myBookings = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user1Token}`);

    expect(myBookings.status).toBe(200);
    expect(myBookings.body.data.bookings).toHaveLength(1);
    expect(myBookings.body.data.bookings[0].unitPrice).toBe(200);
    expect(myBookings.body.data.bookings[0].totalPrice).toBe(400);
  });

  it('rejects zero, negative, or decimal ticket counts without altering seats', async () => {
    const event = await getPrisma().event.create({
      data: {
        eventCode: 'VAL-01',
        name: 'Workshop',
        venue: 'Lab 1',
        category: 'conference',
        dateTime: futureDate(4),
        ticketPrice: 50,
        seatsAvailable: 10,
        createdById: adminId,
      },
    });

    for (const bad of [0, -1, 1.5]) {
      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: bad });
      expect(res.status).toBe(400);
    }

    const updated = await getPrisma().event.findUnique({ where: { id: event.id } });
    expect(updated?.seatsAvailable).toBe(10);
  });

  it('rejects bookings exceeding seatsAvailable or for sold-out events without changing seats', async () => {
    const event = await getPrisma().event.create({
      data: {
        eventCode: 'CAP-01',
        name: 'Limited Show',
        venue: 'Studio',
        category: 'theatre',
        dateTime: futureDate(4),
        ticketPrice: 100,
        seatsAvailable: 2,
        createdById: adminId,
      },
    });

    const overRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 3 });
    expect(overRes.status).toBe(409);
    expect(overRes.body.error.code).toBe('INSUFFICIENT_SEATS');

    const afterOver = await getPrisma().event.findUnique({ where: { id: event.id } });
    expect(afterOver?.seatsAvailable).toBe(2);
  });

  it('rejects bookings for past events without altering seats', async () => {
    const event = await getPrisma().event.create({
      data: {
        eventCode: 'PAST-B1',
        name: 'Yesterday Concert',
        venue: 'Arena',
        category: 'concert',
        dateTime: pastDate(2),
        ticketPrice: 100,
        seatsAvailable: 25,
        createdById: adminId,
      },
    });

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('EVENT_ALREADY_STARTED');

    const updated = await getPrisma().event.findUnique({ where: { id: event.id } });
    expect(updated?.seatsAvailable).toBe(25);
  });

  it('never oversells under concurrent booking requests', async () => {
    const event = await getPrisma().event.create({
      data: {
        eventCode: 'RACE-01',
        name: 'High Demand Finale',
        venue: 'Main Stage',
        category: 'concert',
        dateTime: futureDate(7),
        ticketPrice: 300,
        seatsAvailable: 3,
        createdById: adminId,
      },
    });

    const attempts = Array.from({ length: 6 }, (_, idx) =>
      request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${idx % 2 === 0 ? user1Token : user2Token}`)
        .send({ tickets: 1 }),
    );

    const results = await Promise.all(attempts);
    const successes = results.filter((r) => r.status === 201);
    const conflicts = results.filter((r) => r.status === 409);

    expect(successes).toHaveLength(3);
    expect(conflicts).toHaveLength(3);

    const finalEvent = await getPrisma().event.findUnique({ where: { id: event.id } });
    expect(finalEvent?.seatsAvailable).toBe(0);
  });

  it('returns only the logged-in user bookings on GET /api/bookings/me', async () => {
    const event = await getPrisma().event.create({
      data: {
        eventCode: 'ME-01',
        name: 'Comedy Night',
        venue: 'Club',
        category: 'theatre',
        dateTime: futureDate(3),
        ticketPrice: 80,
        seatsAvailable: 20,
        createdById: adminId,
      },
    });

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 2 });

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ tickets: 1 });

    const res1 = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user1Token}`);

    expect(res1.status).toBe(200);
    expect(res1.body.data.bookings).toHaveLength(1);
    expect(res1.body.data.bookings[0].tickets).toBe(2);
    expect(res1.body.data.bookings[0].event.eventCode).toBe('ME-01');
  });

  it('enforces cancellation ownership, deadline, seat restoration, and no double-cancel', async () => {
    const event = await getPrisma().event.create({
      data: {
        eventCode: 'CANC-01',
        name: 'Film Screening',
        venue: 'Screen 1',
        category: 'theatre',
        dateTime: futureDate(4),
        ticketPrice: 120,
        seatsAvailable: 10,
        createdById: adminId,
      },
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 4 });
    const bookingId = bookRes.body.data.booking.id;

    // Non-owner cannot cancel
    const nonOwnerRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user2Token}`);
    expect(nonOwnerRes.status).toBe(403);
    expect(nonOwnerRes.body.error.code).toBe('NOT_BOOKING_OWNER');

    // Concurrent double-cancel restores seats only once
    const [c1, c2] = await Promise.all([
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`),
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`),
    ]);

    const statuses = [c1.status, c2.status].sort();
    expect(statuses).toEqual([200, 409]);

    const afterCancel = await getPrisma().event.findUnique({ where: { id: event.id } });
    expect(afterCancel?.seatsAvailable).toBe(10);

    // Subsequent cancel still fails with 409
    const thirdCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(thirdCancel.status).toBe(409);
    expect(thirdCancel.body.error.code).toBe('ALREADY_CANCELLED');
  });

  it('rejects cancellation after event start and preserves seats', async () => {
    const event = await getPrisma().event.create({
      data: {
        eventCode: 'CANC-PAST',
        name: 'Started Event',
        venue: 'Hall Z',
        category: 'conference',
        dateTime: futureDate(2),
        ticketPrice: 50,
        seatsAvailable: 10,
        createdById: adminId,
      },
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 2 });
    const bookingId = bookRes.body.data.booking.id;

    // Move event dateTime into the past
    await getPrisma().event.update({
      where: { id: event.id },
      data: { dateTime: pastDate(1) },
    });

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);

    expect(cancelRes.status).toBe(400);
    expect(cancelRes.body.error.code).toBe('EVENT_ALREADY_STARTED');

    const finalEvent = await getPrisma().event.findUnique({ where: { id: event.id } });
    expect(finalEvent?.seatsAvailable).toBe(8);
  });

  it('prevents deleting an event with confirmed bookings but allows deleting after cancellation', async () => {
    const event = await getPrisma().event.create({
      data: {
        eventCode: 'DEL-B1',
        name: 'Booked Event',
        venue: 'Hall X',
        category: 'conference',
        dateTime: futureDate(3),
        ticketPrice: 100,
        seatsAvailable: 10,
        createdById: adminId,
      },
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 1 });

    const blockDel = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(blockDel.status).toBe(409);

    await request(app)
      .post(`/api/bookings/${bookRes.body.data.booking.id}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);

    const okDel = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(okDel.status).toBe(200);
  });

  it('enforces bookingOpenAt and bookingCloseAt windows and exposes admin event bookings', async () => {
    const now = Date.now();
    const futureWindowEvent = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'WIN-FUTURE',
        name: 'Future Window Event',
        venue: 'Hall W',
        category: 'Robotics Hackathon',
        dateTime: new Date(now + 10 * 24 * 60 * 60 * 1000).toISOString(),
        bookingOpenAt: new Date(now + 2 * 24 * 60 * 60 * 1000).toISOString(),
        bookingCloseAt: new Date(now + 5 * 24 * 60 * 60 * 1000).toISOString(),
        ticketPrice: 100,
        seatsAvailable: 50,
      });
    expect(futureWindowEvent.status).toBe(201);
    expect(futureWindowEvent.body.data.event.category).toBe('robotics hackathon');

    const tooEarly = await request(app)
      .post(`/api/events/${futureWindowEvent.body.data.event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 1 });
    expect(tooEarly.status).toBe(400);
    expect(tooEarly.body.error.code).toBe('BOOKING_NOT_OPEN_YET');

    const closedWindowEvent = await getPrisma().event.create({
      data: {
        eventCode: 'WIN-CLOSED',
        name: 'Closed Window Event',
        venue: 'Hall W2',
        category: 'conference',
        dateTime: futureDate(5),
        bookingOpenAt: pastDate(48),
        bookingCloseAt: pastDate(1),
        ticketPrice: 100,
        seatsAvailable: 50,
        createdById: adminId,
      },
    });

    const tooLate = await request(app)
      .post(`/api/events/${closedWindowEvent.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 1 });
    expect(tooLate.status).toBe(400);
    expect(tooLate.body.error.code).toBe('BOOKING_CLOSED');

    const liveEvent = await getPrisma().event.create({
      data: {
        eventCode: 'WIN-LIVE',
        name: 'Live Window Event',
        venue: 'Hall W3',
        category: 'conference',
        dateTime: futureDate(5),
        bookingOpenAt: pastDate(2),
        bookingCloseAt: futureDate(2),
        ticketPrice: 250,
        seatsAvailable: 20,
        createdById: adminId,
      },
    });

    const okBook = await request(app)
      .post(`/api/events/${liveEvent.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 3 });
    expect(okBook.status).toBe(201);

    // Non-admin cannot inspect event bookings
    const userInspect = await request(app)
      .get(`/api/events/${liveEvent.id}/bookings`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(userInspect.status).toBe(403);

    // Admin sees summary and attendee details
    const adminInspect = await request(app)
      .get(`/api/events/${liveEvent.id}/bookings`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminInspect.status).toBe(200);
    expect(adminInspect.body.data.summary).toMatchObject({
      confirmedBookings: 1,
      totalTicketsBooked: 3,
      totalRevenue: 750,
      seatsAvailable: 17,
    });
    expect(adminInspect.body.data.bookings).toHaveLength(1);
    expect(adminInspect.body.data.bookings[0].user).toMatchObject({
      name: 'User One',
      email: 'user1@example.com',
    });
  });
});
