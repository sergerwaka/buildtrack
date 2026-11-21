import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { resetDb } from './setup';

describe('Projects', () => {
  let token: string;
  let projectId: string;

  beforeAll(async () => {
    await resetDb();
    const login = await request(app).post('/api/v1/auth/login').send({ email: 'superadmin@buildtrack.local', password: 'change-this-password' });
    token = login.body.data.accessToken;
  });

  it('creates a project', async () => {
    const res = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Tower A', code: 'PRJ-001', budget: 1000000 });
    expect(res.status).toBe(201);
    expect(res.body.data.code).toBe('PRJ-001');
    projectId = res.body.data.id;
  });

  it('rejects duplicate project code', async () => {
    const res = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Tower B', code: 'PRJ-001' });
    expect(res.status).toBe(409);
  });

  it('lists projects', async () => {
    const res = await request(app).get('/api/v1/projects').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThan(0);
  });

  it('gets a project by id', async () => {
    const res = await request(app).get(`/api/v1/projects/${projectId}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(projectId);
  });

  it('updates a project', async () => {
    const res = await request(app)
      .patch(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'IN_PROGRESS', progressPercent: 25 });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('IN_PROGRESS');
    expect(res.body.data.progressPercent).toBe(25);
  });

  it('deletes a project (soft)', async () => {
    const res = await request(app).delete(`/api/v1/projects/${projectId}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    const get = await request(app).get(`/api/v1/projects/${projectId}`).set('Authorization', `Bearer ${token}`);
    expect(get.status).toBe(404);
  });
});
