import mongoose from 'mongoose';

/**
 * Connect to MongoDB using MONGODB_URI from environment or local default.
 */
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (process.env.VERCEL && !process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is missing in Vercel Project Settings');
  }
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ete_spotify';
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log(`[MongoDB] Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    console.error('[MongoDB] Connection error:', err.message);
    throw err;
  }
}

