import { prisma } from '../../config/prisma';
import { hashPassword } from '../../utils/password';
import { AppError } from '../../utils/AppError';
import { logAudit } from '../../utils/audit';
import type { CreateUserInput, UpdateUserInput, ChangeRoleInput, ChangeStatusInput, ListUsersQuery } from './users.validator';

function sanitizeUser(user: any) {
  const { passwordHash, ...rest } = user;
  return rest;
}

export async function listUsers(query: ListUsersQuery) {
  const { page, limit, search, role, status } = query;
  const where: any = { deletedAt: null };
  if (role) where.role = { name: role };
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  const items = await prisma.user.findMany({
    where,
    include: { role: true },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.user.count({ where });

  return {
    items: items.map(sanitizeUser),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getUser(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    include: { role: true, permissions: { include: { permission: true } } },
  });
  if (!user || user.deletedAt) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  return sanitizeUser(user);
}

export async function createUser(input: CreateUserInput, creator: { id: string; role: { name: string } }) {
  // Role creation rules
  if (input.role === 'SUPER_ADMIN' && creator.role.name !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Only super admins can create super admins', 'FORBIDDEN');
  }
  if (input.role === 'ADMIN' && creator.role.name !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Only super admins can create admins', 'FORBIDDEN');
  }
  if (input.role === 'MANAGER' && !['SUPER_ADMIN', 'ADMIN'].includes(creator.role.name)) {
    throw new AppError(403, 'Insufficient permissions', 'FORBIDDEN');
  }

  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new AppError(409, 'Email already registered', 'EMAIL_EXISTS');

  const role = await prisma.role.findUnique({ where: { name: input.role } });
  if (!role) throw new AppError(400, 'Invalid role', 'INVALID_ROLE');

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      status: input.status,
      roleId: role.id,
      passwordChangedAt: new Date(),
    },
    include: { role: true },
  });

  await logAudit({
    userId: creator.id,
    action: 'CREATE',
    resource: 'User',
    resourceId: user.id,
    details: { email: user.email, role: input.role },
  });

  return sanitizeUser(user);
}

export async function updateUser(id: string, input: UpdateUserInput, actor: { id: string; role: { name: string } }) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.deletedAt) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');

  // Non-super-admins cannot edit super admins
  const targetRole = await prisma.role.findUnique({ where: { id: user.roleId } });
  if (targetRole?.name === 'SUPER_ADMIN' && actor.role.name !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Cannot modify a super admin', 'FORBIDDEN');
  }

  if (input.email && input.email !== user.email) {
    const dup = await prisma.user.findUnique({ where: { email: input.email } });
    if (dup) throw new AppError(409, 'Email already in use', 'EMAIL_EXISTS');
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      email: input.email,
    },
    include: { role: true },
  });

  await logAudit({
    userId: actor.id,
    action: 'UPDATE',
    resource: 'User',
    resourceId: id,
    details: input,
  });

  return sanitizeUser(updated);
}

export async function changeRole(id: string, input: ChangeRoleInput, actor: { id: string; role: { name: string } }) {
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user || user.deletedAt) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');

  if (input.role === 'SUPER_ADMIN' && actor.role.name !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Only super admins can assign super admin role', 'FORBIDDEN');
  }
  if (user.role.name === 'SUPER_ADMIN' && actor.role.name !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Cannot change a super admin role', 'FORBIDDEN');
  }
  if (input.role === 'ADMIN' && actor.role.name !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Only super admins can assign admin role', 'FORBIDDEN');
  }

  const role = await prisma.role.findUnique({ where: { name: input.role } });
  if (!role) throw new AppError(400, 'Invalid role', 'INVALID_ROLE');

  const updated = await prisma.user.update({
    where: { id },
    data: { roleId: role.id },
    include: { role: true },
  });

  await logAudit({
    userId: actor.id,
    action: 'PERMISSION_CHANGE',
    resource: 'User',
    resourceId: id,
    details: { from: user.role.name, to: input.role },
  });

  return sanitizeUser(updated);
}

export async function changeStatus(id: string, input: ChangeStatusInput, actor: { id: string; role: { name: string } }) {
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user || user.deletedAt) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');

  if (user.role.name === 'SUPER_ADMIN' && actor.role.name !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Cannot change a super admin status', 'FORBIDDEN');
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { status: input.status },
    include: { role: true },
  });

  await logAudit({
    userId: actor.id,
    action: 'STATUS_CHANGE',
    resource: 'User',
    resourceId: id,
    details: { status: input.status },
  });

  return sanitizeUser(updated);
}

export async function deleteUser(id: string, actor: { id: string; role: { name: string } }) {
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user || user.deletedAt) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');

  if (user.id === actor.id) throw new AppError(400, 'Cannot delete your own account', 'SELF_DELETE');
  if (user.role.name === 'SUPER_ADMIN') throw new AppError(403, 'Cannot delete a super admin', 'FORBIDDEN');

  await prisma.user.update({
    where: { id },
    data: { deletedAt: new Date(), status: 'INACTIVE' },
  });

  await prisma.refreshToken.updateMany({
    where: { userId: id, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  await logAudit({
    userId: actor.id,
    action: 'DELETE',
    resource: 'User',
    resourceId: id,
    details: { email: user.email },
  });

  return { message: 'User deleted' };
}
