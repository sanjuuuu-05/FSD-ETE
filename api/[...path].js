import app from '../server/index.js';
import { connectDB } from '../server/config/db.js';
import { seedDatabaseIfEmpty } from '../server/seed/seedData.js';

let initialized = false;

export default async function handler(req, res) {
  try {
    if (!initialized) {
      await connectDB();
      await seedDatabaseIfEmpty();
      initialized = true;
    }
    return app(req, res);
  } catch (err) {
    console.error('[Vercel API Error]', err);
    return res.status(500).json({ error: err.message || 'Database connection failed' });
  }
}
