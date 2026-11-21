import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as payrollService from './payroll.service';
import { createPayrollSchema, updatePayrollSchema, listPayrollQuerySchema, generatePayrollSchema } from './payroll.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const listPayrolls = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(listPayrollQuerySchema, req.query);
  const result = await payrollService.listPayrolls(query, req.user!);
  res.status(200).json({ success: true, data: result });
});

export const getPayroll = asyncHandler(async (req: Request, res: Response) => {
  const payroll = await payrollService.getPayroll(String(req.params.id), req.user!);
  res.status(200).json({ success: true, data: payroll });
});

export const createPayroll = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(createPayrollSchema, req.body);
  const payroll = await payrollService.createPayroll(input, req.user!);
  res.status(201).json({ success: true, message: 'Payroll created', data: payroll });
});

export const generatePayroll = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(generatePayrollSchema, req.body);
  const payroll = await payrollService.generatePayroll(input, req.user!);
  res.status(201).json({ success: true, message: 'Payroll generated', data: payroll });
});

export const updatePayroll = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(updatePayrollSchema, req.body);
  const payroll = await payrollService.updatePayroll(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'Payroll updated', data: payroll });
});

export const getPayrollReport = asyncHandler(async (req: Request, res: Response) => {
  const report = await payrollService.getPayrollReport(String(req.params.id), req.user!);
  res.status(200).json({ success: true, data: report });
});
