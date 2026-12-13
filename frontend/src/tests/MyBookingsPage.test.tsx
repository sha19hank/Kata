import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import * as bookingsApi from '../api/bookings.api';
import { MyBookingsPage } from '../pages/MyBookingsPage';

vi.mock('../api/bookings.api');

describe('MyBookingsPage', () => {
  it('shows Cancel button only on confirmed upcoming bookings', async () => {
    vi.mocked(bookingsApi.getMyBookings).mockResolvedValue([
      {
        id: 'b-upcoming',
        userId: 'u-1',
        eventId: 'e-1',
        tickets: 2,
        unitPrice: 200,
        totalPrice: 400,
        status: 'confirmed',
        bookedAt: new Date().toISOString(),
        cancelledAt: null,
        event: {
          id: 'e-1',
          eventCode: 'CONF-1',
          name: 'Upcoming Summit',
          venue: 'Hall A',
          category: 'conference',
          dateTime: new Date(Date.now() + 86400000).toISOString(),
          ticketPrice: 200,
          seatsAvailable: 50,
          createdById: 'a-1',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      },
      {
        id: 'b-cancelled',
        userId: 'u-1',
        eventId: 'e-2',
        tickets: 1,
        unitPrice: 100,
        totalPrice: 100,
        status: 'cancelled',
        bookedAt: new Date().toISOString(),
        cancelledAt: new Date().toISOString(),
        event: {
          id: 'e-2',
          eventCode: 'CONF-2',
          name: 'Cancelled Event',
          venue: 'Hall B',
          category: 'concert',
          dateTime: new Date(Date.now() + 86400000).toISOString(),
          ticketPrice: 100,
          seatsAvailable: 20,
          createdById: 'a-1',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      },
    ]);

    render(
      <MemoryRouter>
        <MyBookingsPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Upcoming Summit')).toBeInTheDocument();
    });

    expect(screen.getByText('Cancelled Event')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /cancel booking/i })).toHaveLength(1);
    expect(screen.getByText(/₹400\.00/)).toBeInTheDocument();
  });
});
