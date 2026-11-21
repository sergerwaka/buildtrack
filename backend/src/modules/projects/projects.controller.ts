import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as projectsService from './projects.service';
import { createProjectSchema, updateProjectSchema, listProjectsQuerySchema, assignManagerSchema } from './projects.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const listProjects = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(listProjectsQuerySchema, req.query);
  const result = await projectsService.listProjects(query, req.user!);
  res.status(200).json({ success: true, data: result });
});

export const getProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectsService.getProject(String(req.params.id));
  res.status(200).json({ success: true, data: project });
});

export const createProject = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(createProjectSchema, req.body);
  const project = await projectsService.createProject(input, req.user!);
  res.status(201).json({ success: true, message: 'Project created', data: project });
});

export const updateProject = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(updateProjectSchema, req.body);
  const project = await projectsService.updateProject(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'Project updated', data: project });
});

export const deleteProject = asyncHandler(async (req: Request, res: Response) => {
  const result = await projectsService.deleteProject(String(req.params.id), req.user!);
  res.status(200).json({ success: true, message: result.message });
});

export const assignManager = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(assignManagerSchema, req.body);
  const project = await projectsService.updateProject(String(req.params.id), { managerId: input.managerId }, req.user!);
  res.status(200).json({ success: true, message: 'Manager assigned', data: project });
});

export const uploadDocument = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw new AppError(400, 'No file uploaded', 'NO_FILE');
  const doc = await projectsService.addDocument(String(req.params.id), req.file, req.user!.id, req.body.siteId);
  res.status(201).json({ success: true, message: 'Document uploaded', data: doc });
});
