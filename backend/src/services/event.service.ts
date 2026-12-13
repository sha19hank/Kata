import { Event, Prisma } from '@prisma/client';
import { EventRepository } from '../repositories/event.repository';
import { OrganizationRepository } from '../repositories/organization.repository';
import { AuthUser } from '../types/express';
import { ConflictError, ForbiddenError, NotFoundError } from '../utils/errors';
import {
  AddSeatsInput,
  CreateEventInput,
  SearchEventsQuery,
  UpdateEventInput,
} from '../validators/event.validator';

export class EventService {
  constructor(
    private readonly eventRepo = new EventRepository(),
    private readonly orgRepo = new OrganizationRepository(),
  ) {}

  private isUniqueConstraintError(err: unknown): boolean {
    return (
      err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002'
    );
  }

  private async assertCanManageEvent(
    actor: AuthUser,
    organizationId?: string | null,
  ): Promise<void> {
    if (actor.role === 'ADMIN') {
      return;
    }

    if (!organizationId) {
      throw new ForbiddenError('Insufficient permissions for this operation');
    }

    const membership = await this.orgRepo.findMembership(actor.id, organizationId);
    if (
      !membership ||
      (membership.memberRole !== 'OWNER' && membership.memberRole !== 'CO_ADMIN')
    ) {
      throw new ForbiddenError('Insufficient permissions for this organization');
    }
  }

  private async filterVisibleEvents(events: Event[], actor: AuthUser): Promise<Event[]> {
    if (actor.role === 'ADMIN') {
      return events;
    }

    const orgIds = new Set(await this.orgRepo.findUserOrganizationIds(actor.id));
    return events.filter(
      (event) =>
        event.visibility !== 'ORG_ONLY' ||
        (event.organizationId ? orgIds.has(event.organizationId) : false),
    );
  }

  async createEvent(input: CreateEventInput, actor: AuthUser): Promise<Event> {
    await this.assertCanManageEvent(actor, input.organizationId);

    if (input.organizationId) {
      const org = await this.orgRepo.findById(input.organizationId);
      if (!org) {
        throw new NotFoundError('Organization not found', 'ORGANIZATION_NOT_FOUND');
      }
    }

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
        visibility: input.visibility || 'PUBLIC',
        organizationId: input.organizationId || null,
        createdById: actor.id,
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

  async listUpcomingEvents(actor: AuthUser, now = new Date()): Promise<Event[]> {
    const events = await this.eventRepo.findUpcoming(now);
    return this.filterVisibleEvents(events, actor);
  }

  async getEventById(id: string, actor: AuthUser): Promise<Event> {
    const event = await this.eventRepo.findById(id);
    if (!event) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    if (event.visibility === 'ORG_ONLY' && actor.role !== 'ADMIN') {
      const membership = event.organizationId
        ? await this.orgRepo.findMembership(actor.id, event.organizationId)
        : null;
      if (!membership) {
        throw new ForbiddenError(
          'Organization membership is required to view this event',
          'ORG_MEMBERSHIP_REQUIRED',
        );
      }
    }

    return event;
  }

  async searchEvents(
    query: SearchEventsQuery,
    actor: AuthUser,
    now = new Date(),
  ): Promise<Event[]> {
    const events = await this.eventRepo.search(query, now);
    return this.filterVisibleEvents(events, actor);
  }

  async updateEvent(
    id: string,
    input: UpdateEventInput,
    actor: AuthUser,
  ): Promise<Event> {
    const existing = await this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    await this.assertCanManageEvent(actor, existing.organizationId);
    if (input.organizationId && input.organizationId !== existing.organizationId) {
      await this.assertCanManageEvent(actor, input.organizationId);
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
      ...(input.visibility !== undefined ? { visibility: input.visibility } : {}),
      ...(input.organizationId !== undefined
        ? input.organizationId
          ? { organization: { connect: { id: input.organizationId } } }
          : { organization: { disconnect: true } }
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

  async addSeats(id: string, input: AddSeatsInput, actor: AuthUser): Promise<Event> {
    const existing = await this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    await this.assertCanManageEvent(actor, existing.organizationId);
    return this.eventRepo.addSeats(id, input.seats);
  }

  async deleteEvent(id: string, actor: AuthUser): Promise<void> {
    const existing = await this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    await this.assertCanManageEvent(actor, existing.organizationId);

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
