import api from './api';
import type { Paginated } from '../types';

export type PayrollStatus = 'DRAFT' | 'FINALIZED' | 'PAID' | 'CANCELLED';

export interface PayrollItem {
  id: string;
  payrollId: string;
  workerId: string;
  worker?: { id: string; firstName: string; lastName: string; employeeCode: string; jobTitle?: string };
  regularHours: number;
  overtimeHours: number;
  regularPay: number;
  overtimePay: number;
  deductions: number;
  netPay: number;
  createdAt: string;
  updatedAt: string;
}

export interface Payroll {
  id: string;
  periodStart: string;
  periodEnd: string;
  siteId?: string | null;
  site?: { id: string; name: string; code: string } | null;
  status: PayrollStatus;
  totalAmount: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  _count?: { items: number };
  items?: PayrollItem[];
}

export interface PayrollFilters {
  page?: number;
  limit?: number;
  siteId?: string;
  status?: PayrollStatus;
  search?: string;
}

export interface PayrollReport {
  payroll: { id: string; periodStart: string; periodEnd: string; status: PayrollStatus };
  summary: { workers: number; totalRegularPay: number; totalOvertimePay: number; totalDeductions: number; totalNetPay: number };
  items: PayrollItem[];
}

export async function listPayrolls(filters: PayrollFilters = {}): Promise<Paginated<Payroll>> {
  const res = await api.get('/payroll', { params: filters });
  return res.data.data;
}

export async function getPayroll(id: string): Promise<Payroll> {
  const res = await api.get(`/payroll/${id}`);
  return res.data.data;
}

export async function generatePayroll(data: {
  periodStart: string;
  periodEnd: string;
  siteId?: string;
}): Promise<Payroll> {
  const res = await api.post('/payroll/generate', data);
  return res.data.data;
}

export async function createPayroll(data: {
  periodStart: string;
  periodEnd: string;
  siteId?: string;
}): Promise<Payroll> {
  const res = await api.post('/payroll', data);
  return res.data.data;
}

export async function updatePayroll(id: string, status: PayrollStatus): Promise<Payroll> {
  const res = await api.patch(`/payroll/${id}`, { status });
  return res.data.data;
}

export async function getPayrollReport(id: string): Promise<PayrollReport> {
  const res = await api.get(`/payroll/${id}/report`);
  return res.data.data;
}
