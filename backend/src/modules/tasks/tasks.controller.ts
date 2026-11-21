import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as tasksService from './tasks.service';
import { createTaskSchema, updateTaskSchema, listTasksQuerySchema, assignTaskSchema } from './tasks.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const listTasks = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(listTasksQuerySchema, req.query);
  const result = await tasksService.listTasks(query, req.user!);
  res.status(200).json({ success: true, data: result });
});

export const getTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await tasksService.getTask(String(req.params.id), req.user!);
  res.status(200).json({ success: true, data: task });
});

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(createTaskSchema, req.body);
  const task = await tasksService.createTask(input, req.user!);
  res.status(201).json({ success: true, message: 'Task created', data: task });
});

export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(updateTaskSchema, req.body);
  const task = await tasksService.updateTask(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'Task updated', data: task });
});

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  const result = await tasksService.deleteTask(String(req.params.id), req.user!);
  res.status(200).json({ success: true, message: result.message });
});

export const assignWorker = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(assignTaskSchema, req.body);
  const assignment = await tasksService.assignWorker(String(req.params.id), input, req.user!);
  res.status(201).json({ success: true, message: 'Worker assigned', data: assignment });
});

export const unassignWorker = asyncHandler(async (req: Request, res: Response) => {
  const result = await tasksService.unassignWorker(String(req.params.id), String(req.params.workerId), req.user!);
  res.status(200).json({ success: true, message: result.message });
});
