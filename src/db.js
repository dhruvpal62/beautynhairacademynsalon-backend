import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import { RATE_CARD_CATEGORIES, RATE_CARD_SERVICES } from './rateCardData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, '..', '.env');
if (!process.env.DATABASE_URL && fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL or DIRECT_URL must be set in backend/.env');
}

export const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  max: 10
});

export async function query(text, params = []) {
  return pool.query(text, params);
}

export async function queryOne(text, params = []) {
  const res = await pool.query(text, params);
  return res.rows[0] || null;
}

export async function queryAll(text, params = []) {
  const res = await pool.query(text, params);
  return res.rows;
}

function getServiceImage(catSlug, name, fallbackImg) {
  const n = name.toLowerCase();

  if (n.includes('eye mask')) {
    return 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('jade') || n.includes('gua sha')) {
    return 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('led light')) {
    return 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('sheet mask')) {
    return 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('serum')) {
    return 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('charcoal') || n.includes('marine algae')) {
    return 'https://images.unsplash.com/photo-1552693673-1bf958298935?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('hydraglo') || n.includes('derma')) {
    return 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('bridal')) {
    return 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('fruit') || n.includes('berry')) {
    return 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('bleach') || n.includes('detan') || n.includes('d-tan') || n.includes('dtan')) {
    return 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('eyebrow') || n.includes('forehead') || n.includes('threading')) {
    return 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('upper lip') || n.includes('face wax')) {
    return 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('bikini') || n.includes('intimate')) {
    return 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('wax')) {
    return 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('pedicure') || n.includes('feet') || n.includes('foot')) {
    return 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('nail paint') || n.includes('cut, file')) {
    return 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('manicure') || n.includes('mani')) {
    return 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('head massage') || n.includes('face & neck massage')) {
    return 'https://images.unsplash.com/photo-1519824145371-296894a0daa9?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('colour') || n.includes('henna')) {
    return 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('hair spa')) {
    return 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('polishing') || n.includes('scrub')) {
    return 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('insta light')) {
    return 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80';
  }

  return fallbackImg;
}

