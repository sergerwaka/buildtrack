import api from './api';
import type { Paginated } from '../types';

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING_ACTIVATION';

export interface UserRecord {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  status: UserStatus;
  role: { id: string; name: UserRole; description?: string } | UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface UserFilters {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  status?: UserStatus;
}

export async function listUsers(filters: UserFilters = {}): Promise<Paginated<UserRecord>> {
  const res = await api.get('/users', { params: filters });
  return res.data.data;
}

export async function getUser(id: string): Promise<UserRecord> {
  const res = await api.get(`/users/${id}`);
  return res.data.data;
}

export async function createUser(data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  status?: UserStatus;
}): Promise<UserRecord> {
  const res = await api.post('/users', data);
  return res.data.data;
}

export async function updateUser(id: string, data: {
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
}): Promise<UserRecord> {
  const res = await api.patch(`/users/${id}`, data);
  return res.data.data;
}

export async function changeUserRole(id: string, role: UserRole): Promise<UserRecord> {
  const res = await api.patch(`/users/${id}/role`, { role });
  return res.data.data;
}

export async function changeUserStatus(id: string, status: UserStatus): Promise<UserRecord> {
  const res = await api.patch(`/users/${id}/status`, { status });
  return res.data.data;
}

export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/users/${id}`);
}
