import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as materialsService from './materials.service';
import { createMaterialSchema, updateMaterialSchema, createTransactionSchema, listMaterialsQuerySchema } from './materials.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const listMaterials = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(listMaterialsQuerySchema, req.query);
  const result = await materialsService.listMaterials(query, req.user!);
  res.status(200).json({ success: true, data: result });
});

export const getMaterial = asyncHandler(async (req: Request, res: Response) => {
  const material = await materialsService.getMaterial(String(req.params.id), req.user!);
  res.status(200).json({ success: true, data: material });
});

export const createMaterial = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(createMaterialSchema, req.body);
  const material = await materialsService.createMaterial(input, req.user!);
  res.status(201).json({ success: true, message: 'Material created', data: material });
});

export const updateMaterial = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(updateMaterialSchema, req.body);
  const material = await materialsService.updateMaterial(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'Material updated', data: material });
});

export const deleteMaterial = asyncHandler(async (req: Request, res: Response) => {
  const result = await materialsService.deleteMaterial(String(req.params.id), req.user!);
  res.status(200).json({ success: true, message: result.message });
});

export const recordTransaction = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(createTransactionSchema, req.body);
  const result = await materialsService.recordTransaction(String(req.params.id), input, req.user!);
  res.status(201).json({ success: true, message: 'Transaction recorded', data: result });
});

export const listTransactions = asyncHandler(async (req: Request, res: Response) => {
  const transactions = await materialsService.listTransactions(String(req.params.id), req.user!);
  res.status(200).json({ success: true, data: transactions });
});

export const getLowStock = asyncHandler(async (req: Request, res: Response) => {
  const materials = await materialsService.getLowStock(req.user!);
  res.status(200).json({ success: true, data: materials });
});
