import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RATE_CARD_CATEGORIES, RATE_CARD_SERVICES } from './rateCardData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'database.sqlite');

export const db = new DatabaseSync(dbPath);

// Enable foreign keys & WAL mode for better concurrency
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      icon TEXT,
      image TEXT,
      description TEXT,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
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
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS beauticians (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      specialty TEXT NOT NULL,
      rating REAL DEFAULT 4.9,
      city TEXT DEFAULT 'Delhi NCR',
      is_available INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      discount_type TEXT NOT NULL DEFAULT 'percent',
      discount_value INTEGER NOT NULL,
      min_order INTEGER DEFAULT 0,
      max_discount INTEGER DEFAULT 1000,
      is_active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_code TEXT UNIQUE NOT NULL,
      user_id INTEGER,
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
      beautician_id INTEGER,
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (beautician_id) REFERENCES beauticians(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS booking_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL,
      service_id INTEGER,
      service_name TEXT NOT NULL,
      price INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      otp TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      service_id INTEGER NOT NULL,
      user_id INTEGER,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      comment TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS saved_addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      label TEXT NOT NULL DEFAULT 'Home',
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS partner_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      specialty TEXT NOT NULL,
      experience TEXT DEFAULT '1-3 Years',
      status TEXT NOT NULL DEFAULT 'Pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contact_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  seedInitialData();
}

function seedInitialData() {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount === 0) {
    const adminHash = bcrypt.hashSync('admin123', 10);
    const customerHash = bcrypt.hashSync('demo123', 10);

    db.prepare(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)'
    ).run('BNH Admin', 'admin@bnhbeauty.com', '9876543210', adminHash, 'admin');

    db.prepare(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)'
    ).run('Ananya Sharma', 'ananya@example.com', '9811223344', customerHash, 'customer');
  }

  const catCount = db.prepare('SELECT COUNT(*) as count FROM categories').get().count;
  if (catCount === 0) {
    const categories = [
      {
        name: 'Salon at Home',
        slug: 'salon-at-home',
        icon: 'Sparkles',
        image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
        description: 'Waxing, threading, cleanup & everyday grooming at your doorstep',
        sort_order: 1
      },
      {
        name: 'Hair Care & Styling',
        slug: 'hair-care',
        icon: 'Scissors',
        image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
        description: 'Haircut, keratin, hair spa, global color & blowouts',
        sort_order: 2
      },
      {
        name: 'Facial & Skin Rituals',
        slug: 'facial-skin',
        icon: 'Droplets',
        image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80',
        description: 'Hydra facials, O3+ glow facials, de-tan & anti-aging rituals',
        sort_order: 3
      },
      {
        name: 'Bridal & Party Makeup',
        slug: 'bridal-makeup',
        icon: 'Crown',
        image: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=600&q=80',
        description: 'HD & Airbrush bridal makeup, saree draping & party glam',
        sort_order: 4
      },
      {
        name: 'Spa & Body Massage',
        slug: 'spa-massage',
        icon: 'Flower2',
        image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80',
        description: 'Aromatherapy, Swedish & deep tissue relaxation at home',
        sort_order: 5
      },
      {
        name: 'Manicure & Pedicure',
        slug: 'nail-studio',
        icon: 'Gem',
        image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=600&q=80',
        description: 'Crystal spa mani-pedi, gel polish & nail extensions',
        sort_order: 6
      },
      {
        name: 'Value Packages',
        slug: 'packages',
        icon: 'Gift',
        image: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=600&q=80',
        description: 'Curated combo deals with up to 45% savings',
        sort_order: 7
      }
    ];

    const insertCat = db.prepare(
      'INSERT INTO categories (name, slug, icon, image, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
    );
    for (const c of categories) {
      insertCat.run(c.name, c.slug, c.icon, c.image, c.description, c.sort_order);
    }
  }

  const svcCount = db.prepare('SELECT COUNT(*) as count FROM services').get().count;
  if (svcCount === 0) {
    const catMap = {};
    for (const row of db.prepare('SELECT id, slug FROM categories').all()) {
      catMap[row.slug] = row.id;
    }

    const services = [
      {
        category_id: catMap['facial-skin'],
        name: 'O3+ Bridal Glow Facial (Monodose Kit)',
        slug: 'o3-bridal-glow-facial',
        description: 'Sealed single-use O3+ monodose kit for instant glass-skin radiance, deep pore cleansing, and tan removal.',
        inclusions: 'Cleansing Milk|Micro-Exfoliation|Steam & Blackhead Removal|O3+ Glow Serum Massage|Peel-off Rubber Mask|Sunscreen Finish',
        duration_mins: 60,
        original_price: 2199,
        price: 1399,
        rating: 4.9,
        reviews_count: 1420,
        image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=700&q=80',
        badge: 'Bestseller',
        service_mode: 'both',
        is_package: 0
      },
      {
        category_id: catMap['facial-skin'],
        name: 'Korean Hydra-Glow Facial',
        slug: 'korean-hydra-glow-facial',
        description: 'Deep hydration facial with hyaluronic infusion and ultrasonic scrubber for plump, dewy skin.',
        inclusions: 'Aqua Peel Cleansing|Ultrasonic Extraction|Hyaluronic Ampoule|LED Light Therapy|Hydro-Jelly Mask',
        duration_mins: 75,
        original_price: 2999,
        price: 1899,
        rating: 4.9,
        reviews_count: 860,
        image: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=700&q=80',
        badge: 'Trending',
        service_mode: 'both',
        is_package: 0
      },
      {
        category_id: catMap['salon-at-home'],
        name: 'Rica Roll-On Full Body Waxing',
        slug: 'rica-full-body-waxing',
        description: 'Painless Italian Rica white chocolate & aloe wax for silky smooth skin without redness or bumps.',
        inclusions: 'Full Arms & Underarms|Full Legs|Pre-wax Lotion|Post-wax Soothing Oil|Disposable Spatulas & Strips',
        duration_mins: 60,
        original_price: 1699,
        price: 999,
        rating: 4.8,
        reviews_count: 2310,
        image: 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=700&q=80',
        badge: '41% OFF',
        service_mode: 'home',
        is_package: 0
      },
      {
        category_id: catMap['hair-care'],
        name: 'L\'Oréal Hair Spa & Deep Conditioning',
        slug: 'loreal-hair-spa',
        description: 'Nourishing L\'Oréal Mythic Oil & Aminexil scalp massage with steam therapy to repair dry, frizzy hair.',
        inclusions: 'Hair Wash|L\'Oréal Cream Application|20-min Acupressure Head Massage|Steam Infusion|Blast Dry & Styling',
        duration_mins: 55,
        original_price: 1499,
        price: 899,
        rating: 4.8,
        reviews_count: 1105,
        image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=700&q=80',
        badge: 'Popular',
        service_mode: 'both',
        is_package: 0
      },
      {
        category_id: catMap['hair-care'],
        name: 'Designer Haircut & Blowout Styling',
        slug: 'designer-haircut-blowout',
        description: 'Precision layered, feather, or bob haircut by senior stylist followed by bouncy salon blowout.',
        inclusions: 'Style Consultation|Precision Haircut|Wash & Conditioning|Volumizing Blow Dry',
        duration_mins: 45,
        original_price: 999,
        price: 599,
        rating: 4.7,
        reviews_count: 950,
        image: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=700&q=80',
        badge: 'Top Rated',
        service_mode: 'both',
        is_package: 0
      },
      {
        category_id: catMap['hair-care'],
        name: 'Keratin Smooth & Shine Treatment',
        slug: 'keratin-smooth-treatment',
        description: 'Formaldehyde-free Brazilian keratin treatment for frizz-free, mirror-shine hair lasting up to 4 months.',
        inclusions: 'Clarifying Wash|Keratin Protein Infusion|Thermal Sealing|Post-Care Serum',
        duration_mins: 150,
        original_price: 5999,
        price: 3499,
        rating: 4.9,
        reviews_count: 540,
        image: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=700&q=80',
        badge: '42% OFF',
        service_mode: 'both',
        is_package: 0
      },
      {
        category_id: catMap['bridal-makeup'],
        name: 'HD Party Makeup & Hair Styling',
        slug: 'hd-party-makeup',
        description: 'Long-wear MAC & Huda Beauty HD makeup with lashes, hair styling, and outfit/dupatta draping.',
        inclusions: 'Skin Prep & Primer|HD Foundation & Contour|Eye Makeup & Mink Lashes|Hairstyle (Curls/Bun)|Dupatta/Saree Draping',
        duration_mins: 90,
        original_price: 4500,
        price: 2799,
        rating: 4.9,
        reviews_count: 780,
        image: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=700&q=80',
        badge: 'Celebrity Choice',
        service_mode: 'both',
        is_package: 0
      },
      {
        category_id: catMap['bridal-makeup'],
        name: 'Royal Airbrush Bridal Package',
        slug: 'royal-airbrush-bridal',
        description: 'Complete luxury bridal look using Temptu Airbrush + international luxury brands with pre-bridal trial.',
        inclusions: 'Airbrush HD Makeup|Luxury Eye & Lip Glam|Hair Extensions & Floral Bun|3D Mink Lashes|Lehenga & Veil Draping',
        duration_mins: 180,
        original_price: 18999,
        price: 12999,
        rating: 5.0,
        reviews_count: 310,
        image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=700&q=80',
        badge: 'Bridal Exclusive',
        service_mode: 'both',
        is_package: 1
      },
      {
        category_id: catMap['spa-massage'],
        name: 'Aromatherapy Stress-Relief Body Spa',
        slug: 'aromatherapy-body-spa',
        description: '60-minute full body relaxation massage using warm lavender & sweet almond essential oils.',
        inclusions: 'Foot Soak Ritual|60-min Full Body Massage|Neck & Shoulder Release|Head Massage',
        duration_mins: 65,
        original_price: 1999,
        price: 1199,
        rating: 4.9,
        reviews_count: 1640,
        image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=700&q=80',
        badge: 'Relaxing',
        service_mode: 'home',
        is_package: 0
      },
      {
        category_id: catMap['nail-studio'],
        name: 'Crystal Rose Spa Manicure & Pedicure',
        slug: 'crystal-rose-mani-pedi',
        description: 'Detoxifying crystal soak, cuticle care, rose scrub, heel smoothing, massage, and gel-finish nail paint.',
        inclusions: 'Crystal Jelly Soak|Cuticle & Nail Shaping|Rose Sugar Scrub|15-min Hand & Foot Massage|OPI Nail Polish',
        duration_mins: 70,
        original_price: 1599,
        price: 949,
        rating: 4.8,
        reviews_count: 920,
        image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=700&q=80',
        badge: 'Value Combo',
        service_mode: 'both',
        is_package: 0
      },
      {
        category_id: catMap['packages'],
        name: 'Monthly Essential Grooming Combo',
        slug: 'monthly-essential-combo',
        description: 'All-in-one monthly maintenance: Rica Full Arms + Legs + Underarms Waxing, Eyebrow Threading, Upper Lip & Lotus Cleanup.',
        inclusions: 'Rica Full Arms & Underarms|Rica Full Legs|Lotus Herbals Cleanup|Eyebrows & Upper Lip Threading|Face De-Tan Pack',
        duration_mins: 110,
        original_price: 2899,
        price: 1599,
        rating: 4.9,
        reviews_count: 3120,
        image: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=700&q=80',
        badge: '45% OFF • Bestseller',
        service_mode: 'home',
        is_package: 1
      },
      {
        category_id: catMap['packages'],
        name: 'Pre-Party Glow & Hair Glam Package',
        slug: 'pre-party-glow-package',
        description: 'Get event-ready in 2 hours: O3+ Express Facial, L\'Oréal Hair Spa + Blowdry, and Classic Manicure.',
        inclusions: 'O3+ Express Glow Facial|L\'Oréal Hair Spa|Volumizing Blowout|Classic Manicure & Polish',
        duration_mins: 120,
        original_price: 3999,
        price: 2299,
        rating: 4.9,
        reviews_count: 890,
        image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=700&q=80',
        badge: 'Save ₹1,700',
        service_mode: 'both',
        is_package: 1
      }
    ];

    const insertSvc = db.prepare(`
      INSERT INTO services (
        category_id, name, slug, description, inclusions, duration_mins,
        original_price, price, rating, reviews_count, image, badge, service_mode, is_package
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const s of services) {
      insertSvc.run(
        s.category_id, s.name, s.slug, s.description, s.inclusions, s.duration_mins,
        s.original_price, s.price, s.rating, s.reviews_count, s.image, s.badge, s.service_mode, s.is_package
      );
    }
  }

  const beauticianCount = db.prepare('SELECT COUNT(*) as count FROM beauticians').get().count;
  if (beauticianCount === 0) {
    const beauticians = [
      ['Priya Verma', '9810011223', 'Skin & Bridal Makeup', 4.9, 'Delhi NCR'],
      ['Neha Kapoor', '9820022334', 'Hair Stylist & Keratin Expert', 4.9, 'Mumbai'],
      ['Ritu Singh', '9830033445', 'Waxing, Mani-Pedi & Spa', 4.8, 'Delhi NCR'],
      ['Meera Nair', '9840044556', 'Hydra Facial & Aromatherapy', 5.0, 'Bangalore']
    ];
    const insertB = db.prepare('INSERT INTO beauticians (name, phone, specialty, rating, city) VALUES (?, ?, ?, ?, ?)');
    for (const b of beauticians) insertB.run(...b);
  }

  const couponCount = db.prepare('SELECT COUNT(*) as count FROM coupons').get().count;
  if (couponCount === 0) {
    const insertC = db.prepare('INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount) VALUES (?, ?, ?, ?, ?)');
    insertC.run('WELCOME20', 'percent', 20, 799, 500);
    insertC.run('GLOW300', 'flat', 300, 1499, 300);
    insertC.run('BRIDAL15', 'percent', 15, 2500, 2000);
  }

  const bookingCount = db.prepare('SELECT COUNT(*) as count FROM bookings').get().count;
  if (bookingCount === 0) {
    const customer = db.prepare("SELECT id FROM users WHERE email = 'ananya@example.com'").get();
    const svc1 = db.prepare("SELECT id, name, price FROM services LIMIT 1").get();
    if (customer && svc1) {
      const res = db.prepare(`
        INSERT INTO bookings (
          booking_code, user_id, customer_name, customer_phone, customer_email,
          city, address, service_mode, booking_date, time_slot,
          subtotal, discount, total, coupon_code, payment_method, payment_status, status, beautician_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        'BNH-1001', customer.id, 'Ananya Sharma', '9811223344', 'ananya@example.com',
        'Delhi NCR', 'B-42, Greater Kailash Part 1, New Delhi', 'home', '2026-12-02', '11:00 AM',
        svc1.price, 200, svc1.price - 200, 'WELCOME20', 'COD', 'Pending', 'Confirmed', 1
      );
      db.prepare('INSERT INTO booking_items (booking_id, service_id, service_name, price, quantity) VALUES (?, ?, ?, ?, ?)')
        .run(res.lastInsertRowid, svc1.id, svc1.name, svc1.price, 1);
    }
  }

  // Upgrade starter catalog to the official 112-service rate card if not yet imported
  const currentSvcCount = db.prepare('SELECT COUNT(*) as count FROM services').get().count;
  if (currentSvcCount < 100) {
    syncOfficialRateCard();
  }
}

