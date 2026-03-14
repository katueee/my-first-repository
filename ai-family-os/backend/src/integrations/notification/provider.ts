export interface NotificationPayload {
  userId: string;
  familyId: string;
  title: string;
  body: string;
  type: string;
  relatedEntityId?: string;
  relatedEntityType?: string;
}

/**
 * 通知 Provider インターフェース
 */
export interface NotificationProvider {
  readonly name: string;
  send(payload: NotificationPayload): Promise<void>;
}

export function createNotificationProvider(providerName: string): NotificationProvider {
  switch (providerName) {
    case 'inapp':
    default: {
      const { InAppNotificationProvider } = require('./inapp');
      return new InAppNotificationProvider();
    }
  }
}
