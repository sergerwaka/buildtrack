import api from './api';
import type { Paginated } from '../types';

export interface AttendanceRecord {
  id: string;
  workerId: string;
  worker: { id: string; firstName: string; lastName: string; employeeCode: string };
  siteId: string;
  site: { id: string; name: string; code: string };
  date: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE' | 'HALF_DAY';
  checkInTime?: string | null;
  checkOutTime?: string | null;
  workingHours?: number | null;
  overtimeHours?: number | null;
  notes?: string | null;
  recordedById?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceFilters {
  page?: number;
  limit?: number;
  siteId?: string;
  workerId?: string;
  search?: string;
  date?: string;
  status?: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE' | 'HALF_DAY';
  from?: string;
  to?: string;
}

export interface DailyReport {
  date: string;
  siteId: string;
  total: number;
  present: number;
  absent: number;
  late: number;
  leave: number;
  halfDay: number;
  totalWorkingHours: number;
  totalOvertimeHours: number;
}

export interface DailyReportResponse {
  summary: DailyReport;
  records: AttendanceRecord[];
}

export async function recordAttendance(data: {
  workerId: string;
  siteId: string;
  date: string;
  status: AttendanceRecord['status'];
  checkInTime?: string;
  checkOutTime?: string;
  notes?: string;
}): Promise<AttendanceRecord> {
  const res = await api.post('/attendance', data);
  return res.data.data;
}

export async function listAttendance(filters: AttendanceFilters = {}): Promise<Paginated<AttendanceRecord>> {
  const res = await api.get('/attendance', { params: filters });
  return res.data.data;
}

export async function getAttendance(id: string): Promise<AttendanceRecord> {
  const res = await api.get(`/attendance/${id}`);
  return res.data.data;
}

export async function updateAttendance(id: string, data: {
  status?: AttendanceRecord['status'];
  checkInTime?: string | null;
  checkOutTime?: string | null;
  notes?: string | null;
}): Promise<AttendanceRecord> {
  const res = await api.patch(`/attendance/${id}`, data);
  return res.data.data;
}

export async function getDailyReport(siteId: string, date: string): Promise<DailyReportResponse> {
  const res = await api.get('/attendance/report', { params: { siteId, date } });
  return res.data.data;
}

export interface WorkerOption {
  id: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
  siteId?: string | null;
}

export async function listWorkersForAttendance(): Promise<WorkerOption[]> {
  const res = await api.get('/workers', { params: { limit: 100, status: 'ACTIVE' } });
  return res.data.data.items;
}
