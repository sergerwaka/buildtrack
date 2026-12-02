import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { logAudit } from '../../utils/audit';
import { getAccessibleSiteIds } from '../../utils/siteScope';
import type { CreatePaymentInput, UpdatePaymentInput, ListPaymentsQuery } from './payments.validator';

export async function listPayments(query: ListPaymentsQuery, user: { id: string; role: { name: string } }) {
  const { page, limit, workerId, status, search } = query;
  const where: any = {};
  if (workerId) where.workerId = workerId;
  if (status) where.status = status;
  if (search) {
    where.worker = {
      OR: [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { employeeCode: { contains: search, mode: 'insensitive' } },
      ],
    };
  }

  // Site scoping via worker's site
  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null) {
    const workers = await prisma.worker.findMany({
      where: { siteId: { in: accessible.length ? accessible : ['__none__'] }, deletedAt: null },
      select: { id: true },
    });
    where.workerId = where.workerId
      ? { in: workers.map((w) => w.id).includes(where.workerId) ? [where.workerId] : [] }
      : { in: workers.map((w) => w.id) };
  }

  const items = await prisma.payment.findMany({
    where,
    include: { worker: { select: { id: true, firstName: true, lastName: true, employeeCode: true } } },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.payment.count({ where });

  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getPayment(id: string, user: { id: string; role: { name: string } }) {
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: { worker: { select: { id: true, firstName: true, lastName: true, employeeCode: true, siteId: true } } },
  });
  if (!payment) throw new AppError(404, 'Payment not found', 'PAYMENT_NOT_FOUND');

  if (payment.worker.siteId) {
    const accessible = await getAccessibleSiteIds(user);
    if (accessible !== null && !accessible.includes(payment.worker.siteId)) {
      throw new AppError(403, 'You do not have access to this payment', 'SITE_ACCESS_DENIED');
    }
  }

  return payment;
}

export async function createPayment(input: CreatePaymentInput, actor: { id: string; role: { name: string } }) {
  const worker = await prisma.worker.findUnique({ where: { id: input.workerId } });
  if (!worker || worker.deletedAt) throw new AppError(404, 'Worker not found', 'WORKER_NOT_FOUND');

  if (worker.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(worker.siteId)) {
      throw new AppError(403, 'You do not have access to this worker', 'SITE_ACCESS_DENIED');
    }
  }

  if (input.payrollItemId) {
    const item = await prisma.payrollItem.findUnique({ where: { id: input.payrollItemId } });
    if (!item) throw new AppError(404, 'Payroll item not found', 'PAYROLL_ITEM_NOT_FOUND');
  }

  const payment = await prisma.$transaction(async (tx) => {
    const p = await tx.payment.create({
      data: {
        workerId: input.workerId,
        payrollItemId: input.payrollItemId,
        amount: input.amount,
        status: input.paidAt ? 'PAID' : 'PENDING',
        method: input.method,
        reference: input.reference,
        notes: input.notes,
        paidAt: input.paidAt,
        recordedById: actor.id,
      },
    });
    return p;
  });

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'Payment',
    resourceId: payment.id,
    details: { workerId: input.workerId, amount: input.amount, status: payment.status },
  });

  return payment;
}

export async function updatePayment(id: string, input: UpdatePaymentInput, actor: { id: string; role: { name: string } }) {
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: { worker: { select: { siteId: true } } },
  });
  if (!payment) throw new AppError(404, 'Payment not found', 'PAYMENT_NOT_FOUND');

  if (payment.worker.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(payment.worker.siteId)) {
      throw new AppError(403, 'You do not have access to this payment', 'SITE_ACCESS_DENIED');
    }
  }

  const updated = await prisma.payment.update({
    where: { id },
    data: {
      status: input.status,
      method: input.method,
      reference: input.reference,
      notes: input.notes,
      paidAt: input.paidAt === null ? null : input.paidAt,
    },
  });

  await logAudit({
    userId: actor.id,
    action: 'UPDATE',
    resource: 'Payment',
    resourceId: id,
    details: input,
  });

  return updated;
}

export async function getPaymentSummary(user: { id: string; role: { name: string } }) {
  const accessible = await getAccessibleSiteIds(user);
  const workerFilter: any = { deletedAt: null };
  if (accessible !== null) {
    workerFilter.siteId = { in: accessible.length ? accessible : ['__none__'] };
  }
  const workers = await prisma.worker.findMany({ where: workerFilter, select: { id: true } });
  const workerIds = workers.map((w) => w.id);

  const pending = await prisma.payment.aggregate({ where: { workerId: { in: workerIds }, status: 'PENDING' }, _sum: { amount: true }, _count: true });
  const paid = await prisma.payment.aggregate({ where: { workerId: { in: workerIds }, status: 'PAID' }, _sum: { amount: true }, _count: true });
  const total = await prisma.payment.aggregate({ where: { workerId: { in: workerIds } }, _sum: { amount: true }, _count: true });

  return {
    pending: { count: pending._count, amount: pending._sum.amount || 0 },
    paid: { count: paid._count, amount: paid._sum.amount || 0 },
    total: { count: total._count, amount: total._sum.amount || 0 },
  };
}
