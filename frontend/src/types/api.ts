export type UserRole = 'USER' | 'ADMIN';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface UserProfile extends AuthUser {
  avatarUrl: string | null;
  bio: string | null;
  phone: string | null;
  affiliation: string | null;
  department: string | null;
  createdAt: string;
}

export interface UserActivityStats {
  totalBookings: number;
  confirmedBookings: number;
  upcomingBookings: number;
  totalSpent: number;
  organizationsCount: number;
  manageableOrganizationsCount: number;
}

export interface ProfileResponse {
  profile: UserProfile;
  stats: UserActivityStats;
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
  confirmedTicketsBooked?: number;
  description?: string | null;
  bannerUrl?: string | null;
  endDateTime?: string | null;
  bookingOpenAt?: string | null;
  bookingCloseAt?: string | null;
  visibility?: 'PUBLIC' | 'ORG_ONLY';
  organizationId?: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventBookingAttendee {
  id: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
  cancelledAt: string | null;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface EventBookingsResponse {
  event: EventItem;
  summary: {
    totalBookings: number;
    confirmedBookings: number;
    cancelledBookings: number;
    totalTicketsBooked: number;
    totalRevenue: number;
    seatsAvailable: number;
  };
  bookings: EventBookingAttendee[];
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

export interface OrganizationDetailsResponse {
  organization: OrganizationItem;
  myRole: string;
  memberCount: number;
  admins: Array<{
    userId: string;
    name: string;
    email: string;
    avatarUrl: string | null;
    memberRole: string;
    department: string | null;
  }>;
  members?: Array<{
    id: string;
    userId: string;
    memberRole: string;
    status: 'ACTIVE' | 'BLOCKED';
    department: string | null;
    joinedAt: string;
    user: {
      id: string;
      name: string;
      email: string;
      avatarUrl: string | null;
    };
  }>;
  events: EventItem[];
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
  bannerUrl?: string | null;
  endDateTime?: string | null;
  bookingOpenAt?: string | null;
  bookingCloseAt?: string | null;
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
