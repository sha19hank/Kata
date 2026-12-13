import { Event, Prisma } from '@prisma/client';
import { getPrisma } from '../config/prisma';
import { SearchEventsQuery } from '../validators/event.validator';

export interface CreateEventRecord {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
  description?: string | null;
  bannerUrl?: string | null;
  endDateTime?: Date | null;
  bookingOpenAt?: Date | null;
  bookingCloseAt?: Date | null;
  visibility?: string;
  organizationId?: string | null;
  createdById: string;
}

export interface EventBookingAttendeeRecord {
  id: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: string;
  bookedAt: Date;
  cancelledAt: Date | null;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export class EventRepository {
  async findById(id: string): Promise<Event | null> {
    return getPrisma().event.findUnique({ where: { id } });
  }

  async findByEventCode(eventCode: string): Promise<Event | null> {
    return getPrisma().event.findUnique({ where: { eventCode } });
  }

  async create(data: CreateEventRecord): Promise<Event> {
    return getPrisma().event.create({ data });
  }

  async findUpcoming(now: Date): Promise<Event[]> {
    return getPrisma().event.findMany({
      where: { dateTime: { gt: now } },
      orderBy: { dateTime: 'asc' },
    });
  }

  async findAllOrdered(): Promise<Event[]> {
    return getPrisma().event.findMany({
      orderBy: { dateTime: 'asc' },
    });
  }

  async findByOrganizationIds(organizationIds: string[]): Promise<Event[]> {
    if (organizationIds.length === 0) return [];
    return getPrisma().event.findMany({
      where: { organizationId: { in: organizationIds } },
      orderBy: { dateTime: 'asc' },
    });
  }

  async search(query: SearchEventsQuery, now: Date): Promise<Event[]> {
    const where: Prisma.EventWhereInput = {};

    if (query.includePast !== 'true') {
      where.dateTime = { gt: now };
    }

    if (query.name) {
      where.name = { contains: query.name };
    }

    if (query.venue) {
      where.venue = { contains: query.venue };
    }

    if (query.startDate || query.endDate) {
      const existingDateFilter =
        typeof where.dateTime === 'object' && where.dateTime !== null
          ? (where.dateTime as Prisma.DateTimeFilter)
          : {};
      where.dateTime = {
        ...existingDateFilter,
        ...(query.startDate ? { gte: new Date(query.startDate) } : {}),
        ...(query.endDate ? { lte: new Date(query.endDate) } : {}),
      };
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.ticketPrice = {
        ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
        ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
      };
    }

    const events = await getPrisma().event.findMany({
      where,
      orderBy: { dateTime: 'asc' },
    });

    if (query.category) {
      const target = query.category.toLowerCase();
      return events.filter((e) => e.category.toLowerCase() === target);
    }

    return events;
  }

  async getConfirmedTicketsMap(eventIds: string[]): Promise<Map<string, number>> {
    if (eventIds.length === 0) return new Map();

    const rows = await getPrisma().booking.groupBy({
      by: ['eventId'],
      where: { eventId: { in: eventIds }, status: 'confirmed' },
      _sum: { tickets: true },
    });

    const map = new Map<string, number>();
    for (const row of rows) {
      map.set(row.eventId, row._sum.tickets ?? 0);
    }
    return map;
  }

  async findBookingsByEventId(eventId: string): Promise<EventBookingAttendeeRecord[]> {
    return getPrisma().booking.findMany({
      where: { eventId },
      orderBy: { bookedAt: 'desc' },
      select: {
        id: true,
        tickets: true,
        unitPrice: true,
        totalPrice: true,
        status: true,
        bookedAt: true,
        cancelledAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async update(id: string, data: Prisma.EventUpdateInput): Promise<Event> {
    return getPrisma().event.update({ where: { id }, data });
  }

  async addSeats(id: string, seats: number): Promise<Event> {
    return getPrisma().event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    });
  }

  async countConfirmedBookings(eventId: string): Promise<number> {
    return getPrisma().booking.count({
      where: { eventId, status: 'confirmed' },
    });
  }

  async deleteWithCancelledBookings(id: string): Promise<void> {
    await getPrisma().$transaction(async (tx) => {
      await tx.booking.deleteMany({ where: { eventId: id } });
      await tx.event.delete({ where: { id } });
    });
  }
}
