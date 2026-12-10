const authService = require('../services/authService');

// @desc   Register a new student
// @route  POST /api/auth/register
// @access Public
exports.register = async (req, res, next) => {
  try {
    const { user, token } = await authService.registerStudent(req.body);
    res.status(201).json({ success: true, message: 'Registration successful.', token, user });
  } catch (err) {
    next(err);
  }
};

// @desc   Login (student or admin)
// @route  POST /api/auth/login
// @access Public
exports.login = async (req, res, next) => {
  try {
    const { user, token } = await authService.login(req.body);
    res.status(200).json({ success: true, message: 'Login successful.', token, user });
  } catch (err) {
    next(err);
  }
};

// @desc   Get current logged-in user
// @route  GET /api/auth/me
// @access Private
exports.getMe = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, user: req.user });
  } catch (err) {
    next(err);
  }
};

// @desc   Logout (stateless JWT — client discards token; endpoint confirms)
// @route  POST /api/auth/logout
// @access Private
exports.logout = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, message: 'Logged out successfully.' });
  } catch (err) {
    next(err);
  }
};
