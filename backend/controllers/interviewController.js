const Interview = require('../models/Interview');
const { AppError } = require('../utils/AppError');

// @route  GET /api/interviews?status=&upcoming=true
exports.getInterviews = async (req, res, next) => {
  try {
    const { status, upcoming } = req.query;
    const query = { userId: req.user._id };
    if (status && ['Scheduled', 'Completed', 'Cancelled'].includes(status)) query.status = status;
    if (upcoming === 'true') {
      query.status = 'Scheduled';
      query.interviewDate = { $gte: new Date() };
    }
    const items = await Interview.find(query).sort({ interviewDate: 1 });
    res.status(200).json({ success: true, count: items.length, data: items });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/interviews
exports.createInterview = async (req, res, next) => {
  try {
    if (req.body.interviewDate && new Date(req.body.interviewDate) < new Date(new Date().setHours(0, 0, 0, 0))) {
      return next(new AppError('Interview date cannot be in the past.', 400));
    }
    const interview = await Interview.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ success: true, message: 'Interview scheduled.', data: interview });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/interviews/:id
exports.updateInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, req.body, {
      new: true,
      runValidators: true,
    });
    if (!interview) return next(new AppError('Interview not found.', 404));
    res.status(200).json({ success: true, message: 'Interview updated.', data: interview });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/interviews/:id
exports.deleteInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!interview) return next(new AppError('Interview not found.', 404));
    res.status(200).json({ success: true, message: 'Interview deleted.' });
  } catch (err) {
    next(err);
  }
};
