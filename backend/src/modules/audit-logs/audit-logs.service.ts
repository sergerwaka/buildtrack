import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import type { ListAuditLogsQuery } from './audit-logs.validator';

export async function listAuditLogs(query: ListAuditLogsQuery) {
  const { page, limit, userId, action, resource, resourceId, from, to } = query;
  const where: any = {};
  if (userId) where.userId = userId;
  if (action) where.action = action;
  if (resource) where.resource = resource;
  if (resourceId) where.resourceId = resourceId;
  if (from || to) {
    where.createdAt = { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) };
  }

  const items = await prisma.auditLog.findMany({
    where,
    include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.auditLog.count({ where });

  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getAuditLog(id: string) {
  const log = await prisma.auditLog.findUnique({
    where: { id },
    include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
  });
  if (!log) throw new AppError(404, 'Audit log not found', 'AUDIT_LOG_NOT_FOUND');
  return log;
}
