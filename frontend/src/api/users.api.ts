import { ProfileResponse } from '../types/api';
import { apiRequest } from './client';

export function getMyProfile(): Promise<ProfileResponse> {
  return apiRequest<ProfileResponse>('/users/me');
}

export function updateMyProfile(input: {
  name?: string;
  bio?: string | null;
  phone?: string | null;
  affiliation?: string | null;
  department?: string | null;
  avatarUrl?: string | null;
}): Promise<ProfileResponse> {
  return apiRequest<ProfileResponse>('/users/me', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function changeMyPassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/users/me/password', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

