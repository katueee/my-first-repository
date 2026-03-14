import { z } from 'zod';

export const createFamilySchema = z.object({
  name: z
    .string()
    .min(1, '家族名を入力してください')
    .max(100, '家族名は100文字以内で入力してください'),
});

export const joinFamilySchema = z.object({
  inviteCode: z.string().min(1, '招待コードを入力してください'),
});

export const createMemberSchema = z.object({
  name: z
    .string()
    .min(1, '名前を入力してください')
    .max(100, '名前は100文字以内で入力してください'),
  role: z.enum(['PARENT', 'CHILD']),
  birthDate: z.string().optional(),
  schoolType: z.enum(['NURSERY', 'KINDERGARTEN', 'ELEMENTARY', 'NONE']).optional(),
  schoolName: z.string().max(200).optional(),
  grade: z.string().max(50).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, '有効なカラーコードを入力してください'),
});

export const updateMemberSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  birthDate: z.string().optional(),
  schoolType: z.enum(['NURSERY', 'KINDERGARTEN', 'ELEMENTARY', 'NONE']).optional(),
  schoolName: z.string().max(200).optional(),
  grade: z.string().max(50).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

export type CreateFamilyInput = z.infer<typeof createFamilySchema>;
export type JoinFamilyInput = z.infer<typeof joinFamilySchema>;
export type CreateMemberInput = z.infer<typeof createMemberSchema>;
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>;
