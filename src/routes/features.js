import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// ================= SAVED ADDRESSES =================
router.get('/addresses', requireAuth, (req, res) => {
  const addresses = db
    .prepare('SELECT * FROM saved_addresses WHERE user_id = ? ORDER BY id DESC')
    .all(req.user.id);
  res.json({ addresses });
});

router.post('/addresses', requireAuth, (req, res) => {
  const { label, city, address } = req.body || {};
  if (!city?.trim() || !address?.trim()) {
    return res.status(400).json({ error: 'City and address are required' });
  }
  const result = db
    .prepare('INSERT INTO saved_addresses (user_id, label, city, address) VALUES (?, ?, ?, ?)')
    .run(req.user.id, label?.trim() || 'Home', city.trim(), address.trim());

  const saved = db
    .prepare('SELECT * FROM saved_addresses WHERE id = ?')
    .get(result.lastInsertRowid);
  res.status(201).json({ address: saved });
});

router.delete('/addresses/:id', requireAuth, (req, res) => {
  const result = db
    .prepare('DELETE FROM saved_addresses WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Address not found' });
  res.json({ deleted: true });
});

// ================= PARTNER & CONTACT INQUIRIES =================
router.post('/inquiries/partner', (req, res) => {
  const { name, phone, city, specialty, experience } = req.body || {};
  if (!name?.trim() || !phone?.trim()) {
    return res.status(400).json({ error: 'Name and mobile number are required' });
  }
  const result = db
    .prepare(
      'INSERT INTO partner_applications (name, phone, city, specialty, experience) VALUES (?, ?, ?, ?, ?)'
    )
    .run(
      name.trim(),
      phone.trim(),
      city?.trim() || 'Delhi NCR',
      specialty?.trim() || 'Skin & Facials',
      experience?.trim() || '1-3 Years'
    );
  const application = db
    .prepare('SELECT * FROM partner_applications WHERE id = ?')
    .get(result.lastInsertRowid);
  res.status(201).json({ application });
});

router.post('/inquiries/contact', (req, res) => {
  const { name, phone, message } = req.body || {};
  if (!name?.trim() || !phone?.trim() || !message?.trim()) {
    return res.status(400).json({ error: 'Name, phone, and message are required' });
  }
  const result = db
    .prepare('INSERT INTO contact_inquiries (name, phone, message) VALUES (?, ?, ?)')
    .run(name.trim(), phone.trim(), message.trim());
  const inquiry = db
    .prepare('SELECT * FROM contact_inquiries WHERE id = ?')
    .get(result.lastInsertRowid);
  res.status(201).json({ inquiry });
});

export default router;
