import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import { MAIN_CATEGORIES, SUBCATEGORIES, ALL_SERVICES } from './rateCardData.js';
import { buildDefaultServiceFaqs } from './serviceFaqs.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, '..', '.env');
if (!process.env.DATABASE_URL && fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const connectionString = process.env.DATABASE_URL || process.env.DIRECT_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL or DIRECT_URL must be set in backend/.env');
}

export const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  max: 6,
  idleTimeoutMillis: 15000,
  connectionTimeoutMillis: 25000,
  keepAlive: true
});

pool.on('error', (err) => {
  console.error('[DB Pool Error] Idle PostgreSQL client error:', err?.message || err);
});

export async function query(text, params = []) {
  try {
    return await pool.query(text, params);
  } catch (err) {
    const isReadOnly = /^\s*(SELECT|WITH)\b/i.test(String(text || ''));
    const isTransient = err?.code === 'ECONNRESET' || err?.code === 'EPIPE';
    if (isReadOnly && isTransient) {
      return pool.query(text, params);
    }
    throw err;
  }
}

export async function queryOne(text, params = []) {
  const res = await query(text, params);
  return res.rows[0] || null;
}

export async function queryAll(text, params = []) {
  const res = await query(text, params);
  return res.rows;
}

const IMAGE_POOLS = {
  waxing: [
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733556/bnh-services/bnh_custom_waxing.jpg',
    'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80'
  ],
  facial: [
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733557/bnh-services/bnh_custom_hydraglo_facial.jpg',
    'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1552693673-1bf958298935?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=600&q=80'
  ],
  mani: [
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733558/bnh-services/bnh_custom_manipedi.jpg',
    'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=600&q=80'
  ],
  pedi: [
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733558/bnh-services/bnh_custom_manipedi.jpg',
    'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80'
  ],
  hair: [
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733559/bnh-services/bnh_custom_hair_spa.jpg',
    'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=600&q=80'
  ],
  spa: [
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733554/bnh-services/bnh_custom_spa.png',
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733564/bnh-services/bnh_custom_body_polishing.jpg',
    'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&w=600&q=80'
  ],
  polishing: [
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733564/bnh-services/bnh_custom_body_polishing.jpg',
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733554/bnh-services/bnh_custom_spa.png',
    'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80'
  ],
  laser: [
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733566/bnh-services/bnh_custom_laser.jpg',
    'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=600&q=80'
  ],
  toning: [
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733567/bnh-services/bnh_custom_body_toning.jpg',
    'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80'
  ],
  makeup: [
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733563/bnh-services/bnh_custom_bridal_makeup.jpg',
    'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=600&q=80'
  ],
  bridal: [
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733563/bnh-services/bnh_custom_bridal_makeup.jpg',
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=600&q=80'
  ],
  threading: [
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733565/bnh-services/bnh_custom_threading_cleanup.jpg',
    'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=600&q=80'
  ]
};

function pickFrom(pool, idx) {
  return pool[idx % pool.length];
}

