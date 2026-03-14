import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../utils/errors';
import type { CreateTaskInput, UpdateTaskInput } from '@family-os/shared';

const prisma = new PrismaClient();

export async function getTasks(
  familyId: string,
  status?: string,
  assigneeId?: string,
  category?: string,
) {
  return prisma.task.findMany({
    where: {
      familyId,
      ...(status && { status }),
      ...(assigneeId && { assigneeId }),
      ...(category && { category }),
    },
    include: { assignee: true },
    orderBy: [{ priority: 'desc' }, { dueDate: 'asc' }, { createdAt: 'desc' }],
  });
}

export async function createTask(familyId: string, userId: string, data: CreateTaskInput) {
  return prisma.task.create({
    data: {
      familyId,
      title: data.title,
      description: data.description,
      priority: data.priority ?? 'MEDIUM',
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      assigneeId: data.assigneeId,
      category: data.category,
      createdBy: userId,
    },
    include: { assignee: true },
  });
}

export async function updateTask(taskId: string, data: UpdateTaskInput) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new NotFoundError('タスク', taskId);

  return prisma.task.update({
    where: { id: taskId },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.priority !== undefined && { priority: data.priority }),
      ...(data.dueDate !== undefined && { dueDate: new Date(data.dueDate) }),
      ...(data.assigneeId !== undefined && { assigneeId: data.assigneeId }),
      ...(data.category !== undefined && { category: data.category }),
    },
    include: { assignee: true },
  });
}

export async function updateTaskStatus(taskId: string, status: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new NotFoundError('タスク', taskId);

  return prisma.task.update({
    where: { id: taskId },
    data: { status },
    include: { assignee: true },
  });
}

export async function deleteTask(taskId: string) {
  await prisma.task.delete({ where: { id: taskId } });
}
