import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../utils/errors';

const prisma = new PrismaClient();

export async function getShoppingLists(familyId: string) {
  return prisma.shoppingList.findMany({
    where: { familyId, status: 'ACTIVE' },
    include: { items: { orderBy: { createdAt: 'asc' } } },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createShoppingList(familyId: string, userId: string, name: string) {
  return prisma.shoppingList.create({
    data: { familyId, name, createdBy: userId },
    include: { items: true },
  });
}

export async function addItem(
  listId: string,
  name: string,
  quantity?: string,
  category?: string,
) {
  return prisma.shoppingItem.create({
    data: { shoppingListId: listId, name, quantity, category },
  });
}

export async function updateItem(itemId: string, data: { isChecked?: boolean; name?: string; quantity?: string }) {
  return prisma.shoppingItem.update({
    where: { id: itemId },
    data,
  });
}

export async function deleteItem(itemId: string) {
  await prisma.shoppingItem.delete({ where: { id: itemId } });
}

export async function generateFromMeals(
  familyId: string,
  userId: string,
  startDate: string,
  endDate: string,
  listName: string,
) {
  const mealPlans = await prisma.mealPlan.findMany({
    where: {
      familyId,
      date: { gte: new Date(startDate), lte: new Date(endDate) },
    },
    include: { items: true },
  });

  // 材料を集約
  const ingredientMap = new Map<string, { quantity: string; category: string }>();

  for (const plan of mealPlans) {
    for (const item of plan.items) {
      const ingredients = item.ingredients as Array<{ name: string; amount: string; unit?: string }>;
      for (const ing of ingredients) {
        const existing = ingredientMap.get(ing.name);
        if (!existing) {
          ingredientMap.set(ing.name, {
            quantity: `${ing.amount}${ing.unit || ''}`,
            category: getCategoryForIngredient(ing.name),
          });
        }
      }
    }
  }

  const list = await prisma.shoppingList.create({
    data: {
      familyId,
      name: listName,
      createdBy: userId,
      items: {
        create: Array.from(ingredientMap.entries()).map(([name, info]) => ({
          name,
          quantity: info.quantity,
          category: info.category,
        })),
      },
    },
    include: { items: true },
  });

  return list;
}

function getCategoryForIngredient(name: string): string {
  const categories: Record<string, string[]> = {
    '野菜': ['じゃがいも', 'にんじん', '玉ねぎ', 'ほうれん草', 'キャベツ', 'トマト', '大根', 'ネギ', '生姜', 'にんにく'],
    '肉': ['鶏もも肉', '鶏むね肉', '豚ロース', '豚バラ', '牛薄切り', 'ひき肉', '豚肉'],
    '魚': ['鮭', 'サバ', 'マグロ', 'エビ', 'イカ', '塩鮭'],
    '豆腐・大豆': ['豆腐', '油揚げ', '納豆', '味噌'],
    '乳製品・卵': ['卵', '牛乳', 'チーズ', 'バター'],
    '調味料': ['醤油', 'みりん', '砂糖', '酒', '塩', '胡椒', '酢', '味噌'],
    '乾物': ['わかめ', 'しらたき', '麺', 'パスタ'],
  };

  for (const [category, items] of Object.entries(categories)) {
    if (items.some((item) => name.includes(item))) {
      return category;
    }
  }
  return 'その他';
}
