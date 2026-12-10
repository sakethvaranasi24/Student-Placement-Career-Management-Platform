/**
 * Secure admin seed script.
 * Usage: ADMIN_EMAIL=... ADMIN_PASSWORD=... ADMIN_NAME=... npm run seed:admin
 * Credentials are read ONLY from environment variables and never logged.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const logger = require('../config/logger');

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'Administrator';

  if (!email || !password) {
    logger.error('ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required. Aborting.');
    process.exit(1);
  }
  if (password.length < 8) {
    logger.error('ADMIN_PASSWORD must be at least 8 characters. Aborting.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'careertrack' });

  const existing = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (existing) {
    const passwordMatches = await existing.comparePassword(password);
    const wasAdmin = existing.role === 'admin';
    if (!wasAdmin) {
      existing.role = 'admin';
    }
    if (!passwordMatches) {
      existing.password = password;
    }
    if (wasAdmin && passwordMatches) {
      logger.info('The configured admin account already matches. No changes made.');
    } else {
      await existing.save();
      logger.info(wasAdmin
        ? 'The configured admin account password was updated.'
        : 'Existing user promoted to admin role and credentials synchronized.');
    }
  } else {
    await User.create({ fullName: name, email, password, role: 'admin' });
    logger.info(`Admin account created for ${email.toLowerCase()}.`);
  }

  await mongoose.connection.close();
  process.exit(0);
};

seedAdmin().catch(() => {
  logger.error('Admin seeding failed. Check MONGODB_URI and try again.');
  process.exit(1);
});
