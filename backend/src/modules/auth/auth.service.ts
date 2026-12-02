import crypto from 'crypto';
import { prisma } from '../../config/prisma';
import { hashPassword, comparePassword } from '../../utils/password';
import { hashToken } from '../../utils/token';
import {
  signAccessToken,
  signRefreshToken,
  signResetToken,
  verifyRefreshToken,
  verifyResetToken,
} from '../../utils/jwt';
import { AppError } from '../../utils/AppError';
import { logAudit } from '../../utils/audit';
import { sendMail, buildResetPasswordUrl } from '../../utils/email';
import type { RegisterInput } from './auth.validator';

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function sanitizeUser(user: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  status: string;
  role: { name: string };
  createdAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    status: user.status,
    role: user.role.name,
    createdAt: user.createdAt,
  };
}

export async function register(input: RegisterInput, creator: { id: string; role: { name: string } }) {
  if (input.role === 'ADMIN' && creator.role.name !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Only super admins can create admins', 'FORBIDDEN');
  }
  if (input.role === 'MANAGER' && !['SUPER_ADMIN', 'ADMIN'].includes(creator.role.name)) {
    throw new AppError(403, 'Insufficient permissions to create managers', 'FORBIDDEN');
  }

  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(409, 'Email already registered', 'EMAIL_EXISTS');
  }

  const role = await prisma.role.findUnique({ where: { name: input.role } });
  if (!role) {
    throw new AppError(400, 'Invalid role', 'INVALID_ROLE');
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      status: 'ACTIVE',
      roleId: role.id,
      passwordChangedAt: new Date(),
    },
    include: { role: true },
  });

  return sanitizeUser(user);
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { role: true },
  });

  if (!user || user.deletedAt) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }
  if (user.status !== 'ACTIVE') {
    throw new AppError(403, 'Account is not active', 'ACCOUNT_INACTIVE');
  }

  const ok = await comparePassword(password, user.passwordHash);
  if (!ok) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const accessToken = signAccessToken(user);
  const jti = crypto.randomUUID();
  const refreshToken = signRefreshToken(user.id, jti);

  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(refreshToken),
      userId: user.id,
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    },
  });

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
}

export async function refresh(refreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError(401, 'Invalid refresh token', 'INVALID_REFRESH_TOKEN');
  }
  if (payload.type !== 'refresh') {
    throw new AppError(401, 'Invalid token type', 'INVALID_REFRESH_TOKEN');
  }

  const tokenHash = hashToken(refreshToken);
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } });

  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    throw new AppError(401, 'Refresh token expired or revoked', 'REFRESH_TOKEN_INVALID');
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: { role: true },
  });
  if (!user || user.deletedAt || user.status !== 'ACTIVE') {
    throw new AppError(401, 'User not found or inactive', 'USER_INVALID');
  }

  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });

  const jti = crypto.randomUUID();
  const newRefreshToken = signRefreshToken(user.id, jti);
  const newAccessToken = signAccessToken(user);

  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(newRefreshToken),
      userId: user.id,
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    },
  });

  return {
    user: sanitizeUser(user),
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}

export async function logout(refreshToken: string | undefined) {
  if (!refreshToken) return;
  const tokenHash = hashToken(refreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function forgotPassword(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.deletedAt || user.status !== 'ACTIVE') {
    return { message: 'If the email exists, a reset link has been sent.' };
  }

  const resetToken = signResetToken(user.id, user.passwordChangedAt);
  const resetUrl = buildResetPasswordUrl(resetToken);

  // Send reset email (non-fatal — flow continues even if email fails).
  try {
    await sendMail({
      to: user.email,
      subject: 'Reset your BuildTrack password',
      text: `Hi ${user.firstName},\n\nYou requested a password reset for your BuildTrack account.\n\nClick the link below to set a new password:\n${resetUrl}\n\nThis link expires in 15 minutes. If you didn't request this, you can safely ignore this email.\n\n— The BuildTrack team`,
      html: `<div style="font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; color: #1f2937;">
        <h2 style="color: #1f2a44;">Reset your BuildTrack password</h2>
        <p>Hi ${user.firstName},</p>
        <p>You requested a password reset for your BuildTrack account.</p>
        <p>
          <a href="${resetUrl}" style="background:#f59e0b;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;display:inline-block;">Reset password</a>
        </p>
        <p style="font-size:12px;color:#6b7280;">This link expires in 15 minutes. If you didn't request this, you can safely ignore this email.</p>
        <p>— The BuildTrack team</p>
      </div>`,
    });
  } catch (emailErr) {
    console.error('[email] failed to send reset email:', emailErr);
  }

  return { message: 'If the email exists, a reset link has been sent.' };
}

export async function resetPassword(token: string, newPassword: string) {
  let payload;
  try {
    payload = verifyResetToken(token);
  } catch {
    throw new AppError(400, 'Invalid or expired reset token', 'INVALID_RESET_TOKEN');
  }
  if (payload.type !== 'reset') {
    throw new AppError(400, 'Invalid token type', 'INVALID_RESET_TOKEN');
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || user.deletedAt) {
    throw new AppError(400, 'Invalid reset token', 'INVALID_RESET_TOKEN');
  }

  const currentChanged = user.passwordChangedAt ? user.passwordChangedAt.toISOString() : null;
  if (currentChanged !== payload.pwdChangedAt) {
    throw new AppError(400, 'Reset token has been invalidated', 'RESET_TOKEN_STALE');
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      passwordChangedAt: new Date(),
    },
  });

  await prisma.refreshToken.updateMany({
    where: { userId: user.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  return { message: 'Password reset successfully.' };
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.deletedAt) {
    throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  }

  const ok = await comparePassword(currentPassword, user.passwordHash);
  if (!ok) {
    throw new AppError(400, 'Current password is incorrect', 'INVALID_CURRENT_PASSWORD');
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash, passwordChangedAt: new Date() },
  });

  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  return { message: 'Password changed successfully.' };
}

export async function changeEmail(userId: string, currentPassword: string, newEmail: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.deletedAt) {
    throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  }

  const ok = await comparePassword(currentPassword, user.passwordHash);
  if (!ok) {
    throw new AppError(400, 'Current password is incorrect', 'INVALID_CURRENT_PASSWORD');
  }

  if (newEmail === user.email) {
    return { message: 'Email is already your current email.', email: user.email };
  }

  const existing = await prisma.user.findUnique({ where: { email: newEmail } });
  if (existing) {
    throw new AppError(409, 'Email already in use', 'EMAIL_EXISTS');
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { email: newEmail },
  });

  await logAudit({
    userId,
    action: 'UPDATE',
    resource: 'User',
    resourceId: userId,
    details: { email: newEmail },
  });

  return { message: 'Email changed successfully.', email: updated.email };
}
