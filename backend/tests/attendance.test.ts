import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { resetDb } from './setup';

describe('Attendance', () => {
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
    const w = await request(app).post('/api/v1/workers').set('Authorization', `Bearer ${token}`).send({ employeeCode: 'E1', firstName: 'J', lastName: 'D', jobTitle: 'Mason', paymentRate: 50, overtimeRate: 75, siteId });
    workerId = w.body.data.id;
  });

  it('records attendance', async () => {
    const res = await request(app)
      .post('/api/v1/attendance')
      .set('Authorization', `Bearer ${token}`)
      .send({ workerId, siteId, date: '2026-05-01', status: 'PRESENT', checkInTime: '2026-05-01T08:00:00Z', checkOutTime: '2026-05-01T17:30:00Z' });
    expect(res.status).toBe(201);
    expect(Number(res.body.data.workingHours)).toBe(9.5);
    expect(Number(res.body.data.overtimeHours)).toBe(1.5);
  });

  it('upserts on same worker/date', async () => {
    const res = await request(app)
      .post('/api/v1/attendance')
      .set('Authorization', `Bearer ${token}`)
      .send({ workerId, siteId, date: '2026-05-01', status: 'LATE', checkInTime: '2026-05-01T09:00:00Z', checkOutTime: '2026-05-01T17:00:00Z' });
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('LATE');
  });

  it('lists attendance', async () => {
    const res = await request(app).get(`/api/v1/attendance?siteId=${siteId}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThan(0);
  });

  it('returns daily report', async () => {
    const res = await request(app).get(`/api/v1/attendance/report?siteId=${siteId}&date=2026-05-01`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.summary.present + res.body.data.summary.late).toBe(1);
  });
});
