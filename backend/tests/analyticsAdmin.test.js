const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const Skill = require('../models/Skill');
const { setupDB, teardownDB, clearDB } = require('./setup');

beforeAll(async () => await setupDB());
afterAll(async () => await teardownDB());
beforeEach(async () => await clearDB());

let studentToken;
let adminToken;
let studentId;

const deadline = new Date(Date.now() + 30 * 86400000).toISOString();

beforeEach(async () => {
  const student = await User.create({ fullName: 'Ana Lytics', email: 'ana@test.com', password: 'Password123', role: 'student' });
  const admin = await User.create({ fullName: 'Root Admin', email: 'root@test.com', password: 'AdminPass123', role: 'admin' });
  studentId = student._id;
  const jwt = require('jsonwebtoken');
  studentToken = jwt.sign({ id: student._id, role: 'student' }, process.env.JWT_SECRET);
  adminToken = jwt.sign({ id: admin._id, role: 'admin' }, process.env.JWT_SECRET);
});

describe('Student Analytics API', () => {
  beforeEach(async () => {
    await Application.create([
      { userId: studentId, companyName: 'A', jobTitle: 'Dev', employmentType: 'Job', status: 'Selected', applicationDate: new Date('2026-10-01') },
      { userId: studentId, companyName: 'B', jobTitle: 'Dev', employmentType: 'Job', status: 'Rejected', applicationDate: new Date('2026-10-15') },
      { userId: studentId, companyName: 'C', jobTitle: 'Dev', employmentType: 'Internship', status: 'Applied', applicationDate: new Date('2026-11-05') },
    ]);
    await Skill.create({ userId: studentId, skillName: 'JS', category: 'Programming Languages', learningStatus: 'Completed' });
    await Skill.create({ userId: studentId, skillName: 'AWS', category: 'Cloud Computing', learningStatus: 'Learning' });
  });

  test('TC-51: dashboard analytics reflect real data', async () => {
    const res = await request(app).get('/api/analytics/dashboard').set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.totalApplications).toBe(3);
    expect(res.body.data.selectedApplications).toBe(1);
    expect(res.body.data.selectionRate).toBe(33);
    expect(res.body.data.skillsProgress).toBe(50);
  });

  test('TC-52: application analytics aggregation', async () => {
    const res = await request(app).get('/api/analytics/applications').set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    const statuses = res.body.data.statusDistribution.map((s) => s.status);
    expect(statuses).toContain('Selected');
    expect(statuses).toContain('Rejected');
    expect(res.body.data.monthlyTrends.length).toBeGreaterThan(0);
  });

  test('TC-53: progress analytics', async () => {
    const res = await request(app).get('/api/analytics/progress').set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.skillsByStatus.length).toBeGreaterThan(0);
  });

  test('TC-54: analytics require auth (401)', async () => {
    const res = await request(app).get('/api/analytics/dashboard');
    expect(res.status).toBe(401);
  });
});

describe('Admin API', () => {
  test('TC-55: admin dashboard aggregates platform stats', async () => {
    await Application.create({ userId: studentId, companyName: 'X', jobTitle: 'Dev', employmentType: 'Job', status: 'Shortlisted' });
    await Opportunity.create({ companyName: 'BigCo', jobTitle: 'SDE', description: 'd', employmentType: 'Job', applicationDeadline: deadline, createdBy: (await User.findOne({ role: 'admin' }))._id });
    const res = await request(app).get('/api/admin/dashboard').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.registeredStudents).toBe(1);
    expect(res.body.data.totalOpportunities).toBe(1);
    expect(res.body.data.totalApplications).toBe(1);
  });

  test('TC-56: student cannot access admin endpoints (403)', async () => {
    const res = await request(app).get('/api/admin/dashboard').set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);
  });

  test('TC-57: admin lists registered students', async () => {
    const res = await request(app).get('/api/admin/students').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].role).toBe('student');
  });

  test('TC-58: admin student search works', async () => {
    const res = await request(app).get('/api/admin/students?search=ana').set('Authorization', `Bearer ${adminToken}`);
    expect(res.body.data).toHaveLength(1);
  });

  test('TC-59: admin views all applications with pagination', async () => {
    for (let i = 1; i <= 15; i++) {
      await Application.create({ userId: studentId, companyName: `Co${i}`, jobTitle: 'Dev', employmentType: 'Job', status: 'Applied' });
    }
    const res = await request(app).get('/api/admin/applications?limit=10&page=2').set('Authorization', `Bearer ${adminToken}`);
    expect(res.body.data).toHaveLength(5);
    expect(res.body.pagination.totalPages).toBe(2);
  });

  test('TC-60: unauthenticated admin access blocked (401)', async () => {
    const res = await request(app).get('/api/admin/students');
    expect(res.status).toBe(401);
  });
});

describe('Profile API', () => {
  test('TC-61: get and update profile', async () => {
    const res = await request(app).put('/api/profile').set('Authorization', `Bearer ${studentToken}`)
      .send({ phone: '9876543210', cgpa: 8.5, githubUrl: 'https://github.com/ana' });
    expect(res.status).toBe(200);
    expect(res.body.data.cgpa).toBe(8.5);
    const get = await request(app).get('/api/profile').set('Authorization', `Bearer ${studentToken}`);
    expect(get.body.data.phone).toBe('9876543210');
  });

  test('TC-62: cannot escalate role via profile update', async () => {
    const res = await request(app).put('/api/profile').set('Authorization', `Bearer ${studentToken}`).send({ role: 'admin' });
    expect(res.status).toBe(200);
    const user = await User.findById(studentId);
    expect(user.role).toBe('student');
  });

  test('TC-63: invalid CGPA rejected (400)', async () => {
    const res = await request(app).put('/api/profile').set('Authorization', `Bearer ${studentToken}`).send({ cgpa: 12 });
    expect(res.status).toBe(400);
  });
});
