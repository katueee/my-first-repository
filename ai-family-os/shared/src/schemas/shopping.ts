import { z } from 'zod';

export const createShoppingListSchema = z.object({
  name: z
    .string()
    .min(1, 'リスト名を入力してください')
    .max(200, 'リスト名は200文字以内で入力してください'),
});

export const addShoppingItemSchema = z.object({
  name: z
    .string()
    .min(1, '商品名を入力してください')
    .max(200),
  quantity: z.string().max(50).optional(),
  category: z.string().max(100).optional(),
});

export const generateShoppingListSchema = z.object({
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  name: z.string().min(1).max(200),
});

export type CreateShoppingListInput = z.infer<typeof createShoppingListSchema>;
export type AddShoppingItemInput = z.infer<typeof addShoppingItemSchema>;
export type GenerateShoppingListInput = z.infer<typeof generateShoppingListSchema>;
