import { Router } from 'express';
import { db } from '../db.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/categories', (_req, res) => {
  const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order ASC, id ASC').all();
  res.json({ categories });
});

router.get('/services', (req, res) => {
  const { category, search, mode, packagesOnly } = req.query;

  let query = `
    SELECT s.*, c.name AS category_name, c.slug AS category_slug
    FROM services s
    JOIN categories c ON s.category_id = c.id
    WHERE s.is_active = 1
  `;
  const params = [];

  if (category && category !== 'all') {
    query += ' AND c.slug = ?';
    params.push(category);
  }

  if (mode && mode !== 'all') {
    query += " AND (s.service_mode = ? OR s.service_mode = 'both')";
    params.push(mode);
  }

  if (packagesOnly === 'true') {
    query += ' AND s.is_package = 1';
  }

  if (search) {
    query += ' AND (s.name LIKE ? OR s.description LIKE ? OR c.name LIKE ?)';
    const term = `%${search.trim()}%`;
    params.push(term, term, term);
  }

  query += ' ORDER BY s.is_package DESC, s.reviews_count DESC, s.id ASC';

  const services = db.prepare(query).all(...params);
  res.json({ services });
});

router.post('/coupons/validate', (req, res) => {
  const { code, subtotal } = req.body || {};
  if (!code) return res.status(400).json({ error: 'Coupon code is required' });

  const coupon = db
    .prepare('SELECT * FROM coupons WHERE UPPER(code) = ? AND is_active = 1')
    .get(code.trim().toUpperCase());

  if (!coupon) {
    return res.status(404).json({ error: 'Invalid or expired coupon code' });
  }

  const orderSubtotal = Number(subtotal || 0);
  if (orderSubtotal < coupon.min_order) {
    return res.status(400).json({
      error: `Minimum order of ₹${coupon.min_order} required for ${coupon.code}`
    });
  }

  let discount =
    coupon.discount_type === 'percent'
      ? Math.round((orderSubtotal * coupon.discount_value) / 100)
      : coupon.discount_value;

  discount = Math.min(discount, coupon.max_discount, orderSubtotal);

  res.json({
    coupon: {
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value
    },
    discount
  });
});

router.get('/services/:id/reviews', (req, res) => {
  const reviews = db
    .prepare('SELECT * FROM reviews WHERE service_id = ? ORDER BY id DESC LIMIT 20')
    .all(req.params.id);
  res.json({ reviews });
});

router.post('/services/:id/reviews', optionalAuth, (req, res) => {
  const svc = db.prepare('SELECT id, rating, reviews_count FROM services WHERE id = ?').get(req.params.id);
  if (!svc) return res.status(404).json({ error: 'Service not found' });

  const { author_name, rating, comment } = req.body || {};
  const cleanComment = String(comment || '').trim();
  const cleanAuthor = String(author_name || req.user?.name || '').trim();
  const numRating = Math.min(5, Math.max(1, Number(rating || 5)));

  if (!cleanAuthor || !cleanComment) {
    return res.status(400).json({ error: 'Name and review comment are required' });
  }

  const result = db
    .prepare(
      'INSERT INTO reviews (service_id, user_id, author_name, rating, comment) VALUES (?, ?, ?, ?, ?)'
    )
    .run(svc.id, req.user?.id || null, cleanAuthor, numRating, cleanComment);

  const newCount = svc.reviews_count + 1;
  const newRating = Number(((svc.rating * svc.reviews_count + numRating) / newCount).toFixed(1));
  db.prepare('UPDATE services SET rating = ?, reviews_count = ? WHERE id = ?').run(
    newRating,
    newCount,
    svc.id
  );

  const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ review, rating: newRating, reviews_count: newCount });
});

export default router;
