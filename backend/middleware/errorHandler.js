const { AppError } = require('../utils/AppError');
const logger = require('../config/logger');

/** Centralized error handling middleware. Never leaks credentials or stack traces in production. */
const errorHandler = (err, req, res, next) => {
  let error = err;

  // Mongoose: invalid ObjectId
  if (err.name === 'CastError') {
    error = new AppError('Invalid resource identifier.', 400);
  }
  // Mongoose: duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    error = new AppError(`A record with this ${field} already exists.`, 409);
  }
  // Mongoose: validation
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    error = new AppError(messages.join('. '), 400);
  }
  // JWT malformed handled in auth middleware; anything else unexpected:
  if (!(error instanceof AppError) && error.statusCode === undefined) {
    logger.error(`Unhandled error: ${error.message}`);
    error = new AppError(process.env.NODE_ENV === 'production' ? 'Something went wrong.' : error.message, 500);
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message,
    ...(process.env.NODE_ENV !== 'production' && error.stack ? { stack: error.stack } : {}),
  });
};

module.exports = errorHandler;
