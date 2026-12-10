import app from '../server/index.js';
import { connectDB } from '../server/config/db.js';
import { seedDatabaseIfEmpty } from '../server/seed/seedData.js';

let initPromise = null;

export default async function handler(req, res) {
  try {
    if (!initPromise) {
      initPromise = (async () => {
        await connectDB();
        await seedDatabaseIfEmpty();
      })().catch((err) => {
        initPromise = null;
        throw err;
      });
    }
    await initPromise;
    return app(req, res);
  } catch (err) {
    console.error('[Vercel API Error]', err);
    return res.status(500).json({ error: err.message || 'Database connection failed' });
  }
}

