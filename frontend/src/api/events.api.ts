import {
  CreateEventPayload,
  EventBookingsResponse,
  EventItem,
  SearchEventsParams,
  UpdateEventPayload,
} from '../types/api';
import { apiRequest } from './client';

export async function listUpcomingEvents(): Promise<EventItem[]> {
  const data = await apiRequest<{ events: EventItem[] }>('/events');
  return data.events;
}

export async function listManagedEvents(): Promise<EventItem[]> {
  const data = await apiRequest<{ events: EventItem[] }>('/events/managed');
  return data.events;
}

export async function getEventBookings(id: string): Promise<EventBookingsResponse> {
  return apiRequest<EventBookingsResponse>(`/events/${id}/bookings`);
}

export async function searchEvents(params: SearchEventsParams): Promise<EventItem[]> {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      qs.set(key, value);
    }
  });
  const query = qs.toString();
  const data = await apiRequest<{ events: EventItem[] }>(
    query ? `/events/search?${query}` : '/events/search',
  );
  return data.events;
}

export async function getEventById(id: string): Promise<EventItem> {
  const data = await apiRequest<{ event: EventItem }>(`/events/${id}`);
  return data.event;
}

export async function createEvent(payload: CreateEventPayload): Promise<EventItem> {
  const data = await apiRequest<{ event: EventItem }>('/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.event;
}

export async function updateEvent(id: string, payload: UpdateEventPayload): Promise<EventItem> {
  const data = await apiRequest<{ event: EventItem }>(`/events/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.event;
}

export async function deleteEvent(id: string): Promise<void> {
  await apiRequest<{ message: string }>(`/events/${id}`, {
    method: 'DELETE',
  });
}

export async function addEventSeats(id: string, seats: number): Promise<EventItem> {
  const data = await apiRequest<{ event: EventItem }>(`/events/${id}/add-seats`, {
    method: 'POST',
    body: JSON.stringify({ seats }),
  });
  return data.event;
}
