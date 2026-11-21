import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { logAudit } from '../../utils/audit';
import { getAccessibleSiteIds } from '../../utils/siteScope';
import type { CreateTaskInput, UpdateTaskInput, ListTasksQuery, AssignTaskInput } from './tasks.validator';

export async function listTasks(query: ListTasksQuery, user: { id: string; role: { name: string } }) {
  const { page, limit, siteId, status, priority, search } = query;
  const where: any = { deletedAt: null };
  if (siteId) where.siteId = siteId;
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null) {
    where.siteId = where.siteId
      ? { in: accessible.includes(where.siteId) ? [where.siteId] : [] }
      : { in: accessible.length ? accessible : ['__none__'] };
  }

  const items = await prisma.task.findMany({
    where,
    include: {
      site: { select: { id: true, name: true, code: true } },
      createdBy: { select: { id: true, firstName: true, lastName: true } },
      assignments: { include: { worker: { select: { id: true, firstName: true, lastName: true, employeeCode: true } } } },
    },
    orderBy: [{ dueDate: 'asc' }, { createdAt: 'desc' }],
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.task.count({ where });

  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getTask(id: string, user: { id: string; role: { name: string } }) {
  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      site: { select: { id: true, name: true, code: true } },
      createdBy: { select: { id: true, firstName: true, lastName: true } },
      assignments: { include: { worker: { select: { id: true, firstName: true, lastName: true, employeeCode: true } }, assignedTo: { select: { id: true, firstName: true, lastName: true } } } },
    },
  });
  if (!task || task.deletedAt) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null && !accessible.includes(task.siteId)) {
    throw new AppError(403, 'You do not have access to this task', 'SITE_ACCESS_DENIED');
  }
  return task;
}

export async function createTask(input: CreateTaskInput, actor: { id: string; role: { name: string } }) {
  const site = await prisma.constructionSite.findUnique({ where: { id: input.siteId } });
  if (!site || site.deletedAt) throw new AppError(404, 'Site not found', 'SITE_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(actor);
  if (accessible !== null && !accessible.includes(input.siteId)) {
    throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
  }

  const task = await prisma.task.create({
    data: {
      title: input.title,
      description: input.description,
      priority: input.priority,
      dueDate: input.dueDate,
      siteId: input.siteId,
      createdById: actor.id,
      assignments: input.assigneeIds?.length
        ? {
            create: input.assigneeIds.map((workerId) => ({
              workerId,
              assignedToId: actor.id,
            })),
          }
        : undefined,
    },
    include: {
      site: { select: { id: true, name: true, code: true } },
      assignments: { include: { worker: { select: { id: true, firstName: true, lastName: true, employeeCode: true } } } },
    },
  });

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'Task',
    resourceId: task.id,
    details: { title: task.title, siteId: input.siteId },
  });

  return task;
}

export async function updateTask(id: string, input: UpdateTaskInput, actor: { id: string; role: { name: string } }) {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task || task.deletedAt) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(actor);
  if (accessible !== null && !accessible.includes(task.siteId)) {
    throw new AppError(403, 'You do not have access to this task', 'SITE_ACCESS_DENIED');
  }

  const data: any = {
    title: input.title,
    description: input.description === null ? null : input.description,
    status: input.status,
    priority: input.priority,
    dueDate: input.dueDate === null ? null : input.dueDate,
    progress: input.progress,
  };
  if (input.status === 'COMPLETED') data.completedAt = new Date();
  if (input.status && input.status !== 'COMPLETED') data.completedAt = null;

  const updated = await prisma.task.update({
    where: { id },
    data,
    include: {
      site: { select: { id: true, name: true, code: true } },
      assignments: { include: { worker: { select: { id: true, firstName: true, lastName: true, employeeCode: true } } } },
    },
  });

  await logAudit({
    userId: actor.id,
    action: 'UPDATE',
    resource: 'Task',
    resourceId: id,
    details: input,
  });

  return updated;
}

export async function deleteTask(id: string, actor: { id: string; role: { name: string } }) {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task || task.deletedAt) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(actor);
  if (accessible !== null && !accessible.includes(task.siteId)) {
    throw new AppError(403, 'You do not have access to this task', 'SITE_ACCESS_DENIED');
  }

  await prisma.task.update({ where: { id }, data: { deletedAt: new Date(), status: 'CANCELLED' } });

  await logAudit({
    userId: actor.id,
    action: 'DELETE',
    resource: 'Task',
    resourceId: id,
    details: { title: task.title },
  });

  return { message: 'Task deleted' };
}

export async function assignWorker(taskId: string, input: AssignTaskInput, actor: { id: string; role: { name: string } }) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task || task.deletedAt) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(actor);
  if (accessible !== null && !accessible.includes(task.siteId)) {
    throw new AppError(403, 'You do not have access to this task', 'SITE_ACCESS_DENIED');
  }

  const worker = await prisma.worker.findUnique({ where: { id: input.workerId } });
  if (!worker || worker.deletedAt) throw new AppError(404, 'Worker not found', 'WORKER_NOT_FOUND');

  const assignment = await prisma.taskAssignment.upsert({
    where: { taskId_workerId: { taskId, workerId: input.workerId } },
    update: { assignedToId: actor.id },
    create: { taskId, workerId: input.workerId, assignedToId: actor.id },
    include: { worker: { select: { id: true, firstName: true, lastName: true, employeeCode: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'TaskAssignment',
    resourceId: assignment.id,
    details: { taskId, workerId: input.workerId },
  });

  return assignment;
}

export async function unassignWorker(taskId: string, workerId: string, actor: { id: string; role: { name: string } }) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task || task.deletedAt) throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(actor);
  if (accessible !== null && !accessible.includes(task.siteId)) {
    throw new AppError(403, 'You do not have access to this task', 'SITE_ACCESS_DENIED');
  }

  const assignment = await prisma.taskAssignment.findUnique({
    where: { taskId_workerId: { taskId, workerId } },
  });
  if (!assignment) throw new AppError(404, 'Assignment not found', 'ASSIGNMENT_NOT_FOUND');

  await prisma.taskAssignment.delete({ where: { id: assignment.id } });

  await logAudit({
    userId: actor.id,
    action: 'DELETE',
    resource: 'TaskAssignment',
    resourceId: assignment.id,
    details: { taskId, workerId },
  });

  return { message: 'Worker unassigned' };
}
