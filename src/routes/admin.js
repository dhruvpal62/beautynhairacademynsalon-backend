import { Router } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { query, queryAll, queryOne, syncOfficialRateCard } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAdmin);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }
});

function configureCloudinary() {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const api_key = process.env.CLOUDINARY_API_KEY?.trim();
  const api_secret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloud_name || !api_key || !api_secret) return false;
  cloudinary.config({ cloud_name, api_key, api_secret });
  return true;
}

router.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!configureCloudinary()) {
      return res.status(503).json({ error: 'Cloudinary is not configured on the server' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Please choose an image or video file to upload' });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'bnh-services', resource_type: 'auto' },
        (err, uploaded) => (err ? reject(err) : resolve(uploaded))
      );
      stream.end(req.file.buffer);
    });

    res.json({
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type
    });
  } catch (err) {
    next(err);
  }
});

router.get('/stats', async (_req, res, next) => {
  try {
    const totalRevenue = Number(
      (
        await queryOne(
          "SELECT COALESCE(SUM(total), 0)::int AS total FROM bookings WHERE status != 'Cancelled'"
        )
      ).total
    );
    const totalBookings = Number(
      (await queryOne('SELECT COUNT(*)::int AS count FROM bookings')).count
    );
    const pendingBookings = Number(
      (await queryOne("SELECT COUNT(*)::int AS count FROM bookings WHERE status = 'Pending'")).count
    );
    const activeServices = Number(
      (await queryOne('SELECT COUNT(*)::int AS count FROM services WHERE is_active = 1')).count
    );
    const totalCustomers = Number(
      (await queryOne("SELECT COUNT(*)::int AS count FROM users WHERE role = 'customer'")).count
    );
    const statusBreakdown = await queryAll(
      'SELECT status, COUNT(*)::int AS count FROM bookings GROUP BY status'
    );
    const todayVisitorRow = await queryOne(
      `SELECT COALESCE(total_visits, 0)::int AS total_visits,
              COALESCE(unique_visitors, 0)::int AS unique_visitors
       FROM daily_visitor_stats
       WHERE visit_date = (NOW() AT TIME ZONE 'Asia/Kolkata')::date`
    );

    res.json({
      stats: {
        totalRevenue,
        totalBookings,
        pendingBookings,
        activeServices,
        totalCustomers,
        todayVisits: Number(todayVisitorRow?.total_visits || 0),
        todayUniqueVisitors: Number(todayVisitorRow?.unique_visitors || 0),
        statusBreakdown
      }
    });
  } catch (err) {
    next(err);
  }
});

