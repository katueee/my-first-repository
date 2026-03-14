import type { MealType } from '../constants/enums';

export interface MealPlan {
  id: string;
  familyId: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface MealPlanItem {
  id: string;
  mealPlanId: string;
  mealType: MealType;
  dishName: string;
  recipe: string | null;
  ingredients: Ingredient[];
  servings: number;
  createdAt: string;
}

export interface Ingredient {
  name: string;
  amount: string;
  unit?: string;
}

export interface MealPlanWithItems extends MealPlan {
  items: MealPlanItem[];
}

export interface CreateMealPlanRequest {
  date: string;
  items: CreateMealPlanItemRequest[];
}

export interface CreateMealPlanItemRequest {
  mealType: MealType;
  dishName: string;
  recipe?: string;
  ingredients: Ingredient[];
  servings?: number;
}

export interface MealSuggestionRequest {
  date: string;
  mealType: MealType;
  preferences?: {
    excludeIngredients?: string[];
    style?: string;
  };
}

export interface MealSuggestion {
  dishName: string;
  recipe: string;
  ingredients: Ingredient[];
  servings: number;
  description: string;
}
