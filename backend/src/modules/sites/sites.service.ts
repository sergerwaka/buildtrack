import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { logAudit } from '../../utils/audit';
import { getAccessibleSiteIds } from '../../utils/siteScope';
import type { CreateSiteInput, UpdateSiteInput, ListSitesQuery, CreateSiteIssueInput, UpdateSiteIssueInput } from './sites.validator';

export async function listSites(query: ListSitesQuery, user: { id: string; role: { name: string } }) {
  const { page, limit, projectId, status, search } = query;
  const where: any = { deletedAt: null };
  if (projectId) where.projectId = projectId;
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { code: { contains: search, mode: 'insensitive' } },
      { address: { contains: search, mode: 'insensitive' } },
    ];
  }

  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null) {
    where.id = { in: accessible.length ? accessible : ['__none__'] };
  }

  const items = await prisma.constructionSite.findMany({
    where,
    include: { project: { select: { id: true, name: true, code: true } }, _count: { select: { workers: true, tasks: true } } },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.constructionSite.count({ where });

  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getSite(id: string, user: { id: string; role: { name: string } }) {
  const site = await prisma.constructionSite.findUnique({
    where: { id },
    include: {
      project: { select: { id: true, name: true, code: true } },
      assignments: { include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } } },
      _count: { select: { workers: true, tasks: true, equipment: true, materials: true } },
    },
  });
  if (!site || site.deletedAt) throw new AppError(404, 'Site not found', 'SITE_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null && !accessible.includes(id)) {
    throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
  }

  return site;
}

export async function createSite(input: CreateSiteInput, actor: { id: string }) {
  const project = await prisma.project.findUnique({ where: { id: input.projectId } });
  if (!project || project.deletedAt) throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');

  const existing = await prisma.constructionSite.findUnique({ where: { code: input.code } });
  if (existing) throw new AppError(409, 'Site code already exists', 'CODE_EXISTS');

  const site = await prisma.constructionSite.create({
    data: {
      name: input.name,
      code: input.code,
      address: input.address,
      city: input.city,
      state: input.state,
      country: input.country,
      latitude: input.latitude,
      longitude: input.longitude,
      projectId: input.projectId,
      startDate: input.startDate,
      endDate: input.endDate,
    },
    include: { project: { select: { id: true, name: true, code: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'ConstructionSite',
    resourceId: site.id,
    details: { name: site.name, code: site.code, projectId: input.projectId },
  });

  return site;
}

export async function updateSite(id: string, input: UpdateSiteInput, actor: { id: string; role: { name: string } }) {
  const site = await prisma.constructionSite.findUnique({ where: { id } });
  if (!site || site.deletedAt) throw new AppError(404, 'Site not found', 'SITE_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(actor);
  if (accessible !== null && !accessible.includes(id)) {
    throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
  }

  const updated = await prisma.constructionSite.update({
    where: { id },
    data: {
      name: input.name,
      address: input.address,
      city: input.city,
      state: input.state,
      country: input.country,
      latitude: input.latitude,
      longitude: input.longitude,
      status: input.status,
      startDate: input.startDate,
      endDate: input.endDate,
    },
    include: { project: { select: { id: true, name: true, code: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'UPDATE',
    resource: 'ConstructionSite',
    resourceId: id,
    details: input,
  });

  return updated;
}

export async function deleteSite(id: string, actor: { id: string; role: { name: string } }) {
  const site = await prisma.constructionSite.findUnique({ where: { id } });
  if (!site || site.deletedAt) throw new AppError(404, 'Site not found', 'SITE_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(actor);
  if (accessible !== null && !accessible.includes(id)) {
    throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
  }

  await prisma.constructionSite.update({ where: { id }, data: { deletedAt: new Date(), status: 'INACTIVE' } });

  await logAudit({
    userId: actor.id,
    action: 'DELETE',
    resource: 'ConstructionSite',
    resourceId: id,
    details: { name: site.name },
  });

  return { message: 'Site deleted' };
}

export async function assignManager(siteId: string, userId: string, actor: { id: string }) {
  const site = await prisma.constructionSite.findUnique({ where: { id: siteId } });
  if (!site || site.deletedAt) throw new AppError(404, 'Site not found', 'SITE_NOT_FOUND');

  const user = await prisma.user.findUnique({ where: { id: userId }, include: { role: true } });
  if (!user || user.deletedAt) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  if (user.role.name !== 'MANAGER') throw new AppError(400, 'Only managers can be assigned to sites', 'INVALID_ROLE');

  const assignment = await prisma.siteAssignment.upsert({
    where: { siteId_userId: { siteId, userId } },
    update: { isActive: true, removedAt: null },
    create: { siteId, userId, isActive: true },
    include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'SiteAssignment',
    resourceId: assignment.id,
    details: { siteId, userId },
  });

  return assignment;
}

export async function removeManager(siteId: string, userId: string, actor: { id: string }) {
  const assignment = await prisma.siteAssignment.findUnique({
    where: { siteId_userId: { siteId, userId } },
  });
  if (!assignment) throw new AppError(404, 'Assignment not found', 'ASSIGNMENT_NOT_FOUND');

  await prisma.siteAssignment.update({
    where: { id: assignment.id },
    data: { isActive: false, removedAt: new Date() },
  });

  await logAudit({
    userId: actor.id,
    action: 'DELETE',
    resource: 'SiteAssignment',
    resourceId: assignment.id,
    details: { siteId, userId },
  });

  return { message: 'Manager removed from site' };
}

export async function listAssignments(siteId: string) {
  return prisma.siteAssignment.findMany({
    where: { siteId },
    include: { user: { select: { id: true, firstName: true, lastName: true, email: true, role: { select: { name: true } } } } },
    orderBy: { assignedAt: 'desc' },
  });
}

export async function reportIssue(siteId: string, input: CreateSiteIssueInput, actor: { id: string; role: { name: string } }) {
  const site = await prisma.constructionSite.findUnique({ where: { id: siteId } });
  if (!site || site.deletedAt) throw new AppError(404, 'Site not found', 'SITE_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(actor);
  if (accessible !== null && !accessible.includes(siteId)) {
    throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
  }

  const issue = await prisma.siteIssue.create({
    data: {
      siteId,
      reportedById: actor.id,
      title: input.title,
      description: input.description,
      severity: input.severity,
    },
  });

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'SiteIssue',
    resourceId: issue.id,
    details: { siteId, title: issue.title },
  });

  return issue;
}

export async function listIssues(siteId: string, user: { id: string; role: { name: string } }) {
  const site = await prisma.constructionSite.findUnique({ where: { id: siteId } });
  if (!site || site.deletedAt) throw new AppError(404, 'Site not found', 'SITE_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null && !accessible.includes(siteId)) {
    throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
  }

  return prisma.siteIssue.findMany({
    where: { siteId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function updateIssue(issueId: string, input: UpdateSiteIssueInput, actor: { id: string; role: { name: string } }) {
  const issue = await prisma.siteIssue.findUnique({ where: { id: issueId } });
  if (!issue) throw new AppError(404, 'Issue not found', 'ISSUE_NOT_FOUND');

  const updated = await prisma.siteIssue.update({
    where: { id: issueId },
    data: {
      title: input.title,
      description: input.description,
      severity: input.severity,
      status: input.status,
      resolvedAt: input.status === 'RESOLVED' || input.status === 'CLOSED' ? new Date() : undefined,
    },
  });

  await logAudit({
    userId: actor.id,
    action: 'UPDATE',
    resource: 'SiteIssue',
    resourceId: issueId,
    details: input,
  });

  return updated;
}
