import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as sitesService from './sites.service';
import {
  createSiteSchema,
  updateSiteSchema,
  listSitesQuerySchema,
  assignSiteManagerSchema,
  createSiteIssueSchema,
  updateSiteIssueSchema,
} from './sites.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const listSites = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(listSitesQuerySchema, req.query);
  const result = await sitesService.listSites(query, req.user!);
  res.status(200).json({ success: true, data: result });
});

export const getSite = asyncHandler(async (req: Request, res: Response) => {
  const site = await sitesService.getSite(String(req.params.id), req.user!);
  res.status(200).json({ success: true, data: site });
});

export const createSite = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(createSiteSchema, req.body);
  const site = await sitesService.createSite(input, req.user!);
  res.status(201).json({ success: true, message: 'Site created', data: site });
});

export const updateSite = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(updateSiteSchema, req.body);
  const site = await sitesService.updateSite(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'Site updated', data: site });
});

export const deleteSite = asyncHandler(async (req: Request, res: Response) => {
  const result = await sitesService.deleteSite(String(req.params.id), req.user!);
  res.status(200).json({ success: true, message: result.message });
});

export const assignManager = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(assignSiteManagerSchema, req.body);
  const assignment = await sitesService.assignManager(String(req.params.id), input.userId, req.user!);
  res.status(201).json({ success: true, message: 'Manager assigned', data: assignment });
});

export const removeManager = asyncHandler(async (req: Request, res: Response) => {
  const result = await sitesService.removeManager(String(req.params.id), String(req.params.userId), req.user!);
  res.status(200).json({ success: true, message: result.message });
});

export const listAssignments = asyncHandler(async (req: Request, res: Response) => {
  const assignments = await sitesService.listAssignments(String(req.params.id));
  res.status(200).json({ success: true, data: assignments });
});

export const reportIssue = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(createSiteIssueSchema, req.body);
  const issue = await sitesService.reportIssue(String(req.params.id), input, req.user!);
  res.status(201).json({ success: true, message: 'Issue reported', data: issue });
});

export const listIssues = asyncHandler(async (req: Request, res: Response) => {
  const issues = await sitesService.listIssues(String(req.params.id), req.user!);
  res.status(200).json({ success: true, data: issues });
});

export const updateIssue = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(updateSiteIssueSchema, req.body);
  const issue = await sitesService.updateIssue(String(req.params.issueId), input, req.user!);
  res.status(200).json({ success: true, message: 'Issue updated', data: issue });
});
