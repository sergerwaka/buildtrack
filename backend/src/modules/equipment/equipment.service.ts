import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { logAudit } from '../../utils/audit';
import { getAccessibleSiteIds } from '../../utils/siteScope';
import type { CreateEquipmentInput, UpdateEquipmentInput, AssignEquipmentInput, ListEquipmentQuery } from './equipment.validator';

export async function listEquipment(query: ListEquipmentQuery, user: { id: string; role: { name: string } }) {
  const { page, limit, siteId, status, search } = query;
  const where: any = { deletedAt: null };
  if (siteId) where.siteId = siteId;
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { code: { contains: search, mode: 'insensitive' } },
      { type: { contains: search, mode: 'insensitive' } },
    ];
  }

  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null) {
    where.siteId = where.siteId
      ? { in: accessible.includes(where.siteId) ? [where.siteId] : [] }
      : { in: accessible.length ? accessible : ['__none__'] };
  }

  const items = await prisma.equipment.findMany({
    where,
    include: { site: { select: { id: true, name: true, code: true } } },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.equipment.count({ where });

  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getEquipment(id: string, user: { id: string; role: { name: string } }) {
  const eq = await prisma.equipment.findUnique({
    where: { id },
    include: { site: { select: { id: true, name: true, code: true } }, assignments: { orderBy: { assignedAt: 'desc' } } },
  });
  if (!eq || eq.deletedAt) throw new AppError(404, 'Equipment not found', 'EQUIPMENT_NOT_FOUND');

  if (eq.siteId) {
    const accessible = await getAccessibleSiteIds(user);
    if (accessible !== null && !accessible.includes(eq.siteId)) {
      throw new AppError(403, 'You do not have access to this equipment', 'SITE_ACCESS_DENIED');
    }
  }
  return eq;
}

export async function createEquipment(input: CreateEquipmentInput, actor: { id: string; role: { name: string } }) {
  const existing = await prisma.equipment.findUnique({ where: { code: input.code } });
  if (existing) throw new AppError(409, 'Equipment code already exists', 'CODE_EXISTS');

  if (input.siteId) {
    const site = await prisma.constructionSite.findUnique({ where: { id: input.siteId } });
    if (!site || site.deletedAt) throw new AppError(404, 'Site not found', 'SITE_NOT_FOUND');
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(input.siteId)) {
      throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
    }
  }

  const eq = await prisma.equipment.create({
    data: {
      name: input.name,
      code: input.code,
      type: input.type,
      description: input.description,
      status: input.status,
      purchaseDate: input.purchaseDate,
      purchaseCost: input.purchaseCost,
      siteId: input.siteId,
    },
    include: { site: { select: { id: true, name: true, code: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'Equipment',
    resourceId: eq.id,
    details: { name: eq.name, code: eq.code },
  });

  return eq;
}

export async function updateEquipment(id: string, input: UpdateEquipmentInput, actor: { id: string; role: { name: string } }) {
  const eq = await prisma.equipment.findUnique({ where: { id } });
  if (!eq || eq.deletedAt) throw new AppError(404, 'Equipment not found', 'EQUIPMENT_NOT_FOUND');

  if (eq.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(eq.siteId)) {
      throw new AppError(403, 'You do not have access to this equipment', 'SITE_ACCESS_DENIED');
    }
  }

  if (input.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(input.siteId)) {
      throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
    }
  }

  const updated = await prisma.equipment.update({
    where: { id },
    data: {
      name: input.name,
      type: input.type,
      description: input.description === null ? null : input.description,
      status: input.status,
      siteId: input.siteId === null ? null : input.siteId,
      purchaseCost: input.purchaseCost,
    },
    include: { site: { select: { id: true, name: true, code: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'UPDATE',
    resource: 'Equipment',
    resourceId: id,
    details: input,
  });

  return updated;
}

export async function deleteEquipment(id: string, actor: { id: string; role: { name: string } }) {
  const eq = await prisma.equipment.findUnique({ where: { id } });
  if (!eq || eq.deletedAt) throw new AppError(404, 'Equipment not found', 'EQUIPMENT_NOT_FOUND');

  if (eq.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(eq.siteId)) {
      throw new AppError(403, 'You do not have access to this equipment', 'SITE_ACCESS_DENIED');
    }
  }

  await prisma.equipment.update({ where: { id }, data: { deletedAt: new Date(), status: 'RETIRED' } });

  await logAudit({
    userId: actor.id,
    action: 'DELETE',
    resource: 'Equipment',
    resourceId: id,
    details: { name: eq.name },
  });

  return { message: 'Equipment deleted' };
}

export async function assignEquipment(id: string, input: AssignEquipmentInput, actor: { id: string; role: { name: string } }) {
  const eq = await prisma.equipment.findUnique({ where: { id } });
  if (!eq || eq.deletedAt) throw new AppError(404, 'Equipment not found', 'EQUIPMENT_NOT_FOUND');

  if (input.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(input.siteId)) {
      throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
    }
  }

  const assignment = await prisma.equipmentAssignment.create({
    data: {
      equipmentId: id,
      siteId: input.siteId,
      assignedTo: input.assignedTo,
      notes: input.notes,
    },
  });

  // Update equipment status/site
  await prisma.equipment.update({
    where: { id },
    data: {
      status: input.siteId ? 'IN_USE' : 'AVAILABLE',
      siteId: input.siteId === null ? null : (input.siteId ?? eq.siteId),
    },
  });

  await logAudit({
    userId: actor.id,
    action: 'UPDATE',
    resource: 'EquipmentAssignment',
    resourceId: assignment.id,
    details: { equipmentId: id, siteId: input.siteId },
  });

  return assignment;
}

export async function listAssignments(id: string) {
  return prisma.equipmentAssignment.findMany({
    where: { equipmentId: id },
    orderBy: { assignedAt: 'desc' },
  });
}
