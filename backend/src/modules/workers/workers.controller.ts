import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as workersService from './workers.service';
import {
  createWorkerSchema,
  updateWorkerSchema,
  listWorkersQuerySchema,
  changeEmploymentStatusSchema,
  assignWorkerSiteSchema,
} from './workers.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const listWorkers = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(listWorkersQuerySchema, req.query);
  const result = await workersService.listWorkers(query, req.user!);
  res.status(200).json({ success: true, data: result });
});

export const getWorker = asyncHandler(async (req: Request, res: Response) => {
  const worker = await workersService.getWorker(String(req.params.id), req.user!);
  res.status(200).json({ success: true, data: worker });
});

export const createWorker = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(createWorkerSchema, req.body);
  const worker = await workersService.createWorker(input, req.user!);
  res.status(201).json({ success: true, message: 'Worker created', data: worker });
});

export const updateWorker = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(updateWorkerSchema, req.body);
  const worker = await workersService.updateWorker(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'Worker updated', data: worker });
});

export const changeStatus = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(changeEmploymentStatusSchema, req.body);
  const worker = await workersService.changeEmploymentStatus(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'Status updated', data: worker });
});

export const deleteWorker = asyncHandler(async (req: Request, res: Response) => {
  const result = await workersService.deleteWorker(String(req.params.id), req.user!);
  res.status(200).json({ success: true, message: result.message });
});

export const assignSite = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(assignWorkerSiteSchema, req.body);
  const worker = await workersService.assignSite(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'Site assigned', data: worker });
});
