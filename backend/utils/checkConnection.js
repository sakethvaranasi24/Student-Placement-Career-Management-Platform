/**
 * One-off Atlas connectivity check (does NOT start the API server).
 * Usage: node utils/checkConnection.js
 * Reads MONGODB_URI from backend/.env. Credentials are never printed.
 */
require('dotenv').config();
const mongoose = require('mongoose');

const run = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri || /<[^>]+>|replace_with|your_mongodb_uri/i.test(uri)) {
    console.error('FAILED: MONGODB_URI is missing or still contains placeholder values.');
    console.error('Set MONGODB_URI in backend/.env to your Atlas connection string, then re-run.');
    process.exit(1);
  }
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      dbName: 'careertrack',
      serverSelectionTimeoutMS: 15000,
      family: 4,
    });
    console.log(`SUCCESS: connected to Atlas. db=${conn.connection.name}, host=${conn.connection.host}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    if (err.name === 'MongooseServerSelectionError') {
      const authIssue = err.message && /bad auth|authentication/i.test(err.message);
      console.error(authIssue
        ? 'FAILED: authentication rejected. Check the password in MONGODB_URI.'
        : 'FAILED: could not reach Atlas. Check internet access and that your IP is allowlisted (Network Access in Atlas).');
    } else {
      console.error(`FAILED: ${err.name} — (details suppressed to avoid credential exposure)`);
    }
    process.exit(1);
  }
};

run();