router.get('/visitors', async (_req, res, next) => {
  try {
    const todayRow = await queryOne(
      `SELECT (NOW() AT TIME ZONE 'Asia/Kolkata')::date::text AS today_date,
              COALESCE(d.total_visits, 0)::int AS total_visits,
              COALESCE(d.unique_visitors, 0)::int AS unique_visitors
       FROM (SELECT 1) AS x
       LEFT JOIN daily_visitor_stats d
         ON d.visit_date = (NOW() AT TIME ZONE 'Asia/Kolkata')::date`
    );

    const summaryRow = await queryOne(
      `SELECT
         COALESCE(SUM(total_visits), 0)::int AS total_visits_all,
         COALESCE(SUM(unique_visitors), 0)::int AS unique_visitors_all,
         COALESCE(SUM(CASE WHEN visit_date >= (NOW() AT TIME ZONE 'Asia/Kolkata')::date - INTERVAL '29 days' THEN total_visits ELSE 0 END), 0)::int AS total_visits_30d,
         COALESCE(SUM(CASE WHEN visit_date >= (NOW() AT TIME ZONE 'Asia/Kolkata')::date - INTERVAL '29 days' THEN unique_visitors ELSE 0 END), 0)::int AS unique_visitors_30d
       FROM daily_visitor_stats`
    );

    const daily = await queryAll(
      `SELECT
         gs::date::text AS date,
         TO_CHAR(gs::date, 'DD Mon') AS label,
         COALESCE(d.total_visits, 0)::int AS total_visits,
         COALESCE(d.unique_visitors, 0)::int AS unique_visitors
       FROM generate_series(
         (NOW() AT TIME ZONE 'Asia/Kolkata')::date - INTERVAL '13 days',
         (NOW() AT TIME ZONE 'Asia/Kolkata')::date,
         '1 day'::interval
       ) AS gs
       LEFT JOIN daily_visitor_stats d ON d.visit_date = gs::date
       ORDER BY gs ASC`
    );

    const weekly = await queryAll(
      `SELECT
         ws::date::text AS week_start,
         TO_CHAR(ws::date, 'DD Mon') AS label,
         COALESCE(SUM(d.total_visits), 0)::int AS total_visits,
         COALESCE(SUM(d.unique_visitors), 0)::int AS unique_visitors
       FROM generate_series(
         date_trunc('week', (NOW() AT TIME ZONE 'Asia/Kolkata')::date) - INTERVAL '7 weeks',
         date_trunc('week', (NOW() AT TIME ZONE 'Asia/Kolkata')::date),
         '1 week'::interval
       ) AS ws
       LEFT JOIN daily_visitor_stats d
         ON date_trunc('week', d.visit_date) = ws
       GROUP BY ws
       ORDER BY ws ASC`
    );

    const monthly = await queryAll(
      `SELECT
         ms::date::text AS month_start,
         TO_CHAR(ms::date, 'Mon YY') AS label,
         COALESCE(SUM(d.total_visits), 0)::int AS total_visits,
         COALESCE(SUM(d.unique_visitors), 0)::int AS unique_visitors
       FROM generate_series(
         date_trunc('month', (NOW() AT TIME ZONE 'Asia/Kolkata')::date) - INTERVAL '5 months',
         date_trunc('month', (NOW() AT TIME ZONE 'Asia/Kolkata')::date),
         '1 month'::interval
       ) AS ms
       LEFT JOIN daily_visitor_stats d
         ON date_trunc('month', d.visit_date) = ms
       GROUP BY ms
       ORDER BY ms ASC`
    );

    res.json({
      today: {
        date: todayRow?.today_date,
        totalVisits: Number(todayRow?.total_visits || 0),
        uniqueVisitors: Number(todayRow?.unique_visitors || 0)
      },
      summary: {
        totalVisitsAll: Number(summaryRow?.total_visits_all || 0),
        uniqueVisitorsAll: Number(summaryRow?.unique_visitors_all || 0),
        totalVisits30d: Number(summaryRow?.total_visits_30d || 0),
        uniqueVisitors30d: Number(summaryRow?.unique_visitors_30d || 0)
      },
      daily,
      weekly,
      monthly
    });
  } catch (err) {
    next(err);
  }
});

router.get('/bookings', async (req, res, next) => {
  try {
    const { status } = req.query;
    let sql = 'SELECT * FROM bookings';
    const params = [];
    if (status && status !== 'All') {
      params.push(status);
      sql += ' WHERE status = $1';
    }
    sql += ' ORDER BY id DESC';

    const bookings = await queryAll(sql, params);
    const enriched = [];
    for (const b of bookings) {
      const items = await queryAll('SELECT * FROM booking_items WHERE booking_id = $1', [b.id]);
      const beautician = b.beautician_id
        ? await queryOne('SELECT id, name, phone, specialty FROM beauticians WHERE id = $1', [
            b.beautician_id
          ])
        : null;
      enriched.push({ ...b, items, beautician });
    }

    res.json({ bookings: enriched });
  } catch (err) {
    next(err);
  }
});

router.patch('/bookings/:id', async (req, res, next) => {
  try {
    const { status, beautician_id, payment_status } = req.body || {};
    const existing = await queryOne('SELECT * FROM bookings WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Booking not found' });

    const nextStatus = status || existing.status;
    const nextBeautician =
      beautician_id === '' || beautician_id === null
        ? null
        : beautician_id !== undefined
        ? Number(beautician_id)
        : existing.beautician_id;
    const nextPaymentStatus =
      payment_status || (nextStatus === 'Completed' ? 'Paid' : existing.payment_status);

    const updated = await queryOne(
      'UPDATE bookings SET status = $1, beautician_id = $2, payment_status = $3 WHERE id = $4 RETURNING *',
      [nextStatus, nextBeautician, nextPaymentStatus, existing.id]
    );
    res.json({ booking: updated });
  } catch (err) {
    next(err);
  }
});

