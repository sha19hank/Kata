import { Router } from 'express';
import { bookTicketsHandler } from '../controllers/booking.controller';
import {
  addSeatsHandler,
  createEventHandler,
  deleteEventHandler,
  getEventBookingsHandler,
  getEventByIdHandler,
  listManagedEventsHandler,
  listUpcomingEventsHandler,
  searchEventsHandler,
  updateEventHandler,
} from '../controllers/event.controller';
import { authenticate } from '../middleware/auth';
import { validateBody, validateQuery } from '../middleware/validate';
import { bookTicketsSchema } from '../validators/booking.validator';
import {
  addSeatsSchema,
  createEventSchema,
  searchEventsQuerySchema,
  updateEventSchema,
} from '../validators/event.validator';

export const eventRouter = Router();

eventRouter.use(authenticate);

eventRouter.get('/', listUpcomingEventsHandler);
eventRouter.get('/managed', listManagedEventsHandler);
eventRouter.get('/search', validateQuery(searchEventsQuerySchema), searchEventsHandler);
eventRouter.get('/:id', getEventByIdHandler);
eventRouter.get('/:id/bookings', getEventBookingsHandler);
eventRouter.post('/:id/book', validateBody(bookTicketsSchema), bookTicketsHandler);

// Admin or organization-scoped OWNER/CO_ADMIN enforcement happens in EventService
eventRouter.post('/', validateBody(createEventSchema), createEventHandler);
eventRouter.put('/:id', validateBody(updateEventSchema), updateEventHandler);
eventRouter.delete('/:id', deleteEventHandler);
eventRouter.post('/:id/add-seats', validateBody(addSeatsSchema), addSeatsHandler);
