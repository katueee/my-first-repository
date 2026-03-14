import { apiClient } from './client';
import type { MealPlanWithItems, MealSuggestion, CreateMealPlanInput, MealSuggestionInput } from '@family-os/shared';

export const mealApi = {
  getMealPlans: async (
    familyId: string,
    startDate: string,
    endDate: string,
  ): Promise<MealPlanWithItems[]> => {
    const { data } = await apiClient.get(`/families/${familyId}/meals`, {
      params: { startDate, endDate },
    });
    return data;
  },

  createMealPlan: async (familyId: string, plan: CreateMealPlanInput): Promise<MealPlanWithItems> => {
    const { data } = await apiClient.post(`/families/${familyId}/meals`, plan);
    return data;
  },

  suggestMeal: async (familyId: string, params: MealSuggestionInput): Promise<MealSuggestion[]> => {
    const { data } = await apiClient.post(`/families/${familyId}/meals/suggest`, params);
    return data;
  },
};
