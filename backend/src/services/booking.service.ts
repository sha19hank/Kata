import { Booking } from '@prisma/client';
import { BookingRepository, BookingWithEvent } from '../repositories/booking.repository';
import { EventRepository } from '../repositories/event.repository';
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
  ) {}

  async bookTickets(
    eventId: string,
    userId: string,
    tickets: number,
    now = new Date(),
  ): Promise<Booking> {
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
