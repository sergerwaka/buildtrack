import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { resetDb } from './setup';

describe('Workers', () => {
  let token: string;
  let siteId: string;
  let workerId: string;

  beforeAll(async () => {
    await resetDb();
    const login = await request(app).post('/api/v1/auth/login').send({ email: 'superadmin@buildtrack.local', password: 'change-this-password' });
    token = login.body.data.accessToken;

    const proj = await request(app).post('/api/v1/projects').set('Authorization', `Bearer ${token}`).send({ name: 'P1', code: 'P1' });
    const site = await request(app).post('/api/v1/sites').set('Authorization', `Bearer ${token}`).send({ name: 'S1', code: 'S1', address: 'Addr', projectId: proj.body.data.id });
    siteId = site.body.data.id;
  });

  it('registers a worker', async () => {
    const res = await request(app)
      .post('/api/v1/workers')
      .set('Authorization', `Bearer ${token}`)
      .send({ employeeCode: 'EMP-001', firstName: 'John', lastName: 'Doe', jobTitle: 'Mason', paymentRate: 50, overtimeRate: 75, siteId });
    expect(res.status).toBe(201);
    expect(res.body.data.employeeCode).toBe('EMP-001');
    workerId = res.body.data.id;
  });

  it('rejects duplicate employee code', async () => {
    const res = await request(app)
      .post('/api/v1/workers')
      .set('Authorization', `Bearer ${token}`)
      .send({ employeeCode: 'EMP-001', firstName: 'Jane', lastName: 'Doe', jobTitle: 'Mason', paymentRate: 50, overtimeRate: 75 });
    expect(res.status).toBe(409);
  });

  it('lists workers', async () => {
    const res = await request(app).get('/api/v1/workers').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThan(0);
  });

  it('gets worker profile with history', async () => {
    const res = await request(app).get(`/api/v1/workers/${workerId}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.history).toBeDefined();
  });

  it('updates a worker', async () => {
    const res = await request(app)
      .patch(`/api/v1/workers/${workerId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ jobTitle: 'Senior Mason', paymentRate: 60 });
    expect(res.status).toBe(200);
    expect(res.body.data.jobTitle).toBe('Senior Mason');
  });

  it('terminates a worker', async () => {
    const res = await request(app)
      .patch(`/api/v1/workers/${workerId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'TERMINATED' });
    expect(res.status).toBe(200);
    expect(res.body.data.employmentStatus).toBe('TERMINATED');
  });
});
