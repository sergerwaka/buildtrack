import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as attendanceService from './attendance.service';
import { recordAttendanceSchema, updateAttendanceSchema, listAttendanceQuerySchema, attendanceReportQuerySchema } from './attendance.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const record = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(recordAttendanceSchema, req.body);
  const record = await attendanceService.recordAttendance(input, req.user!);
  res.status(201).json({ success: true, message: 'Attendance recorded', data: record });
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(listAttendanceQuerySchema, req.query);
  const result = await attendanceService.listAttendance(query, req.user!);
  res.status(200).json({ success: true, data: result });
});

export const get = asyncHandler(async (req: Request, res: Response) => {
  const record = await attendanceService.getAttendance(String(req.params.id), req.user!);
  res.status(200).json({ success: true, data: record });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(updateAttendanceSchema, req.body);
  const record = await attendanceService.updateAttendance(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'Attendance updated', data: record });
});

export const dailyReport = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(attendanceReportQuerySchema, req.query);
  const result = await attendanceService.getDailyReport(query, req.user!);
  res.status(200).json({ success: true, data: result });
});
