import { Router } from 'express';
import { db, syncOfficialRateCard } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAdmin);

router.get('/stats', (_req, res) => {
  const totalRevenue = db
    .prepare("SELECT COALESCE(SUM(total), 0) AS total FROM bookings WHERE status != 'Cancelled'")
    .get().total;
  const totalBookings = db.prepare('SELECT COUNT(*) AS count FROM bookings').get().count;
  const pendingBookings = db
    .prepare("SELECT COUNT(*) AS count FROM bookings WHERE status = 'Pending'")
    .get().count;
  const activeServices = db
    .prepare('SELECT COUNT(*) AS count FROM services WHERE is_active = 1')
    .get().count;
  const totalCustomers = db
    .prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'customer'")
    .get().count;

  const statusBreakdown = db
    .prepare('SELECT status, COUNT(*) AS count FROM bookings GROUP BY status')
    .all();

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
});

router.get('/bookings', (req, res) => {
  const { status } = req.query;
  let query = 'SELECT * FROM bookings';
  const params = [];
  if (status && status !== 'All') {
    query += ' WHERE status = ?';
    params.push(status);
  }
  query += ' ORDER BY id DESC';

  const bookings = db.prepare(query).all(...params);
  const itemStmt = db.prepare('SELECT * FROM booking_items WHERE booking_id = ?');
  const beauticianStmt = db.prepare('SELECT id, name, phone, specialty FROM beauticians WHERE id = ?');

  const enriched = bookings.map((b) => ({
    ...b,
    items: itemStmt.all(b.id),
    beautician: b.beautician_id ? beauticianStmt.get(b.beautician_id) : null
  }));

  res.json({ bookings: enriched });
});

router.patch('/bookings/:id', (req, res) => {
  const { status, beautician_id, payment_status } = req.body || {};
  const existing = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Booking not found' });

  const nextStatus = status || existing.status;
  const nextBeautician =
    beautician_id === '' || beautician_id === null
      ? null
      : beautician_id !== undefined
      ? Number(beautician_id)
      : existing.beautician_id;
  const nextPaymentStatus = payment_status || (nextStatus === 'Completed' ? 'Paid' : existing.payment_status);

  db.prepare('UPDATE bookings SET status = ?, beautician_id = ?, payment_status = ? WHERE id = ?').run(
    nextStatus,
    nextBeautician,
    nextPaymentStatus,
    existing.id
  );

  const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(existing.id);
  res.json({ booking: updated });
});

// Services CRUD
router.get('/services', (_req, res) => {
  const services = db
    .prepare(
      `SELECT s.*, c.name AS category_name, c.slug AS category_slug
       FROM services s
       JOIN categories c ON s.category_id = c.id
       ORDER BY s.id DESC`
    )
    .all();
  res.json({ services });
});