function getServiceImage(catSlug, name, fallbackImg) {
  const n = name.toLowerCase();

  // Specific Facial / Clean-Up / Mask / Serum / Roller matches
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

  // Threading & Face Wax
  if (n.includes('eyebrow') || n.includes('forehead') || n.includes('threading')) {
    return 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('upper lip') || n.includes('face wax')) {
    return 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=600&q=80';
  }

  // Waxing variants
  if (n.includes('bikini') || n.includes('intimate')) {
    return 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('roll on') || n.includes('roll-on')) {
    return 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('wax')) {
    return 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=600&q=80';
  }

  // Mani-Pedi variants
  if (n.includes('pedicure') || n.includes('feet') || n.includes('foot')) {
    return 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('nail paint') || n.includes('cut, file')) {
    return 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('manicure') || n.includes('mani')) {
    return 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=600&q=80';
  }

  // Hair variants
  if (n.includes('head massage') || n.includes('face & neck massage')) {
    return 'https://images.unsplash.com/photo-1519824145371-296894a0daa9?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('colour') || n.includes('henna')) {
    return 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=600&q=80';
  }
  if (n.includes('hair spa')) {
    return 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80';
  }

  // Body Polishing & Scrub
  if (n.includes('polishing') || n.includes('scrub')) {
    return 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80';
  }

  // Insta Light Pack
  if (n.includes('insta light')) {
    return 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80';
  }

  return fallbackImg;
}

