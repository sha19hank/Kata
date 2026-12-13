import { NextFunction, Request, Response } from 'express';
import { EventService } from '../services/event.service';
import { sendSuccess } from '../utils/response';
import { SearchEventsQuery } from '../validators/event.validator';

const eventService = new EventService();

export async function createEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const event = await eventService.createEvent(req.body, req.user!);
    sendSuccess(res, { event }, 201);
  } catch (err) {
    next(err);
  }
}

export async function listUpcomingEventsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const events = await eventService.listUpcomingEvents(req.user!);
    sendSuccess(res, { events }, 200);
  } catch (err) {
    next(err);
  }
}

export async function listManagedEventsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const events = await eventService.listManagedEvents(req.user!);
    sendSuccess(res, { events }, 200);
  } catch (err) {
    next(err);
  }
}

export async function searchEventsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = (res.locals.validatedQuery || {}) as SearchEventsQuery;
    const events = await eventService.searchEvents(query, req.user!);
    sendSuccess(res, { events }, 200);
  } catch (err) {
    next(err);
  }
}

export async function getEventByIdHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const event = await eventService.getEventById(String(req.params.id), req.user!);
    sendSuccess(res, { event }, 200);
  } catch (err) {
    next(err);
  }
}

export async function updateEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const event = await eventService.updateEvent(String(req.params.id), req.body, req.user!);
    sendSuccess(res, { event }, 200);
  } catch (err) {
    next(err);
  }
}

export async function addSeatsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const event = await eventService.addSeats(String(req.params.id), req.body, req.user!);
    sendSuccess(res, { event }, 200);
  } catch (err) {
    next(err);
  }
}

export async function deleteEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await eventService.deleteEvent(String(req.params.id), req.user!);
    sendSuccess(res, { message: 'Event deleted' }, 200);
  } catch (err) {
    next(err);
  }
}

export async function getEventBookingsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await eventService.getEventBookings(String(req.params.id), req.user!);
    sendSuccess(res, result, 200);
  } catch (err) {
    next(err);
  }
}
