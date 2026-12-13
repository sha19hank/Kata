export type UserRole = 'USER' | 'ADMIN';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
  description?: string | null;
  bannerUrl?: string | null;
  endDateTime?: string | null;
  visibility?: 'PUBLIC' | 'ORG_ONLY';
  organizationId?: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationItem {
  id: string;
  orgCode: string;
  name: string;
  description?: string | null;
  ownerId: string;
  createdAt: string;
}

export interface OrganizationMembershipItem {
  id: string;
  userId: string;
  organizationId: string;
  memberRole: 'OWNER' | 'CO_ADMIN' | 'FOLLOWER';
  department?: string | null;
  joinedAt: string;
  organization: OrganizationItem;
}

export interface BookingItem {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
  cancelledAt: string | null;
  event?: EventItem;
}

export interface CreateEventPayload {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
  description?: string;
  bannerUrl?: string;
  endDateTime?: string;
  organizationId?: string | null;
  visibility?: 'PUBLIC' | 'ORG_ONLY';
}

export type UpdateEventPayload = Partial<CreateEventPayload>;

export interface SearchEventsParams {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
}
