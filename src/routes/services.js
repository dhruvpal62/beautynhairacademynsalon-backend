import { Router } from 'express';
import { query, queryAll, queryOne } from '../db.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await queryAll('SELECT * FROM categories ORDER BY sort_order ASC, id ASC');
    const subcategories = await queryAll(
      'SELECT * FROM subcategories ORDER BY sort_order ASC, id ASC'
    );
    const enriched = categories.map((cat) => ({
      ...cat,
      subcategories: subcategories.filter((sub) => sub.category_id === cat.id)
    }));
    res.json({ categories: enriched, subcategories });
  } catch (err) {
    next(err);
  }
});

router.get('/services', async (req, res, next) => {
  try {
    const { category, subcategory, search, mode, packagesOnly } = req.query;

    let sql = `
      SELECT s.*,
             c.name AS category_name, c.slug AS category_slug,
             sub.name AS subcategory_name, sub.slug AS subcategory_slug
      FROM services s
      JOIN categories c ON s.category_id = c.id
      LEFT JOIN subcategories sub ON s.subcategory_id = sub.id
      WHERE s.is_active = 1
    `;
    const params = [];

    if (category && category !== 'all') {
      params.push(category);
      sql += ` AND c.slug = $${params.length}`;
    }

    if (subcategory && subcategory !== 'all') {
      params.push(subcategory);
      sql += ` AND sub.slug = $${params.length}`;
    }

    if (mode && mode !== 'all') {
      params.push(mode);
      sql += ` AND (s.service_mode = $${params.length} OR s.service_mode = 'both')`;
    }

    if (packagesOnly === 'true') {
      sql += ' AND s.is_package = 1';
    }

    if (search) {
      params.push(`%${search.trim()}%`);
      const p = `$${params.length}`;
      sql += ` AND (s.name ILIKE ${p} OR s.description ILIKE ${p} OR c.name ILIKE ${p} OR COALESCE(sub.name, '') ILIKE ${p})`;
    }

    sql += ' ORDER BY s.is_package DESC, s.reviews_count DESC, s.id ASC';

    const services = await queryAll(sql, params);
    res.json({ services });
  } catch (err) {
    next(err);
  }
});

router.post('/coupons/validate', async (req, res, next) => {
  try {
    const { code, subtotal } = req.body || {};
    if (!code) return res.status(400).json({ error: 'Coupon code is required' });

    const coupon = await queryOne(
      'SELECT * FROM coupons WHERE UPPER(code) = $1 AND is_active = 1',
      [code.trim().toUpperCase()]
    );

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
  } catch (err) {
    next(err);
  }
});

router.get('/services/:id/reviews', async (req, res, next) => {
  try {
    const reviews = await queryAll(
      'SELECT * FROM reviews WHERE service_id = $1 ORDER BY id DESC LIMIT 20',
      [req.params.id]
    );
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

router.post('/services/:id/reviews', optionalAuth, async (req, res, next) => {
  try {
    const svc = await queryOne('SELECT id, rating, reviews_count FROM services WHERE id = $1', [
      req.params.id
    ]);
    if (!svc) return res.status(404).json({ error: 'Service not found' });

    const { author_name, rating, comment } = req.body || {};
    const cleanComment = String(comment || '').trim();
    const cleanAuthor = String(author_name || req.user?.name || '').trim();
    const numRating = Math.min(5, Math.max(1, Number(rating || 5)));

    if (!cleanAuthor || !cleanComment) {
      return res.status(400).json({ error: 'Name and review comment are required' });
    }

    const review = await queryOne(
      'INSERT INTO reviews (service_id, user_id, author_name, rating, comment) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [svc.id, req.user?.id || null, cleanAuthor, numRating, cleanComment]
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

    res.status(201).json({ review, rating: newRating, reviews_count: newCount });
  } catch (err) {
    next(err);
  }
});

export default router;
