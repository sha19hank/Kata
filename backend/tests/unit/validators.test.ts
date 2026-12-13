import { describe, expect, it } from 'vitest';
import { bookTicketsSchema } from '../../src/validators/booking.validator';
import { createEventSchema, searchEventsQuerySchema } from '../../src/validators/event.validator';

describe('Request Validators', () => {
  it('validates whole positive ticket counts only', () => {
    expect(bookTicketsSchema.safeParse({ tickets: 1 }).success).toBe(true);
    expect(bookTicketsSchema.safeParse({ tickets: 5 }).success).toBe(true);
    expect(bookTicketsSchema.safeParse({ tickets: 0 }).success).toBe(false);
    expect(bookTicketsSchema.safeParse({ tickets: -3 }).success).toBe(false);
    expect(bookTicketsSchema.safeParse({ tickets: 2.5 }).success).toBe(false);
    expect(bookTicketsSchema.safeParse({ tickets: '2' }).success).toBe(false);
  });

  it('normalizes event category to lowercase and rejects endDateTime before dateTime', () => {
    const valid = createEventSchema.safeParse({
      eventCode: 'EVT-100',
      name: 'Music Gala',
      venue: 'Grand Hall',
      category: 'CONCERT',
      dateTime: '2026-12-20T18:00:00.000Z',
      endDateTime: '2026-12-20T21:00:00.000Z',
      ticketPrice: 100,
      seatsAvailable: 50,
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.category).toBe('concert');
    }

    const invalidRange = createEventSchema.safeParse({
      eventCode: 'EVT-101',
      name: 'Music Gala',
      venue: 'Grand Hall',
      category: 'concert',
      dateTime: '2026-12-20T18:00:00.000Z',
      endDateTime: '2026-12-20T16:00:00.000Z',
      ticketPrice: 100,
      seatsAvailable: 50,
    });
    expect(invalidRange.success).toBe(false);
  });

  it('validates search query date and price ranges', () => {
    expect(
      searchEventsQuerySchema.safeParse({ minPrice: '10', maxPrice: '100' }).success,
    ).toBe(true);
    expect(
      searchEventsQuerySchema.safeParse({ minPrice: '200', maxPrice: '100' }).success,
    ).toBe(false);
    expect(
      searchEventsQuerySchema.safeParse({
        startDate: '2026-12-25T00:00:00.000Z',
        endDate: '2026-12-20T00:00:00.000Z',
      }).success,
    ).toBe(false);
  });
});
