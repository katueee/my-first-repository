import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../utils/errors';
import { createAIProvider } from '../integrations/ai/provider';
import { config } from '../config';
import type { CreateMealPlanInput, MealSuggestionInput, MealType } from '@family-os/shared';

const prisma = new PrismaClient();
const aiProvider = createAIProvider(config.ai.provider);

export async function getMealPlans(familyId: string, startDate: string, endDate: string) {
  return prisma.mealPlan.findMany({
    where: {
      familyId,
      date: {
        gte: new Date(startDate),
        lte: new Date(endDate),
      },
    },
    include: { items: true },
    orderBy: { date: 'asc' },
  });
}

export async function createMealPlan(familyId: string, data: CreateMealPlanInput) {
  return prisma.mealPlan.create({
    data: {
      familyId,
      date: new Date(data.date),
      items: {
        create: data.items.map((item) => ({
          mealType: item.mealType,
          dishName: item.dishName,
          recipe: item.recipe,
          ingredients: item.ingredients,
          servings: item.servings ?? 4,
        })),
      },
    },
    include: { items: true },
  });
}

export async function suggestMeal(familyId: string, data: MealSuggestionInput) {
  const members = await prisma.familyMember.findMany({ where: { familyId } });
  const childAges = members
    .filter((m) => m.role === 'CHILD' && m.birthDate)
    .map((m) => {
      const age = new Date().getFullYear() - new Date(m.birthDate!).getFullYear();
      return age;
    });

  return aiProvider.suggestMeal({
    date: data.date,
    mealType: data.mealType as MealType,
    familySize: members.length,
    childAges,
    preferences: data.preferences,
  });
}

export async function updateMealPlan(mealPlanId: string, data: CreateMealPlanInput) {
  const plan = await prisma.mealPlan.findUnique({ where: { id: mealPlanId } });
  if (!plan) throw new NotFoundError('献立', mealPlanId);

  // 既存アイテムを削除して再作成
  await prisma.mealPlanItem.deleteMany({ where: { mealPlanId } });

  return prisma.mealPlan.update({
    where: { id: mealPlanId },
    data: {
      date: new Date(data.date),
      items: {
        create: data.items.map((item) => ({
          mealType: item.mealType,
          dishName: item.dishName,
          recipe: item.recipe,
          ingredients: item.ingredients,
          servings: item.servings ?? 4,
        })),
      },
    },
    include: { items: true },
  });
}
