import api from './api';
import type { Paginated, Worker } from '../types';
export type { Worker };

export interface WorkerFilters {
  page?: number;
  limit?: number;
  search?: string;
  siteId?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'TERMINATED';
  sortBy?: 'employeeCode' | 'firstName' | 'lastName' | 'jobTitle' | 'employmentStatus' | 'createdAt' | 'paymentRate';
  sortOrder?: 'asc' | 'desc';
}

export async function listWorkers(filters: WorkerFilters = {}): Promise<Paginated<Worker>> {
  const res = await api.get('/workers', {
    params: {
      page: filters.page,
      limit: filters.limit,
      search: filters.search,
      siteId: filters.siteId,
      status: filters.status,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
    },
  });
  return res.data.data;
}

export async function getWorker(id: string): Promise<Worker> {
  const res = await api.get(`/workers/${id}`);
  return res.data.data;
}

export async function createWorker(data: {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  jobTitle: string;
  specialization?: string;
  dateOfBirth?: string;
  hireDate?: string;
  paymentRate: number;
  overtimeRate: number;
  siteId?: string;
}): Promise<Worker> {
  const res = await api.post('/workers', data);
  return res.data.data;
}

export async function updateWorker(id: string, data: {
  firstName?: string;
  lastName?: string;
  email?: string | null;
  phone?: string | null;
  jobTitle?: string;
  specialization?: string | null;
  dateOfBirth?: string | null;
  paymentRate?: number;
  overtimeRate?: number;
  siteId?: string | null;
}): Promise<Worker> {
  const res = await api.patch(`/workers/${id}`, data);
  return res.data.data;
}

export async function changeWorkerStatus(id: string, status: 'ACTIVE' | 'INACTIVE' | 'TERMINATED'): Promise<Worker> {
  const res = await api.patch(`/workers/${id}/status`, { status });
  return res.data.data;
}

export async function deleteWorker(id: string): Promise<void> {
  await api.delete(`/workers/${id}`);
}

export interface SiteOption {
  id: string;
  name: string;
  code: string;
}

export async function listSites(): Promise<SiteOption[]> {
  const res = await api.get('/sites', { params: { limit: 100 } });
  return res.data.data.items;
}
