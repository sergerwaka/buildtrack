import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { resetDb } from './setup';

describe('Payments', () => {
  let token: string;
  let workerId: string;

  beforeAll(async () => {
    await resetDb();
    const login = await request(app).post('/api/v1/auth/login').send({ email: 'superadmin@buildtrack.local', password: 'change-this-password' });
    token = login.body.data.accessToken;
    const proj = await request(app).post('/api/v1/projects').set('Authorization', `Bearer ${token}`).send({ name: 'P1', code: 'P1' });
    const site = await request(app).post('/api/v1/sites').set('Authorization', `Bearer ${token}`).send({ name: 'S1', code: 'S1', address: 'Addr', projectId: proj.body.data.id });
    const w = await request(app).post('/api/v1/workers').set('Authorization', `Bearer ${token}`).send({ employeeCode: 'E1', firstName: 'J', lastName: 'D', jobTitle: 'Mason', paymentRate: 50, overtimeRate: 75, siteId: site.body.data.id });
    workerId = w.body.data.id;
  });

  it('records a payment', async () => {
    const res = await request(app)
      .post('/api/v1/payments')
      .set('Authorization', `Bearer ${token}`)
      .send({ workerId, amount: 100, method: 'CASH' });
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('PENDING');
    expect(Number(res.body.data.amount)).toBe(100);
  });

  it('marks payment as paid', async () => {
    const list = await request(app).get(`/api/v1/payments?workerId=${workerId}`).set('Authorization', `Bearer ${token}`);
    const id = list.body.data.items[0].id;
    const res = await request(app)
      .patch(`/api/v1/payments/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'PAID', paidAt: '2026-05-15T10:00:00Z' });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('PAID');
  });

  it('returns payment summary', async () => {
    const res = await request(app).get('/api/v1/payments/summary').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.paid.count).toBe(1);
  });
});
