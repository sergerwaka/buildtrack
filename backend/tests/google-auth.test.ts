import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Google token verification is the only thing mocked here.
 * Everything else (account matching, status checks, RBAC, sessions) runs for real
 * against the database and the real Express app.
 */
const { verifyGoogleIdToken } = vi.hoisted(() => ({ verifyGoogleIdToken: vi.fn() }));

vi.mock('../src/utils/google', () => ({
  verifyGoogleIdToken,
  isGoogleConfigured: () => true,
}));

import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../src/app';
import { prisma, resetDb } from './setup';
import { AppError } from '../src/utils/AppError';

type RoleName = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER';

async function makeUser(
  email: string,
  roleName: RoleName,
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING_ACTIVATION' = 'ACTIVE',
) {
  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) throw new Error(`role ${roleName} missing`);
  return prisma.user.create({
    data: {
      email,
      passwordHash: await bcrypt.hash('irrelevant-password', 4),
      firstName: 'Test',
      lastName: 'User',
      status,
      roleId: role.id,
      passwordChangedAt: new Date(),
    },
  });
}

function googleProfile(overrides: {
  sub?: string;
  email: string;
  emailVerified?: boolean;
}) {
  return {
    sub: overrides.sub ?? `google-${overrides.email}`,
    email: overrides.email.toLowerCase(),
    emailVerified: overrides.emailVerified ?? true,
    name: 'Test User',
    picture: 'https://example.com/avatar.png',
  };
}

async function signInWithGoogle(profile: {
  sub?: string;
  email: string;
  emailVerified?: boolean;
}) {
  verifyGoogleIdToken.mockResolvedValueOnce(googleProfile(profile));
  return request(app).post('/api/v1/auth/google').send({ idToken: 'fake-but-verified-id-token' });
}

beforeAll(async () => {
  await resetDb();
});

beforeEach(async () => {
  verifyGoogleIdToken.mockReset();
  await resetDb();
});

