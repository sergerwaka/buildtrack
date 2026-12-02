import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { logAudit } from '../../utils/audit';
import { getAccessibleSiteIds } from '../../utils/siteScope';
import type { CreateWorkerInput, UpdateWorkerInput, ListWorkersQuery, ChangeEmploymentStatusInput, AssignWorkerSiteInput } from './workers.validator';

export async function listWorkers(query: ListWorkersQuery, user: { id: string; role: { name: string } }) {
  const { page, limit, search, siteId, status, jobTitle, sortBy, sortOrder } = query;
  const where: any = { deletedAt: null };
  if (siteId) where.siteId = siteId;
  if (status) where.employmentStatus = status;
  if (jobTitle) where.jobTitle = { contains: jobTitle, mode: 'insensitive' };
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { employeeCode: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null) {
    where.siteId = where.siteId
      ? { in: accessible.includes(where.siteId) ? [where.siteId] : [] }
      : { in: accessible.length ? accessible : ['__none__'] };
  }

  const orderBy: any = {};
  if (sortBy) {
    orderBy[sortBy] = sortOrder;
  } else {
    orderBy.createdAt = 'desc';
  }

  const items = await prisma.worker.findMany({
    where,
    include: { site: { select: { id: true, name: true, code: true } } },
    orderBy,
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.worker.count({ where });

  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getWorker(id: string, user: { id: string; role: { name: string } }) {
  const worker = await prisma.worker.findUnique({
    where: { id },
    include: {
      site: { select: { id: true, name: true, code: true } },
      user: { select: { id: true, email: true, status: true } },
    },
  });
  if (!worker || worker.deletedAt) throw new AppError(404, 'Worker not found', 'WORKER_NOT_FOUND');

  if (worker.siteId) {
    const accessible = await getAccessibleSiteIds(user);
    if (accessible !== null && !accessible.includes(worker.siteId)) {
      throw new AppError(403, 'You do not have access to this worker', 'WORKER_ACCESS_DENIED');
    }
  }

  // Work history
  const [attendance, taskAssignments, payments] = await Promise.all([
    prisma.attendance.findMany({
      where: { workerId: id },
      orderBy: { date: 'desc' },
      take: 20,
    }),
    prisma.taskAssignment.findMany({
      where: { workerId: id },
      include: { task: { select: { id: true, title: true, status: true, dueDate: true } } },
      orderBy: { assignedAt: 'desc' },
      take: 20,
    }),
    prisma.payment.findMany({
      where: { workerId: id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
  ]);

  return { ...worker, history: { attendance, taskAssignments, payments } };
}

export async function createWorker(input: CreateWorkerInput, actor: { id: string; role: { name: string } }) {
  const existing = await prisma.worker.findUnique({ where: { employeeCode: input.employeeCode } });
  if (existing) throw new AppError(409, 'Employee code already exists', 'CODE_EXISTS');

  if (input.email) {
    const dup = await prisma.worker.findUnique({ where: { email: input.email } });
    if (dup) throw new AppError(409, 'Email already in use', 'EMAIL_EXISTS');
  }

  if (input.siteId) {
    const site = await prisma.constructionSite.findUnique({ where: { id: input.siteId } });
    if (!site || site.deletedAt) throw new AppError(404, 'Site not found', 'SITE_NOT_FOUND');

    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(input.siteId)) {
      throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
    }
  }

  if (input.userId) {
    const user = await prisma.user.findUnique({ where: { id: input.userId } });
    if (!user || user.deletedAt) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
    const existingLink = await prisma.worker.findUnique({ where: { userId: input.userId } });
    if (existingLink) throw new AppError(409, 'User already linked to a worker', 'USER_LINKED');
  }

  const worker = await prisma.worker.create({
    data: {
      employeeCode: input.employeeCode,
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
      jobTitle: input.jobTitle,
      specialization: input.specialization,
      dateOfBirth: input.dateOfBirth,
      hireDate: input.hireDate || new Date(),
      paymentRate: input.paymentRate,
      overtimeRate: input.overtimeRate,
      siteId: input.siteId,
      userId: input.userId,
    },
    include: { site: { select: { id: true, name: true, code: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'Worker',
    resourceId: worker.id,
    details: { employeeCode: worker.employeeCode, name: `${worker.firstName} ${worker.lastName}` },
  });

  return worker;
}

export async function updateWorker(id: string, input: UpdateWorkerInput, actor: { id: string; role: { name: string } }) {
  const worker = await prisma.worker.findUnique({ where: { id } });
  if (!worker || worker.deletedAt) throw new AppError(404, 'Worker not found', 'WORKER_NOT_FOUND');

  if (worker.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(worker.siteId)) {
      throw new AppError(403, 'You do not have access to this worker', 'WORKER_ACCESS_DENIED');
    }
  }

  if (input.siteId) {
    const site = await prisma.constructionSite.findUnique({ where: { id: input.siteId } });
    if (!site || site.deletedAt) throw new AppError(404, 'Site not found', 'SITE_NOT_FOUND');
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(input.siteId)) {
      throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
    }
  }

  if (input.email && input.email !== worker.email) {
    const dup = await prisma.worker.findUnique({ where: { email: input.email } });
    if (dup) throw new AppError(409, 'Email already in use', 'EMAIL_EXISTS');
  }

  const updated = await prisma.worker.update({
    where: { id },
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email === null ? null : input.email,
      phone: input.phone === null ? null : input.phone,
      jobTitle: input.jobTitle,
      specialization: input.specialization === null ? null : input.specialization,
      dateOfBirth: input.dateOfBirth === null ? null : input.dateOfBirth,
      paymentRate: input.paymentRate,
      overtimeRate: input.overtimeRate,
      siteId: input.siteId === null ? null : input.siteId,
    },
    include: { site: { select: { id: true, name: true, code: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'UPDATE',
    resource: 'Worker',
    resourceId: id,
    details: input,
  });

  return updated;
}

export async function changeEmploymentStatus(id: string, input: ChangeEmploymentStatusInput, actor: { id: string; role: { name: string } }) {
  const worker = await prisma.worker.findUnique({ where: { id } });
  if (!worker || worker.deletedAt) throw new AppError(404, 'Worker not found', 'WORKER_NOT_FOUND');

  if (worker.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(worker.siteId)) {
      throw new AppError(403, 'You do not have access to this worker', 'WORKER_ACCESS_DENIED');
    }
  }

  const updated = await prisma.worker.update({
    where: { id },
    data: { employmentStatus: input.status },
    include: { site: { select: { id: true, name: true, code: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'STATUS_CHANGE',
    resource: 'Worker',
    resourceId: id,
    details: { status: input.status },
  });

  return updated;
}

export async function deleteWorker(id: string, actor: { id: string; role: { name: string } }) {
  const worker = await prisma.worker.findUnique({ where: { id } });
  if (!worker || worker.deletedAt) throw new AppError(404, 'Worker not found', 'WORKER_NOT_FOUND');

  if (worker.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(worker.siteId)) {
      throw new AppError(403, 'You do not have access to this worker', 'WORKER_ACCESS_DENIED');
    }
  }

  await prisma.worker.update({ where: { id }, data: { deletedAt: new Date(), employmentStatus: 'INACTIVE' } });

  await logAudit({
    userId: actor.id,
    action: 'DELETE',
    resource: 'Worker',
    resourceId: id,
    details: { employeeCode: worker.employeeCode },
  });

  return { message: 'Worker deleted' };
}

export async function assignSite(id: string, input: AssignWorkerSiteInput, actor: { id: string; role: { name: string } }) {
  const worker = await prisma.worker.findUnique({ where: { id } });
  if (!worker || worker.deletedAt) throw new AppError(404, 'Worker not found', 'WORKER_NOT_FOUND');

  if (input.siteId) {
    const site = await prisma.constructionSite.findUnique({ where: { id: input.siteId } });
    if (!site || site.deletedAt) throw new AppError(404, 'Site not found', 'SITE_NOT_FOUND');
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(input.siteId)) {
      throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
    }
  }

  const updated = await prisma.worker.update({
    where: { id },
    data: { siteId: input.siteId },
    include: { site: { select: { id: true, name: true, code: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'UPDATE',
    resource: 'Worker',
    resourceId: id,
    details: { siteId: input.siteId },
  });

  return updated;
}
