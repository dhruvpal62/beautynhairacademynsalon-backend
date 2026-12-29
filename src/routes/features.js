import crypto from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { query, queryAll, queryOne } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { logUserActivity } from '../activityTracker.js';

const router = Router();
const resumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

function configureCloudinary() {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const api_key = process.env.CLOUDINARY_API_KEY?.trim();
  const api_secret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloud_name || !api_key || !api_secret) return false;
  cloudinary.config({ cloud_name, api_key, api_secret });
  return true;
}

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
    await logUserActivity({
      userId: req.user.id,
      phone: req.user.phone || '',
      email: req.user.email || '',
      activityType: 'address_saved',
      title: 'Saved Service Address',
      details: `${saved.label} (${saved.city}): ${saved.address}`,
      req
    });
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
    await logUserActivity({
      userId: req.user.id,
      phone: req.user.phone || '',
      email: req.user.email || '',
      activityType: 'address_deleted',
      title: 'Removed Saved Address',
      details: `Address #${req.params.id} removed`,
      req
    });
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

// ================= VISITOR ANALYTICS =================
router.post('/analytics/visit', async (req, res, next) => {
  try {
    const rawVisitorId = String(req.body?.visitorId || '').trim();
    const fallbackFingerprint = crypto
      .createHash('sha256')
      .update(`${req.ip || 'unknown'}|${req.headers['user-agent'] || ''}`)
      .digest('hex')
      .slice(0, 32);
    const visitorId = rawVisitorId ? rawVisitorId.slice(0, 80) : `ip_${fallbackFingerprint}`;

    const dateRow = await queryOne(
      "SELECT (NOW() AT TIME ZONE 'Asia/Kolkata')::date AS visit_date"
    );
    const visitDate = dateRow.visit_date;

    const uniqueRow = await queryOne(
      `INSERT INTO daily_unique_visitors (visit_date, visitor_id, first_seen_at, last_seen_at, visit_count)
       VALUES ($1::date, $2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 1)
       ON CONFLICT (visit_date, visitor_id) DO UPDATE SET
         last_seen_at = CURRENT_TIMESTAMP,
         visit_count = daily_unique_visitors.visit_count + 1
       RETURNING (xmax = 0) AS is_new_unique`,
      [visitDate, visitorId]
    );

    const uniqueIncrement = uniqueRow?.is_new_unique ? 1 : 0;

    const statsRow = await queryOne(
      `INSERT INTO daily_visitor_stats (visit_date, total_visits, unique_visitors, updated_at)
       VALUES ($1::date, 1, $2, CURRENT_TIMESTAMP)
       ON CONFLICT (visit_date) DO UPDATE SET
         total_visits = daily_visitor_stats.total_visits + 1,
         unique_visitors = daily_visitor_stats.unique_visitors + $2,
         updated_at = CURRENT_TIMESTAMP
       RETURNING visit_date::text, total_visits, unique_visitors`,
      [visitDate, uniqueIncrement]
    );

    res.json({
      ok: true,
      date: statsRow.visit_date,
      totalVisits: Number(statsRow.total_visits),
      uniqueVisitors: Number(statsRow.unique_visitors)
    });
  } catch (err) {
    next(err);
  }
});

// ================= CAREERS (VACANCIES & RESUME APPLY) =================
router.get('/careers', async (_req, res, next) => {
  try {
    const vacancies = await queryAll(
      'SELECT * FROM job_vacancies WHERE is_active = 1 ORDER BY id DESC'
    );
    res.json({ vacancies });
  } catch (err) {
    next(err);
  }
});

router.post('/careers/apply', resumeUpload.single('resume'), async (req, res, next) => {
  try {
    const {
      vacancy_id,
      job_title,
      applicant_name,
      phone,
      email,
      city,
      experience,
      cover_note
    } = req.body || {};

    if (!applicant_name?.trim() || !phone?.trim() || !email?.trim() || !job_title?.trim()) {
      return res
        .status(400)
        .json({ error: 'Name, mobile number, email, and job role are required' });
    }

    let resumeUrl = null;
    if (req.file) {
      if (!configureCloudinary()) {
        return res
          .status(503)
          .json({ error: 'Resume upload service is not configured on the server' });
      }
      const uploaded = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'bnh-resumes',
            resource_type: 'auto',
            use_filename: true,
            unique_filename: true
          },
          (err, result) => (err ? reject(err) : resolve(result))
        );
        stream.end(req.file.buffer);
      });
      resumeUrl = uploaded.secure_url;
    }

    const application = await queryOne(
      `INSERT INTO job_applications
        (vacancy_id, job_title, applicant_name, phone, email, city, experience, cover_note, resume_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        vacancy_id ? Number(vacancy_id) : null,
        job_title.trim(),
        applicant_name.trim(),
        phone.trim(),
        email.trim(),
        city?.trim() || 'Delhi NCR',
        experience?.trim() || '',
        cover_note?.trim() || '',
        resumeUrl
      ]
    );

    res.status(201).json({ application });
  } catch (err) {
    next(err);
  }
});

export default router;
