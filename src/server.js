import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

import { initDatabase, queryOne } from './db.js';
import authRoutes from './routes/auth.js';
import servicesRoutes from './routes/services.js';
import bookingsRoutes from './routes/bookings.js';
import adminRoutes from './routes/admin.js';
import featuresRoutes from './routes/features.js';

const app = express();
const PORT = process.env.PORT || 5000;

const configuredOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
      .map((s) => s.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  : [];

const defaultAllowedOrigins = [
  'https://beautynhairacademynsalon.netlify.app',
  'https://beautynhairacademynsalon-admin.netlify.app',
  'https://www.bnhbeautyservice.com',
  'https://bnhbeautyservice.com',
  'https://admin.bnhbeautyservice.com'
];

const LOCAL_OR_LAN_ORIGIN_RE =
  /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d+)?$/;

const corsOptions = {
  origin(origin, callback) {
    if (
      !origin ||
      LOCAL_OR_LAN_ORIGIN_RE.test(origin) ||
      defaultAllowedOrigins.includes(origin) ||
      configuredOrigins.includes(origin)
    ) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true
};

app.options('*', cors(corsOptions));
app.use(cors(corsOptions));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(express.json({ limit: '5mb' }));

app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'B&H Beauty & Hair API (Supabase PostgreSQL)', health: '/api/health' });
});

app.get('/api/health', async (_req, res, next) => {
  try {
    const categories = (await queryOne('SELECT COUNT(*)::int AS count FROM categories')).count;
    const services = (await queryOne('SELECT COUNT(*)::int AS count FROM services')).count;
    res.json({
      status: 'ok',
      db: 'supabase-postgresql',
      categories,
      services,
      service: 'BNH Beauty & Hair API'
    });
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api', servicesRoutes);
app.use('/api', featuresRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File is too large. Maximum allowed upload size is 50 MB.' });
  }
  const status = err?.status || err?.http_code || 500;
  res.status(status >= 400 && status < 600 ? status : 500).json({
    error: err?.message && status < 500 ? err.message : 'Internal server error'
  });
});

initDatabase()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      const nets = os.networkInterfaces();
      const lanIps = [];
      for (const addrs of Object.values(nets)) {
        for (const addr of addrs || []) {
          if (addr.family === 'IPv4' && !addr.internal) {
            lanIps.push(addr.address);
          }
        }
      }
      console.log(`BNH Beauty Backend running on http://localhost:${PORT} (Supabase PostgreSQL connected)`);
      for (const ip of lanIps) {
        console.log(`BNH Beauty Backend LAN URL: http://${ip}:${PORT}/api`);
      }
    });
  })
  .catch((err) => {
    console.error('Failed to connect/initialize Supabase database:', err);
    process.exit(1);
  });
