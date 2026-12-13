import { Booking, Event } from '@prisma/client';
import { getPrisma } from '../config/prisma';

export type BookingWithEvent = Booking & { event: Event };

function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}

function isRetryableSqliteError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return msg.includes('sqlite_busy') || msg.includes('database is locked') || msg.includes('p2034');
}

async function withDbRetry<T>(fn: () => Promise<T>, maxRetries = 4): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      attempt += 1;
      if (attempt > maxRetries || !isRetryableSqliteError(err)) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 15 * attempt));
    }
  }
}

export class BookingRepository {
  async findByIdWithEvent(id: string): Promise<BookingWithEvent | null> {
    return getPrisma().booking.findUnique({
      where: { id },
      include: { event: true },
    });
  }

  async findByUserId(userId: string): Promise<BookingWithEvent[]> {
    return getPrisma().booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
  }

  async createBookingAtomically(
    userId: string,
    eventId: string,
    tickets: number,
    now: Date,
  ): Promise<Booking | null> {
    return withDbRetry(() =>
      getPrisma().$transaction(async (tx) => {
        // Perform conditional seat decrement FIRST so SQLite acquires write lock immediately
        const decremented = await tx.event.updateMany({
          where: {
            id: eventId,
            seatsAvailable: { gte: tickets },
            dateTime: { gt: now },
            AND: [
              { OR: [{ bookingOpenAt: null }, { bookingOpenAt: { lte: now } }] },
              { OR: [{ bookingCloseAt: null }, { bookingCloseAt: { gte: now } }] },
            ],
          },
          data: {
            seatsAvailable: { decrement: tickets },
          },
        });

        if (decremented.count === 0) {
          return null;
        }

        const event = await tx.event.findUniqueOrThrow({ where: { id: eventId } });
        const unitPrice = roundCurrency(event.ticketPrice);
        const totalPrice = roundCurrency(unitPrice * tickets);

        return tx.booking.create({
          data: {
            userId,
            eventId,
            tickets,
            unitPrice,
            totalPrice,
            status: 'confirmed',
            bookedAt: now,
          },
        });
      }),
    );
  }

  async cancelBookingAtomically(
    bookingId: string,
    userId: string,
    now: Date,
  ): Promise<Booking | null> {
    return withDbRetry(() =>
      getPrisma().$transaction(async (tx) => {
        // Flip booking status FIRST only if owned, confirmed, and event not yet started
        const updated = await tx.booking.updateMany({
          where: {
            id: bookingId,
            userId,
            status: 'confirmed',
            event: {
              dateTime: { gt: now },
            },
          },
          data: {
            status: 'cancelled',
            cancelledAt: now,
          },
        });

        if (updated.count === 0) {
          return null;
        }

        const booking = await tx.booking.findUniqueOrThrow({ where: { id: bookingId } });
        await tx.event.update({
          where: { id: booking.eventId },
          data: {
            seatsAvailable: { increment: booking.tickets },
          },
        });

        return booking;
      }),
    );
  }
}
