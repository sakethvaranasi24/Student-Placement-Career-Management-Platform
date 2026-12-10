const mongoose = require('mongoose');
const Application = require('../models/Application');
const Skill = require('../models/Skill');
const Interview = require('../models/Interview');
const PreparationTask = require('../models/PreparationTask');
const Opportunity = require('../models/Opportunity');

/** All analytics use real MongoDB aggregation pipelines — no hardcoded numbers. */

const count = (model, match) => model.countDocuments(match);

exports.getDashboardStats = async (userId) => {
  const [total, selected, rejected, shortlisted, interviewsScheduled, interviewsCompleted, skillsTotal, skillsCompleted, tasksTotal, tasksCompleted] =
    await Promise.all([
      count(Application, { userId }),
      count(Application, { userId, status: 'Selected' }),
      count(Application, { userId, status: 'Rejected' }),
      count(Application, { userId, status: 'Shortlisted' }),
      count(Interview, { userId, status: 'Scheduled' }),
      count(Interview, { userId, status: 'Completed' }),
      count(Skill, { userId }),
      count(Skill, { userId, learningStatus: 'Completed' }),
      count(PreparationTask, { userId }),
      count(PreparationTask, { userId, completed: true }),
    ]);

  return {
    totalApplications: total,
    selectedApplications: selected,
    rejectedApplications: rejected,
    shortlistedApplications: shortlisted,
    selectionRate: total ? Math.round((selected / total) * 100) : 0,
    interviewsScheduled,
    interviewsCompleted,
    skillsTotal,
    skillsCompleted,
    skillsProgress: skillsTotal ? Math.round((skillsCompleted / skillsTotal) * 100) : 0,
    preparationTasksTotal: tasksTotal,
    preparationTasksCompleted: tasksCompleted,
    preparationProgress: tasksTotal ? Math.round((tasksCompleted / tasksTotal) * 100) : 0,
  };
};

exports.getApplicationAnalytics = async (userId) => {
  const statusDist = await Application.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
    { $project: { status: '$_id', count: 1, _id: 0 } },
  ]);

  const monthly = await Application.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: { year: { $year: '$applicationDate' }, month: { $month: '$applicationDate' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    {
      $project: {
        _id: 0,
        month: {
          $let: {
            vars: { names: ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] },
            in: { $concat: [{ $arrayElemAt: ['$$names', '$$ROOT._id.month'] }, ' ', { $toString: '$$ROOT._id.year' }] },
          },
        },
        count: 1,
      },
    },
  ]);

  const byType = await Application.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: '$employmentType', count: { $sum: 1 } } },
    { $project: { type: '$_id', count: 1, _id: 0 } },
  ]);

  return { statusDistribution: statusDist, monthlyTrends: monthly, byEmploymentType: byType };
};

exports.getProgressAnalytics = async (userId) => {
  const skillByStatus = await Skill.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: '$learningStatus', count: { $sum: 1 } } },
    { $project: { status: '$_id', count: 1, _id: 0 } },
  ]);

  const skillByCategory = await Skill.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: '$category', count: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ['$learningStatus', 'Completed'] }, 1, 0] } } } },
    { $project: { category: '$_id', count: 1, completed: 1, _id: 0 } },
  ]);

  const taskByCategory = await PreparationTask.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$category',
        total: { $sum: 1 },
        completed: { $sum: { $cond: ['$completed', 1, 0] } },
      },
    },
    { $project: { category: '$_id', total: 1, completed: 1, _id: 0 } },
  ]);

  const interviews = await Interview.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
    { $project: { status: '$_id', count: 1, _id: 0 } },
  ]);

  return { skillsByStatus: skillByStatus, skillsByCategory: skillByCategory, tasksByCategory: taskByCategory, interviewsByStatus: interviews };
};

/** Public pipeline used by admin analytics. */
exports.getPlatformStats = async () => {
  const [students, opportunities, applications, selected, shortlisted, openOpps] = await Promise.all([
    count(mongoose.model('User'), { role: 'student' }),
    count(Opportunity, {}),
    count(Application, {}),
    count(Application, { status: 'Selected' }),
    count(Application, { status: 'Shortlisted' }),
    count(Opportunity, { isPublished: true }),
  ]);

  const statusDist = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }, { $project: { status: '$_id', count: 1, _id: 0 } }]);

  const monthly = await Application.aggregate([
    {
      $group: {
        _id: { year: { $year: '$applicationDate' }, month: { $month: '$applicationDate' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    { $project: { _id: 0, year: '$_id.year', month: '$_id.month', count: 1 } },
  ]);

  const topCompanies = await Application.aggregate([
    { $group: { _id: '$companyName', applications: { $sum: 1 }, selected: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } } } },
    { $sort: { applications: -1 } },
    { $limit: 5 },
    { $project: { company: '$_id', applications: 1, selected: 1, _id: 0 } },
  ]);

  return {
    registeredStudents: students,
    totalOpportunities: opportunities,
    publishedOpportunities: openOpps,
    totalApplications: applications,
    selectedStudents: selected,
    shortlistedStudents: shortlisted,
    placementRate: applications ? Math.round((selected / applications) * 100) : 0,
    statusDistribution: statusDist,
    monthlyTrends: monthly,
    topCompanies,
  };
};
