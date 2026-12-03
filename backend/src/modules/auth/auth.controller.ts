import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as authService from './auth.service';
import {
  registerSchema,
  loginSchema,
  googleLoginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  changeEmailSchema,
} from './auth.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(registerSchema, req.body);
  const user = await authService.register(input, req.user!);
  res.status(201).json({ success: true, message: 'User created', data: user });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(loginSchema, req.body);
  const result = await authService.login(input.email, input.password);
  res.status(200).json({ success: true, message: 'Login successful', data: result });
});

export const googleLogin = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(googleLoginSchema, req.body);
  const result = await authService.googleLogin(input.idToken, {
    ipAddress: req.ip,
    userAgent: req.get('user-agent') ?? null,
  });
  res.status(200).json({ success: true, message: 'Login successful', data: result });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(refreshSchema, req.body);
  const token = input.refreshToken || req.cookies?.refreshToken;
  if (!token) throw new AppError(400, 'Refresh token required', 'MISSING_REFRESH_TOKEN');
  const result = await authService.refresh(token);
  res.status(200).json({ success: true, message: 'Token refreshed', data: result });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const token = req.body?.refreshToken || req.cookies?.refreshToken;
  await authService.logout(token);
  res.status(200).json({ success: true, message: 'Logged out' });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(forgotPasswordSchema, req.body);
  const result = await authService.forgotPassword(input.email);
  res.status(200).json({ success: true, message: result.message });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(resetPasswordSchema, req.body);
  const result = await authService.resetPassword(input.token, input.newPassword);
  res.status(200).json({ success: true, message: result.message });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(changePasswordSchema, req.body);
  const result = await authService.changePassword(req.user!.id, input.currentPassword, input.newPassword);
  res.status(200).json({ success: true, message: result.message });
});

export const changeEmail = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(changeEmailSchema, req.body);
  const result = await authService.changeEmail(req.user!.id, input.currentPassword, input.newEmail);
  res.status(200).json({ success: true, message: result.message, data: { email: result.email } });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  res.status(200).json({ success: true, data: req.user });
});
