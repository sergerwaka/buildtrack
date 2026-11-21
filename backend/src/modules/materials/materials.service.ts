import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { logAudit } from '../../utils/audit';
import { getAccessibleSiteIds } from '../../utils/siteScope';
import type { CreateMaterialInput, UpdateMaterialInput, CreateTransactionInput, ListMaterialsQuery } from './materials.validator';

export async function listMaterials(query: ListMaterialsQuery, user: { id: string; role: { name: string } }) {
  const { page, limit, siteId, search, lowStock } = query;
  const where: any = { deletedAt: null };
  if (siteId) where.siteId = siteId;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { code: { contains: search, mode: 'insensitive' } },
    ];
  }

  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null) {
    where.siteId = where.siteId
      ? { in: accessible.includes(where.siteId) ? [where.siteId] : [] }
      : { in: accessible.length ? accessible : ['__none__'] };
  }

  const items = await prisma.material.findMany({
    where,
    include: { site: { select: { id: true, name: true, code: true } } },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.material.count({ where });

  let filtered = items;
  if (lowStock) {
    filtered = items.filter((m) => Number(m.quantity) <= Number(m.minStockLevel));
  }

  return { items: filtered, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getMaterial(id: string, user: { id: string; role: { name: string } }) {
  const material = await prisma.material.findUnique({
    where: { id },
    include: { site: { select: { id: true, name: true, code: true } }, transactions: { orderBy: { createdAt: 'desc' }, take: 50 } },
  });
  if (!material || material.deletedAt) throw new AppError(404, 'Material not found', 'MATERIAL_NOT_FOUND');

  if (material.siteId) {
    const accessible = await getAccessibleSiteIds(user);
    if (accessible !== null && !accessible.includes(material.siteId)) {
      throw new AppError(403, 'You do not have access to this material', 'SITE_ACCESS_DENIED');
    }
  }
  return material;
}

export async function createMaterial(input: CreateMaterialInput, actor: { id: string; role: { name: string } }) {
  const existing = await prisma.material.findUnique({ where: { code: input.code } });
  if (existing) throw new AppError(409, 'Material code already exists', 'CODE_EXISTS');

  if (input.siteId) {
    const site = await prisma.constructionSite.findUnique({ where: { id: input.siteId } });
    if (!site || site.deletedAt) throw new AppError(404, 'Site not found', 'SITE_NOT_FOUND');
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(input.siteId)) {
      throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
    }
  }

  const material = await prisma.material.create({
    data: {
      name: input.name,
      code: input.code,
      unit: input.unit,
      quantity: input.quantity,
      minStockLevel: input.minStockLevel,
      unitCost: input.unitCost,
      siteId: input.siteId,
    },
    include: { site: { select: { id: true, name: true, code: true } } },
  });

  // Initial stock transaction if quantity > 0
  if (input.quantity > 0) {
    await prisma.materialTransaction.create({
      data: {
        materialId: material.id,
        type: 'PURCHASE',
        quantity: input.quantity,
        unitCost: input.unitCost,
        notes: 'Initial stock',
        recordedById: actor.id,
      },
    });
  }

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'Material',
    resourceId: material.id,
    details: { name: material.name, code: material.code },
  });

  return material;
}

