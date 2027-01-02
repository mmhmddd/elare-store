const mongoose = require('mongoose');

// Fail fast instead of buffering queries for 10s when MongoDB is unreachable,
// so API calls return a clear 500 quickly and /api/health can report status.
mongoose.set('bufferCommands', false);

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/elare-store';
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    await require('./ensureSeed')();
    return conn;
  } catch (err) {
    // Graceful failure: the HTTP server still starts (health endpoint works),
    // DB-backed routes return errors until MongoDB is reachable.
    console.error(`MongoDB connection failed: ${err.message}`);
    console.error('Check MONGO_URI in Backend/.env and that MongoDB is running. The API server will still start.');
    return null;
  }
}

module.exports = connectDB;
