import api from './api';
import type { Paginated } from '../types';

export type ProjectStatus = 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';

export interface Project {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  status: ProjectStatus;
  budget: number;
  spentAmount?: number;
  startDate?: string | null;
  endDate?: string | null;
  actualEndDate?: string | null;
  progressPercent?: number;
  managerId?: string | null;
  manager?: { id: string; firstName: string; lastName: string; email: string } | null;
  _count?: { sites: number };
  createdAt: string;
  updatedAt: string;
}

export interface ProjectFilters {
  page?: number;
  limit?: number;
  status?: ProjectStatus;
  search?: string;
}

export async function listProjects(filters: ProjectFilters = {}): Promise<Paginated<Project>> {
  const res = await api.get('/projects', { params: filters });
  return res.data.data;
}

export async function getProject(id: string): Promise<Project> {
  const res = await api.get(`/projects/${id}`);
  return res.data.data;
}

export async function createProject(data: {
  name: string;
  code: string;
  description?: string;
  budget?: number;
  startDate?: string;
  endDate?: string;
}): Promise<Project> {
  const res = await api.post('/projects', data);
  return res.data.data;
}

export async function updateProject(id: string, data: {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  budget?: number;
  spentAmount?: number;
  startDate?: string | null;
  endDate?: string | null;
  progressPercent?: number;
}): Promise<Project> {
  const res = await api.patch(`/projects/${id}`, data);
  return res.data.data;
}

export async function deleteProject(id: string): Promise<void> {
  await api.delete(`/projects/${id}`);
}
