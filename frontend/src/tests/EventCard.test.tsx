import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { EventCard } from '../components/events/EventCard';
import { EventItem } from '../types/api';

function makeEvent(overrides: Partial<EventItem> = {}): EventItem {
  return {
    id: 'evt-1',
    eventCode: 'ROBO-1',
    name: 'Robotics Expo',
    venue: 'Main Auditorium',
    category: 'conference',
    dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    ticketPrice: 150,
    seatsAvailable: 20,
    createdById: 'admin-1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('EventCard', () => {
  it('enables Book button for upcoming event with seats and submits ticket count', async () => {
    const onBook = vi.fn().mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <EventCard event={makeEvent()} onBook={onBook} />
      </MemoryRouter>,
    );

    const qtyInput = screen.getByLabelText(/tickets for robotics expo/i);
    fireEvent.change(qtyInput, { target: { value: '3' } });

    const btn = screen.getByRole('button', { name: /book/i });
    expect(btn).toBeEnabled();
    fireEvent.click(btn);

    expect(onBook).toHaveBeenCalledWith('evt-1', 3);
  });

  it('disables Book button when event is sold out', () => {
    render(
      <MemoryRouter>
        <EventCard event={makeEvent({ seatsAvailable: 0 })} onBook={vi.fn()} />
      </MemoryRouter>,
    );

    const btn = screen.getByRole('button', { name: /sold out/i });
    expect(btn).toBeDisabled();
  });

  it('disables Book button when event has already started', () => {
    const pastIso = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    render(
      <MemoryRouter>
        <EventCard event={makeEvent({ dateTime: pastIso })} onBook={vi.fn()} />
      </MemoryRouter>,
    );

    const btn = screen.getByRole('button', { name: /started/i });
    expect(btn).toBeDisabled();
  });

  it('disables Book button outside bookingOpenAt/bookingCloseAt window and renders banner', () => {
    const futureOpen = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const { rerender } = render(
      <MemoryRouter>
        <EventCard
          event={makeEvent({
            bookingOpenAt: futureOpen,
            bannerUrl: '/uploads/banners/sample.png',
          })}
          onBook={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('img', { name: /robotics expo/i })).toHaveAttribute(
      'src',
      '/uploads/banners/sample.png',
    );
    expect(screen.getByRole('button', { name: /opens soon/i })).toBeDisabled();

    const pastClose = new Date(Date.now() - 60 * 1000).toISOString();
    rerender(
      <MemoryRouter>
        <EventCard event={makeEvent({ bookingCloseAt: pastClose })} onBook={vi.fn()} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('button', { name: /booking closed/i })).toBeDisabled();
  });
});
