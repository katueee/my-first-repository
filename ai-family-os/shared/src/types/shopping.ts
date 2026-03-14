import type { ShoppingListStatus } from '../constants/enums';

export interface ShoppingList {
  id: string;
  familyId: string;
  name: string;
  status: ShoppingListStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShoppingItem {
  id: string;
  shoppingListId: string;
  name: string;
  quantity: string | null;
  category: string | null;
  isChecked: boolean;
  sourceMealPlanId: string | null;
  createdAt: string;
}

export interface ShoppingListWithItems extends ShoppingList {
  items: ShoppingItem[];
}

export interface CreateShoppingListRequest {
  name: string;
}

export interface AddShoppingItemRequest {
  name: string;
  quantity?: string;
  category?: string;
}

export interface GenerateShoppingListRequest {
  startDate: string;
  endDate: string;
  name: string;
}
