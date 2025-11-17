import { apiRequest } from '@/lib/api/client';

export type UserProfileResponse = {
  id: string;
  name: string;
  username: string;
  email: string;
};

export async function fetchUserProfile(authToken?: string | null) {
  return apiRequest<UserProfileResponse>('/v1/users/me', {
    authToken: authToken ?? null,
  });
}

export async function updateUserProfile(
  payload: Partial<Pick<UserProfileResponse, 'name' | 'username'>>,
  authToken?: string | null
) {
  return apiRequest<UserProfileResponse>('/v1/users/me', {
    method: 'PATCH',
    body: payload,
    authToken: authToken ?? null,
  });
}
