const mongoose = require('mongoose');
const logger = require('./logger');

/**
 * Connects to MongoDB Atlas using the URI from environment variables.
 * The database name is always forced to "careertrack".
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    logger.error('MONGODB_URI is not defined. Aborting connection attempt.');
    throw new Error('MongoDB connection string (MONGODB_URI) is missing.');
  }

  try {
    const conn = await mongoose.connect(uri, {
      dbName: 'careertrack',
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      family: 4,
    });

    logger.info(`MongoDB connected :: host=${conn.connection.host} :: db=${conn.connection.name}`);
    return conn;
  } catch (err) {
    // Map driver errors to friendly, credential-safe messages.
    if (err.name === 'MongooseServerSelectionError') {
      logger.error('MongoDB network/connection failure: could not reach any Atlas server. Check network access (IP allowlist) and the connection string.');
    } else if (err.message && err.message.includes('bad auth')) {
      logger.error('MongoDB authentication failed. Verify MONGODB_USERNAME / MONGODB_PASSWORD (credentials are never logged).');
    } else {
      logger.error(`MongoDB connection error (${err.name}). Full details are not logged to avoid credential exposure.`);
    }
    throw err;
  }
};

const gracefulShutdown = async (server) => {
  logger.info('Initiating graceful shutdown...');
  try {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed.');
  } catch (e) {
    logger.error('Error while closing MongoDB connection.');
  }
  if (server) {
    server.close(() => process.exit(0));
    // Fallback force-exit
    setTimeout(() => process.exit(1), 5000).unref();
  } else {
    process.exit(0);
  }
};

module.exports = { connectDB, gracefulShutdown };
