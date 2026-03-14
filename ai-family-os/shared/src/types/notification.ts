import type { NotificationType } from '../constants/enums';

export interface Notification {
  id: string;
  familyId: string;
  userId: string;
  title: string;
  body: string;
  type: NotificationType;
  relatedEntityId: string | null;
  relatedEntityType: string | null;
  isRead: boolean;
  scheduledAt: string | null;
  sentAt: string | null;
  createdAt: string;
}

export interface NotificationQuery {
  isRead?: boolean;
  limit?: number;
  offset?: number;
}
