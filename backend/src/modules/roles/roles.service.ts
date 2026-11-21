import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { logAudit } from '../../utils/audit';

export async function listRoles() {
  return prisma.role.findMany({
    include: { _count: { select: { users: true } } },
    orderBy: { name: 'asc' },
  });
}

export async function getRole(id: string) {
  const role = await prisma.role.findUnique({
    where: { id },
    include: { _count: { select: { users: true } } },
  });
  if (!role) throw new AppError(404, 'Role not found', 'ROLE_NOT_FOUND');
  return role;
}

export async function listPermissions() {
  return prisma.permission.findMany({ orderBy: { name: 'asc' } });
}

export async function getUserPermissions(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.deletedAt) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');

  return prisma.userPermission.findMany({
    where: { userId },
    include: { permission: true },
    orderBy: { grantedAt: 'desc' },
  });
}

export async function grantPermission(userId: string, permissionId: string, grantedById: string) {
  const [user, permission] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.permission.findUnique({ where: { id: permissionId } }),
  ]);
  if (!user || user.deletedAt) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  if (!permission) throw new AppError(404, 'Permission not found', 'PERMISSION_NOT_FOUND');

  const existing = await prisma.userPermission.findUnique({
    where: { userId_permissionId: { userId, permissionId } },
  });

  const result = existing
    ? await prisma.userPermission.update({
        where: { id: existing.id },
        data: { isActive: true, revokedAt: null, grantedById, grantedAt: new Date() },
        include: { permission: true },
      })
    : await prisma.userPermission.create({
        data: { userId, permissionId, grantedById, isActive: true },
        include: { permission: true },
      });

  await logAudit({
    userId: grantedById,
    action: 'PERMISSION_CHANGE',
    resource: 'UserPermission',
    resourceId: result.id,
    details: { userId, permissionId, permission: permission.name, action: 'grant' },
  });

  return result;
}

export async function revokePermission(userId: string, permissionId: string, revokedById: string) {
  const existing = await prisma.userPermission.findUnique({
    where: { userId_permissionId: { userId, permissionId } },
  });
  if (!existing) throw new AppError(404, 'Permission grant not found', 'PERMISSION_GRANT_NOT_FOUND');

  const result = await prisma.userPermission.update({
    where: { id: existing.id },
    data: { isActive: false, revokedAt: new Date() },
    include: { permission: true },
  });

  await logAudit({
    userId: revokedById,
    action: 'PERMISSION_CHANGE',
    resource: 'UserPermission',
    resourceId: result.id,
    details: { userId, permissionId, action: 'revoke' },
  });

  return result;
}
