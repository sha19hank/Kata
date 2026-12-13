import { Event, Prisma } from '@prisma/client';
import { EventRepository } from '../repositories/event.repository';
import { ConflictError, NotFoundError } from '../utils/errors';
import {
  AddSeatsInput,
  CreateEventInput,
  SearchEventsQuery,
  UpdateEventInput,
} from '../validators/event.validator';

export class EventService {
  constructor(private readonly eventRepo = new EventRepository()) {}

  private isUniqueConstraintError(err: unknown): boolean {
    return (
      err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002'
    );
  }

  async createEvent(input: CreateEventInput, adminUserId: string): Promise<Event> {
    const existing = await this.eventRepo.findByEventCode(input.eventCode);
    if (existing) {
      throw new ConflictError(
        `Event code '${input.eventCode}' is already in use`,
        'DUPLICATE_EVENT_CODE',
      );
    }

    try {
      return await this.eventRepo.create({
        eventCode: input.eventCode,
        name: input.name,
        venue: input.venue,
        category: input.category,
        dateTime: new Date(input.dateTime),
        ticketPrice: Math.round(input.ticketPrice * 100) / 100,
        seatsAvailable: input.seatsAvailable,
        description: input.description || null,
        bannerUrl: input.bannerUrl ? input.bannerUrl : null,
        endDateTime: input.endDateTime ? new Date(input.endDateTime) : null,
        createdById: adminUserId,
      });
    } catch (err) {
      if (this.isUniqueConstraintError(err)) {
        throw new ConflictError(
          `Event code '${input.eventCode}' is already in use`,
          'DUPLICATE_EVENT_CODE',
        );
      }
      throw err;
    }
  }

  async listUpcomingEvents(now = new Date()): Promise<Event[]> {
    return this.eventRepo.findUpcoming(now);
  }

  async getEventById(id: string): Promise<Event> {
    const event = await this.eventRepo.findById(id);
    if (!event) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }
    return event;
  }

  async searchEvents(query: SearchEventsQuery, now = new Date()): Promise<Event[]> {
    return this.eventRepo.search(query, now);
  }

  async updateEvent(id: string, input: UpdateEventInput): Promise<Event> {
    const existing = await this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    if (input.eventCode && input.eventCode !== existing.eventCode) {
      const codeOwner = await this.eventRepo.findByEventCode(input.eventCode);
      if (codeOwner && codeOwner.id !== id) {
        throw new ConflictError(
          `Event code '${input.eventCode}' is already in use`,
          'DUPLICATE_EVENT_CODE',
        );
      }
    }

    const updateData: Prisma.EventUpdateInput = {
      ...(input.eventCode !== undefined ? { eventCode: input.eventCode } : {}),
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.venue !== undefined ? { venue: input.venue } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.dateTime !== undefined ? { dateTime: new Date(input.dateTime) } : {}),
      ...(input.ticketPrice !== undefined
        ? { ticketPrice: Math.round(input.ticketPrice * 100) / 100 }
        : {}),
      ...(input.seatsAvailable !== undefined ? { seatsAvailable: input.seatsAvailable } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.bannerUrl !== undefined
        ? { bannerUrl: input.bannerUrl ? input.bannerUrl : null }
        : {}),
      ...(input.endDateTime !== undefined
        ? { endDateTime: input.endDateTime ? new Date(input.endDateTime) : null }
        : {}),
    };

    try {
      return await this.eventRepo.update(id, updateData);
    } catch (err) {
      if (this.isUniqueConstraintError(err)) {
        throw new ConflictError(
          `Event code '${input.eventCode}' is already in use`,
          'DUPLICATE_EVENT_CODE',
        );
      }
      throw err;
    }
  }

  async addSeats(id: string, input: AddSeatsInput): Promise<Event> {
    const existing = await this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    return this.eventRepo.addSeats(id, input.seats);
  }

  async deleteEvent(id: string): Promise<void> {
    const existing = await this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    const confirmedCount = await this.eventRepo.countConfirmedBookings(id);
    if (confirmedCount > 0) {
      throw new ConflictError(
        'Cannot delete an event that has confirmed bookings',
        'EVENT_HAS_BOOKINGS',
      );
    }

    await this.eventRepo.deleteWithCancelledBookings(id);
  }
}
