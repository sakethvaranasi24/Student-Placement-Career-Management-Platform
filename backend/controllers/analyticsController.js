const analyticsService = require('../services/analyticsService');

// @route  GET /api/analytics/dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: await analyticsService.getDashboardStats(req.user._id) });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/analytics/applications
exports.getApplications = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: await analyticsService.getApplicationAnalytics(req.user._id) });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/analytics/progress
exports.getProgress = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: await analyticsService.getProgressAnalytics(req.user._id) });
  } catch (err) {
    next(err);
  }
};