function getServiceImage(mainCatSlug, subCatSlug, name, idx = 0) {
  const n = name.toLowerCase();

  // Exact keyword matches first
  if (n.includes('eye mask')) return 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=600&q=80';
  if (n.includes('jade') || n.includes('gua sha')) return 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=600&q=80';
  if (n.includes('sheet mask')) return 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=600&q=80';
  if (n.includes('serum')) return 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80';
  if (n.includes('charcoal') || n.includes('marine algae')) return 'https://images.unsplash.com/photo-1552693673-1bf958298935?auto=format&fit=crop&w=600&q=80';
  if (n.includes('saree') || n.includes('lehenga') || n.includes('dupatta')) return 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=600&q=80';
  if (n.includes('eye makeup') || n.includes('eye glam') || n.includes('lashes')) return 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=600&q=80';
  if (n.includes('bridal') || n.includes('wedding') || n.includes('engagement') || n.includes('roka')) return pickFrom(IMAGE_POOLS.bridal, idx);
  if (n.includes('hair style') || n.includes('floral bun') || n.includes('curls') || n.includes('colour') || n.includes('henna') || n.includes('hair spa')) return pickFrom(IMAGE_POOLS.hair, idx);
  if (n.includes('pedicure') || n.includes('feet') || n.includes('foot')) return pickFrom(IMAGE_POOLS.pedi, idx);
  if (n.includes('manicure') || n.includes('mani') || n.includes('nail')) return pickFrom(IMAGE_POOLS.mani, idx);
  if (n.includes('wax')) return pickFrom(IMAGE_POOLS.waxing, idx);
  if (n.includes('threading') || n.includes('eyebrow') || n.includes('forehead')) return pickFrom(IMAGE_POOLS.threading, idx);

  // Category / Subcategory fallbacks
  if (mainCatSlug === 'laser') return pickFrom(IMAGE_POOLS.laser, idx);
  if (mainCatSlug === 'body-toning') return pickFrom(IMAGE_POOLS.toning, idx);
  if (mainCatSlug === 'body-polishing' || subCatSlug.includes('polishing')) return pickFrom(IMAGE_POOLS.polishing, idx);
  if (mainCatSlug === 'spa') return pickFrom(IMAGE_POOLS.spa, idx);
  if (mainCatSlug === 'makeup') return pickFrom(IMAGE_POOLS.makeup, idx);
  if (mainCatSlug === 'hydraglo-facial' || subCatSlug.includes('facial') || subCatSlug.includes('clean-up')) return pickFrom(IMAGE_POOLS.facial, idx);

  return pickFrom(IMAGE_POOLS.facial, idx);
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

    CREATE TABLE IF NOT EXISTS subcategories (
      id SERIAL PRIMARY KEY,
      category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS daily_visitor_stats (
      visit_date DATE PRIMARY KEY,
      total_visits INTEGER NOT NULL DEFAULT 0,
      unique_visitors INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS daily_unique_visitors (
      visit_date DATE NOT NULL,
      visitor_id TEXT NOT NULL,
      first_seen_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      last_seen_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      visit_count INTEGER NOT NULL DEFAULT 1,
      PRIMARY KEY (visit_date, visitor_id)
    );

    CREATE TABLE IF NOT EXISTS job_vacancies (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      department TEXT DEFAULT 'Salon & Beauty',
      location TEXT NOT NULL DEFAULT 'Mayur Vihar Phase 1, New Delhi',
      job_type TEXT NOT NULL DEFAULT 'Full-Time',
      experience TEXT DEFAULT '1-3 Years',
      salary_range TEXT,
      description TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS job_applications (
      id SERIAL PRIMARY KEY,
      vacancy_id INTEGER REFERENCES job_vacancies(id) ON DELETE SET NULL,
      job_title TEXT NOT NULL,
      applicant_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      city TEXT DEFAULT 'Delhi NCR',
      experience TEXT,
      cover_note TEXT,
      resume_url TEXT,
      status TEXT NOT NULL DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS user_login_logs (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      phone TEXT,
      email TEXT,
      login_method TEXT NOT NULL DEFAULT 'otp',
      ip_address TEXT,
      user_agent TEXT,
      logged_in_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS user_activity_logs (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      phone TEXT,
      email TEXT,
      activity_type TEXT NOT NULL,
      title TEXT NOT NULL,
      details TEXT,
      metadata TEXT DEFAULT '{}',
      ip_address TEXT,
      user_agent TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS login_count INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_ip TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified INTEGER NOT NULL DEFAULT 1;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS last_otp_at TIMESTAMP;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_attempts INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS last_activity_at TIMESTAMP;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS last_activity_type TEXT;
    ALTER TABLE bookings ADD COLUMN IF NOT EXISTS razorpay_order_id TEXT;
    ALTER TABLE bookings ADD COLUMN IF NOT EXISTS razorpay_payment_id TEXT;
    ALTER TABLE bookings ADD COLUMN IF NOT EXISTS hygiene_kit_fee INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE bookings ADD COLUMN IF NOT EXISTS platform_tax_fee INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE services ADD COLUMN IF NOT EXISTS video_url TEXT;
    ALTER TABLE services ADD COLUMN IF NOT EXISTS subcategory_id INTEGER REFERENCES subcategories(id) ON DELETE SET NULL;
    ALTER TABLE services ADD COLUMN IF NOT EXISTS gallery_images TEXT DEFAULT '[]';
    ALTER TABLE services ADD COLUMN IF NOT EXISTS gallery_videos TEXT DEFAULT '[]';
    ALTER TABLE services ADD COLUMN IF NOT EXISTS rich_details TEXT DEFAULT '{}';
    ALTER TABLE coupons ADD COLUMN IF NOT EXISTS is_public INTEGER DEFAULT 1;
    ALTER TABLE coupons ADD COLUMN IF NOT EXISTS allowed_phone TEXT;
    ALTER TABLE coupons ADD COLUMN IF NOT EXISTS max_uses_per_user INTEGER DEFAULT 0;
    ALTER TABLE coupons ADD COLUMN IF NOT EXISTS max_total_uses INTEGER DEFAULT 0;
    ALTER TABLE coupons ADD COLUMN IF NOT EXISTS expires_at TEXT;
    ALTER TABLE coupons ADD COLUMN IF NOT EXISTS description TEXT;
    ALTER TABLE reviews ADD COLUMN IF NOT EXISTS is_featured INTEGER DEFAULT 0;
    ALTER TABLE reviews ADD COLUMN IF NOT EXISTS is_verified INTEGER DEFAULT 1;
    ALTER TABLE categories ADD COLUMN IF NOT EXISTS is_active INTEGER NOT NULL DEFAULT 1;
    ALTER TABLE subcategories ADD COLUMN IF NOT EXISTS image TEXT;
    ALTER TABLE subcategories ADD COLUMN IF NOT EXISTS description TEXT;
    ALTER TABLE subcategories ADD COLUMN IF NOT EXISTS is_active INTEGER NOT NULL DEFAULT 1;
    ALTER TABLE beauticians ADD COLUMN IF NOT EXISTS email TEXT;
    ALTER TABLE beauticians ADD COLUMN IF NOT EXISTS experience TEXT DEFAULT '1-3 Years';
    ALTER TABLE beauticians ADD COLUMN IF NOT EXISTS service_mode TEXT DEFAULT 'both';
    ALTER TABLE beauticians ADD COLUMN IF NOT EXISTS categories_json TEXT DEFAULT '[]';
    ALTER TABLE beauticians ADD COLUMN IF NOT EXISTS address TEXT;
    ALTER TABLE beauticians ADD COLUMN IF NOT EXISTS id_proof TEXT;
    ALTER TABLE beauticians ADD COLUMN IF NOT EXISTS photo TEXT;
    ALTER TABLE beauticians ADD COLUMN IF NOT EXISTS notes TEXT;
    ALTER TABLE beauticians ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

    INSERT INTO app_settings (key, value) VALUES
      ('hygiene_kit_fee', '69'),
      ('platform_tax_fee', '125')
    ON CONFLICT (key) DO NOTHING;
  `);

  await seedInitialData();
}

export async function getPricingSettings() {
  const rows = await queryAll(
    "SELECT key, value FROM app_settings WHERE key IN ('hygiene_kit_fee', 'platform_tax_fee')"
  );
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const hygieneRaw = Number(map.get('hygiene_kit_fee'));
  const taxRaw = Number(map.get('platform_tax_fee'));
  return {
    hygiene_kit_fee: Number.isFinite(hygieneRaw) && hygieneRaw >= 0 ? Math.round(hygieneRaw) : 69,
    platform_tax_fee: Number.isFinite(taxRaw) && taxRaw >= 0 ? Math.round(taxRaw) : 125
  };
}

export function normalizeUrlArray(raw) {
  let arr = raw;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      arr = JSON.parse(trimmed);
    } catch {
      arr = trimmed.split(/[\n,|]+/);
    }
  }
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const clean = String(item || '').trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

export function normalizeTextArray(raw) {
  let arr = raw;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      arr = JSON.parse(trimmed);
    } catch {
      arr = trimmed.split('\n');
    }
  }
  if (!Array.isArray(arr)) return [];
  return arr.map((item) => String(item || '').trim()).filter(Boolean);
}

export function normalizeRichDetails(raw) {
  let obj = raw;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) {
      obj = {};
    } else {
      try {
        obj = JSON.parse(trimmed);
      } catch {
        obj = {};
      }
    }
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) obj = {};

  const procedure_steps = Array.isArray(obj.procedure_steps)
    ? obj.procedure_steps
        .map((st) => ({
          title: String(st?.title || '').trim(),
          description: String(st?.description || '').trim(),
          duration: String(st?.duration || '').trim(),
          image: String(st?.image || '').trim(),
          video_url: String(st?.video_url || '').trim()
        }))
        .filter((st) => st.title || st.description || st.image || st.video_url)
    : [];

  const products_used = Array.isArray(obj.products_used)
    ? obj.products_used
        .map((p) => ({
          name: String(p?.name || '').trim(),
          detail: String(p?.detail || '').trim(),
          image: String(p?.image || '').trim()
        }))
        .filter((p) => p.name || p.detail || p.image)
    : [];

  const faqs = Array.isArray(obj.faqs)
    ? obj.faqs
        .map((f) => ({
          question: String(f?.question || '').trim(),
          answer: String(f?.answer || '').trim()
        }))
        .filter((f) => f.question && f.answer)
        .slice(0, 5)
    : [];

  const extra_sections = Array.isArray(obj.extra_sections)
    ? obj.extra_sections
        .map((sec) => ({
          title: String(sec?.title || '').trim(),
          content: String(sec?.content || '').trim(),
          image: String(sec?.image || '').trim()
        }))
        .filter((sec) => sec.title || sec.content || sec.image)
    : [];

  const illustrative_comparisons = Array.isArray(obj.illustrative_comparisons)
    ? obj.illustrative_comparisons
        .map((c, idx) => {
          const source = c?.source === 'owner-verified' ? 'owner-verified' : 'ai-generated';
          const illustrationOnly = source === 'owner-verified' ? Boolean(c?.illustration_only) : true;
          const defaultDisclosure = illustrationOnly
            ? 'AI-generated illustration — not actual client results. Finish may vary.'
            : '';
          return {
            key: String(c?.key || '').trim() || `comparison-${idx + 1}`,
            title: String(c?.title || 'Illustrative Before & After').trim(),
            description: String(c?.description || '').trim(),
            before_image: String(c?.before_image || '').trim(),
            after_image: String(c?.after_image || '').trim(),
            result_detail_image: String(c?.result_detail_image || '').trim(),
            comparison_image: String(c?.comparison_image || '').trim(),
            before_alt: String(c?.before_alt || '').trim(),
            after_alt: String(c?.after_alt || '').trim(),
            detail_alt: String(c?.detail_alt || '').trim(),
            comparison_alt: String(c?.comparison_alt || '').trim(),
            source,
            illustration_only: illustrationOnly,
            disclosure: String(c?.disclosure || '').trim() || defaultDisclosure,
            before_public_id: String(c?.before_public_id || '').trim(),
            after_public_id: String(c?.after_public_id || '').trim(),
            detail_public_id: String(c?.detail_public_id || '').trim(),
            comparison_public_id: String(c?.comparison_public_id || '').trim(),
            updated_at: String(c?.updated_at || '').trim()
          };
        })
        .filter(
          (c) =>
            c.before_image ||
            c.after_image ||
            c.result_detail_image ||
            c.comparison_image ||
            c.description
        )
    : [];

  const galleryMetaSeen = new Set();
  const gallery_meta = Array.isArray(obj.gallery_meta)
    ? obj.gallery_meta
        .map((m) => ({
          url: String(m?.url || '').trim(),
          caption: String(m?.caption || '').trim(),
          source: m?.source === 'owner-verified' ? 'owner-verified' : 'ai-generated',
          disclosure: String(m?.disclosure || '').trim()
        }))
        .filter((m) => {
          if (!m.url || galleryMetaSeen.has(m.url)) return false;
          galleryMetaSeen.add(m.url);
          return Boolean(m.caption || m.disclosure);
        })
    : [];

  return {
    overview_text: String(obj.overview_text || '').trim(),
    overview_images: normalizeUrlArray(obj.overview_images),
    procedure_steps,
    benefits: normalizeTextArray(obj.benefits),
    products_used,
    suitable_for: String(obj.suitable_for || '').trim(),
    before_care: normalizeTextArray(obj.before_care),
    after_care: normalizeTextArray(obj.after_care),
    faqs,
    extra_sections,
    illustrative_comparisons,
    gallery_meta
  };
}

export function formatServiceRow(row) {
  if (!row) return row;
  const rich = normalizeRichDetails(row.rich_details);
  return {
    ...row,
    gallery_images: normalizeUrlArray(row.gallery_images),
    gallery_videos: normalizeUrlArray(row.gallery_videos),
    rich_details: rich
  };
}

export async function ensureAllServicesHaveFiveFaqs() {
  const rows = await queryAll(
    `SELECT s.id, s.name, s.duration_mins, s.service_mode, s.inclusions, s.is_package, s.rich_details,
            c.slug AS category_slug, sub.slug AS subcategory_slug
     FROM services s
     JOIN categories c ON c.id = s.category_id
     LEFT JOIN subcategories sub ON sub.id = s.subcategory_id`
  );

  let updatedCount = 0;
  for (const row of rows) {
    const rich = normalizeRichDetails(row.rich_details);
    if (Array.isArray(rich.faqs) && rich.faqs.length >= 1) continue;

    rich.faqs = buildDefaultServiceFaqs(row).slice(0, 5);
    await query('UPDATE services SET rich_details = $1 WHERE id = $2', [
      JSON.stringify(rich),
      row.id
    ]);
    updatedCount += 1;
  }
  return updatedCount;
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

  const subCount = Number((await queryOne('SELECT COUNT(*)::int AS count FROM subcategories')).count);
  const svcCount = Number((await queryOne('SELECT COUNT(*)::int AS count FROM services')).count);
  if (subCount === 0 || svcCount < ALL_SERVICES.length) {
    await syncOfficialRateCard();
  }

  await ensureAllServicesHaveFiveFaqs();
}

export async function syncOfficialRateCard() {
  const officialSlugs = MAIN_CATEGORIES.map((c) => c.slug);
  await query('DELETE FROM categories WHERE NOT (slug = ANY($1::text[]))', [officialSlugs]);

  for (const c of MAIN_CATEGORIES) {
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
  }

  const catIdMap = {};
  for (const row of await queryAll('SELECT id, slug FROM categories')) {
    catIdMap[row.slug] = row.id;
  }

  // Sync Subcategories
  const officialSubSlugs = SUBCATEGORIES.map((s) => s[2]);
  await query('DELETE FROM subcategories WHERE NOT (slug = ANY($1::text[]))', [officialSubSlugs]);

  for (const [mainSlug, name, slug, sortOrder] of SUBCATEGORIES) {
    const catId = catIdMap[mainSlug];
    const existingSub = await queryOne('SELECT id FROM subcategories WHERE slug = $1', [slug]);
    if (existingSub) {
      await query(
        'UPDATE subcategories SET category_id = $1, name = $2, sort_order = $3 WHERE slug = $4',
        [catId, name, sortOrder, slug]
      );
    } else {
      await query(
        'INSERT INTO subcategories (category_id, name, slug, sort_order) VALUES ($1, $2, $3, $4)',
        [catId, name, slug, sortOrder]
      );
    }
  }

  const subIdMap = {};
  for (const row of await queryAll('SELECT id, slug FROM subcategories')) {
    subIdMap[row.slug] = row.id;
  }

  await query('DELETE FROM services');

  // Batch insert all services in chunks of 40 for fast Supabase execution
  const CHUNK_SIZE = 40;
  for (let start = 0; start < ALL_SERVICES.length; start += CHUNK_SIZE) {
    const chunk = ALL_SERVICES.slice(start, start + CHUNK_SIZE);
    const values = [];
    const placeholders = [];

    chunk.forEach(([mainSlug, subSlug, name, desc, dur, mrp, price, badge, isPkg], offset) => {
      const idx = start + offset;
      const slug =
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') +
        '-' +
        (idx + 1);
      const rating = idx % 3 === 0 ? 4.9 : 4.8;
      const reviews = 180 + ((idx * 37) % 1400);
      const base = offset * 14;

      placeholders.push(
        `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9}, $${base + 10}, $${base + 11}, $${base + 12}, $${base + 13}, 'both', $${base + 14}, 1)`
      );
      values.push(
        catIdMap[mainSlug],
        subIdMap[subSlug] || null,
        name,
        slug,
        desc,
        'Sealed Monodose Kit|Verified Female Expert|Hygienic Disposable Tools',
        dur,
        mrp,
        price,
        rating,
        reviews,
        getServiceImage(mainSlug, subSlug, name, idx),
        badge,
        isPkg
      );
    });

    await query(
      `INSERT INTO services (
        category_id, subcategory_id, name, slug, description, inclusions, duration_mins,
        original_price, price, rating, reviews_count, image, badge, service_mode, is_package, is_active
      ) VALUES ${placeholders.join(', ')}`,
      values
    );
  }

  await ensureAllServicesHaveFiveFaqs();

  return {
    categories: MAIN_CATEGORIES.length,
    subcategories: SUBCATEGORIES.length,
    services: ALL_SERVICES.length
  };
}
