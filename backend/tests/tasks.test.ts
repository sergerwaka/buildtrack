import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { resetDb } from './setup';

describe('Tasks', () => {
  let token: string;
  let siteId: string;
  let workerId: string;
  let taskId: string;

  beforeAll(async () => {
    await resetDb();
    const login = await request(app).post('/api/v1/auth/login').send({ email: 'superadmin@buildtrack.local', password: 'change-this-password' });
    token = login.body.data.accessToken;
    const proj = await request(app).post('/api/v1/projects').set('Authorization', `Bearer ${token}`).send({ name: 'P1', code: 'P1' });
    const site = await request(app).post('/api/v1/sites').set('Authorization', `Bearer ${token}`).send({ name: 'S1', code: 'S1', address: 'Addr', projectId: proj.body.data.id });
    siteId = site.body.data.id;
    const w = await request(app).post('/api/v1/workers').set('Authorization', `Bearer ${token}`).send({ employeeCode: 'E1', firstName: 'J', lastName: 'D', jobTitle: 'Mason', paymentRate: 50, overtimeRate: 75, siteId });
    workerId = w.body.data.id;
  });

  it('creates a task with assignees', async () => {
    const res = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Pour concrete', priority: 'HIGH', dueDate: '2026-05-10', siteId, assigneeIds: [workerId] });
    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('Pour concrete');
    taskId = res.body.data.id;
  });

  it('lists tasks', async () => {
    const res = await request(app).get(`/api/v1/tasks?siteId=${siteId}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThan(0);
  });

  it('updates task status and progress', async () => {
    const res = await request(app)
      .patch(`/api/v1/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'IN_PROGRESS', progress: 40 });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('IN_PROGRESS');
    expect(res.body.data.progress).toBe(40);
  });

  it('completes a task', async () => {
    const res = await request(app)
      .patch(`/api/v1/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'COMPLETED', progress: 100 });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('COMPLETED');
    expect(res.body.data.completedAt).toBeTruthy();
  });

  it('assigns an additional worker', async () => {
    const w2 = await request(app).post('/api/v1/workers').set('Authorization', `Bearer ${token}`).send({ employeeCode: 'E2', firstName: 'K', lastName: 'L', jobTitle: 'Helper', paymentRate: 30, overtimeRate: 45, siteId });
    const res = await request(app)
      .post(`/api/v1/tasks/${taskId}/assign`)
      .set('Authorization', `Bearer ${token}`)
      .send({ workerId: w2.body.data.id });
    expect(res.status).toBe(201);
  });
});
