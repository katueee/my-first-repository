import { apiClient } from './client';
import type { AuthResponse, User } from '@family-os/shared';

export const authApi = {
  signup: async (email: string, password: string, displayName: string): Promise<AuthResponse> => {
    const { data } = await apiClient.post('/auth/signup', { email, password, displayName });
    return data;
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const { data } = await apiClient.post('/auth/login', { email, password });
    return data;
  },

  getMe: async (): Promise<User> => {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },
};
