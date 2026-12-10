import app from '../server/index.js';
import { connectDB } from '../server/config/db.js';
import { seedDatabaseIfEmpty } from '../server/seed/seedData.js';

let initPromise = null;

export default async function handler(req, res) {
  try {
    // Restore original /api/... path from Vercel's ?__path=$1 rewrite
    const urlObj = new URL(req.url, 'http://localhost');
    const pathParam = urlObj.searchParams.get('__path');
    if (pathParam !== null) {
      urlObj.searchParams.delete('__path');
      const qs = urlObj.searchParams.toString();
      req.url = `/api/${pathParam}${qs ? `?${qs}` : ''}`;
    }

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
