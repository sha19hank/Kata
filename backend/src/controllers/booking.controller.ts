import { NextFunction, Request, Response } from 'express';
import { BookingService } from '../services/booking.service';
import { sendSuccess } from '../utils/response';

const bookingService = new BookingService();

export async function bookTicketsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const booking = await bookingService.bookTickets(
      String(req.params.id),
      req.user!.id,
      req.body.tickets,
      req.user!.role,
    );
    sendSuccess(res, { booking }, 201);
  } catch (err) {
    next(err);
  }
}

export async function getMyBookingsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const bookings = await bookingService.getUserBookings(req.user!.id);
    sendSuccess(res, { bookings }, 200);
  } catch (err) {
    next(err);
  }
}

export async function cancelBookingHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const booking = await bookingService.cancelBooking(
      String(req.params.id),
      req.user!.id,
    );
    sendSuccess(res, { booking }, 200);
  } catch (err) {
    next(err);
  }
}
