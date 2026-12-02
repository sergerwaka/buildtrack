import request from 'supertest';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { prisma, resetDb } from './setup';

let superToken: string;

beforeAll(async () => {
  await resetDb();
});

describe('Authentication', () => {
  it('logs in the seeded super admin', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'superadmin@buildtrack.local', password: 'change-this-password' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.refreshToken).toBeTruthy();
    superToken = res.body.data.accessToken;
  });

  it('rejects invalid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'superadmin@buildtrack.local', password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('INVALID_CREDENTIALS');
  });

  it('returns current user via /me', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${superToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('superadmin@buildtrack.local');
  });

  it('refreshes tokens', async () => {
    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'superadmin@buildtrack.local', password: 'change-this-password' });
    const refresh = login.body.data.refreshToken;
    const res = await request(app).post('/api/v1/auth/refresh').send({ refreshToken: refresh });
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.refreshToken).toBeTruthy();
    expect(res.body.data.refreshToken).not.toBe(refresh);
  });

  it('rejects unauthenticated /me', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });

  it('registers a new admin (super admin only)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ email: 'admin@test.com', password: 'adminpass123', firstName: 'A', lastName: 'B', role: 'ADMIN' });
    expect(res.status).toBe(201);
    expect(res.body.data.role).toBe('ADMIN');
  });

  it('forbids manager from registering users', async () => {
    // create manager first
    await request(app)
      .post('/api/v1/auth/register')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ email: 'mgr@test.com', password: 'mgrpass123', firstName: 'M', lastName: 'G', role: 'MANAGER' });
    const login = await request(app).post('/api/v1/auth/login').send({ email: 'mgr@test.com', password: 'mgrpass123' });
    const mgrToken = login.body.data.accessToken;
    const res = await request(app)
      .post('/api/v1/auth/register')
      .set('Authorization', `Bearer ${mgrToken}`)
      .send({ email: 'x@test.com', password: 'pass1234', firstName: 'X', lastName: 'Y', role: 'MANAGER' });
    expect(res.status).toBe(403);
  });

  it('changes password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ currentPassword: 'change-this-password', newPassword: 'newsuperpass' });
    expect(res.status).toBe(200);
    // login with new password
    const login = await request(app).post('/api/v1/auth/login').send({ email: 'superadmin@buildtrack.local', password: 'newsuperpass' });
    expect(login.status).toBe(200);
    superToken = login.body.data.accessToken;
  });

  it('forgot password returns success', async () => {
    const fp = await request(app).post('/api/v1/auth/forgot-password').send({ email: 'admin@test.com' });
    expect(fp.status).toBe(200);
    expect(fp.body.success).toBe(true);
  });

  it('reset password works with a valid token', async () => {
    // Create a user to test reset against
    await prisma.user.create({
      data: {
        email: 'reset@test.com',
        passwordHash: await (await import('bcryptjs')).hash('oldpass123', 12),
        firstName: 'Reset',
        lastName: 'User',
        status: 'ACTIVE',
        roleId: (await prisma.role.findUnique({ where: { name: 'MANAGER' } }))!.id,
        passwordChangedAt: new Date(),
      },
    });

    const { signResetToken } = await import('../src/utils/jwt');
    const user = await prisma.user.findUnique({ where: { email: 'reset@test.com' } });
    const token = signResetToken(user!.id, user!.passwordChangedAt);

    const rp = await request(app).post('/api/v1/auth/reset-password').send({ token, newPassword: 'resetpass123' });
    expect(rp.status).toBe(200);

    const login = await request(app).post('/api/v1/auth/login').send({ email: 'reset@test.com', password: 'resetpass123' });
    expect(login.status).toBe(200);
  });
});
