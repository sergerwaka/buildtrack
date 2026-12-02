import api from './api';
import type { Paginated } from '../types';

export type PaymentStatus = 'PENDING' | 'PAID' | 'PARTIAL' | 'CANCELLED';

export interface Payment {
  id: string;
  workerId: string;
  worker?: { id: string; firstName: string; lastName: string; employeeCode: string };
  payrollItemId?: string | null;
  amount: number;
  status: PaymentStatus;
  method?: string | null;
  reference?: string | null;
  notes?: string | null;
  paidAt?: string | null;
  recordedById?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentFilters {
  page?: number;
  limit?: number;
  workerId?: string;
  status?: PaymentStatus;
  search?: string;
}

export interface PaymentSummary {
  pending: { count: number; amount: number };
  paid: { count: number; amount: number };
  total: { count: number; amount: number };
}

export async function listPayments(filters: PaymentFilters = {}): Promise<Paginated<Payment>> {
  const res = await api.get('/payments', { params: filters });
  return res.data.data;
}

export async function getPayment(id: string): Promise<Payment> {
  const res = await api.get(`/payments/${id}`);
  return res.data.data;
}

export async function createPayment(data: {
  workerId: string;
  amount: number;
  method?: string;
  reference?: string;
  notes?: string;
  paidAt?: string;
  payrollItemId?: string;
}): Promise<Payment> {
  const res = await api.post('/payments', data);
  return res.data.data;
}

export async function updatePayment(id: string, data: {
  status?: PaymentStatus;
  method?: string;
  reference?: string;
  notes?: string;
  paidAt?: string | null;
}): Promise<Payment> {
  const res = await api.patch(`/payments/${id}`, data);
  return res.data.data;
}

export async function getPaymentSummary(): Promise<PaymentSummary> {
  const res = await api.get('/payments/summary');
  return res.data.data;
}
