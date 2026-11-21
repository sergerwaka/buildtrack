import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as auditLogsService from './audit-logs.service';
import { listAuditLogsQuerySchema } from './audit-logs.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const listAuditLogs = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(listAuditLogsQuerySchema, req.query);
  const result = await auditLogsService.listAuditLogs(query);
  res.status(200).json({ success: true, data: result });
});

export const getAuditLog = asyncHandler(async (req: Request, res: Response) => {
  const log = await auditLogsService.getAuditLog(String(req.params.id));
  res.status(200).json({ success: true, data: log });
});
