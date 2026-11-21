import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as rolesService from './roles.service';
import { grantPermissionSchema } from './roles.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const listRoles = asyncHandler(async (_req: Request, res: Response) => {
  const roles = await rolesService.listRoles();
  res.status(200).json({ success: true, data: roles });
});

export const getRole = asyncHandler(async (req: Request, res: Response) => {
  const role = await rolesService.getRole(String(req.params.id));
  res.status(200).json({ success: true, data: role });
});

export const listPermissions = asyncHandler(async (_req: Request, res: Response) => {
  const permissions = await rolesService.listPermissions();
  res.status(200).json({ success: true, data: permissions });
});

export const getUserPermissions = asyncHandler(async (req: Request, res: Response) => {
  const grants = await rolesService.getUserPermissions(String(req.params.userId));
  res.status(200).json({ success: true, data: grants });
});

export const grantPermission = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(grantPermissionSchema, req.body);
  const grant = await rolesService.grantPermission(String(req.params.userId), input.permissionId, req.user!.id);
  res.status(201).json({ success: true, message: 'Permission granted', data: grant });
});

export const revokePermission = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(grantPermissionSchema, req.body);
  const grant = await rolesService.revokePermission(String(req.params.userId), input.permissionId, req.user!.id);
  res.status(200).json({ success: true, message: 'Permission revoked', data: grant });
});
