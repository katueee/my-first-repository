import { PrismaClient } from '@prisma/client';
import { NotificationProvider, NotificationPayload } from './provider';

const prisma = new PrismaClient();

/**
 * アプリ内通知 Provider
 * DBに保存し、クライアントがポーリングで取得する
 */
export class InAppNotificationProvider implements NotificationProvider {
  readonly name = 'inapp';

  async send(payload: NotificationPayload): Promise<void> {
    await prisma.notification.create({
      data: {
        familyId: payload.familyId,
        userId: payload.userId,
        title: payload.title,
        body: payload.body,
        type: payload.type,
        relatedEntityId: payload.relatedEntityId,
        relatedEntityType: payload.relatedEntityType,
        sentAt: new Date(),
      },
    });
  }
}
