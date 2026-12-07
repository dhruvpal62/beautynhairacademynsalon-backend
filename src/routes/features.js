import { Router } from 'express';
import { query, queryAll, queryOne } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// ================= SAVED ADDRESSES =================
router.get('/addresses', requireAuth, async (req, res, next) => {
  try {
    const addresses = await queryAll(
      'SELECT * FROM saved_addresses WHERE user_id = $1 ORDER BY id DESC',
      [req.user.id]
    );
    res.json({ addresses });
  } catch (err) {
    next(err);
  }
});

router.post('/addresses', requireAuth, async (req, res, next) => {
  try {
    const { label, city, address } = req.body || {};
    if (!city?.trim() || !address?.trim()) {
      return res.status(400).json({ error: 'City and address are required' });
    }
    const saved = await queryOne(
      'INSERT INTO saved_addresses (user_id, label, city, address) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.id, label?.trim() || 'Home', city.trim(), address.trim()]
    );
    res.status(201).json({ address: saved });
  } catch (err) {
    next(err);
  }
});

router.delete('/addresses/:id', requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      'DELETE FROM saved_addresses WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Address not found' });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// ================= PARTNER & CONTACT INQUIRIES =================
router.post('/inquiries/partner', async (req, res, next) => {
  try {
    const { name, phone, city, specialty, experience } = req.body || {};
    if (!name?.trim() || !phone?.trim()) {
      return res.status(400).json({ error: 'Name and mobile number are required' });
    }
    const application = await queryOne(
      'INSERT INTO partner_applications (name, phone, city, specialty, experience) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [
        name.trim(),
        phone.trim(),
        city?.trim() || 'Delhi NCR',
        specialty?.trim() || 'Skin & Facials',
        experience?.trim() || '1-3 Years'
      ]
    );
    res.status(201).json({ application });
  } catch (err) {
    next(err);
  }
});

router.post('/inquiries/contact', async (req, res, next) => {
  try {
    const { name, phone, message } = req.body || {};
    if (!name?.trim() || !phone?.trim() || !message?.trim()) {
      return res.status(400).json({ error: 'Name, phone, and message are required' });
    }
    const inquiry = await queryOne(
      'INSERT INTO contact_inquiries (name, phone, message) VALUES ($1, $2, $3) RETURNING *',
      [name.trim(), phone.trim(), message.trim()]
    );
    res.status(201).json({ inquiry });
  } catch (err) {
    next(err);
  }
});

export default router;
