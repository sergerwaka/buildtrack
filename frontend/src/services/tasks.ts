import api from './api';
import type { Paginated } from '../types';

export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'ON_HOLD';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface TaskWorker {
  id: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
}

export interface TaskAssignment {
  id: string;
  taskId: string;
  workerId: string;
  worker: TaskWorker;
}

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  completedAt?: string | null;
  progress: number;
  siteId: string;
  site?: { id: string; name: string; code: string } | null;
  createdBy?: { id: string; firstName: string; lastName: string } | null;
  assignments: TaskAssignment[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskFilters {
  page?: number;
  limit?: number;
  siteId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
}

export async function listTasks(filters: TaskFilters = {}): Promise<Paginated<Task>> {
  const res = await api.get('/tasks', { params: filters });
  return res.data.data;
}

export async function getTask(id: string): Promise<Task> {
  const res = await api.get(`/tasks/${id}`);
  return res.data.data;
}

export async function createTask(data: {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string;
  siteId: string;
  assigneeIds?: string[];
}): Promise<Task> {
  const res = await api.post('/tasks', data);
  return res.data.data;
}

export async function updateTask(id: string, data: {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  progress?: number;
}): Promise<Task> {
  const res = await api.patch(`/tasks/${id}`, data);
  return res.data.data;
}

export async function deleteTask(id: string): Promise<void> {
  await api.delete(`/tasks/${id}`);
}

export async function assignWorker(taskId: string, workerId: string): Promise<TaskAssignment> {
  const res = await api.post(`/tasks/${taskId}/assign`, { workerId });
  return res.data.data;
}

export async function unassignWorker(taskId: string, workerId: string): Promise<void> {
  await api.delete(`/tasks/${taskId}/assign/${workerId}`);
}
