import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { seedDatabaseIfEmpty } from './seed/seedData.js';
import homeRoutes from './routes/homeRoutes.js';
import libraryRoutes from './routes/libraryRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'ete-spotify-mern', timestamp: new Date().toISOString() });
});

app.use('/api/home', homeRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/media', mediaRoutes);

// API 404 handler for diagnostics
app.use('/api', (req, res) => {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

async function startServer() {
  await connectDB();
  await seedDatabaseIfEmpty();
  app.listen(PORT, () => {
    console.log(`[Express] API server listening on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('[Startup Failed]', err);
    process.exit(1);
  });
}

export default app;