export async function initDatabase() {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS categories (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      icon TEXT,
      image TEXT,
      description TEXT,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS services (
      id SERIAL PRIMARY KEY,
      category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      inclusions TEXT,
      duration_mins INTEGER NOT NULL DEFAULT 45,
      original_price INTEGER NOT NULL,
      price INTEGER NOT NULL,
      rating REAL DEFAULT 4.8,
      reviews_count INTEGER DEFAULT 120,
      image TEXT,
      badge TEXT,
      service_mode TEXT DEFAULT 'both',
      is_package INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS beauticians (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      specialty TEXT NOT NULL,
      rating REAL DEFAULT 4.9,
      city TEXT DEFAULT 'Delhi NCR',
      is_available INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id SERIAL PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      discount_type TEXT NOT NULL DEFAULT 'percent',
      discount_value INTEGER NOT NULL,
      min_order INTEGER DEFAULT 0,
      max_discount INTEGER DEFAULT 1000,
      is_active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      booking_code TEXT UNIQUE NOT NULL,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT,
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      service_mode TEXT NOT NULL DEFAULT 'home',
      booking_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      discount INTEGER DEFAULT 0,
      total INTEGER NOT NULL,
      coupon_code TEXT,
      payment_method TEXT DEFAULT 'COD',
      payment_status TEXT DEFAULT 'Pending',
      status TEXT DEFAULT 'Pending',
      beautician_id INTEGER REFERENCES beauticians(id) ON DELETE SET NULL,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS booking_items (
      id SERIAL PRIMARY KEY,
      booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      service_id INTEGER,
      service_name TEXT NOT NULL,
      price INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id SERIAL PRIMARY KEY,
      phone TEXT NOT NULL,
      otp TEXT NOT NULL,
      expires_at BIGINT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE CASCADE,
      user_id INTEGER,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      comment TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS saved_addresses (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      label TEXT NOT NULL DEFAULT 'Home',
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS partner_applications (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      specialty TEXT NOT NULL,
      experience TEXT DEFAULT '1-3 Years',
      status TEXT NOT NULL DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contact_inquiries (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await seedInitialData();
}

async function seedInitialData() {
  const userCount = Number((await queryOne('SELECT COUNT(*)::int AS count FROM users')).count);
  if (userCount === 0) {
    const adminHash = bcrypt.hashSync('admin123', 10);
    const customerHash = bcrypt.hashSync('demo123', 10);

    await query(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, $5)',
      ['BNH Admin', 'admin@bnhbeauty.com', '7701959904', adminHash, 'admin']
    );

    await query(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, $5)',
      ['Ananya Sharma', 'ananya@example.com', '9811223344', customerHash, 'customer']
    );
  }

  const beauticianCount = Number(
    (await queryOne('SELECT COUNT(*)::int AS count FROM beauticians')).count
  );
  if (beauticianCount === 0) {
    const beauticians = [
      ['Priya Verma', '9810011223', 'Skin & Bridal Makeup', 4.9, 'Delhi NCR'],
      ['Neha Kapoor', '9820022334', 'Hair Stylist & Keratin Expert', 4.9, 'Mumbai'],
      ['Ritu Singh', '9830033445', 'Waxing, Mani-Pedi & Spa', 4.8, 'Delhi NCR'],
      ['Meera Nair', '9840044556', 'Hydra Facial & Aromatherapy', 5.0, 'Bangalore']
    ];
    for (const b of beauticians) {
      await query(
        'INSERT INTO beauticians (name, phone, specialty, rating, city) VALUES ($1, $2, $3, $4, $5)',
        b
      );
    }
  }

  const couponCount = Number((await queryOne('SELECT COUNT(*)::int AS count FROM coupons')).count);
  if (couponCount === 0) {
    await query(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount) VALUES ($1, $2, $3, $4, $5)',
      ['WELCOME20', 'percent', 20, 799, 500]
    );
    await query(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount) VALUES ($1, $2, $3, $4, $5)',
      ['GLOW300', 'flat', 300, 1499, 300]
    );
    await query(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount) VALUES ($1, $2, $3, $4, $5)',
      ['BRIDAL15', 'percent', 15, 2500, 2000]
    );
  }

  const svcCount = Number((await queryOne('SELECT COUNT(*)::int AS count FROM services')).count);
  if (svcCount < 100) {
    await syncOfficialRateCard();
  }

  const bookingCount = Number((await queryOne('SELECT COUNT(*)::int AS count FROM bookings')).count);
  if (bookingCount === 0) {
    const customer = await queryOne("SELECT id FROM users WHERE email = 'ananya@example.com'");
    const svc1 = await queryOne('SELECT id, name, price FROM services LIMIT 1');
    if (customer && svc1) {
      const inserted = await queryOne(
        `INSERT INTO bookings (
          booking_code, user_id, customer_name, customer_phone, customer_email,
          city, address, service_mode, booking_date, time_slot,
          subtotal, discount, total, coupon_code, payment_method, payment_status, status, beautician_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
        RETURNING id`,
        [
          'BNH-1001',
          customer.id,
          'Ananya Sharma',
          '9811223344',
          'ananya@example.com',
          'Delhi NCR',
          'Pocket 1, Mayur Vihar Phase 1, New Delhi',
          'home',
          '2026-12-10',
          '11:00 AM',
          svc1.price,
          200,
          Math.max(0, svc1.price - 200),
          'WELCOME20',
          'COD',
          'Pending',
          'Confirmed',
          1
        ]
      );
      await query(
        'INSERT INTO booking_items (booking_id, service_id, service_name, price, quantity) VALUES ($1, $2, $3, $4, $5)',
        [inserted.id, svc1.id, svc1.name, svc1.price, 1]
      );
    }
  }
}

export async function syncOfficialRateCard() {
  const catImgMap = {};
  const officialSlugs = RATE_CARD_CATEGORIES.map((c) => c.slug);

  await query('DELETE FROM categories WHERE NOT (slug = ANY($1::text[]))', [officialSlugs]);

  for (const c of RATE_CARD_CATEGORIES) {
    const existing = await queryOne('SELECT id FROM categories WHERE slug = $1', [c.slug]);
    if (existing) {
      await query(
        'UPDATE categories SET name = $1, icon = $2, image = $3, description = $4, sort_order = $5 WHERE slug = $6',
        [c.name, c.icon, c.image, c.description, c.sort_order, c.slug]
      );
    } else {
      await query(
        'INSERT INTO categories (name, slug, icon, image, description, sort_order) VALUES ($1, $2, $3, $4, $5, $6)',
        [c.name, c.slug, c.icon, c.image, c.description, c.sort_order]
      );
    }
    catImgMap[c.slug] = c.image;
  }

  const catIdMap = {};
  for (const row of await queryAll('SELECT id, slug FROM categories')) {
    catIdMap[row.slug] = row.id;
  }

  await query('DELETE FROM services');

  for (let idx = 0; idx < RATE_CARD_SERVICES.length; idx++) {
    const [catSlug, name, desc, dur, mrp, price, badge, isPkg] = RATE_CARD_SERVICES[idx];
    const slug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      (idx + 1);
    const rating = idx % 3 === 0 ? 4.9 : 4.8;
    const reviews = 180 + ((idx * 37) % 1400);

    await query(
      `INSERT INTO services (
        category_id, name, slug, description, inclusions, duration_mins,
        original_price, price, rating, reviews_count, image, badge, service_mode, is_package, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'both', $13, 1)`,
      [
        catIdMap[catSlug],
        name,
        slug,
        desc,
        'Sealed Monodose Kit|Verified Female Expert|Hygienic Disposable Tools',
        dur,
        mrp,
        price,
        rating,
        reviews,
        getServiceImage(catSlug, name, catImgMap[catSlug]),
        badge,
        isPkg
      ]
    );
  }

  return {
    categories: RATE_CARD_CATEGORIES.length,
    services: RATE_CARD_SERVICES.length
  };
}
