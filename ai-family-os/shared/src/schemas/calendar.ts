import { z } from 'zod';

export const createEventSchema = z.object({
  title: z
    .string()
    .min(1, 'タイトルを入力してください')
    .max(200, 'タイトルは200文字以内で入力してください'),
  description: z.string().max(2000).optional(),
  startDate: z.string().min(1, '開始日を指定してください'),
  endDate: z.string().optional(),
  isAllDay: z.boolean().default(false),
  category: z.enum([
    'SCHOOL_EVENT', 'FAMILY', 'MEDICAL', 'DEADLINE', 'PICKUP', 'OTHER',
  ]),
  relatedMemberId: z.string().uuid().optional(),
  items: z.array(z.string()).optional(),
});

export const updateEventSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isAllDay: z.boolean().optional(),
  category: z.enum([
    'SCHOOL_EVENT', 'FAMILY', 'MEDICAL', 'DEADLINE', 'PICKUP', 'OTHER',
  ]).optional(),
  relatedMemberId: z.string().uuid().optional(),
  items: z.array(z.string()).optional(),
});

export const eventQuerySchema = z.object({
  startDate: z.string(),
  endDate: z.string(),
  memberId: z.string().uuid().optional(),
  category: z.enum([
    'SCHOOL_EVENT', 'FAMILY', 'MEDICAL', 'DEADLINE', 'PICKUP', 'OTHER',
  ]).optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type EventQueryInput = z.infer<typeof eventQuerySchema>;
