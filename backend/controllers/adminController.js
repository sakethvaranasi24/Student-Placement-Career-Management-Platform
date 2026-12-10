const User = require('../models/User');
const analyticsService = require('../services/analyticsService');
const { getPagination, buildMeta } = require('../utils/pagination');

// @route  GET /api/admin/students?search=&page=&limit=   (admin only)
exports.getStudents = async (req, res, next) => {
  try {
    const { search } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const query = { role: 'student' };
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ fullName: rx }, { email: rx }, { collegeName: rx }];
    }

    const [students, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(query),
    ]);

    res.status(200).json({ success: true, count: students.length, data: students, pagination: buildMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/admin/dashboard   (admin only)
exports.getDashboard = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: await analyticsService.getPlatformStats() });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/admin/applications?page=&limit=&status=   (admin only)
exports.getAllApplications = async (req, res, next) => {
  try {
    const Application = require('../models/Application');
    const { status, search } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const query = {};
    if (status) query.status = status;
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ companyName: rx }, { jobTitle: rx }];
    }

    const [items, total] = await Promise.all([
      Application.find(query).populate('userId', 'fullName email collegeName').sort({ applicationDate: -1 }).skip(skip).limit(limit),
      Application.countDocuments(query),
    ]);

    res.status(200).json({ success: true, count: items.length, data: items, pagination: buildMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/admin/applications/:id/review
exports.reviewApplication = async (req, res, next) => {
  try {
    const Application = require('../models/Application');
    const { status, score, notes } = req.body;
    if (!['Pending', 'Suitable', 'Not Suitable'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid review status.' });
    }
    if (score !== undefined && (Number(score) < 0 || Number(score) > 100)) {
      return res.status(400).json({ success: false, message: 'Suitability score must be between 0 and 100.' });
    }
    const app = await Application.findByIdAndUpdate(
      req.params.id,
      {
        adminReview: {
          status,
          score: score === '' || score === undefined ? null : Number(score),
          notes: notes || '',
          reviewedBy: req.user._id,
          reviewedAt: new Date(),
        },
      },
      { new: true, runValidators: true }
    ).populate('userId', 'fullName email collegeName');
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    res.status(200).json({ success: true, message: 'Application review saved.', data: app });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/admin/students/:id
exports.deleteStudent = async (req, res, next) => {
  try {
    const Application = require('../models/Application');
    const Skill = require('../models/Skill');
    const Interview = require('../models/Interview');
    const PreparationTask = require('../models/PreparationTask');
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });
    await Promise.all([
      Application.deleteMany({ userId: student._id }),
      Skill.deleteMany({ userId: student._id }),
      Interview.deleteMany({ userId: student._id }),
      PreparationTask.deleteMany({ userId: student._id }),
      User.deleteOne({ _id: student._id }),
    ]);
    res.status(200).json({ success: true, message: 'Student and owned records deleted.' });
  } catch (err) {
    next(err);
  }
};
