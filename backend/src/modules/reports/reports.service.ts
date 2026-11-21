import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { getAccessibleSiteIds } from '../../utils/siteScope';
import type { ReportQuery, ExportQuery } from './reports.validator';

export async function getDashboard(user: { id: string; role: { name: string } }) {
  const accessible = await getAccessibleSiteIds(user);
  const siteFilter = accessible === null ? {} : { siteId: { in: accessible.length ? accessible : ['__none__'] } };

  // Run sequentially: prisma dev's managed Postgres can drop concurrent connections.
  const totalWorkers = await prisma.worker.count({ where: { deletedAt: null } });
  const activeWorkers = await prisma.worker.count({ where: { deletedAt: null, employmentStatus: 'ACTIVE' } });
  const totalProjects = await prisma.project.count({ where: { deletedAt: null } });
  const activeProjects = await prisma.project.count({ where: { deletedAt: null, status: 'IN_PROGRESS' } });
  const totalSites = await prisma.constructionSite.count({ where: { deletedAt: null, ...(accessible === null ? {} : { id: { in: accessible.length ? accessible : ['__none__'] } }) } });
  const pendingPayments = await prisma.payment.aggregate({ where: { status: 'PENDING' }, _sum: { amount: true }, _count: { _all: true } });
  const lowStockMaterials = await prisma.material.count({ where: { deletedAt: null, ...siteFilter } });
  const recentAttendance = await prisma.attendance.count({ where: { date: new Date(new Date().toDateString()), ...siteFilter } });

  return {
    workers: { total: totalWorkers, active: activeWorkers },
    projects: { total: totalProjects, active: activeProjects },
    sites: { total: totalSites },
    payments: { pendingCount: pendingPayments._count._all, pendingAmount: pendingPayments._sum.amount || 0 },
    materials: { total: lowStockMaterials },
    attendanceToday: recentAttendance,
  };
}

export async function getWorkersReport(user: { id: string; role: { name: string } }) {
  const accessible = await getAccessibleSiteIds(user);
  const where: any = { deletedAt: null };
  if (accessible !== null) where.siteId = { in: accessible.length ? accessible : ['__none__'] };

  const bySite = await prisma.worker.groupBy({
    by: ['siteId'],
    where,
    _count: { _all: true },
  });

  const sites = await prisma.constructionSite.findMany({
    where: accessible === null ? {} : { id: { in: accessible.length ? accessible : ['__none__'] } },
    select: { id: true, name: true, code: true },
  });

  const byStatus = await prisma.worker.groupBy({
    by: ['employmentStatus'],
    where,
    _count: { _all: true },
  });

  return {
    total: await prisma.worker.count({ where }),
    bySite: bySite.map((b) => ({
      site: sites.find((s) => s.id === b.siteId) || { id: b.siteId, name: 'Unassigned', code: null },
      count: b._count._all,
    })),
    byStatus: byStatus.map((b) => ({ status: b.employmentStatus, count: b._count._all })),
  };
}

export async function getProjectsReport(query: ReportQuery, user: { id: string; role: { name: string } }) {
  const where: any = { deletedAt: null };
  if (query.status) (where as any).status = query.status;

  const projects = await prisma.project.findMany({
    where,
    select: { id: true, name: true, code: true, status: true, budget: true, spentAmount: true, progressPercent: true, startDate: true, endDate: true },
    orderBy: { createdAt: 'desc' },
  });

  const byStatus = await prisma.project.groupBy({
    by: ['status'],
    where: { deletedAt: null },
    _count: { _all: true },
  });

  return {
    total: projects.length,
    byStatus: byStatus.map((b) => ({ status: b.status, count: b._count._all })),
    projects,
  };
}

export async function getAttendanceReport(query: ReportQuery, user: { id: string; role: { name: string } }) {
  const accessible = await getAccessibleSiteIds(user);
  const where: any = {};
  if (query.siteId) where.siteId = query.siteId;
  if (query.from || query.to) {
    where.date = { ...(query.from ? { gte: query.from } : {}), ...(query.to ? { lte: query.to } : {}) };
  }
  if (accessible !== null) {
    where.siteId = where.siteId
      ? { in: accessible.includes(where.siteId) ? [where.siteId] : [] }
      : { in: accessible.length ? accessible : ['__none__'] };
  }

  const records = await prisma.attendance.findMany({ where, orderBy: { date: 'asc' } });

  const byStatus = records.reduce((acc: any, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});

  const totalWorkingHours = records.reduce((s, r) => s + (Number(r.workingHours) || 0), 0);
  const totalOvertimeHours = records.reduce((s, r) => s + (Number(r.overtimeHours) || 0), 0);

  return {
    totalRecords: records.length,
    byStatus,
    totalWorkingHours,
    totalOvertimeHours,
    records,
  };
}

export async function getPayrollReport(query: ReportQuery, user: { id: string; role: { name: string } }) {
  const where: any = {};
  if (query.siteId) where.siteId = query.siteId;
  if (query.from || query.to) {
    where.periodStart = { ...(query.from ? { gte: query.from } : {}) };
    where.periodEnd = { ...(query.to ? { lte: query.to } : {}) };
  }

  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null) {
    where.siteId = where.siteId
      ? { in: accessible.includes(where.siteId) ? [where.siteId] : [] }
      : { in: accessible.length ? accessible : ['__none__'] };
  }

  const payrolls = await prisma.payroll.findMany({
    where,
    include: { _count: { select: { items: true } } },
    orderBy: { createdAt: 'desc' },
  });

  const totalAmount = payrolls.reduce((s, p) => s + Number(p.totalAmount), 0);

  return {
    count: payrolls.length,
    totalAmount,
    payrolls,
  };
}

