const request = require('supertest');
const app = require('../app');
const { setupDB, teardownDB, clearDB } = require('./setup');

beforeAll(async () => await setupDB());
afterAll(async () => await teardownDB());
beforeEach(async () => await clearDB());

let token;

beforeEach(async () => {
  const reg = await request(app).post('/api/auth/register').send({
    fullName: 'Interview User', email: 'int@test.com', password: 'Password123', confirmPassword: 'Password123',
  });
  token = reg.body.token;
});

const future = (days) => new Date(Date.now() + days * 86400000).toISOString();
const ivPayload = { companyName: 'CloudNine', jobTitle: 'Backend Engineer', interviewDate: future(3), interviewTime: '10:30', interviewMode: 'Online' };

describe('Interviews API', () => {
  test('TC-43: schedule interview (201)', async () => {
    const res = await request(app).post('/api/interviews').set('Authorization', `Bearer ${token}`).send(ivPayload);
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('Scheduled');
  });

  test('TC-44: past-date interview rejected (400)', async () => {
    const res = await request(app).post('/api/interviews').set('Authorization', `Bearer ${token}`)
      .send({ ...ivPayload, interviewDate: '2020-01-01' });
    expect(res.status).toBe(400);
  });

  test('TC-45: invalid time format rejected (400)', async () => {
    const res = await request(app).post('/api/interviews').set('Authorization', `Bearer ${token}`)
      .send({ ...ivPayload, interviewTime: '25:99' });
    expect(res.status).toBe(400);
  });

  test('TC-46: list upcoming interviews only', async () => {
    await request(app).post('/api/interviews').set('Authorization', `Bearer ${token}`).send(ivPayload);
    await request(app).post('/api/interviews').set('Authorization', `Bearer ${token}`).send({ ...ivPayload, companyName: 'Past Co', interviewDate: future(-2) }).expect(400);
    const res = await request(app).get('/api/interviews?upcoming=true').set('Authorization', `Bearer ${token}`);
    expect(res.body.data).toHaveLength(1);
  });

  test('TC-47: mark interview completed (200)', async () => {
    const created = await request(app).post('/api/interviews').set('Authorization', `Bearer ${token}`).send(ivPayload);
    const res = await request(app).put(`/api/interviews/${created.body.data._id}`).set('Authorization', `Bearer ${token}`).send({ status: 'Completed' });
    expect(res.body.data.status).toBe('Completed');
  });

  test('TC-48: cancel interview (200)', async () => {
    const created = await request(app).post('/api/interviews').set('Authorization', `Bearer ${token}`).send(ivPayload);
    const res = await request(app).put(`/api/interviews/${created.body.data._id}`).set('Authorization', `Bearer ${token}`).send({ status: 'Cancelled' });
    expect(res.body.data.status).toBe('Cancelled');
  });

  test('TC-49: delete interview (200)', async () => {
    const created = await request(app).post('/api/interviews').set('Authorization', `Bearer ${token}`).send(ivPayload);
    const res = await request(app).delete(`/api/interviews/${created.body.data._id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  test('TC-50: interview validation missing fields (400)', async () => {
    const res = await request(app).post('/api/interviews').set('Authorization', `Bearer ${token}`).send({ companyName: 'X' });
    expect(res.status).toBe(400);
  });
});
