import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

import { db, initDatabase } from './db.js';
import authRoutes from './routes/auth.js';
import servicesRoutes from './routes/services.js';
import bookingsRoutes from './routes/bookings.js';
import adminRoutes from './routes/admin.js';
import featuresRoutes from './routes/features.js';

initDatabase();

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((s) => s.trim())
  : true;

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'B&H Beauty & Hair API', health: '/api/health' });
});

app.get('/api/health', (_req, res) => {
  const categories = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;
  const services = db.prepare('SELECT COUNT(*) AS count FROM services').get().count;
  res.json({ status: 'ok', db: 'connected', categories, services, service: 'BNH Beauty & Hair API' });
});

app.use('/api/auth', authRoutes);
app.use('/api', servicesRoutes);
app.use('/api', featuresRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`BNH Beauty Backend running on http://localhost:${PORT} (LAN: http://0.0.0.0:${PORT})`);
});
