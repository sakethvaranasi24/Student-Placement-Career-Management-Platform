const User = require('../models/User');

const ALLOWED_FIELDS = [
  'fullName', 'phone', 'collegeName', 'degree', 'department', 'graduationYear',
  'cgpa', 'githubUrl', 'linkedinUrl', 'portfolioUrl',
  'resumeFileName', 'resumeFilePath',
];

// @route  GET /api/profile
exports.getProfile = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: req.user });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/profile
exports.updateProfile = async (req, res, next) => {
  try {
    if (req.file) {
      req.body.resumeFileName = req.file.originalname;
      req.body.resumeFilePath = `/uploads/resumes/${req.file.filename}`;
    }
    const updates = {};
    ALLOWED_FIELDS.forEach((f) => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });
    // email / role / password are intentionally NOT updatable here
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.status(200).json({ success: true, message: 'Profile updated.', data: user });
  } catch (err) {
    next(err);
  }
};
