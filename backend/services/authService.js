const User = require('../models/User');
const { AppError } = require('../utils/AppError');
const generateToken = require('../utils/generateToken');

exports.registerStudent = async (payload) => {
  const { fullName, email, password, confirmPassword, collegeName, department, graduationYear } = payload;

  if (password !== confirmPassword) {
    throw new AppError('Passwords do not match.', 400);
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = await User.create({
    fullName,
    email,
    password,
    role: 'student', // role is always forced to student for public registration
    collegeName,
    department,
    graduationYear,
  });

  const token = generateToken(user._id, user.role);
  return { user, token };
};

exports.login = async ({ email, password }) => {
  const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+password');
  if (!user) throw new AppError('Invalid email or password.', 401);

  const ok = await user.comparePassword(password || '');
  if (!ok) throw new AppError('Invalid email or password.', 401);

  const token = generateToken(user._id, user.role);
  return { user, token };
};
