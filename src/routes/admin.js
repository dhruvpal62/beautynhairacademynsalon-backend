import { Router } from 'express';
import { query, queryAll, queryOne, syncOfficialRateCard } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAdmin);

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

    res.json({
      stats: {
        totalRevenue,
        totalBookings,
        pendingBookings,
        activeServices,
        totalCustomers,
        statusBreakdown
      }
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
      `SELECT s.*, c.name AS category_name, c.slug AS category_slug
       FROM services s
       JOIN categories c ON s.category_id = c.id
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
      name,
      description,
      inclusions,
      duration_mins,
      original_price,
      price,
      image,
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
        category_id, name, slug, description, inclusions, duration_mins,
        original_price, price, image, badge, service_mode, is_package, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 1)
      RETURNING *`,
      [
        Number(category_id),
        name.trim(),
        slug,
        description?.trim() || '',
        inclusions?.trim() || '',
        Number(duration_mins || 45),
        Number(original_price),
        Number(price),
        image?.trim() ||
          'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=700&q=80',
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
      name,
      description,
      inclusions,
      duration_mins,
      original_price,
      price,
      image,
      badge,
      service_mode,
      is_package,
      is_active
    } = req.body || {};

    const service = await queryOne(
      `UPDATE services SET
        category_id = $1, name = $2, description = $3, inclusions = $4, duration_mins = $5,
        original_price = $6, price = $7, image = $8, badge = $9, service_mode = $10,
        is_package = $11, is_active = $12
       WHERE id = $13 RETURNING *`,
      [
        category_id !== undefined ? Number(category_id) : existing.category_id,
        name !== undefined ? name.trim() : existing.name,
        description !== undefined ? description.trim() : existing.description,
        inclusions !== undefined ? inclusions.trim() : existing.inclusions,
        duration_mins !== undefined ? Number(duration_mins) : existing.duration_mins,
        original_price !== undefined ? Number(original_price) : existing.original_price,
        price !== undefined ? Number(price) : existing.price,
        image !== undefined ? image.trim() : existing.image,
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
    const coupons = await queryAll('SELECT * FROM coupons ORDER BY id DESC');
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
});

router.post('/coupons', async (req, res, next) => {
  try {
    const { code, discount_type, discount_value, min_order, max_discount } = req.body || {};
    if (!code || !discount_value) {
      return res.status(400).json({ error: 'Code and discount value are required' });
    }
    const coupon = await queryOne(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [
        code.trim().toUpperCase(),
        discount_type === 'flat' ? 'flat' : 'percent',
        Number(discount_value),
        Number(min_order || 0),
        Number(max_discount || 1000)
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

export default router;