export function syncOfficialRateCard() {
  const catImgMap = {};
  const insertCat = db.prepare(
    'INSERT INTO categories (name, slug, icon, image, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const updateCat = db.prepare(
    'UPDATE categories SET name = ?, icon = ?, image = ?, description = ?, sort_order = ? WHERE slug = ?'
  );

  // Remove legacy starter categories not in the official 10-category rate card
  const officialSlugs = RATE_CARD_CATEGORIES.map((c) => `'${c.slug}'`).join(',');
  db.exec(`DELETE FROM categories WHERE slug NOT IN (${officialSlugs});`);

  for (const c of RATE_CARD_CATEGORIES) {
    const existing = db.prepare('SELECT id FROM categories WHERE slug = ?').get(c.slug);
    if (existing) {
      updateCat.run(c.name, c.icon, c.image, c.description, c.sort_order, c.slug);
    } else {
      insertCat.run(c.name, c.slug, c.icon, c.image, c.description, c.sort_order);
    }
    catImgMap[c.slug] = c.image;
  }

  const catIdMap = {};
  for (const row of db.prepare('SELECT id, slug FROM categories').all()) {
    catIdMap[row.slug] = row.id;
  }

  // Refresh services table cleanly with all 112 official services
  db.exec('DELETE FROM services;');

  const insertSvc = db.prepare(`
    INSERT INTO services (
      category_id, name, slug, description, inclusions, duration_mins,
      original_price, price, rating, reviews_count, image, badge, service_mode, is_package, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'both', ?, 1)
  `);

  RATE_CARD_SERVICES.forEach(([catSlug, name, desc, dur, mrp, price, badge, isPkg], idx) => {
    const slug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      (idx + 1);
    const rating = idx % 3 === 0 ? 4.9 : 4.8;
    const reviews = 180 + ((idx * 37) % 1400);
    insertSvc.run(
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
    );
  });

  return {
    categories: RATE_CARD_CATEGORIES.length,
    services: RATE_CARD_SERVICES.length
  };
}
