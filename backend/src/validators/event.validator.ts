import { z } from 'zod';

const isoDateSchema = z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
  message: 'Invalid ISO date-time string',
});

const bannerPathOrUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || val.startsWith('/uploads/') || /^https?:\/\/.+/.test(val),
    { message: 'Banner must be a valid http(s) URL or uploaded image path' },
  );

export const createEventSchema = z
  .object({
    eventCode: z.string().trim().min(1, 'Event code is required').max(50),
    name: z.string().trim().min(2, 'Event name is required').max(150),
    venue: z.string().trim().min(2, 'Venue is required').max(150),
    category: z
      .string()
      .trim()
      .min(2, 'Category is required')
      .max(60)
      .transform((v) => v.toLowerCase()),
    dateTime: isoDateSchema,
    ticketPrice: z.number().min(0, 'Ticket price cannot be negative'),
    seatsAvailable: z
      .number()
      .int('Seats available must be a whole number')
      .min(0, 'Seats available cannot be negative'),
    description: z.string().trim().max(2000).optional().nullable(),
    bannerUrl: bannerPathOrUrlSchema.optional().nullable(),
    endDateTime: isoDateSchema.optional().nullable(),
    bookingOpenAt: isoDateSchema.optional().nullable(),
    bookingCloseAt: isoDateSchema.optional().nullable(),
    organizationId: z.string().trim().min(1).optional().nullable(),
    visibility: z.enum(['PUBLIC', 'ORG_ONLY']).optional(),
  })
  .refine(
    (data) => {
      if (!data.endDateTime) return true;
      return new Date(data.endDateTime).getTime() > new Date(data.dateTime).getTime();
    },
    { message: 'End date/time must be after start date/time', path: ['endDateTime'] },
  )
  .refine(
    (data) => {
      if (!data.bookingOpenAt || !data.bookingCloseAt) return true;
      return new Date(data.bookingCloseAt).getTime() > new Date(data.bookingOpenAt).getTime();
    },
    { message: 'Booking close time must be after booking open time', path: ['bookingCloseAt'] },
  )
  .refine(
    (data) => {
      if (!data.bookingCloseAt) return true;
      return new Date(data.bookingCloseAt).getTime() <= new Date(data.dateTime).getTime();
    },
    { message: 'Booking close time cannot be after event start time', path: ['bookingCloseAt'] },
  )
  .refine(
    (data) => {
      if (!data.bookingOpenAt) return true;
      return new Date(data.bookingOpenAt).getTime() < new Date(data.dateTime).getTime();
    },
    { message: 'Booking open time must be before event start time', path: ['bookingOpenAt'] },
  );

export const updateEventSchema = z
  .object({
    eventCode: z.string().trim().min(1).max(50).optional(),
    name: z.string().trim().min(2).max(150).optional(),
    venue: z.string().trim().min(2).max(150).optional(),
    category: z
      .string()
      .trim()
      .min(2)
      .max(60)
      .transform((v) => v.toLowerCase())
      .optional(),
    dateTime: isoDateSchema.optional(),
    ticketPrice: z.number().min(0).optional(),
    seatsAvailable: z.number().int().min(0).optional(),
    description: z.string().trim().max(2000).optional().nullable(),
    bannerUrl: bannerPathOrUrlSchema.optional().nullable(),
    endDateTime: isoDateSchema.optional().nullable(),
    bookingOpenAt: isoDateSchema.optional().nullable(),
    bookingCloseAt: isoDateSchema.optional().nullable(),
    organizationId: z.string().trim().min(1).optional().nullable(),
    visibility: z.enum(['PUBLIC', 'ORG_ONLY']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const addSeatsSchema = z.object({
  seats: z.number().int('Seats must be a whole number').min(1, 'Seats must be at least 1'),
});

export const searchEventsQuerySchema = z
  .object({
    name: z.string().trim().optional(),
    venue: z.string().trim().optional(),
    category: z
      .string()
      .trim()
      .transform((v) => v.toLowerCase())
      .optional(),
    startDate: isoDateSchema.optional(),
    endDate: isoDateSchema.optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    includePast: z.enum(['true', 'false']).optional(),
  })
  .refine(
    (q) =>
      q.minPrice === undefined ||
      q.maxPrice === undefined ||
      q.minPrice <= q.maxPrice,
    { message: 'minPrice cannot exceed maxPrice', path: ['minPrice'] },
  )
  .refine(
    (q) =>
      !q.startDate ||
      !q.endDate ||
      new Date(q.startDate).getTime() <= new Date(q.endDate).getTime(),
    { message: 'startDate cannot be after endDate', path: ['startDate'] },
  );

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
export type SearchEventsQuery = z.infer<typeof searchEventsQuerySchema>;