router.post('/services', (req, res) => {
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
    return res.status(400).json({ error: 'Category, name, original price, and price are required' });
  }

  const slug =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
    '-' +
    Date.now().toString().slice(-4);

  const result = db
    .prepare(
      `INSERT INTO services (
        category_id, name, slug, description, inclusions, duration_mins,
        original_price, price, image, badge, service_mode, is_package, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
    )
    .run(
      Number(category_id),
      name.trim(),
      slug,
      description?.trim() || '',
      inclusions?.trim() || '',
      Number(duration_mins || 45),
      Number(original_price),
      Number(price),
      image?.trim() || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=700&q=80',
      badge?.trim() || null,
      service_mode || 'both',
      is_package ? 1 : 0
    );

  const service = db.prepare('SELECT * FROM services WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ service });
});

router.put('/services/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM services WHERE id = ?').get(req.params.id);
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

  db.prepare(
    `UPDATE services SET
      category_id = ?, name = ?, description = ?, inclusions = ?, duration_mins = ?,
      original_price = ?, price = ?, image = ?, badge = ?, service_mode = ?,
      is_package = ?, is_active = ?
     WHERE id = ?`
  ).run(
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
  );

  const service = db.prepare('SELECT * FROM services WHERE id = ?').get(existing.id);
  res.json({ service });
});

router.delete('/services/:id', (req, res) => {
  const result = db.prepare('DELETE FROM services WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Service not found' });
  res.json({ deleted: true });
});

router.post('/import-rate-card', (_req, res) => {
  const summary = syncOfficialRateCard();
  res.json({ imported: true, ...summary });
});

// Beauticians
router.get('/beauticians', (_req, res) => {
  const beauticians = db.prepare('SELECT * FROM beauticians ORDER BY id DESC').all();
  res.json({ beauticians });
});

router.post('/beauticians', (req, res) => {
  const { name, phone, specialty, city } = req.body || {};
  if (!name || !phone || !specialty) {
    return res.status(400).json({ error: 'Name, phone, and specialty are required' });
  }
  const result = db
    .prepare('INSERT INTO beauticians (name, phone, specialty, city) VALUES (?, ?, ?, ?)')
    .run(name.trim(), phone.trim(), specialty.trim(), city?.trim() || 'Delhi NCR');
  const beautician = db.prepare('SELECT * FROM beauticians WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ beautician });
});

router.patch('/beauticians/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM beauticians WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Beautician not found' });
  const nextAvail = req.body.is_available !== undefined ? (req.body.is_available ? 1 : 0) : existing.is_available;
  db.prepare('UPDATE beauticians SET is_available = ? WHERE id = ?').run(nextAvail, existing.id);
  res.json({ beautician: db.prepare('SELECT * FROM beauticians WHERE id = ?').get(existing.id) });
});

// Coupons
router.get('/coupons', (_req, res) => {
  const coupons = db.prepare('SELECT * FROM coupons ORDER BY id DESC').all();
  res.json({ coupons });
});

router.post('/coupons', (req, res) => {
  const { code, discount_type, discount_value, min_order, max_discount } = req.body || {};
  if (!code || !discount_value) {
    return res.status(400).json({ error: 'Code and discount value are required' });
  }
  try {
    const result = db
      .prepare(
        'INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount) VALUES (?, ?, ?, ?, ?)'
      )
      .run(
        code.trim().toUpperCase(),
        discount_type === 'flat' ? 'flat' : 'percent',
        Number(discount_value),
        Number(min_order || 0),
        Number(max_discount || 1000)
      );
    const coupon = db.prepare('SELECT * FROM coupons WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ coupon });
  } catch {
    res.status(409).json({ error: 'Coupon code already exists' });
  }
});

router.patch('/coupons/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM coupons WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Coupon not found' });
  const nextActive = req.body.is_active !== undefined ? (req.body.is_active ? 1 : 0) : existing.is_active;
  db.prepare('UPDATE coupons SET is_active = ? WHERE id = ?').run(nextActive, existing.id);
  res.json({ coupon: db.prepare('SELECT * FROM coupons WHERE id = ?').get(existing.id) });
});

// Partner Applications & Contact Inquiries
router.get('/inquiries', (_req, res) => {
  const partners = db.prepare('SELECT * FROM partner_applications ORDER BY id DESC').all();
  const contacts = db.prepare('SELECT * FROM contact_inquiries ORDER BY id DESC').all();
  res.json({ partners, contacts });
});

router.patch('/inquiries/partner/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM partner_applications WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Application not found' });
  const nextStatus = req.body.status || existing.status;
  db.prepare('UPDATE partner_applications SET status = ? WHERE id = ?').run(nextStatus, existing.id);

  if (nextStatus === 'Approved') {
    const already = db.prepare('SELECT id FROM beauticians WHERE phone = ?').get(existing.phone);
    if (!already) {
      db.prepare('INSERT INTO beauticians (name, phone, specialty, city) VALUES (?, ?, ?, ?)').run(
        existing.name,
        existing.phone,
        existing.specialty,
        existing.city
      );
    }
  }
  res.json({ application: db.prepare('SELECT * FROM partner_applications WHERE id = ?').get(existing.id) });
});

router.patch('/inquiries/contact/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM contact_inquiries WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Inquiry not found' });
  const nextStatus = req.body.status || 'Resolved';
  db.prepare('UPDATE contact_inquiries SET status = ? WHERE id = ?').run(nextStatus, existing.id);
  res.json({ inquiry: db.prepare('SELECT * FROM contact_inquiries WHERE id = ?').get(existing.id) });
});

export default router;
