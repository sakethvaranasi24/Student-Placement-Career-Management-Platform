const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Opportunity = require('../models/Opportunity');
const { setupDB, teardownDB, clearDB } = require('./setup');

beforeAll(async () => await setupDB());
afterAll(async () => await teardownDB());
beforeEach(async () => await clearDB());

let studentToken;
let adminToken;
const deadline = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

const oppPayload = {
  companyName: 'TechNova',
  jobTitle: 'Frontend Developer',
  description: 'Build modern web UIs with React.',
  requiredSkills: ['React', 'CSS'],
  eligibility: 'CGPA >= 7.0',
  location: 'Hyderabad',
  salary: '10 LPA',
  employmentType: 'Job',
  applicationDeadline: deadline,
};

beforeEach(async () => {
  const student = await User.create({ fullName: 'Stu', email: 'stu@test.com', password: 'Password123', role: 'student' });
  const admin = await User.create({ fullName: 'Adm', email: 'adm@test.com', password: 'AdminPass123', role: 'admin' });
  const jwt = require('jsonwebtoken');
  studentToken = jwt.sign({ id: student._id, role: 'student' }, process.env.JWT_SECRET);
  adminToken = jwt.sign({ id: admin._id, role: 'admin' }, process.env.JWT_SECRET);
});

describe('Opportunities API', () => {
  test('TC-24: admin creates opportunity (201)', async () => {
    const res = await request(app).post('/api/opportunities').set('Authorization', `Bearer ${adminToken}`).send(oppPayload);
    expect(res.status).toBe(201);
    expect(res.body.data.companyName).toBe('TechNova');
  });

  test('opportunity URL fields are not stored or returned', async () => {
    const res = await request(app).post('/api/opportunities').set('Authorization', `Bearer ${adminToken}`)
      .send({ ...oppPayload, applicationUrl: 'https://external.example/apply' });
    expect(res.status).toBe(201);
    expect(res.body.data).not.toHaveProperty('applicationUrl');
  });

  test('TC-25: student cannot create opportunity (403)', async () => {
    const res = await request(app).post('/api/opportunities').set('Authorization', `Bearer ${studentToken}`).send(oppPayload);
    expect(res.status).toBe(403);
  });

  test('TC-26: unauthenticated user cannot create opportunity (401)', async () => {
    const res = await request(app).post('/api/opportunities').send(oppPayload);
    expect(res.status).toBe(401);
  });

  test('TC-27: students can browse published opportunities', async () => {
    await Opportunity.create({ ...oppPayload, createdBy: (await User.findOne({ role: 'admin' }))._id });
    const res = await request(app).get('/api/opportunities').set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  test('students cannot see or open opportunities past their deadline', async () => {
    const expired = await Opportunity.create({
      ...oppPayload,
      applicationDeadline: new Date('2020-01-01'),
      createdBy: (await User.findOne({ role: 'admin' }))._id,
    });
    const list = await request(app).get('/api/opportunities').set('Authorization', `Bearer ${studentToken}`);
    const details = await request(app).get(`/api/opportunities/${expired._id}`).set('Authorization', `Bearer ${studentToken}`);
    expect(list.body.data).toHaveLength(0);
    expect(details.status).toBe(404);
  });

  test('TC-28: search and filter opportunities', async () => {
    const adminId = (await User.findOne({ role: 'admin' }))._id;
    await Opportunity.create({ ...oppPayload, createdBy: adminId });
    await Opportunity.create({ ...oppPayload, companyName: 'PayTabs', employmentType: 'Internship', createdBy: adminId });
    const res = await request(app).get('/api/opportunities?type=Internship&search=paytabs').set('Authorization', `Bearer ${studentToken}`);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].employmentType).toBe('Internship');
  });

  test('TC-29: admin updates opportunity (200)', async () => {
    const opp = await Opportunity.create({ ...oppPayload, createdBy: (await User.findOne({ role: 'admin' }))._id });
    const res = await request(app).put(`/api/opportunities/${opp._id}`).set('Authorization', `Bearer ${adminToken}`).send({ salary: '14 LPA' });
    expect(res.status).toBe(200);
    expect(res.body.data.salary).toBe('14 LPA');
  });

  test('TC-30: student cannot update opportunity (403)', async () => {
    const opp = await Opportunity.create({ ...oppPayload, createdBy: (await User.findOne({ role: 'admin' }))._id });
    const res = await request(app).put(`/api/opportunities/${opp._id}`).set('Authorization', `Bearer ${studentToken}`).send({ salary: '1 LPA' });
    expect(res.status).toBe(403);
  });

  test('TC-31: admin deletes opportunity (200)', async () => {
    const opp = await Opportunity.create({ ...oppPayload, createdBy: (await User.findOne({ role: 'admin' }))._id });
    const res = await request(app).delete(`/api/opportunities/${opp._id}`).set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });

  test('TC-32: opportunity creation with missing deadline rejected (400)', async () => {
    const { applicationDeadline, ...bad } = oppPayload;
    const res = await request(app).post('/api/opportunities').set('Authorization', `Bearer ${adminToken}`).send(bad);
    expect(res.status).toBe(400);
  });
});
