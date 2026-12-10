const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongoServer;

// Test environment variables (JWT secret for tests only)
process.env.JWT_SECRET = 'test-jwt-secret-key-for-careertrack-tests-only';
process.env.JWT_EXPIRES_IN = '1h';
process.env.NODE_ENV = 'test';

module.exports.setupDB = async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri(), { dbName: 'careertrack-test' });
};

module.exports.teardownDB = async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  if (mongoServer) await mongoServer.stop();
};

module.exports.clearDB = async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
};