export async function getEquipmentReport(user: { id: string; role: { name: string } }) {
  const accessible = await getAccessibleSiteIds(user);
  const where: any = { deletedAt: null };
  if (accessible !== null) where.siteId = { in: accessible.length ? accessible : ['__none__'] };

  const byStatus = await prisma.equipment.groupBy({
    by: ['status'],
    where,
    _count: { _all: true },
  });

  const total = await prisma.equipment.count({ where });

  return {
    total,
    byStatus: byStatus.map((b) => ({ status: b.status, count: b._count._all })),
  };
}

export async function getMaterialsReport(user: { id: string; role: { name: string } }) {
  const accessible = await getAccessibleSiteIds(user);
  const where: any = { deletedAt: null };
  if (accessible !== null) where.siteId = { in: accessible.length ? accessible : ['__none__'] };

  const materials = await prisma.material.findMany({ where });
  const lowStock = materials.filter((m) => Number(m.quantity) <= Number(m.minStockLevel));

  return {
    total: materials.length,
    lowStockCount: lowStock.length,
    lowStock,
    materials,
  };
}

export async function exportReport(query: ExportQuery, user: { id: string; role: { name: string } }) {
  // Gather data based on report type
  let title = '';
  let headers: string[] = [];
  let rows: any[] = [];

  switch (query.report) {
    case 'workers': {
      title = 'Workers Report';
      const r = await getWorkersReport(user);
      headers = ['Site', 'Count'];
      rows = r.bySite.map((b: any) => [b.site?.name || 'Unassigned', b.count]);
      break;
    }
    case 'projects': {
      title = 'Projects Report';
      const r = await getProjectsReport(query, user);
      headers = ['Code', 'Name', 'Status', 'Budget', 'Spent', 'Progress %'];
      rows = r.projects.map((p: any) => [p.code, p.name, p.status, p.budget, p.spentAmount, p.progressPercent]);
      break;
    }
    case 'attendance': {
      title = 'Attendance Report';
      const r = await getAttendanceReport(query, user);
      headers = ['Date', 'Worker', 'Status', 'Check In', 'Check Out', 'Hours', 'Overtime'];
      rows = r.records.map((a: any) => [a.date, a.workerId, a.status, a.checkInTime, a.checkOutTime, a.workingHours, a.overtimeHours]);
      break;
    }
    case 'equipment': {
      title = 'Equipment Report';
      const r = await getEquipmentReport(user);
      headers = ['Status', 'Count'];
      rows = r.byStatus.map((b: any) => [b.status, b.count]);
      break;
    }
    case 'materials': {
      title = 'Materials Report';
      const r = await getMaterialsReport(user);
      headers = ['Code', 'Name', 'Unit', 'Quantity', 'Min Stock', 'Site'];
      rows = r.materials.map((m: any) => [m.code, m.name, m.unit, m.quantity, m.minStockLevel, m.siteId]);
      break;
    }
    case 'payroll': {
      title = 'Payroll Report';
      const r = await getPayrollReport(query, user);
      headers = ['Period Start', 'Period End', 'Status', 'Workers', 'Total Amount'];
      rows = r.payrolls.map((p: any) => [p.periodStart, p.periodEnd, p.status, p._count?.items, p.totalAmount]);
      break;
    }
    default: {
      title = 'Dashboard Report';
      const r = await getDashboard(user);
      headers = ['Metric', 'Value'];
      rows = [
        ['Total Workers', r.workers.total],
        ['Active Workers', r.workers.active],
        ['Total Projects', r.projects.total],
        ['Active Projects', r.projects.active],
        ['Total Sites', r.sites.total],
        ['Pending Payments Count', r.payments.pendingCount],
        ['Pending Payments Amount', r.payments.pendingAmount],
        ['Materials Total', r.materials.total],
        ['Attendance Today', r.attendanceToday],
      ];
    }
  }

  if (query.format === 'pdf') {
    return generatePdf(title, headers, rows);
  }
  return generateCsv(headers, rows);
}

function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function generatePdf(title: string, headers: string[], rows: any[][]): Buffer {
  const lines: string[] = [];
  lines.push(title);
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push('');
  lines.push(headers.join(' | '));
  lines.push('-'.repeat(Math.max(20, headers.join(' | ').length)));
  for (const row of rows) {
    lines.push(row.map((v) => String(v ?? '')).join(' | '));
  }

  // Build a minimal valid PDF with text.
  const content: string[] = [];
  content.push('BT');
  content.push('/F1 11 Tf');
  let y = 760;
  for (const line of lines) {
    content.push(`1 0 0 1 50 ${y} Tm`);
    content.push(`(${escapePdfText(line)}) Tj`);
    y -= 14;
    if (y < 60) break;
  }
  content.push('ET');
  const stream = content.join('\n');

  const objects: string[] = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  objects.push('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n');
  objects.push(`4 0 obj\n<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream\nendobj\n`);
  objects.push('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (const off of offsets) {
    pdf += `${String(off).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n`;
  pdf += `startxref\n${xrefOffset}\n`;
  pdf += '%%EOF\n';

  return Buffer.from(pdf, 'latin1');
}

function generateCsv(headers: string[], rows: any[][]): Buffer {
  const lines: string[] = [];
  lines.push(headers.map(csvEscape).join(','));
  for (const row of rows) {
    lines.push(row.map((v) => csvEscape(String(v ?? ''))).join(','));
  }
  return Buffer.from(lines.join('\n'), 'utf8');
}

function csvEscape(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