describe('Google Sign-In', () => {
  it('signs in an existing SUPER_ADMIN without changing role or permissions', async () => {
    const permsBefore = await prisma.userPermission.count();

    const res = await signInWithGoogle({ email: 'superadmin@buildtrack.local', sub: 'google-super' });

    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe('SUPER_ADMIN');
    expect(res.body.data.accessToken).toBeTruthy();

    const identity = await prisma.googleIdentity.findUnique({
      where: { googleId: 'google-super' },
      include: { user: { include: { role: true } } },
    });
    expect(identity).not.toBeNull();
    expect(identity!.user.email).toBe('superadmin@buildtrack.local');
    expect(identity!.user.role.name).toBe('SUPER_ADMIN');

    const permsAfter = await prisma.userPermission.count();
    expect(permsAfter).toBe(permsBefore);
  });

  it('signs in an existing ADMIN and MANAGER with their own roles', async () => {
    const admin = await makeUser('admin@test.com', 'ADMIN');
    const manager = await makeUser('manager@test.com', 'MANAGER');

    const adminRes = await signInWithGoogle({ email: 'admin@test.com', sub: 'google-admin' });
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.data.user.role).toBe('ADMIN');

    const managerRes = await signInWithGoogle({ email: 'manager@test.com', sub: 'google-manager' });
    expect(managerRes.status).toBe(200);
    expect(managerRes.body.data.user.role).toBe('MANAGER');

    // The database roles are untouched.
    const adminDb = await prisma.user.findUnique({ where: { id: admin.id }, include: { role: true } });
    const managerDb = await prisma.user.findUnique({ where: { id: manager.id }, include: { role: true } });
    expect(adminDb!.role.name).toBe('ADMIN');
    expect(managerDb!.role.name).toBe('MANAGER');
  });

  it('refuses pending, suspended and inactive accounts and never reactivates them', async () => {
    const pending = await makeUser('pending@test.com', 'MANAGER', 'PENDING_ACTIVATION');
    const suspended = await makeUser('suspended@test.com', 'MANAGER', 'SUSPENDED');
    const inactive = await makeUser('inactive@test.com', 'MANAGER', 'INACTIVE');

    const pendingRes = await signInWithGoogle({ email: 'pending@test.com' });
    expect(pendingRes.status).toBe(403);
    expect(pendingRes.body.code).toBe('ACCOUNT_PENDING');

    const suspendedRes = await signInWithGoogle({ email: 'suspended@test.com' });
    expect(suspendedRes.status).toBe(403);
    expect(suspendedRes.body.code).toBe('ACCOUNT_SUSPENDED');

    const inactiveRes = await signInWithGoogle({ email: 'inactive@test.com' });
    expect(inactiveRes.status).toBe(403);
    expect(inactiveRes.body.code).toBe('ACCOUNT_INACTIVE');

    const statuses = await prisma.user.findMany({
      where: { id: { in: [pending.id, suspended.id, inactive.id] } },
      select: { status: true },
    });
    expect(statuses.map((s) => s.status).sort()).toEqual(['INACTIVE', 'PENDING_ACTIVATION', 'SUSPENDED']);

    // No identities were created for refused accounts.
    expect(await prisma.googleIdentity.count()).toBe(0);
  });

  it('refuses an unknown Google account instead of self-registering', async () => {
    const before = await prisma.user.count();

    const res = await signInWithGoogle({ email: 'stranger@test.com', sub: 'google-stranger' });

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('GOOGLE_ACCOUNT_NOT_REGISTERED');
    expect(await prisma.user.count()).toBe(before);
    expect(await prisma.googleIdentity.count()).toBe(0);
  });

  it('reuses the same link on repeated sign-ins', async () => {
    await makeUser('repeat@test.com', 'MANAGER');

    const first = await signInWithGoogle({ email: 'repeat@test.com', sub: 'google-repeat' });
    const second = await signInWithGoogle({ email: 'repeat@test.com', sub: 'google-repeat' });

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(await prisma.googleIdentity.count()).toBe(1);
    expect(await prisma.refreshToken.count()).toBe(2);
  });

  it('rejects an invalid or expired Google token', async () => {
    verifyGoogleIdToken.mockRejectedValueOnce(
      new AppError(401, 'Invalid or expired Google token', 'INVALID_GOOGLE_TOKEN'),
    );

    const res = await request(app).post('/api/v1/auth/google').send({ idToken: 'tampered-token-value-here' });

    expect(res.status).toBe(401);
    expect(res.body.code).toBe('INVALID_GOOGLE_TOKEN');
  });

  it('refuses a Google email that Google has not verified', async () => {
    await makeUser('unverified@test.com', 'MANAGER');

    const res = await signInWithGoogle({ email: 'unverified@test.com', emailVerified: false });

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('GOOGLE_EMAIL_UNVERIFIED');
    expect(await prisma.googleIdentity.count()).toBe(0);
  });

  it('refuses to link a second Google identity to the same account', async () => {
    const user = await makeUser('conflict@test.com', 'MANAGER');
    await prisma.googleIdentity.create({
      data: { googleId: 'google-original', userId: user.id, email: 'conflict@test.com' },
    });

    const res = await signInWithGoogle({ email: 'conflict@test.com', sub: 'google-second' });

    expect(res.status).toBe(409);
    expect(res.body.code).toBe('GOOGLE_IDENTITY_CONFLICT');
    expect(await prisma.googleIdentity.count()).toBe(1);
  });

  it('issues a normal session that the existing RBAC middleware enforces', async () => {
    await makeUser('rbac-manager@test.com', 'MANAGER');

    const login = await signInWithGoogle({ email: 'rbac-manager@test.com', sub: 'google-rbac' });
    expect(login.status).toBe(200);

    const { accessToken, refreshToken } = login.body.data;

    // Authenticated route works.
    const me = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${accessToken}`);
    expect(me.status).toBe(200);

    // Admin-only route is still blocked for MANAGER.
    const users = await request(app).get('/api/v1/users').set('Authorization', `Bearer ${accessToken}`);
    expect(users.status).toBe(403);
    expect(users.body.code).toBe('FORBIDDEN_ROLE');

    // Logout revokes the refresh token.
    const logout = await request(app).post('/api/v1/auth/logout').send({ refreshToken });
    expect(logout.status).toBe(200);

    const refreshed = await request(app).post('/api/v1/auth/refresh').send({ refreshToken });
    expect(refreshed.status).toBe(401);
  });
});
