import { apiClient } from './client';
import type { ShoppingListWithItems } from '@family-os/shared';

export const shoppingApi = {
  getLists: async (familyId: string): Promise<ShoppingListWithItems[]> => {
    const { data } = await apiClient.get(`/families/${familyId}/shopping-lists`);
    return data;
  },

  createList: async (familyId: string, name: string): Promise<ShoppingListWithItems> => {
    const { data } = await apiClient.post(`/families/${familyId}/shopping-lists`, { name });
    return data;
  },

  generateFromMeals: async (
    familyId: string,
    startDate: string,
    endDate: string,
    name: string,
  ): Promise<ShoppingListWithItems> => {
    const { data } = await apiClient.post(`/families/${familyId}/shopping-lists/generate`, {
      startDate,
      endDate,
      name,
    });
    return data;
  },

  addItem: async (familyId: string, listId: string, name: string, quantity?: string) => {
    const { data } = await apiClient.post(`/families/${familyId}/shopping-lists/${listId}/items`, {
      name,
      quantity,
    });
    return data;
  },

  toggleItem: async (familyId: string, listId: string, itemId: string, isChecked: boolean) => {
    const { data } = await apiClient.patch(
      `/families/${familyId}/shopping-lists/${listId}/items/${itemId}`,
      { isChecked },
    );
    return data;
  },

  deleteItem: async (familyId: string, listId: string, itemId: string) => {
    await apiClient.delete(`/families/${familyId}/shopping-lists/${listId}/items/${itemId}`);
  },
};
