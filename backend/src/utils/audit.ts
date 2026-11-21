import { prisma } from '../config/prisma';
import { AuditAction } from '../generated/prisma/client';

export interface AuditEntry {
  userId?: string | null;
  action: AuditAction | string;
  resource: string;
  resourceId?: string | null;
  details?: unknown;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function logAudit(entry: AuditEntry): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: entry.userId ?? undefined,
        action: entry.action as AuditAction,
        resource: entry.resource,
        resourceId: entry.resourceId ?? undefined,
        details: entry.details as any,
        ipAddress: entry.ipAddress ?? undefined,
        userAgent: entry.userAgent ?? undefined,
      },
    });
  } catch (err) {
    // Audit logging must never break the main request flow.
    console.error('Audit log failed:', err);
  }
}
