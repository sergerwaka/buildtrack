import api from './api';
import type { Paginated } from '../types';

export type AuditAction = string;

export interface AuditLog {
  id: string;
  userId: string;
  user?: { id: string; firstName: string; lastName: string; email: string } | null;
  action: string;
  resource: string;
  resourceId?: string | null;
  details?: any;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: string;
}

export interface AuditLogFilters {
  page?: number;
  limit?: number;
  userId?: string;
  action?: string;
  resource?: string;
  resourceId?: string;
  from?: string;
  to?: string;
}

export async function listAuditLogs(filters: AuditLogFilters = {}): Promise<Paginated<AuditLog>> {
  const res = await api.get('/audit-logs', { params: filters });
  return res.data.data;
}

export async function getAuditLog(id: string): Promise<AuditLog> {
  const res = await api.get(`/audit-logs/${id}`);
  return res.data.data;
}
