import { apiClient } from './client';
import type { Notification, PaginatedResponse } from '@family-os/shared';

export const notificationApi = {
  getNotifications: async (isRead?: boolean, limit = 20, offset = 0): Promise<PaginatedResponse<Notification>> => {
    const { data } = await apiClient.get('/notifications', {
      params: { isRead, limit, offset },
    });
    return data;
  },

  markAsRead: async (notificationId: string): Promise<Notification> => {
    const { data } = await apiClient.patch(`/notifications/${notificationId}/read`);
    return data;
  },

  markAllAsRead: async (): Promise<void> => {
    await apiClient.patch('/notifications/read-all');
  },
};
