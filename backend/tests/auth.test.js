const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { setupDB, teardownDB, clearDB } = require('./setup');

beforeAll(async () => await setupDB());
afterAll(async () => await teardownDB());
beforeEach(async () => await clearDB());

const studentPayload = {
  fullName: 'Test Student',
  email: 'student@test.com',
  password: 'Password123',
  confirmPassword: 'Password123',
  collegeName: 'Test College',
  department: 'CSE',
  graduationYear: 2026,
};

describe('Auth API', () => {
  test('TC-01: student registration succeeds (201)', async () => {
    const res = await request(app).post('/api/auth/register').send(studentPayload);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('student');
    expect(res.body.user.password).toBeUndefined();
  });

  test('TC-02: student login succeeds (200)', async () => {
    await request(app).post('/api/auth/register').send(studentPayload);
    const res = await request(app).post('/api/auth/login').send({ email: studentPayload.email, password: studentPayload.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(studentPayload.email);
  });

  test('TC-03: invalid credentials rejected (401)', async () => {
    await request(app).post('/api/auth/register').send(studentPayload);
    const res = await request(app).post('/api/auth/login').send({ email: studentPayload.email, password: 'WrongPass123' });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('TC-04: duplicate email prevented (409)', async () => {
    await request(app).post('/api/auth/register').send(studentPayload);
    const res = await request(app).post('/api/auth/register').send(studentPayload);
    expect(res.status).toBe(409);
  });

  test('TC-05: registration with invalid input rejected (400)', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...studentPayload, email: 'not-an-email', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('TC-06: password mismatch rejected (400)', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...studentPayload, confirmPassword: 'Different123' });
    expect(res.status).toBe(400);
  });

  test('TC-07: public users cannot register as admin (role forced to student)', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...studentPayload, role: 'admin' });
    expect(res.body.user.role).toBe('student');
  });

  test('TC-08: GET /api/auth/me returns current user with valid token', async () => {
    const reg = await request(app).post('/api/auth/register').send(studentPayload);
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${reg.body.token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(studentPayload.email);
  });

  test('TC-09: protected route blocked without token (401)', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('TC-10: protected route blocked with invalid token (401)', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer invalid.token.here');
    expect(res.status).toBe(401);
  });

  test('TC-11: admin login works when admin exists in DB', async () => {
    await User.create({ fullName: 'Admin', email: 'admin@test.com', password: 'AdminPass123', role: 'admin' });
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'AdminPass123' });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('admin');
  });
});
