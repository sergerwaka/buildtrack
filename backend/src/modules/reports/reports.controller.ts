import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as reportsService from './reports.service';
import { reportQuerySchema, exportQuerySchema } from './reports.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const dashboard = asyncHandler(async (req: Request, res: Response) => {
  const data = await reportsService.getDashboard(req.user!);
  res.status(200).json({ success: true, data });
});

export const workers = asyncHandler(async (req: Request, res: Response) => {
  const data = await reportsService.getWorkersReport(req.user!);
  res.status(200).json({ success: true, data });
});

export const projects = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(reportQuerySchema, req.query);
  const data = await reportsService.getProjectsReport(query, req.user!);
  res.status(200).json({ success: true, data });
});

export const attendance = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(reportQuerySchema, req.query);
  const data = await reportsService.getAttendanceReport(query, req.user!);
  res.status(200).json({ success: true, data });
});

export const payroll = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(reportQuerySchema, req.query);
  const data = await reportsService.getPayrollReport(query, req.user!);
  res.status(200).json({ success: true, data });
});

export const equipment = asyncHandler(async (req: Request, res: Response) => {
  const data = await reportsService.getEquipmentReport(req.user!);
  res.status(200).json({ success: true, data });
});

export const materials = asyncHandler(async (req: Request, res: Response) => {
  const data = await reportsService.getMaterialsReport(req.user!);
  res.status(200).json({ success: true, data });
});

export const exportReport = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(exportQuerySchema, req.query);
  const buffer = await reportsService.exportReport(query, req.user!);
  const isPdf = query.format === 'pdf';
  const filename = `report-${query.report}-${Date.now()}.${isPdf ? 'pdf' : 'csv'}`;
  const mime = isPdf ? 'application/pdf' : 'text/csv; charset=utf-8';
  res.setHeader('Content-Type', mime);
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(buffer);
});
