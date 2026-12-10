require('dotenv').config();
const app = require('./app');
const { connectDB, gracefulShutdown } = require('./config/db');
const logger = require('./config/logger');

const PORT = process.env.PORT || 5000;

let server;

const start = async () => {
  try {
    await connectDB(); // server starts ONLY after a successful DB connection
    server = app.listen(PORT, () => logger.info(`CareerTrack API running on port ${PORT} (${process.env.NODE_ENV || 'development'})`));
  } catch (err) {
    logger.error('Failed to start server due to database connection error. Exiting.');
    process.exit(1);
  }
};

start();

// Graceful shutdown on SIGINT/SIGTERM (Ctrl+C, container stop)
process.on('SIGINT', () => gracefulShutdown(server));
process.on('SIGTERM', () => gracefulShutdown(server));

// Unhandled safety nets
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection detected. Shutting down gracefully.');
  gracefulShutdown(server);
});
process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception detected. Shutting down gracefully.');
  gracefulShutdown(server);
});
