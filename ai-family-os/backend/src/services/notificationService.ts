import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getNotifications(
  userId: string,
  isRead?: boolean,
  limit = 20,
  offset = 0,
) {
  const where: Record<string, unknown> = { userId };
  if (isRead !== undefined) where['isRead'] = isRead;

  const [data, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    prisma.notification.count({ where }),
  ]);

  return { data, total, limit, offset };
}

export async function markAsRead(notificationId: string) {
  return prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
  });
}

export async function markAllAsRead(userId: string) {
  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}

export async function getUnreadCount(userId: string) {
  return prisma.notification.count({
    where: { userId, isRead: false },
  });
}
