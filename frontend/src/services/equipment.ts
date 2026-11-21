import api from './api';
import type { Paginated } from '../types';

export type EquipmentStatus = 'AVAILABLE' | 'IN_USE' | 'MAINTENANCE' | 'RETIRED';

export interface Equipment {
  id: string;
  name: string;
  code: string;
  type: string;
  description?: string | null;
  status: EquipmentStatus;
  purchaseDate?: string | null;
  purchaseCost?: number | null;
  siteId?: string | null;
  site?: { id: string; name: string; code: string } | null;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface EquipmentFilters {
  page?: number;
  limit?: number;
  siteId?: string;
  status?: EquipmentStatus;
  search?: string;
}

export interface EquipmentAssignment {
  id: string;
  equipmentId: string;
  siteId?: string | null;
  assignedTo?: string | null;
  assignedAt: string;
  returnedAt?: string | null;
  notes?: string | null;
}

export async function listEquipment(filters: EquipmentFilters = {}): Promise<Paginated<Equipment>> {
  const res = await api.get('/equipment', { params: filters });
  return res.data.data;
}

export async function getEquipment(id: string): Promise<Equipment> {
  const res = await api.get(`/equipment/${id}`);
  return res.data.data;
}

export async function createEquipment(data: {
  name: string;
  code: string;
  type: string;
  description?: string;
  status?: EquipmentStatus;
  purchaseDate?: string;
  purchaseCost?: number;
  siteId?: string;
}): Promise<Equipment> {
  const res = await api.post('/equipment', data);
  return res.data.data;
}

export async function updateEquipment(id: string, data: {
  name?: string;
  type?: string;
  description?: string | null;
  status?: EquipmentStatus;
  siteId?: string | null;
  purchaseCost?: number;
}): Promise<Equipment> {
  const res = await api.patch(`/equipment/${id}`, data);
  return res.data.data;
}

export async function deleteEquipment(id: string): Promise<void> {
  await api.delete(`/equipment/${id}`);
}

export async function assignEquipment(id: string, data: {
  siteId?: string | null;
  assignedTo?: string | null;
  notes?: string;
}): Promise<EquipmentAssignment> {
  const res = await api.post(`/equipment/${id}/assign`, data);
  return res.data.data;
}

export async function listEquipmentAssignments(id: string): Promise<EquipmentAssignment[]> {
  const res = await api.get(`/equipment/${id}/assignments`);
  return res.data.data;
}
