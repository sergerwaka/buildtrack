import { prisma } from '../config/prisma';
import { AppError } from './AppError';

export type SiteScope = number[] | null; // null means "all sites"

export async function getAccessibleSiteIds(user: { id: string; role: { name: string } }): Promise<string[] | null> {
  if (user.role.name === 'SUPER_ADMIN' || user.role.name === 'ADMIN') {
    return null; // unrestricted
  }
  const assignments = await prisma.siteAssignment.findMany({
    where: { userId: user.id, isActive: true, removedAt: null },
    select: { siteId: true },
  });
  return assignments.map((a) => a.siteId);
}

export async function assertSiteAccess(user: { id: string; role: { name: string } }, siteId: string): Promise<void> {
  const allowed = await getAccessibleSiteIds(user);
  if (allowed === null) return;
  if (!allowed.includes(siteId)) {
    throw new AppError(403, 'You do not have access to this construction site', 'SITE_ACCESS_DENIED');
  }
}

export function siteAccessGuard(paramName = 'siteId') {
  return async (req: any, _res: any, next: any) => {
    try {
      const siteId = req.params?.[paramName] ?? req.body?.siteId ?? req.query?.siteId;
      if (!siteId) return next();
      if (!req.user) return next(new AppError(401, 'Authentication required', 'UNAUTHENTICATED'));
      await assertSiteAccess(req.user, String(siteId));
      next();
    } catch (err) {
      next(err);
    }
  };
}
