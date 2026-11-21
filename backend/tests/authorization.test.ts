import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { resetDb } from './setup';

beforeAll(async () => {
  await resetDb();
});

describe('Authorization', () => {
  let superToken: string;
  let managerToken: string;

  beforeAll(async () => {
    const login = await request(app).post('/api/v1/auth/login').send({ email: 'superadmin@buildtrack.local', password: 'change-this-password' });
    superToken = login.body.data.accessToken;
    await request(app).post('/api/v1/auth/register').set('Authorization', `Bearer ${superToken}`).send({ email: 'mgr@test.com', password: 'mgrpass123', firstName: 'M', lastName: 'G', role: 'MANAGER' });
    const mlogin = await request(app).post('/api/v1/auth/login').send({ email: 'mgr@test.com', password: 'mgrpass123' });
    managerToken = mlogin.body.data.accessToken;
  });

  it('denies unauthenticated access to protected routes', async () => {
    const res = await request(app).get('/api/v1/users');
    expect(res.status).toBe(401);
  });

  it('denies manager access to admin-only routes', async () => {
    const res = await request(app).get('/api/v1/users').set('Authorization', `Bearer ${managerToken}`);
    expect(res.status).toBe(403);
  });

  it('allows super admin access to roles', async () => {
    const res = await request(app).get('/api/v1/roles').set('Authorization', `Bearer ${superToken}`);
    expect(res.status).toBe(200);
  });

  it('denies manager access to roles', async () => {
    const res = await request(app).get('/api/v1/roles').set('Authorization', `Bearer ${managerToken}`);
    expect(res.status).toBe(403);
  });

  it('denies manager access to audit logs', async () => {
    const res = await request(app).get('/api/v1/audit-logs').set('Authorization', `Bearer ${managerToken}`);
    expect(res.status).toBe(403);
  });
});
