import type { TaskStatus, TaskPriority, TaskCategory } from '../constants/enums';

export interface Task {
  id: string;
  familyId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  assigneeId: string | null;
  category: TaskCategory;
  isRecurring: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string;
  assigneeId?: string;
  category: TaskCategory;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  assigneeId?: string;
  category?: TaskCategory;
}

export interface TaskQuery {
  status?: TaskStatus;
  assigneeId?: string;
  category?: TaskCategory;
  dueDate?: string;
}
