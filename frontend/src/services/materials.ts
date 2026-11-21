import api from './api';
import type { Paginated } from '../types';

export type MaterialTransactionType = 'PURCHASE' | 'USAGE' | 'RETURN' | 'ADJUSTMENT';

export interface Material {
  id: string;
  name: string;
  code: string;
  unit: string;
  quantity: number;
  minStockLevel: number;
  unitCost?: number | null;
  siteId?: string | null;
  site?: { id: string; name: string; code: string } | null;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface MaterialTransaction {
  id: string;
  materialId: string;
  type: MaterialTransactionType;
  quantity: number;
  unitCost?: number | null;
  reference?: string | null;
  notes?: string | null;
  recordedById?: string | null;
  createdAt: string;
}

export interface MaterialFilters {
  page?: number;
  limit?: number;
  siteId?: string;
  search?: string;
  lowStock?: boolean;
}

export async function listMaterials(filters: MaterialFilters = {}): Promise<Paginated<Material>> {
  const res = await api.get('/materials', { params: filters });
  return res.data.data;
}

export async function getMaterial(id: string): Promise<Material & { transactions?: MaterialTransaction[] }> {
  const res = await api.get(`/materials/${id}`);
  return res.data.data;
}

export async function createMaterial(data: {
  name: string;
  code: string;
  unit: string;
  quantity?: number;
  minStockLevel?: number;
  unitCost?: number;
  siteId?: string;
}): Promise<Material> {
  const res = await api.post('/materials', data);
  return res.data.data;
}

export async function updateMaterial(id: string, data: {
  name?: string;
  unit?: string;
  minStockLevel?: number;
  unitCost?: number | null;
  siteId?: string | null;
}): Promise<Material> {
  const res = await api.patch(`/materials/${id}`, data);
  return res.data.data;
}

export async function deleteMaterial(id: string): Promise<void> {
  await api.delete(`/materials/${id}`);
}

export async function listTransactions(materialId: string): Promise<MaterialTransaction[]> {
  const res = await api.get(`/materials/${materialId}/transactions`);
  return res.data.data;
}

export async function recordTransaction(materialId: string, data: {
  type: MaterialTransactionType;
  quantity: number;
  unitCost?: number;
  reference?: string;
  notes?: string;
}): Promise<{ transaction: MaterialTransaction; material: Material }> {
  const res = await api.post(`/materials/${materialId}/transactions`, data);
  return res.data.data;
}

export async function getLowStock(): Promise<Material[]> {
  const res = await api.get('/materials/low-stock');
  return res.data.data;
}
