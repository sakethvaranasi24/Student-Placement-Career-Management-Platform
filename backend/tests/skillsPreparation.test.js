const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { setupDB, teardownDB, clearDB } = require('./setup');

beforeAll(async () => await setupDB());
afterAll(async () => await teardownDB());
beforeEach(async () => await clearDB());

let token;
let adminToken;

beforeEach(async () => {
  const reg = await request(app).post('/api/auth/register').send({
    fullName: 'Skill User', email: 'skill@test.com', password: 'Password123', confirmPassword: 'Password123',
  });
  token = reg.body.token;

  const admin = await request(app).post('/api/auth/register').send({
    fullName: 'Preparation Admin', email: 'prep-admin@test.com', password: 'Password123', confirmPassword: 'Password123',
  });
  await User.findByIdAndUpdate(admin.body.user._id, { role: 'admin' });
  adminToken = admin.body.token;
});

describe('Skills API', () => {
  test('TC-33: add skill (201)', async () => {
    const res = await request(app).post('/api/skills').set('Authorization', `Bearer ${token}`)
      .send({ skillName: 'JavaScript', category: 'Programming Languages', proficiency: 'Intermediate', learningStatus: 'Learning' });
    expect(res.status).toBe(201);
    expect(res.body.data.skillName).toBe('JavaScript');
  });

  test('TC-34: invalid category rejected (400)', async () => {
    const res = await request(app).post('/api/skills').set('Authorization', `Bearer ${token}`)
      .send({ skillName: 'X', category: 'Bogus' });
    expect(res.status).toBe(400);
  });

  test('TC-35: update skill proficiency (200)', async () => {
    const created = await request(app).post('/api/skills').set('Authorization', `Bearer ${token}`)
      .send({ skillName: 'React', category: 'Web Development' });
    const res = await request(app).put(`/api/skills/${created.body.data._id}`).set('Authorization', `Bearer ${token}`)
      .send({ proficiency: 'Advanced', learningStatus: 'Completed' });
    expect(res.body.data.proficiency).toBe('Advanced');
  });

  test('TC-36: delete skill (200)', async () => {
    const created = await request(app).post('/api/skills').set('Authorization', `Bearer ${token}`)
      .send({ skillName: 'SQL', category: 'Database Management' });
    const res = await request(app).delete(`/api/skills/${created.body.data._id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  test('TC-37: duplicate skill for same user rejected (409)', async () => {
    await request(app).post('/api/skills').set('Authorization', `Bearer ${token}`).send({ skillName: 'Go', category: 'Programming Languages' });
    const res = await request(app).post('/api/skills').set('Authorization', `Bearer ${token}`).send({ skillName: 'Go', category: 'DSA' });
    expect(res.status).toBe(409);
  });
});

describe('Preparation API', () => {
  test('students cannot create, update or delete admin preparation questions', async () => {
    const deniedCreate = await request(app).post('/api/preparation').set('Authorization', `Bearer ${token}`)
      .send({ title: 'Student question', category: 'Technical' });
    expect(deniedCreate.status).toBe(403);

    const created = await request(app).post('/api/preparation').set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Admin question', category: 'Technical', description: 'Question details' });
    const deniedUpdate = await request(app).put(`/api/preparation/${created.body.data._id}`).set('Authorization', `Bearer ${token}`)
      .send({ title: 'Changed by student' });
    const deniedDelete = await request(app).delete(`/api/preparation/${created.body.data._id}`).set('Authorization', `Bearer ${token}`);
    expect(deniedUpdate.status).toBe(403);
    expect(deniedDelete.status).toBe(403);
  });

  test('admin-created questions are visible to students and require year/date for previous-year questions', async () => {
    const invalid = await request(app).post('/api/preparation').set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Array question', category: 'Previous Year Questions', description: 'Question details' });
    expect(invalid.status).toBe(400);

    const valid = await request(app).post('/api/preparation').set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Array question', category: 'Previous Year Questions', description: 'Question details', questionYear: 2024, questionDate: '2024-06-15' });
    expect(valid.status).toBe(201);
    expect(valid.body.data.questionYear).toBe(2024);
    expect(valid.body.data.questionDate).toBeTruthy();

    const visible = await request(app).get('/api/preparation').set('Authorization', `Bearer ${token}`);
    expect(visible.body.data.map((question) => question._id)).toContain(valid.body.data._id);
  });

  test('TC-38: create preparation task (201)', async () => {
    const res = await request(app).post('/api/preparation').set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Solve 50 DSA problems', category: 'DSA', description: 'Practice problem set', dueDate: new Date(Date.now() + 7 * 86400000).toISOString() });
    expect(res.status).toBe(201);
  });

  test('TC-39: mark task completed (200)', async () => {
    const created = await request(app).post('/api/preparation').set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'HR mock interview', category: 'HR', description: 'Practice HR questions' });
    const res = await request(app).put(`/api/preparation/${created.body.data._id}`).set('Authorization', `Bearer ${adminToken}`)
      .send({ completed: true });
    expect(res.body.data.completed).toBe(true);
  });

  test('TC-40: filter tasks by completed=false', async () => {
    await request(app).post('/api/preparation').set('Authorization', `Bearer ${adminToken}`).send({ title: 'A', category: 'DSA', description: 'Question A' });
    await request(app).post('/api/preparation').set('Authorization', `Bearer ${adminToken}`).send({ title: 'B', category: 'HR', description: 'Question B' });
    await request(app).post('/api/preparation').set('Authorization', `Bearer ${adminToken}`).send({ title: 'C', category: 'Aptitude', description: 'Question C' });
    const all = await request(app).get('/api/preparation').set('Authorization', `Bearer ${adminToken}`);
    const first = all.body.data[0];
    await request(app).put(`/api/preparation/${first._id}`).set('Authorization', `Bearer ${adminToken}`).send({ completed: true });
    const res = await request(app).get('/api/preparation?completed=false').set('Authorization', `Bearer ${adminToken}`);
    expect(res.body.data).toHaveLength(2);
  });

  test('TC-41: delete preparation task (200)', async () => {
    const created = await request(app).post('/api/preparation').set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Temp task', category: 'Technical', description: 'Question details' });
    const res = await request(app).delete(`/api/preparation/${created.body.data._id}`).set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });

  test('TC-42: student cannot delete an admin question (403)', async () => {
    const created = await request(app).post('/api/preparation').set('Authorization', `Bearer ${adminToken}`).send({ title: 'Question', category: 'DSA', description: 'Question details' });
    const res = await request(app).delete(`/api/preparation/${created.body.data._id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});
