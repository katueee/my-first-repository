import { apiClient } from './client';
import type { Task, CreateTaskInput, UpdateTaskInput } from '@family-os/shared';

export const taskApi = {
  getTasks: async (familyId: string, status?: string): Promise<Task[]> => {
    const { data } = await apiClient.get(`/families/${familyId}/tasks`, {
      params: { status },
    });
    return data;
  },

  createTask: async (familyId: string, task: CreateTaskInput): Promise<Task> => {
    const { data } = await apiClient.post(`/families/${familyId}/tasks`, task);
    return data;
  },

  updateTask: async (familyId: string, taskId: string, task: UpdateTaskInput): Promise<Task> => {
    const { data } = await apiClient.put(`/families/${familyId}/tasks/${taskId}`, task);
    return data;
  },

  updateStatus: async (familyId: string, taskId: string, status: string): Promise<Task> => {
    const { data } = await apiClient.patch(`/families/${familyId}/tasks/${taskId}/status`, {
      status,
    });
    return data;
  },

  deleteTask: async (familyId: string, taskId: string): Promise<void> => {
    await apiClient.delete(`/families/${familyId}/tasks/${taskId}`);
  },
};
