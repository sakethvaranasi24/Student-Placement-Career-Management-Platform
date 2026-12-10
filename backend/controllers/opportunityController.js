const Opportunity = require('../models/Opportunity');
const { AppError } = require('../utils/AppError');
const { getPagination, buildMeta } = require('../utils/pagination');
const { matchResumeSkills } = require('../utils/resumeSkills');

// @route  GET /api/opportunities?search=&type=&page=&limit=   (all authenticated users)
exports.getOpportunities = async (req, res, next) => {
  try {
    const { search, type } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const query = req.user.role === 'admin'
      ? {}
      : { isPublished: true, applicationDeadline: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } };
    if (type && ['Job', 'Internship', 'Hackathon'].includes(type)) query.employmentType = type;
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ companyName: rx }, { jobTitle: rx }, { requiredSkills: rx }];
    }

    const [items, total] = await Promise.all([
      Opportunity.find(query).sort({ applicationDeadline: 1 }).skip(skip).limit(limit),
      Opportunity.countDocuments(query),
    ]);

    res.status(200).json({ success: true, count: items.length, data: items, pagination: buildMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/opportunities/:id
exports.getOpportunity = async (req, res, next) => {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp) return next(new AppError('Opportunity not found.', 404));
    const deadlinePassed = opp.applicationDeadline < new Date(new Date().setHours(0, 0, 0, 0));
    if (req.user.role !== 'admin' && (!opp.isPublished || deadlinePassed)) {
      return next(new AppError('Opportunity not found.', 404));
    }
    res.status(200).json({ success: true, data: opp });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/opportunities  (admin only)
exports.createOpportunity = async (req, res, next) => {
  try {
    if (req.body.applicationDeadline && new Date(req.body.applicationDeadline) < new Date(new Date().setHours(0, 0, 0, 0))) {
      return next(new AppError('Application deadline cannot be in the past.', 400));
    }
    const opp = await Opportunity.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, message: 'Opportunity created.', data: opp });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/opportunities/:id  (admin only)
exports.updateOpportunity = async (req, res, next) => {
  try {
    if (req.body.applicationDeadline && new Date(req.body.applicationDeadline) < new Date(new Date().setHours(0, 0, 0, 0))) {
      return next(new AppError('Application deadline cannot be in the past.', 400));
    }
    const opp = await Opportunity.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!opp) return next(new AppError('Opportunity not found.', 404));
    res.status(200).json({ success: true, message: 'Opportunity updated.', data: opp });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/opportunities/:id  (admin only)
exports.deleteOpportunity = async (req, res, next) => {
  try {
    const opp = await Opportunity.findByIdAndDelete(req.params.id);
    if (!opp) return next(new AppError('Opportunity not found.', 404));
    res.status(200).json({ success: true, message: 'Opportunity deleted.' });
  } catch (err) {
    next(err);
  }
};

exports.checkFitment = async (req, res, next) => {
  try {
    if (!req.file) return next(new AppError('Upload a PDF resume to check job fitment.', 400));
    const opportunity = await Opportunity.findOne({
      _id: req.params.id,
      isPublished: true,
      applicationDeadline: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    });
    if (!opportunity) return next(new AppError('This opportunity is no longer open.', 404));
    const fitment = await matchResumeSkills(req.file.buffer, opportunity.requiredSkills || []);
    res.status(200).json({ success: true, data: { opportunity: opportunity.jobTitle, ...fitment } });
  } catch (err) {
    next(err);
  }
};
