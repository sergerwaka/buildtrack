import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { logAudit } from '../../utils/audit';
import type { CreateProjectInput, UpdateProjectInput, ListProjectsQuery } from './projects.validator';

export async function listProjects(query: ListProjectsQuery, user: { id: string; role: { name: string } }) {
  const { page, limit, status, search } = query;
  const where: any = { deletedAt: null };
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { code: { contains: search, mode: 'insensitive' } },
    ];
  }
  // Managers only see projects that have sites assigned to them.
  if (user.role.name === 'MANAGER') {
    const siteAssignments = await prisma.siteAssignment.findMany({
      where: { userId: user.id, isActive: true },
      select: { site: { select: { projectId: true } } },
    });
    const projectIds = Array.from(new Set(siteAssignments.map((a) => a.site.projectId)));
    where.id = { in: projectIds };
  }

  const items = await prisma.project.findMany({
    where,
    include: { manager: { select: { id: true, firstName: true, lastName: true, email: true } }, _count: { select: { sites: true } } },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.project.count({ where });

  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getProject(id: string) {
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      manager: { select: { id: true, firstName: true, lastName: true, email: true } },
      sites: { where: { deletedAt: null }, orderBy: { createdAt: 'asc' } },
      documents: { orderBy: { createdAt: 'desc' } },
    },
  });
  if (!project || project.deletedAt) throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');
  return project;
}

export async function createProject(input: CreateProjectInput, actor: { id: string }) {
  const existing = await prisma.project.findUnique({ where: { code: input.code } });
  if (existing) throw new AppError(409, 'Project code already exists', 'CODE_EXISTS');

  if (input.managerId) {
    const manager = await prisma.user.findUnique({ where: { id: input.managerId } });
    if (!manager || manager.deletedAt) throw new AppError(404, 'Manager not found', 'MANAGER_NOT_FOUND');
  }

  const project = await prisma.project.create({
    data: {
      name: input.name,
      code: input.code,
      description: input.description,
      budget: input.budget,
      startDate: input.startDate,
      endDate: input.endDate,
      managerId: input.managerId,
    },
    include: { manager: { select: { id: true, firstName: true, lastName: true, email: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'Project',
    resourceId: project.id,
    details: { name: project.name, code: project.code },
  });

  return project;
}

export async function updateProject(id: string, input: UpdateProjectInput, actor: { id: string }) {
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project || project.deletedAt) throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');

  if (input.managerId) {
    const manager = await prisma.user.findUnique({ where: { id: input.managerId } });
    if (!manager || manager.deletedAt) throw new AppError(404, 'Manager not found', 'MANAGER_NOT_FOUND');
  }

  const updated = await prisma.project.update({
    where: { id },
    data: {
      name: input.name,
      description: input.description,
      status: input.status,
      budget: input.budget,
      spentAmount: input.spentAmount,
      startDate: input.startDate,
      endDate: input.endDate,
      actualEndDate: input.actualEndDate,
      progressPercent: input.progressPercent,
      managerId: input.managerId === null ? null : input.managerId,
    },
    include: { manager: { select: { id: true, firstName: true, lastName: true, email: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'UPDATE',
    resource: 'Project',
    resourceId: id,
    details: input,
  });

  return updated;
}

export async function deleteProject(id: string, actor: { id: string }) {
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project || project.deletedAt) throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');

  await prisma.project.update({ where: { id }, data: { deletedAt: new Date(), status: 'CANCELLED' } });

  await logAudit({
    userId: actor.id,
    action: 'DELETE',
    resource: 'Project',
    resourceId: id,
    details: { name: project.name },
  });

  return { message: 'Project deleted' };
}

export async function addDocument(projectId: string, file: Express.Multer.File, uploadedById: string, siteId?: string) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project || project.deletedAt) throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');

  const doc = await prisma.document.create({
    data: {
      name: file.originalname,
      type: 'OTHER',
      url: `/${file.path.replace(/\\/g, '/')}`,
      mimeType: file.mimetype,
      size: file.size,
      projectId,
      siteId: siteId || undefined,
      uploadedById,
    },
  });

  await logAudit({
    userId: uploadedById,
    action: 'CREATE',
    resource: 'Document',
    resourceId: doc.id,
    details: { projectId, fileName: file.originalname },
  });

  return doc;
}
