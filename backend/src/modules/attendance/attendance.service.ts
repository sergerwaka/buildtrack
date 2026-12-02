import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { logAudit } from '../../utils/audit';
import { getAccessibleSiteIds } from '../../utils/siteScope';
import type { RecordAttendanceInput, UpdateAttendanceInput, ListAttendanceQuery, AttendanceReportQuery } from './attendance.validator';

function calcHours(checkIn?: Date | null, checkOut?: Date | null): { workingHours: number | null; overtimeHours: number | null } {
  if (!checkIn || !checkOut) return { workingHours: null, overtimeHours: null };
  const ms = checkOut.getTime() - checkIn.getTime();
  if (ms < 0) return { workingHours: null, overtimeHours: null };
  const hours = ms / (1000 * 60 * 60);
  const rounded = Math.round(hours * 100) / 100;
  const overtime = rounded > 8 ? Math.round((rounded - 8) * 100) / 100 : 0;
  return { workingHours: rounded, overtimeHours: overtime };
}

export async function recordAttendance(input: RecordAttendanceInput, actor: { id: string; role: { name: string } }) {
  const worker = await prisma.worker.findUnique({ where: { id: input.workerId } });
  if (!worker || worker.deletedAt) throw new AppError(404, 'Worker not found', 'WORKER_NOT_FOUND');

  const site = await prisma.constructionSite.findUnique({ where: { id: input.siteId } });
  if (!site || site.deletedAt) throw new AppError(404, 'Site not found', 'SITE_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(actor);
  if (accessible !== null && !accessible.includes(input.siteId)) {
    throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
  }

  const { workingHours, overtimeHours } = calcHours(input.checkInTime, input.checkOutTime);

  const attendance = await prisma.attendance.upsert({
    where: { workerId_date: { workerId: input.workerId, date: input.date } },
    update: {
      siteId: input.siteId,
      status: input.status,
      checkInTime: input.checkInTime,
      checkOutTime: input.checkOutTime,
      workingHours,
      overtimeHours,
      notes: input.notes,
      recordedById: actor.id,
    },
    create: {
      workerId: input.workerId,
      siteId: input.siteId,
      date: input.date,
      status: input.status,
      checkInTime: input.checkInTime,
      checkOutTime: input.checkOutTime,
      workingHours,
      overtimeHours,
      notes: input.notes,
      recordedById: actor.id,
    },
    include: { worker: { select: { id: true, firstName: true, lastName: true, employeeCode: true } }, site: { select: { id: true, name: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'CREATE',
    resource: 'Attendance',
    resourceId: attendance.id,
    details: { workerId: input.workerId, date: input.date, status: input.status },
  });

  return attendance;
}

export async function listAttendance(query: ListAttendanceQuery, user: { id: string; role: { name: string } }) {
  const { page, limit, siteId, workerId, search, date, status, from, to } = query;
  const where: any = {};
  if (siteId) where.siteId = siteId;
  if (workerId) where.workerId = workerId;
  if (status) where.status = status;
  if (date) where.date = date;
  if (from || to) {
    where.date = { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) };
  }
  if (search) {
    where.worker = {
      OR: [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { employeeCode: { contains: search, mode: 'insensitive' } },
      ],
    };
  }

  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null) {
    where.siteId = where.siteId
      ? { in: accessible.includes(where.siteId) ? [where.siteId] : [] }
      : { in: accessible.length ? accessible : ['__none__'] };
  }

  const [items, total] = await Promise.all([
    prisma.attendance.findMany({
      where,
      include: { worker: { select: { id: true, firstName: true, lastName: true, employeeCode: true } }, site: { select: { id: true, name: true } } },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.attendance.count({ where }),
  ]);

  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getAttendance(id: string, user: { id: string; role: { name: string } }) {
  const att = await prisma.attendance.findUnique({
    where: { id },
    include: { worker: { select: { id: true, firstName: true, lastName: true, employeeCode: true } }, site: { select: { id: true, name: true } } },
  });
  if (!att) throw new AppError(404, 'Attendance record not found', 'ATTENDANCE_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null && !accessible.includes(att.siteId)) {
    throw new AppError(403, 'You do not have access to this record', 'SITE_ACCESS_DENIED');
  }
  return att;
}

export async function updateAttendance(id: string, input: UpdateAttendanceInput, actor: { id: string; role: { name: string } }) {
  const att = await prisma.attendance.findUnique({ where: { id } });
  if (!att) throw new AppError(404, 'Attendance record not found', 'ATTENDANCE_NOT_FOUND');

  const accessible = await getAccessibleSiteIds(actor);
  if (accessible !== null && !accessible.includes(att.siteId)) {
    throw new AppError(403, 'You do not have access to this record', 'SITE_ACCESS_DENIED');
  }

  const checkIn = input.checkInTime === null ? null : (input.checkInTime ?? att.checkInTime);
  const checkOut = input.checkOutTime === null ? null : (input.checkOutTime ?? att.checkOutTime);
  const { workingHours, overtimeHours } = calcHours(checkIn, checkOut);

  const updated = await prisma.attendance.update({
    where: { id },
    data: {
      status: input.status,
      checkInTime: checkIn,
      checkOutTime: checkOut,
      workingHours,
      overtimeHours,
      notes: input.notes === null ? null : input.notes,
    },
    include: { worker: { select: { id: true, firstName: true, lastName: true, employeeCode: true } }, site: { select: { id: true, name: true } } },
  });

  await logAudit({
    userId: actor.id,
    action: 'UPDATE',
    resource: 'Attendance',
    resourceId: id,
    details: input,
  });

  return updated;
}

export async function getDailyReport(query: AttendanceReportQuery, user: { id: string; role: { name: string } }) {
  const { siteId, date } = query;

  const accessible = await getAccessibleSiteIds(user);
  if (accessible !== null && !accessible.includes(siteId)) {
    throw new AppError(403, 'You do not have access to this site', 'SITE_ACCESS_DENIED');
  }

  const records = await prisma.attendance.findMany({
    where: { siteId, date },
    include: { worker: { select: { id: true, firstName: true, lastName: true, employeeCode: true, jobTitle: true } } },
  });

  const summary = {
    date,
    siteId,
    total: records.length,
    present: records.filter((r) => r.status === 'PRESENT').length,
    absent: records.filter((r) => r.status === 'ABSENT').length,
    late: records.filter((r) => r.status === 'LATE').length,
    leave: records.filter((r) => r.status === 'LEAVE').length,
    halfDay: records.filter((r) => r.status === 'HALF_DAY').length,
    totalWorkingHours: records.reduce((s, r) => s + (Number(r.workingHours) || 0), 0),
    totalOvertimeHours: records.reduce((s, r) => s + (Number(r.overtimeHours) || 0), 0),
  };

  return { summary, records };
}
