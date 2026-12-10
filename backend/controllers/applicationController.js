const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const fs = require('fs');
const { matchResumeSkills } = require('../utils/resumeSkills');
const { AppError } = require('../utils/AppError');
const { getPagination, buildMeta } = require('../utils/pagination');

const STATUSES = ['Applied', 'Shortlisted', 'Assessment', 'Interview', 'Selected', 'Rejected'];

// @route  GET /api/applications?search=&status=&type=&sort=&page=&limit=
exports.getApplications = async (req, res, next) => {
  try {
    const { search, status, type, sort } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const query = { userId: req.user._id };
    if (status && STATUSES.includes(status)) query.status = status;
    if (type && ['Job', 'Internship'].includes(type)) query.employmentType = type;
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ companyName: rx }, { jobTitle: rx }];
    }

    const sortMap = {
      newest: { applicationDate: -1 },
      oldest: { applicationDate: 1 },
      company: { companyName: 1 },
      status: { status: 1 },
    };
    const sortOption = sortMap[sort] || sortMap.newest;

    const [items, total] = await Promise.all([
      Application.find(query).sort(sortOption).skip(skip).limit(limit),
      Application.countDocuments(query),
    ]);

    res.status(200).json({ success: true, count: items.length, data: items, pagination: buildMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/applications
exports.createApplication = async (req, res, next) => {
  try {
    const applicationData = { ...req.body };
    delete applicationData.resumeUrl;
    delete applicationData.resumeFileName;
    delete applicationData.resumeFilePath;

    let requiredSkills = applicationData.requiredSkills;
    if (requiredSkills === undefined) requiredSkills = [];
    if (typeof requiredSkills === 'string') {
      try {
        requiredSkills = JSON.parse(requiredSkills);
      } catch {
        return next(new AppError('Required skills must be a valid list.', 400));
      }
    }
    if (!Array.isArray(requiredSkills)) {
      return next(new AppError('Required skills must be a valid list.', 400));
    }
    applicationData.requiredSkills = requiredSkills;

    if (req.file) {
      applicationData.resumeFileName = req.file.originalname;
      applicationData.resumeFilePath = `/uploads/resumes/${req.file.filename}`;
      const resumeBuffer = fs.readFileSync(req.file.path);
      Object.assign(applicationData, await matchResumeSkills(resumeBuffer, requiredSkills));
    }
    if (applicationData.opportunityId) {
      const opportunity = await Opportunity.findOne({
        _id: applicationData.opportunityId,
        isPublished: true,
        applicationDeadline: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      });
      if (!opportunity) return next(new AppError('This opportunity is no longer open for applications.', 400));
      const existing = await Application.findOne({ userId: req.user._id, opportunityId: applicationData.opportunityId });
      if (existing) return next(new AppError('You have already applied for this opportunity.', 409));
      if (!req.file) return next(new AppError('A PDF resume is required to apply for an opportunity.', 400));
    }
    const app = await Application.create({ ...applicationData, userId: req.user._id });
    res.status(201).json({ success: true, message: 'Application created.', data: app });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/applications/:id
exports.getApplication = async (req, res, next) => {
  try {
    const app = await Application.findOne({ _id: req.params.id, userId: req.user._id }); // ownership check
    if (!app) return next(new AppError('Application not found.', 404));
    res.status(200).json({ success: true, data: app });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/applications/:id
exports.updateApplication = async (req, res, next) => {
  try {
    const allowedFields = ['companyName', 'jobTitle', 'jobDescription', 'location', 'salary', 'employmentType', 'requiredSkills', 'applicationDate', 'status', 'notes'];
    const updates = Object.fromEntries(allowedFields.filter((field) => req.body[field] !== undefined).map((field) => [field, req.body[field]]));
    const app = await Application.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, updates, {
      new: true,
      runValidators: true,
    });
    if (!app) return next(new AppError('Application not found.', 404));
    res.status(200).json({ success: true, message: 'Application updated.', data: app });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/applications/:id
exports.deleteApplication = async (req, res, next) => {
  try {
    const app = await Application.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!app) return next(new AppError('Application not found.', 404));
    res.status(200).json({ success: true, message: 'Application deleted.' });
  } catch (err) {
    next(err);
  }
};
