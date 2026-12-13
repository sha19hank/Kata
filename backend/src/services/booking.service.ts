import { Booking } from '@prisma/client';
import { BookingRepository, BookingWithEvent } from '../repositories/booking.repository';
import { EventRepository } from '../repositories/event.repository';
import { OrganizationRepository } from '../repositories/organization.repository';
import { UserRole } from '../types/express';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../utils/errors';

export class BookingService {
  constructor(
    private readonly bookingRepo = new BookingRepository(),
    private readonly eventRepo = new EventRepository(),
    private readonly orgRepo = new OrganizationRepository(),
  ) {}

  async bookTickets(
    eventId: string,
    userId: string,
    tickets: number,
    userRole: UserRole = 'USER',
    now = new Date(),
  ): Promise<Booking> {
    const existingEvent = await this.eventRepo.findById(eventId);
    if (!existingEvent) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    if (existingEvent.visibility === 'ORG_ONLY' && userRole !== 'ADMIN') {
      const membership = existingEvent.organizationId
        ? await this.orgRepo.findMembership(userId, existingEvent.organizationId)
        : null;
      if (!membership || membership.status !== 'ACTIVE') {
        throw new ForbiddenError(
          'Organization membership is required to book this event',
          'ORG_MEMBERSHIP_REQUIRED',
        );
      }
    }

    const booking = await this.bookingRepo.createBookingAtomically(
      userId,
      eventId,
      tickets,
      now,
    );

    if (booking) {
      return booking;
    }

    const event = await this.eventRepo.findById(eventId);
    if (!event) {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    }

    if (event.dateTime.getTime() <= now.getTime()) {
      throw new ValidationError(
        'Cannot book tickets for an event that has already started',
        undefined,
        'EVENT_ALREADY_STARTED',
      );
    }

    if (event.bookingOpenAt && now.getTime() < event.bookingOpenAt.getTime()) {
      throw new ValidationError(
        `Bookings for this event open on ${event.bookingOpenAt.toISOString()}`,
        undefined,
        'BOOKING_NOT_OPEN_YET',
      );
    }

    if (event.bookingCloseAt && now.getTime() > event.bookingCloseAt.getTime()) {
      throw new ValidationError(
        'Booking window for this event has closed',
        undefined,
        'BOOKING_CLOSED',
      );
    }

    throw new ConflictError(
      `Only ${event.seatsAvailable} seat(s) available for this event`,
      'INSUFFICIENT_SEATS',
    );
  }

  async getUserBookings(userId: string): Promise<BookingWithEvent[]> {
    return this.bookingRepo.findByUserId(userId);
  }

  async cancelBooking(
    bookingId: string,
    userId: string,
    now = new Date(),
  ): Promise<Booking> {
    const cancelled = await this.bookingRepo.cancelBookingAtomically(
      bookingId,
      userId,
      now,
    );

    if (cancelled) {
      return cancelled;
    }

    const existing = await this.bookingRepo.findByIdWithEvent(bookingId);
    if (!existing) {
      throw new NotFoundError('Booking not found', 'BOOKING_NOT_FOUND');
    }

    if (existing.userId !== userId) {
      throw new ForbiddenError(
        'Only the user who created this booking can cancel it',
        'NOT_BOOKING_OWNER',
      );
    }

    if (existing.status === 'cancelled') {
      throw new ConflictError('This booking has already been cancelled', 'ALREADY_CANCELLED');
    }

    if (existing.event.dateTime.getTime() <= now.getTime()) {
      throw new ValidationError(
        'Cannot cancel a booking after the event has started',
        undefined,
        'EVENT_ALREADY_STARTED',
      );
    }

    throw new ConflictError('Unable to cancel booking', 'CANCELLATION_CONFLICT');
  }
}