// Services CRUD
router.get('/services', async (_req, res, next) => {
  try {
    const services = await queryAll(
      `SELECT s.*, c.name AS category_name, c.slug AS category_slug,
              sub.name AS subcategory_name, sub.slug AS subcategory_slug
       FROM services s
       JOIN categories c ON s.category_id = c.id
       LEFT JOIN subcategories sub ON s.subcategory_id = sub.id
       ORDER BY s.id DESC`
    );
    res.json({ services });
  } catch (err) {
    next(err);
  }
});

router.post('/services', async (req, res, next) => {
  try {
    const {
      category_id,
      subcategory_id,
      name,
      description,
      inclusions,
      duration_mins,
      original_price,
      price,
      image,
      video_url,
      badge,
      service_mode,
      is_package
    } = req.body || {};

    if (!category_id || !name || !price || !original_price) {
      return res
        .status(400)
        .json({ error: 'Category, name, original price, and price are required' });
    }

    const slug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now().toString().slice(-4);

    const service = await queryOne(
      `INSERT INTO services (
        category_id, subcategory_id, name, slug, description, inclusions, duration_mins,
        original_price, price, image, video_url, badge, service_mode, is_package, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 1)
      RETURNING *`,
      [
        Number(category_id),
        subcategory_id ? Number(subcategory_id) : null,
        name.trim(),
        slug,
        description?.trim() || '',
        inclusions?.trim() || '',
        Number(duration_mins || 45),
        Number(original_price),
        Number(price),
        image?.trim() ||
          'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=700&q=80',
        video_url?.trim() || null,
        badge?.trim() || null,
        service_mode || 'both',
        is_package ? 1 : 0
      ]
    );

    res.status(201).json({ service });
  } catch (err) {
    next(err);
  }
});

router.put('/services/:id', async (req, res, next) => {
  try {
    const existing = await queryOne('SELECT * FROM services WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Service not found' });

    const {
      category_id,
      subcategory_id,
      name,
      description,
      inclusions,
      duration_mins,
      original_price,
      price,
      image,
      video_url,
      badge,
      service_mode,
      is_package,
      is_active
    } = req.body || {};

    const service = await queryOne(
      `UPDATE services SET
        category_id = $1, subcategory_id = $2, name = $3, description = $4, inclusions = $5, duration_mins = $6,
        original_price = $7, price = $8, image = $9, video_url = $10, badge = $11, service_mode = $12,
        is_package = $13, is_active = $14
       WHERE id = $15 RETURNING *`,
      [
        category_id !== undefined ? Number(category_id) : existing.category_id,
        subcategory_id !== undefined ? (subcategory_id ? Number(subcategory_id) : null) : existing.subcategory_id,
        name !== undefined ? name.trim() : existing.name,
        description !== undefined ? description.trim() : existing.description,
        inclusions !== undefined ? inclusions.trim() : existing.inclusions,
        duration_mins !== undefined ? Number(duration_mins) : existing.duration_mins,
        original_price !== undefined ? Number(original_price) : existing.original_price,
        price !== undefined ? Number(price) : existing.price,
        image !== undefined ? image.trim() : existing.image,
        video_url !== undefined ? (video_url ? video_url.trim() : null) : existing.video_url,
        badge !== undefined ? (badge ? badge.trim() : null) : existing.badge,
        service_mode !== undefined ? service_mode : existing.service_mode,
        is_package !== undefined ? (is_package ? 1 : 0) : existing.is_package,
        is_active !== undefined ? (is_active ? 1 : 0) : existing.is_active,
        existing.id
      ]
    );

    res.json({ service });
  } catch (err) {
    next(err);
  }
});

