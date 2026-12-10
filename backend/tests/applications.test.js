const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Opportunity = require('../models/Opportunity');
const { setupDB, teardownDB, clearDB } = require('./setup');

beforeAll(async () => await setupDB());
afterAll(async () => await teardownDB());
beforeEach(async () => await clearDB());

let token;
let otherToken;

const appPayload = {
  companyName: 'Acme Corp',
  jobTitle: 'Software Engineer',
  employmentType: 'Job',
  location: 'Bengaluru',
  salary: '12 LPA',
  status: 'Applied',
  requiredSkills: ['JavaScript', 'React'],
};

beforeEach(async () => {
  const s1 = await request(app).post('/api/auth/register').send({
    fullName: 'User One', email: 'u1@test.com', password: 'Password123', confirmPassword: 'Password123',
  });
  const s2 = await request(app).post('/api/auth/register').send({
    fullName: 'User Two', email: 'u2@test.com', password: 'Password123', confirmPassword: 'Password123',
  });
  token = s1.body.token;
  otherToken = s2.body.token;
});

describe('Applications API', () => {
  test('TC-12: create application (201)', async () => {
    const res = await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`).send(appPayload);
    expect(res.status).toBe(201);
    expect(res.body.data.companyName).toBe('Acme Corp');
  });

  test('application URL fields are not stored or returned', async () => {
    const res = await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`)
      .send({ ...appPayload, applicationUrl: 'https://external.example/apply', resumeUrl: 'https://external.example/resume.pdf' });
    expect(res.status).toBe(201);
    expect(res.body.data).not.toHaveProperty('applicationUrl');
    expect(res.body.data).not.toHaveProperty('resumeUrl');
  });

  test('multipart application form stores required skills as an array when no file is supplied', async () => {
    const res = await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`)
      .field('companyName', 'Multipart QA')
      .field('jobTitle', 'Frontend Developer')
      .field('employmentType', 'Job')
      .field('requiredSkills', '[]');
    expect(res.status).toBe(201);
    expect(res.body.data.requiredSkills).toEqual([]);
  });

  test('opportunity applications cannot bypass PDF upload with a supplied file path', async () => {
    const student = await User.findOne({ email: 'u1@test.com' });
    const opportunity = await Opportunity.create({
      companyName: 'Acme Corp',
      jobTitle: 'Software Engineer',
      description: 'Build software.',
      employmentType: 'Job',
      applicationDeadline: new Date(Date.now() + 86400000),
      createdBy: student._id,
    });
    const res = await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`)
      .send({ ...appPayload, opportunityId: opportunity._id, resumeFilePath: '/uploads/resumes/fake.pdf' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/PDF resume is required/i);
  });

  test('TC-13: create application without auth blocked (401)', async () => {
    const res = await request(app).post('/api/applications').send(appPayload);
    expect(res.status).toBe(401);
  });

  test('TC-14: create with invalid input rejected (400)', async () => {
    const res = await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`).send({ companyName: '' });
    expect(res.status).toBe(400);
  });

  test('TC-15: list own applications', async () => {
    await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`).send(appPayload);
    const res = await request(app).get('/api/applications').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination).toBeDefined();
  });

  test('TC-16: search by company name works', async () => {
    await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`).send(appPayload);
    await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`).send({ ...appPayload, companyName: 'Globex' });
    const res = await request(app).get('/api/applications?search=acme').set('Authorization', `Bearer ${token}`);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].companyName).toBe('Acme Corp');
  });

  test('TC-17: filter by status works', async () => {
    await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`).send(appPayload);
    await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`).send({ ...appPayload, companyName: 'Initech', status: 'Selected' });
    const res = await request(app).get('/api/applications?status=Selected').set('Authorization', `Bearer ${token}`);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].status).toBe('Selected');
  });

  test('TC-18: update application (200)', async () => {
    const created = await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`).send(appPayload);
    const res = await request(app).put(`/api/applications/${created.body.data._id}`).set('Authorization', `Bearer ${token}`).send({ status: 'Interview' });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('Interview');
  });

  test('TC-19: delete application (200)', async () => {
    const created = await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`).send(appPayload);
    const res = await request(app).delete(`/api/applications/${created.body.data._id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    const list = await request(app).get('/api/applications').set('Authorization', `Bearer ${token}`);
    expect(list.body.data).toHaveLength(0);
  });

  test('TC-20: cross-user access blocked — user B cannot read user A application (404)', async () => {
    const created = await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`).send(appPayload);
    const res = await request(app).get(`/api/applications/${created.body.data._id}`).set('Authorization', `Bearer ${otherToken}`);
    expect(res.status).toBe(404);
  });

  test('TC-21: cross-user update blocked (404)', async () => {
    const created = await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`).send(appPayload);
    const res = await request(app).put(`/api/applications/${created.body.data._id}`).set('Authorization', `Bearer ${otherToken}`).send({ status: 'Rejected' });
    expect(res.status).toBe(404);
  });

  test('TC-22: cross-user delete blocked (404)', async () => {
    const created = await request(app).post('/api/applications').set('Authorization', `Bearer ${token}`).send(appPayload);
    const res = await request(app).delete(`/api/applications/${created.body.data._id}`).set('Authorization', `Bearer ${otherToken}`);
    expect(res.status).toBe(404);
    const list = await request(app).get('/api/applications').set('Authorization', `Bearer ${token}`);
    expect(list.body.data).toHaveLength(1); // still there
  });

  test('TC-23: invalid ObjectId handled (400)', async () => {
    const res = await request(app).get('/api/applications/not-an-id').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
  });
});
