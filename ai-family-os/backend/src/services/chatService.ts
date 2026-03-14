import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../utils/errors';
import { createAIProvider } from '../integrations/ai/provider';
import { config } from '../config';
import type { FamilyContext } from '@family-os/shared';

const prisma = new PrismaClient();
const aiProvider = createAIProvider(config.ai.provider);

export async function getSessions(familyId: string, userId: string) {
  return prisma.chatSession.findMany({
    where: { familyId, userId },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function createSession(familyId: string, userId: string) {
  return prisma.chatSession.create({
    data: { familyId, userId },
  });
}

export async function getMessages(sessionId: string) {
  return prisma.chatMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: 'asc' },
  });
}

export async function sendMessage(sessionId: string, familyId: string, content: string) {
  const session = await prisma.chatSession.findUnique({ where: { id: sessionId } });
  if (!session) throw new NotFoundError('チャットセッション', sessionId);

  // ユーザーメッセージ保存
  const userMessage = await prisma.chatMessage.create({
    data: { sessionId, role: 'USER', content },
  });

  // 家族コンテキスト収集
  const familyContext = await buildFamilyContext(familyId);

  // 過去のメッセージ取得
  const history = await prisma.chatMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: 'asc' },
    take: 20,
  });

  // AI応答取得
  const response = await aiProvider.chat({
    messages: history.map((m) => ({ role: m.role, content: m.content })),
    familyContext,
  });

  // アシスタントメッセージ保存
  const assistantMessage = await prisma.chatMessage.create({
    data: { sessionId, role: 'ASSISTANT', content: response },
  });

  // セッションタイトル更新(初回)
  if (!session.title) {
    const title = content.substring(0, 30) + (content.length > 30 ? '...' : '');
    await prisma.chatSession.update({
      where: { id: sessionId },
      data: { title },
    });
  }

  return { userMessage, assistantMessage };
}

async function buildFamilyContext(familyId: string): Promise<FamilyContext> {
  const family = await prisma.family.findUnique({
    where: { id: familyId },
    include: { members: true },
  });

  const now = new Date();
  const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const events = await prisma.calendarEvent.findMany({
    where: {
      familyId,
      startDate: { gte: now, lte: weekLater },
    },
    orderBy: { startDate: 'asc' },
    take: 10,
  });

  const tasks = await prisma.task.findMany({
    where: {
      familyId,
      status: { not: 'DONE' },
    },
    include: { assignee: true },
    take: 10,
  });

  return {
    familyName: family?.name ?? '',
    members: (family?.members ?? []).map((m) => ({
      name: m.name,
      role: m.role,
      schoolType: m.schoolType ?? undefined,
      schoolName: m.schoolName ?? undefined,
    })),
    upcomingEvents: events.map((e) => ({
      title: e.title,
      date: e.startDate.toISOString().split('T')[0] ?? '',
      items: (e.items as string[]) ?? undefined,
    })),
    pendingTasks: tasks.map((t) => ({
      title: t.title,
      dueDate: t.dueDate?.toISOString().split('T')[0],
      assignee: t.assignee?.name,
    })),
  };
}
