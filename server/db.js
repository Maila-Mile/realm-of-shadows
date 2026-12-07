require('dns').setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('mongoose');

// Vercel runs the server as short-lived functions, so we cache the connection
// and reuse it instead of opening a new one on every request.
let cache = global.__mongooseCache;
if (!cache) cache = global.__mongooseCache = { conn: null, promise: null };

async function connectDB() {
  if (cache.conn) return cache.conn;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing from the environment.');

  if (!cache.promise) {
    cache.promise = mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
      bufferCommands: false,
    });
  }
  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
  return cache.conn;
}

module.exports = connectDB;