export async function updateMaterial(id: string, input: UpdateMaterialInput, actor: { id: string; role: { name: string } }) {
  const material = await prisma.material.findUnique({ where: { id } });
  if (!material || material.deletedAt) throw new AppError(404, 'Material not found', 'MATERIAL_NOT_FOUND');

  if (material.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(material.siteId)) {
      throw new AppError(403, 'You do not have access to this material', 'SITE_ACCESS_DENIED');
    }
  }

  if (input.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(input.siteId)) {
      throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
    }
  }

  const updated = await prisma.material.update({
    where: { id },
    data: {
      name: input.name,
      unit: input.unit,
      minStockLevel: input.minStockLevel,
      unitCost: input.unitCost === null ? null : input.unitCost,
      siteId: input.siteId === null ? null : input.siteId,
    },
    include: { site: { select: { id: true, name: true, code: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'UPDATE',
    resource: 'Material',
    resourceId: id,
    details: input,
  });

  return updated;
}

export async function deleteMaterial(id: string, actor: { id: string; role: { name: string } }) {
  const material = await prisma.material.findUnique({ where: { id } });
  if (!material || material.deletedAt) throw new AppError(404, 'Material not found', 'MATERIAL_NOT_FOUND');

  if (material.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(material.siteId)) {
      throw new AppError(403, 'You do not have access to this material', 'SITE_ACCESS_DENIED');
    }
  }

  await prisma.material.update({ where: { id }, data: { deletedAt: new Date() } });

  await logAudit({
    userId: actor.id,
    action: 'DELETE',
    resource: 'Material',
    resourceId: id,
    details: { name: material.name },
  });

  return { message: 'Material deleted' };
}

export async function recordTransaction(materialId: string, input: CreateTransactionInput, actor: { id: string; role: { name: string } }) {
  const material = await prisma.material.findUnique({ where: { id: materialId } });
  if (!material || material.deletedAt) throw new AppError(404, 'Material not found', 'MATERIAL_NOT_FOUND');

  if (material.siteId) {
    const accessible = await getAccessibleSiteIds(actor);
    if (accessible !== null && !accessible.includes(material.siteId)) {
      throw new AppError(403, 'You do not have access to this material', 'SITE_ACCESS_DENIED');
    }
  }

  const qty = Number(input.quantity);
  const isDecrease = input.type === 'USAGE';
  const newQuantity = isDecrease ? Number(material.quantity) - qty : Number(material.quantity) + qty;

  if (newQuantity < 0) {
    throw new AppError(400, 'Insufficient stock for this usage', 'INSUFFICIENT_STOCK');
  }

  const result = await prisma.$transaction(async (tx) => {
    const transaction = await tx.materialTransaction.create({
      data: {
        materialId,
        type: input.type,
        quantity: qty,
        unitCost: input.unitCost,
        reference: input.reference,
        notes: input.notes,
        recordedById: actor.id,
      },
    });

    const updated = await tx.material.update({
      where: { id: materialId },
      data: { quantity: newQuantity },
    });

    return { transaction, material: updated };
  });

  // Low-stock notification
  if (Number(result.material.quantity) <= Number(result.material.minStockLevel)) {
    const admins = await prisma.user.findMany({
      where: { deletedAt: null, status: 'ACTIVE', role: { name: { in: ['SUPER_ADMIN', 'ADMIN'] } } },
      select: { id: true },
    });
    await prisma.notification.createMany({
      data: admins.map((a) => ({
        userId: a.id,
        type: 'LOW_STOCK' as any,
        title: 'Low stock alert',
        message: `Material "${material.name}" is at or below minimum stock level (${result.material.quantity} ${material.unit}).`,
      })),
    });
  }

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'MaterialTransaction',
    resourceId: result.transaction.id,
    details: { materialId, type: input.type, quantity: qty },
  });

  return result;
}

export async function listTransactions(materialId: string, user: { id: string; role: { name: string } }) {
  const material = await prisma.material.findUnique({ where: { id: materialId } });
  if (!material || material.deletedAt) throw new AppError(404, 'Material not found', 'MATERIAL_NOT_FOUND');

  if (material.siteId) {
    const accessible = await getAccessibleSiteIds(user);
    if (accessible !== null && !accessible.includes(material.siteId)) {
      throw new AppError(403, 'You do not have access to this material', 'SITE_ACCESS_DENIED');
    }
  }

  return prisma.materialTransaction.findMany({
    where: { materialId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getLowStock(user: { id: string; role: { name: string } }) {
  const accessible = await getAccessibleSiteIds(user);
  const where: any = { deletedAt: null };
  if (accessible !== null) {
    where.siteId = { in: accessible.length ? accessible : ['__none__'] };
  }

  const materials = await prisma.material.findMany({ where });
  return materials.filter((m) => Number(m.quantity) <= Number(m.minStockLevel));
}
