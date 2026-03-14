import { z } from 'zod';

const ingredientSchema = z.object({
  name: z.string().min(1),
  amount: z.string().min(1),
  unit: z.string().optional(),
});

export const createMealPlanSchema = z.object({
  date: z.string().min(1, '日付を指定してください'),
  items: z.array(z.object({
    mealType: z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']),
    dishName: z.string().min(1, '料理名を入力してください').max(200),
    recipe: z.string().max(5000).optional(),
    ingredients: z.array(ingredientSchema),
    servings: z.number().int().min(1).default(4),
  })).min(1, '1品以上登録してください'),
});

export const mealSuggestionSchema = z.object({
  date: z.string().min(1),
  mealType: z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']),
  preferences: z.object({
    excludeIngredients: z.array(z.string()).optional(),
    style: z.string().optional(),
  }).optional(),
});

export type CreateMealPlanInput = z.infer<typeof createMealPlanSchema>;
export type MealSuggestionInput = z.infer<typeof mealSuggestionSchema>;