router.delete('/services/:id', async (req, res, next) => {
  try {
    const result = await query('DELETE FROM services WHERE id = $1', [req.params.id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Service not found' });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

router.post('/import-rate-card', async (_req, res, next) => {
  try {
    const summary = await syncOfficialRateCard();
    res.json({ imported: true, ...summary });
  } catch (err) {
    next(err);
  }
});

// Beauticians
router.get('/beauticians', async (_req, res, next) => {
  try {
    const beauticians = await queryAll('SELECT * FROM beauticians ORDER BY id DESC');
    res.json({ beauticians });
  } catch (err) {
    next(err);
  }
});

router.post('/beauticians', async (req, res, next) => {
  try {
    const { name, phone, specialty, city } = req.body || {};
    if (!name || !phone || !specialty) {
      return res.status(400).json({ error: 'Name, phone, and specialty are required' });
    }
    const beautician = await queryOne(
      'INSERT INTO beauticians (name, phone, specialty, city) VALUES ($1, $2, $3, $4) RETURNING *',
      [name.trim(), phone.trim(), specialty.trim(), city?.trim() || 'Delhi NCR']
    );
    res.status(201).json({ beautician });
  } catch (err) {
    next(err);
  }
});

router.patch('/beauticians/:id', async (req, res, next) => {
  try {
    const existing = await queryOne('SELECT * FROM beauticians WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Beautician not found' });
    const nextAvail =
      req.body.is_available !== undefined ? (req.body.is_available ? 1 : 0) : existing.is_available;
    const beautician = await queryOne(
      'UPDATE beauticians SET is_available = $1 WHERE id = $2 RETURNING *',
      [nextAvail, existing.id]
    );
    res.json({ beautician });
  } catch (err) {
    next(err);
  }
});

// Coupons
router.get('/coupons', async (_req, res, next) => {
  try {
    const coupons = await queryAll(
      `SELECT
         c.*,
         COUNT(b.id)::int AS usage_count,
         COALESCE(SUM(b.discount), 0)::int AS total_discount_given,
         COALESCE(SUM(b.total), 0)::int AS total_order_value
       FROM coupons c
       LEFT JOIN bookings b
         ON UPPER(TRIM(COALESCE(b.coupon_code, ''))) = UPPER(c.code)
        AND b.status != 'Cancelled'
       GROUP BY c.id
       ORDER BY c.id DESC`
    );
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
});

router.post('/coupons', async (req, res, next) => {
  try {
    const {
      code,
      discount_type,
      discount_value,
      min_order,
      max_discount,
      is_public,
      allowed_phone,
      max_uses_per_user,
      max_total_uses,
      expires_at,
      description
    } = req.body || {};
    if (!code || !discount_value) {
      return res.status(400).json({ error: 'Code and discount value are required' });
    }
    const cleanPhone = String(allowed_phone || '').replace(/\D/g, '').slice(-10);
    const coupon = await queryOne(
      `INSERT INTO coupons (
        code, discount_type, discount_value, min_order, max_discount,
        is_public, allowed_phone, max_uses_per_user, max_total_uses, expires_at, description
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
      [
        code.trim().toUpperCase(),
        discount_type === 'flat' ? 'flat' : 'percent',
        Number(discount_value),
        Number(min_order || 0),
        Number(max_discount || 1000),
        is_public === false || is_public === 0 ? 0 : 1,
        cleanPhone || null,
        Number(max_uses_per_user || 0),
        Number(max_total_uses || 0),
        expires_at?.trim() || null,
        description?.trim() || null
      ]
    );
    res.status(201).json({ coupon });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Coupon code already exists' });
    }
    next(err);
  }
});

router.patch('/coupons/:id', async (req, res, next) => {
  try {
    const existing = await queryOne('SELECT * FROM coupons WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Coupon not found' });
    const nextActive =
      req.body.is_active !== undefined ? (req.body.is_active ? 1 : 0) : existing.is_active;
    const coupon = await queryOne(
      'UPDATE coupons SET is_active = $1 WHERE id = $2 RETURNING *',
      [nextActive, existing.id]
    );
    res.json({ coupon });
  } catch (err) {
    next(err);
  }
});

router.put('/coupons/:id', async (req, res, next) => {
  try {
    const existing = await queryOne('SELECT * FROM coupons WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Coupon not found' });

    const {
      code,
      discount_type,
      discount_value,
      min_order,
      max_discount,
      is_active,
      is_public,
      allowed_phone,
      max_uses_per_user,
      max_total_uses,
      expires_at,
      description
    } = req.body || {};

    const cleanPhone =
      allowed_phone !== undefined
        ? String(allowed_phone || '').replace(/\D/g, '').slice(-10) || null
        : existing.allowed_phone;

    const coupon = await queryOne(
      `UPDATE coupons
       SET code = $1, discount_type = $2, discount_value = $3,
           min_order = $4, max_discount = $5, is_active = $6,
           is_public = $7, allowed_phone = $8, max_uses_per_user = $9,
           max_total_uses = $10, expires_at = $11, description = $12
       WHERE id = $13
       RETURNING *`,
      [
        code !== undefined ? code.trim().toUpperCase() : existing.code,
        discount_type !== undefined
          ? discount_type === 'flat'
            ? 'flat'
            : 'percent'
          : existing.discount_type,
        discount_value !== undefined ? Number(discount_value) : existing.discount_value,
        min_order !== undefined ? Number(min_order) : existing.min_order,
        max_discount !== undefined ? Number(max_discount) : existing.max_discount,
        is_active !== undefined ? (is_active ? 1 : 0) : existing.is_active,
        is_public !== undefined ? (is_public ? 1 : 0) : existing.is_public ?? 1,
        cleanPhone,
        max_uses_per_user !== undefined
          ? Number(max_uses_per_user || 0)
          : existing.max_uses_per_user ?? 0,
        max_total_uses !== undefined ? Number(max_total_uses || 0) : existing.max_total_uses ?? 0,
        expires_at !== undefined ? expires_at?.trim() || null : existing.expires_at,
        description !== undefined ? description?.trim() || null : existing.description,
        existing.id
      ]
    );
    res.json({ coupon });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Coupon code already exists' });
    }
    next(err);
  }
});

router.get('/coupons/:id/usage', async (req, res, next) => {
  try {
    const coupon = await queryOne('SELECT * FROM coupons WHERE id = $1', [req.params.id]);
    if (!coupon) return res.status(404).json({ error: 'Coupon not found' });

    const bookings = await queryAll(
      `SELECT id, booking_code, customer_name, customer_phone, subtotal, discount, total, status, booking_date, created_at
       FROM bookings
       WHERE UPPER(TRIM(COALESCE(coupon_code, ''))) = $1
       ORDER BY id DESC`,
      [coupon.code.toUpperCase()]
    );
    res.json({ coupon, bookings });
  } catch (err) {
    next(err);
  }
});

router.delete('/coupons/:id', async (req, res, next) => {
  try {
    await query('DELETE FROM coupons WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// Partner Applications & Contact Inquiries
router.get('/inquiries', async (_req, res, next) => {
  try {
    const partners = await queryAll('SELECT * FROM partner_applications ORDER BY id DESC');
    const contacts = await queryAll('SELECT * FROM contact_inquiries ORDER BY id DESC');
    res.json({ partners, contacts });
  } catch (err) {
    next(err);
  }
});

router.patch('/inquiries/partner/:id', async (req, res, next) => {
  try {
    const existing = await queryOne('SELECT * FROM partner_applications WHERE id = $1', [
      req.params.id
    ]);
    if (!existing) return res.status(404).json({ error: 'Application not found' });
    const nextStatus = req.body.status || existing.status;
    const application = await queryOne(
      'UPDATE partner_applications SET status = $1 WHERE id = $2 RETURNING *',
      [nextStatus, existing.id]
    );

    if (nextStatus === 'Approved') {
      const already = await queryOne('SELECT id FROM beauticians WHERE phone = $1', [
        existing.phone
      ]);
      if (!already) {
        await query(
          'INSERT INTO beauticians (name, phone, specialty, city) VALUES ($1, $2, $3, $4)',
          [existing.name, existing.phone, existing.specialty, existing.city]
        );
      }
    }
    res.json({ application });
  } catch (err) {
    next(err);
  }
});

router.patch('/inquiries/contact/:id', async (req, res, next) => {
  try {
    const existing = await queryOne('SELECT * FROM contact_inquiries WHERE id = $1', [
      req.params.id
    ]);
    if (!existing) return res.status(404).json({ error: 'Inquiry not found' });
    const nextStatus = req.body.status || 'Resolved';
    const inquiry = await queryOne(
      'UPDATE contact_inquiries SET status = $1 WHERE id = $2 RETURNING *',
      [nextStatus, existing.id]
    );
    res.json({ inquiry });
  } catch (err) {
    next(err);
  }
});

// ================= CAREERS & JOB APPLICATIONS =================
router.get('/careers', async (_req, res, next) => {
  try {
    const vacancies = await queryAll('SELECT * FROM job_vacancies ORDER BY id DESC');
    const applications = await queryAll('SELECT * FROM job_applications ORDER BY id DESC');
    res.json({ vacancies, applications });
  } catch (err) {
    next(err);
  }
});

router.post('/careers/vacancies', async (req, res, next) => {
  try {
    const { title, department, location, job_type, experience, salary_range, description } =
      req.body || {};
    if (!title?.trim()) {
      return res.status(400).json({ error: 'Job title is required' });
    }
    const vacancy = await queryOne(
      `INSERT INTO job_vacancies
        (title, department, location, job_type, experience, salary_range, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        title.trim(),
        department?.trim() || 'Salon & Beauty',
        location?.trim() || 'Mayur Vihar Phase 1, New Delhi',
        job_type?.trim() || 'Full-Time',
        experience?.trim() || '1-3 Years',
        salary_range?.trim() || '',
        description?.trim() || ''
      ]
    );
    res.status(201).json({ vacancy });
  } catch (err) {
    next(err);
  }
});

router.put('/careers/vacancies/:id', async (req, res, next) => {
  try {
    const existing = await queryOne('SELECT * FROM job_vacancies WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Vacancy not found' });

    const { title, department, location, job_type, experience, salary_range, description, is_active } =
      req.body || {};
    const vacancy = await queryOne(
      `UPDATE job_vacancies
       SET title = $1, department = $2, location = $3, job_type = $4,
           experience = $5, salary_range = $6, description = $7, is_active = $8
       WHERE id = $9
       RETURNING *`,
      [
        title !== undefined ? title.trim() : existing.title,
        department !== undefined ? department.trim() : existing.department,
        location !== undefined ? location.trim() : existing.location,
        job_type !== undefined ? job_type.trim() : existing.job_type,
        experience !== undefined ? experience.trim() : existing.experience,
        salary_range !== undefined ? salary_range.trim() : existing.salary_range,
        description !== undefined ? description.trim() : existing.description,
        is_active !== undefined ? (is_active ? 1 : 0) : existing.is_active,
        existing.id
      ]
    );
    res.json({ vacancy });
  } catch (err) {
    next(err);
  }
});

router.delete('/careers/vacancies/:id', async (req, res, next) => {
  try {
    await query('DELETE FROM job_vacancies WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

router.patch('/careers/applications/:id', async (req, res, next) => {
  try {
    const existing = await queryOne('SELECT * FROM job_applications WHERE id = $1', [
      req.params.id
    ]);
    if (!existing) return res.status(404).json({ error: 'Application not found' });
    const nextStatus = req.body?.status || 'Shortlisted';
    const application = await queryOne(
      'UPDATE job_applications SET status = $1 WHERE id = $2 RETURNING *',
      [nextStatus, existing.id]
    );
    res.json({ application });
  } catch (err) {
    next(err);
  }
});

router.get('/careers/applications/:id/resume', async (req, res, next) => {
  try {
    const appRow = await queryOne('SELECT * FROM job_applications WHERE id = $1', [req.params.id]);
    if (!appRow || !appRow.resume_url) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    if (!configureCloudinary()) {
      return res.redirect(appRow.resume_url);
    }

    const match = appRow.resume_url.match(/\/(image|raw|video)\/upload\/(?:v\d+\/)?(.+)$/);
    if (!match) {
      return res.redirect(appRow.resume_url);
    }

    const resourceType = match[1];
    const pathAfterUpload = match[2];
    const extMatch = pathAfterUpload.match(/\.([a-zA-Z0-9]+)$/);
    const ext = extMatch ? extMatch[1].toLowerCase() : 'pdf';
    const publicId =
      resourceType === 'raw' ? pathAfterUpload : pathAfterUpload.replace(/\.[^.]+$/, '');

    const signedUrl = cloudinary.utils.private_download_url(
      publicId,
      resourceType === 'raw' ? '' : ext,
      {
        resource_type: resourceType,
        type: 'upload',
        expires_at: Math.floor(Date.now() / 1000) + 300
      }
    );

    const upstream = await fetch(signedUrl);
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: 'Failed to fetch resume from storage' });
    }

    const contentType =
      upstream.headers.get('content-type') ||
      (ext === 'pdf' ? 'application/pdf' : 'application/octet-stream');
    const safeName = `${(appRow.applicant_name || 'resume').replace(/[^a-zA-Z0-9_-]/g, '_')}.${ext}`;
    const buffer = Buffer.from(await upstream.arrayBuffer());

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
    res.send(buffer);
  } catch (err) {
    next(err);
  }
});

// ================= REVIEWS MANAGEMENT =================
router.get('/reviews', async (_req, res, next) => {
  try {
    const reviews = await queryAll(
      `SELECT r.*, s.name AS service_name
       FROM reviews r
       LEFT JOIN services s ON s.id = r.service_id
       ORDER BY r.id DESC`
    );
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

router.post('/reviews', async (req, res, next) => {
  try {
    const { service_id, author_name, rating, comment, is_featured } = req.body || {};
    const svc = await queryOne('SELECT id, rating, reviews_count FROM services WHERE id = $1', [
      Number(service_id)
    ]);
    if (!svc) return res.status(404).json({ error: 'Service not found' });

    const cleanAuthor = String(author_name || '').trim();
    const cleanComment = String(comment || '').trim();
    const numRating = Math.min(5, Math.max(1, Number(rating || 5)));
    if (!cleanAuthor || !cleanComment) {
      return res.status(400).json({ error: 'Customer name and review comment are required' });
    }

    const review = await queryOne(
      `INSERT INTO reviews (service_id, user_id, author_name, rating, comment, is_featured, is_verified)
       VALUES ($1, NULL, $2, $3, $4, $5, 1) RETURNING *`,
      [svc.id, cleanAuthor, numRating, cleanComment, is_featured ? 1 : 0]
    );

    const newCount = Number(svc.reviews_count) + 1;
    const newRating = Number(
      ((Number(svc.rating) * Number(svc.reviews_count) + numRating) / newCount).toFixed(1)
    );
    await query('UPDATE services SET rating = $1, reviews_count = $2 WHERE id = $3', [
      newRating,
      newCount,
      svc.id
    ]);

    const enriched = await queryOne(
      `SELECT r.*, s.name AS service_name
       FROM reviews r
       LEFT JOIN services s ON s.id = r.service_id
       WHERE r.id = $1`,
      [review.id]
    );
    res.status(201).json({ review: enriched });
  } catch (err) {
    next(err);
  }
});

router.put('/reviews/:id', async (req, res, next) => {
  try {
    const existing = await queryOne('SELECT * FROM reviews WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Review not found' });

    const { service_id, author_name, rating, comment, is_featured } = req.body || {};
    const nextServiceId = service_id ? Number(service_id) : existing.service_id;
    const cleanAuthor = String(author_name ?? existing.author_name).trim();
    const cleanComment = String(comment ?? existing.comment).trim();
    const numRating = Math.min(5, Math.max(1, Number(rating ?? existing.rating)));
    const nextFeatured =
      is_featured !== undefined ? (is_featured ? 1 : 0) : existing.is_featured || 0;

    if (!cleanAuthor || !cleanComment) {
      return res.status(400).json({ error: 'Customer name and review comment are required' });
    }

    await query(
      `UPDATE reviews
       SET service_id = $1, author_name = $2, rating = $3, comment = $4, is_featured = $5
       WHERE id = $6`,
      [nextServiceId, cleanAuthor, numRating, cleanComment, nextFeatured, req.params.id]
    );

    const updated = await queryOne(
      `SELECT r.*, s.name AS service_name
       FROM reviews r
       LEFT JOIN services s ON s.id = r.service_id
       WHERE r.id = $1`,
      [req.params.id]
    );
    res.json({ review: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/reviews/:id', async (req, res, next) => {
  try {
    const existing = await queryOne('SELECT id FROM reviews WHERE id = $1', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Review not found' });
    await query('DELETE FROM reviews WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

export default router;
