import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../utils/errors';
import { createAIProvider } from '../integrations/ai/provider';
import { createStorageProvider } from '../integrations/storage/provider';
import { config } from '../config';

const prisma = new PrismaClient();
const aiProvider = createAIProvider(config.ai.provider);
const storageProvider = createStorageProvider('local');

export async function uploadNewsletter(
  familyId: string,
  userId: string,
  file: Express.Multer.File,
  title?: string,
  relatedMemberId?: string,
) {
  const imageUrl = await storageProvider.upload(file.buffer, file.originalname, file.mimetype);

  return prisma.newsletter.create({
    data: {
      familyId,
      title,
      imageUrl,
      relatedMemberId,
      status: 'UPLOADED',
      uploadedBy: userId,
    },
  });
}

export async function getNewsletters(familyId: string) {
  return prisma.newsletter.findMany({
    where: { familyId },
    include: { relatedMember: true, extractions: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getNewsletter(newsletterId: string) {
  const newsletter = await prisma.newsletter.findUnique({
    where: { id: newsletterId },
    include: { relatedMember: true, extractions: true },
  });
  if (!newsletter) throw new NotFoundError('おたより', newsletterId);
  return newsletter;
}

export async function analyzeNewsletter(newsletterId: string) {
  const newsletter = await prisma.newsletter.findUnique({
    where: { id: newsletterId },
    include: { relatedMember: true },
  });
  if (!newsletter) throw new NotFoundError('おたより', newsletterId);

  await prisma.newsletter.update({
    where: { id: newsletterId },
    data: { status: 'ANALYZING' },
  });

  try {
    const result = await aiProvider.analyzeNewsletter({
      imageBase64: '', // MVP: モックなので画像データ不要
      context: {
        childName: newsletter.relatedMember?.name ?? '',
        schoolType: newsletter.relatedMember?.schoolType ?? '',
      },
    });

    // 解析結果を保存
    await prisma.newsletter.update({
      where: { id: newsletterId },
      data: {
        status: 'ANALYZED',
        rawText: result.rawText,
      },
    });

    // 抽出結果を保存
    for (const extraction of result.extractions) {
      await prisma.newsletterExtraction.create({
        data: {
          newsletterId,
          type: extraction.type,
          content: extraction.content,
          confidence: extraction.confidence,
        },
      });
    }

    return prisma.newsletter.findUnique({
      where: { id: newsletterId },
      include: { extractions: true, relatedMember: true },
    });
  } catch (error) {
    await prisma.newsletter.update({
      where: { id: newsletterId },
      data: { status: 'FAILED' },
    });
    throw error;
  }
}

export async function confirmExtraction(
  extractionId: string,
  isConfirmed: boolean,
  registerToCalendar: boolean,
  modifications?: Record<string, unknown>,
) {
  const extraction = await prisma.newsletterExtraction.findUnique({
    where: { id: extractionId },
    include: { newsletter: true },
  });
  if (!extraction) throw new NotFoundError('抽出結果', extractionId);

  const content = modifications
    ? { ...(extraction.content as object), ...modifications }
    : extraction.content;

  let calendarEventId: string | null = null;

  if (isConfirmed && registerToCalendar && extraction.type === 'EVENT') {
    const eventContent = content as { title: string; date: string; description?: string };
    const event = await prisma.calendarEvent.create({
      data: {
        familyId: extraction.newsletter.familyId,
        title: eventContent.title,
        startDate: new Date(eventContent.date),
        isAllDay: true,
        category: 'SCHOOL_EVENT',
        relatedMemberId: extraction.newsletter.relatedMemberId,
        sourceNewsletterId: extraction.newsletterId,
        description: eventContent.description,
        createdBy: extraction.newsletter.uploadedBy,
      },
    });
    calendarEventId = event.id;
  }

  return prisma.newsletterExtraction.update({
    where: { id: extractionId },
    data: {
      isConfirmed,
      content: content as object,
      calendarEventId,
    },
  });
}
