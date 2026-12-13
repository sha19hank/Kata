import { Router } from 'express';
import {
  addSeatsHandler,
  createEventHandler,
  deleteEventHandler,
  getEventByIdHandler,
  listUpcomingEventsHandler,
  searchEventsHandler,
  updateEventHandler,
} from '../controllers/event.controller';
import { authenticate, requireRole } from '../middleware/auth';
import { validateBody, validateQuery } from '../middleware/validate';
import {
  addSeatsSchema,
  createEventSchema,
  searchEventsQuerySchema,
  updateEventSchema,
} from '../validators/event.validator';

export const eventRouter = Router();

eventRouter.use(authenticate);

eventRouter.get('/', listUpcomingEventsHandler);
eventRouter.get('/search', validateQuery(searchEventsQuerySchema), searchEventsHandler);
eventRouter.get('/:id', getEventByIdHandler);

eventRouter.post('/', requireRole('ADMIN'), validateBody(createEventSchema), createEventHandler);
eventRouter.put('/:id', requireRole('ADMIN'), validateBody(updateEventSchema), updateEventHandler);
eventRouter.delete('/:id', requireRole('ADMIN'), deleteEventHandler);
eventRouter.post(
  '/:id/add-seats',
  requireRole('ADMIN'),
  validateBody(addSeatsSchema),
  addSeatsHandler,
);
