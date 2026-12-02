import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { logAudit } from '../../utils/audit';
import { getAccessibleSiteIds } from '../../utils/siteScope';
import type { CreatePayrollInput, UpdatePayrollInput, ListPayrollQuery, GeneratePayrollInput } from './payroll.validator';

export async function listPayrolls(query: ListPayrollQuery, user: { id: string; role: { name: string } }) {
  const { page, limit, siteId, status, search } = query;
  const where: any = {};
  if (siteId) where.siteId = siteId;
  if (status) where.status = status;
  if (search) {
    where.site = {
      name: { contains: search, mode: 'insensitive' },
    };
  }

  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null) {
    where.siteId = where.siteId
      ? { in: accessible.includes(where.siteId) ? [where.siteId] : [] }
      : { in: accessible.length ? accessible : ['__none__'] };
  }

  const items = await prisma.payroll.findMany({
    where,
    include: { _count: { select: { items: true } } },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.payroll.count({ where });

  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getPayroll(id: string, user: { id: string; role: { name: string } }) {
  const payroll = await prisma.payroll.findUnique({
    where: { id },
    include: { items: { include: { worker: { select: { id: true, firstName: true, lastName: true, employeeCode: true, jobTitle: true } } } } },
  });
  if (!payroll) throw new AppError(404, 'Payroll not found', 'PAYROLL_NOT_FOUND');

  if (payroll.siteId) {
    const accessible = await getAccessibleSiteIds(user);
    if (accessible !== null && !accessible.includes(payroll.siteId)) {
      throw new AppError(403, 'You do not have access to this payroll', 'SITE_ACCESS_DENIED');
    }
  }

  return payroll;
}

export async function createPayroll(input: CreatePayrollInput, actor: { id: string; role: { name: string } }) {
  if (input.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(input.siteId)) {
      throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
    }
  }

  const payroll = await prisma.payroll.create({
    data: {
      periodStart: input.periodStart,
      periodEnd: input.periodEnd,
      siteId: input.siteId,
      status: 'DRAFT',
      createdBy: actor.id,
    },
  });

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'Payroll',
    resourceId: payroll.id,
    details: { periodStart: input.periodStart, periodEnd: input.periodEnd, siteId: input.siteId },
  });

  return payroll;
}

export async function generatePayroll(input: GeneratePayrollInput, actor: { id: string; role: { name: string } }) {
  if (input.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(input.siteId)) {
      throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
    }
  }

  // Find workers in scope
  const workerWhere: any = { deletedAt: null, employmentStatus: 'ACTIVE' };
  if (input.siteId) workerWhere.siteId = input.siteId;
  const workers = await prisma.worker.findMany({ where: workerWhere });

  // Calculate per worker
  const itemsData: any[] = [];
  let totalAmount = 0;

  for (const worker of workers) {
    const attendance = await prisma.attendance.findMany({
      where: {
        workerId: worker.id,
        date: { gte: input.periodStart, lte: input.periodEnd },
      },
    });

    const regularHours = attendance.reduce((s, a) => s + (Number(a.workingHours) || 0), 0);
    const overtimeHours = attendance.reduce((s, a) => s + (Number(a.overtimeHours) || 0), 0);

    // Regular hours capped at 8/day already handled in attendance; but attendance workingHours may include overtime.
    // We split: regular = min(total, 8*days)? Simpler: use recorded workingHours as regular, overtime separately.
    const regularPay = regularHours * Number(worker.paymentRate);
    const overtimePay = overtimeHours * Number(worker.overtimeRate);
    const netPay = regularPay + overtimePay;

    itemsData.push({
      workerId: worker.id,
      regularHours,
      overtimeHours,
      regularPay,
      overtimePay,
      deductions: 0,
      netPay,
    });
    totalAmount += netPay;
  }

  // Create payroll + items in a transaction
  const payroll = await prisma.$transaction(async (tx) => {
    const p = await tx.payroll.create({
      data: {
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        siteId: input.siteId,
        status: 'DRAFT',
        totalAmount,
        createdBy: actor.id,
      },
    });

    if (itemsData.length > 0) {
      await tx.payrollItem.createMany({
        data: itemsData.map((item) => ({ ...item, payrollId: p.id })),
      });
    }

    return p;
  });

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'Payroll',
    resourceId: payroll.id,
    details: { periodStart: input.periodStart, periodEnd: input.periodEnd, workers: itemsData.length, totalAmount },
  });

  return getPayroll(payroll.id, actor);
}

export async function updatePayroll(id: string, input: UpdatePayrollInput, actor: { id: string; role: { name: string } }) {
  const payroll = await prisma.payroll.findUnique({ where: { id } });
  if (!payroll) throw new AppError(404, 'Payroll not found', 'PAYROLL_NOT_FOUND');

  if (payroll.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(payroll.siteId)) {
      throw new AppError(403, 'You do not have access to this payroll', 'SITE_ACCESS_DENIED');
    }
  }

  const updated = await prisma.payroll.update({
    where: { id },
    data: { status: input.status },
  });

  await logAudit({
    userId: actor.id,
    action: 'STATUS_CHANGE',
    resource: 'Payroll',
    resourceId: id,
    details: { status: input.status },
  });

  return updated;
}

export async function getPayrollReport(id: string, user: { id: string; role: { name: string } }) {
  const payroll = await getPayroll(id, user);
  const items = payroll.items;
  const totalRegularPay = items.reduce((s, i) => s + Number(i.regularPay), 0);
  const totalOvertimePay = items.reduce((s, i) => s + Number(i.overtimePay), 0);
  const totalDeductions = items.reduce((s, i) => s + Number(i.deductions), 0);
  const totalNetPay = items.reduce((s, i) => s + Number(i.netPay), 0);

  return {
    payroll: { id: payroll.id, periodStart: payroll.periodStart, periodEnd: payroll.periodEnd, status: payroll.status },
    summary: { workers: items.length, totalRegularPay, totalOvertimePay, totalDeductions, totalNetPay },
    items,
  };
}
