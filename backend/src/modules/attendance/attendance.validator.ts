import { z } from 'zod';

export const recordAttendanceSchema = z.object({
  workerId: z.string().min(1),
  siteId: z.string().min(1),
  date: z.coerce.date(),
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'LEAVE', 'HALF_DAY']).default('PRESENT'),
  checkInTime: z.coerce.date().optional(),
  checkOutTime: z.coerce.date().optional(),
  notes: z.string().optional(),
});

export const updateAttendanceSchema = z.object({
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'LEAVE', 'HALF_DAY']).optional(),
  checkInTime: z.coerce.date().optional().nullable(),
  checkOutTime: z.coerce.date().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const listAttendanceQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(200).default(50),
  siteId: z.string().optional(),
  workerId: z.string().optional(),
  search: z.string().optional(),
  date: z.coerce.date().optional(),
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'LEAVE', 'HALF_DAY']).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

export const attendanceReportQuerySchema = z.object({
  siteId: z.string().min(1),
  date: z.coerce.date(),
});

export type RecordAttendanceInput = z.infer<typeof recordAttendanceSchema>;
export type UpdateAttendanceInput = z.infer<typeof updateAttendanceSchema>;
export type ListAttendanceQuery = z.infer<typeof listAttendanceQuerySchema>;
export type AttendanceReportQuery = z.infer<typeof attendanceReportQuerySchema>;
