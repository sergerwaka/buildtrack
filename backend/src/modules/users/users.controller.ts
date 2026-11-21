import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as usersService from './users.service';
import {
  createUserSchema,
  updateUserSchema,
  changeRoleSchema,
  changeStatusSchema,
  listUsersQuerySchema,
} from './users.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(listUsersQuerySchema, req.query);
  const result = await usersService.listUsers(query);
  res.status(200).json({ success: true, data: result });
});

export const getUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await usersService.getUser(String(req.params.id));
  res.status(200).json({ success: true, data: user });
});

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(createUserSchema, req.body);
  const user = await usersService.createUser(input, req.user!);
  res.status(201).json({ success: true, message: 'User created', data: user });
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(updateUserSchema, req.body);
  const user = await usersService.updateUser(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'User updated', data: user });
});

export const changeRole = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(changeRoleSchema, req.body);
  const user = await usersService.changeRole(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'Role updated', data: user });
});

export const changeStatus = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(changeStatusSchema, req.body);
  const user = await usersService.changeStatus(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'Status updated', data: user });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const result = await usersService.deleteUser(String(req.params.id), req.user!);
  res.status(200).json({ success: true, message: result.message });
});
