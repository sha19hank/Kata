import { Router } from 'express';
import {
  cancelBookingHandler,
  getMyBookingsHandler,
} from '../controllers/booking.controller';
import { authenticate } from '../middleware/auth';

export const bookingRouter = Router();

bookingRouter.use(authenticate);

bookingRouter.get('/me', getMyBookingsHandler);
bookingRouter.post('/:id/cancel', cancelBookingHandler);
