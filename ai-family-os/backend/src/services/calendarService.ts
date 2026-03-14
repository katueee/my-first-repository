import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../utils/errors';
import type { CreateEventInput, UpdateEventInput } from '@family-os/shared';

const prisma = new PrismaClient();

export async function getEvents(
  familyId: string,
  startDate: string,
  endDate: string,
  memberId?: string,
  category?: string,
) {
  return prisma.calendarEvent.findMany({
    where: {
      familyId,
      startDate: { gte: new Date(startDate) },
      ...(endDate && { startDate: { lte: new Date(endDate) } }),
      ...(memberId && { relatedMemberId: memberId }),
      ...(category && { category }),
    },
    include: { relatedMember: true },
    orderBy: { startDate: 'asc' },
  });
}

export async function createEvent(familyId: string, userId: string, data: CreateEventInput) {
  return prisma.calendarEvent.create({
    data: {
      familyId,
      title: data.title,
      description: data.description,
      startDate: new Date(data.startDate),
      endDate: data.endDate ? new Date(data.endDate) : null,
      isAllDay: data.isAllDay ?? false,
      category: data.category,
      relatedMemberId: data.relatedMemberId,
      items: data.items ?? null,
      createdBy: userId,
    },
    include: { relatedMember: true },
  });
}

export async function updateEvent(eventId: string, data: UpdateEventInput) {
  const event = await prisma.calendarEvent.findUnique({ where: { id: eventId } });
  if (!event) throw new NotFoundError('イベント', eventId);

  return prisma.calendarEvent.update({
    where: { id: eventId },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.startDate !== undefined && { startDate: new Date(data.startDate) }),
      ...(data.endDate !== undefined && { endDate: new Date(data.endDate) }),
      ...(data.isAllDay !== undefined && { isAllDay: data.isAllDay }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.relatedMemberId !== undefined && { relatedMemberId: data.relatedMemberId }),
      ...(data.items !== undefined && { items: data.items }),
    },
    include: { relatedMember: true },
  });
}

export async function deleteEvent(eventId: string) {
  await prisma.calendarEvent.delete({ where: { id: eventId } });
}

export async function getEvent(eventId: string) {
  const event = await prisma.calendarEvent.findUnique({
    where: { id: eventId },
    include: { relatedMember: true },
  });
  if (!event) throw new NotFoundError('イベント', eventId);
  return event;
}
