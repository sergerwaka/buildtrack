import api from './api';

export type ReportType = 'dashboard' | 'workers' | 'projects' | 'attendance' | 'payroll' | 'equipment' | 'materials';

export interface ReportQuery {
  siteId?: string;
  from?: string;
  to?: string;
  status?: string;
}

export async function getDashboardReport() {
  const res = await api.get('/reports/dashboard');
  return res.data.data;
}

export async function getWorkersReport() {
  const res = await api.get('/reports/workers');
  return res.data.data;
}

export async function getProjectsReport(query: ReportQuery = {}) {
  const res = await api.get('/reports/projects', { params: query });
  return res.data.data;
}

export async function getAttendanceReport(query: ReportQuery = {}) {
  const res = await api.get('/reports/attendance', { params: query });
  return res.data.data;
}

export async function getPayrollReport(query: ReportQuery = {}) {
  const res = await api.get('/reports/payroll', { params: query });
  return res.data.data;
}

export async function getEquipmentReport() {
  const res = await api.get('/reports/equipment');
  return res.data.data;
}

export async function getMaterialsReport() {
  const res = await api.get('/reports/materials');
  return res.data.data;
}

export async function exportReport(format: 'csv' | 'pdf', report: ReportType, query: ReportQuery = {}): Promise<void> {
  const res = await api.get('/reports/export', {
    params: { format, report, ...query },
    responseType: 'blob',
  });
  const blob = new Blob([res.data], { type: format === 'pdf' ? 'application/pdf' : 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${report}-report.${format}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
