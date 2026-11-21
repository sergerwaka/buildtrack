import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as equipmentService from './equipment.service';
import { createEquipmentSchema, updateEquipmentSchema, assignEquipmentSchema, listEquipmentQuerySchema } from './equipment.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const listEquipment = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(listEquipmentQuerySchema, req.query);
  const result = await equipmentService.listEquipment(query, req.user!);
  res.status(200).json({ success: true, data: result });
});

export const getEquipment = asyncHandler(async (req: Request, res: Response) => {
  const eq = await equipmentService.getEquipment(String(req.params.id), req.user!);
  res.status(200).json({ success: true, data: eq });
});

export const createEquipment = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(createEquipmentSchema, req.body);
  const eq = await equipmentService.createEquipment(input, req.user!);
  res.status(201).json({ success: true, message: 'Equipment created', data: eq });
});

export const updateEquipment = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(updateEquipmentSchema, req.body);
  const eq = await equipmentService.updateEquipment(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'Equipment updated', data: eq });
});

export const deleteEquipment = asyncHandler(async (req: Request, res: Response) => {
  const result = await equipmentService.deleteEquipment(String(req.params.id), req.user!);
  res.status(200).json({ success: true, message: result.message });
});

export const assignEquipment = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(assignEquipmentSchema, req.body);
  const assignment = await equipmentService.assignEquipment(String(req.params.id), input, req.user!);
  res.status(201).json({ success: true, message: 'Equipment assigned', data: assignment });
});

export const listAssignments = asyncHandler(async (req: Request, res: Response) => {
  const assignments = await equipmentService.listAssignments(String(req.params.id));
  res.status(200).json({ success: true, data: assignments });
});
