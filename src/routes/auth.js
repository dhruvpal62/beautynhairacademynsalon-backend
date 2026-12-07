import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query, queryOne } from '../db.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  return digits;
}

async function sendFast2SmsOtp(phone, otp) {
  const apiKey = process.env.FAST2SMS_API_KEY?.trim();
  if (!apiKey) return { configured: false };

  const route = (process.env.FAST2SMS_ROUTE || 'dlt').trim().toLowerCase();
  const senderId = process.env.FAST2SMS_SENDER_ID?.trim();
  const templateId = process.env.FAST2SMS_DLT_TEMPLATE_ID?.trim();

  if (route === 'dlt' && (!senderId || !templateId)) {
    throw new Error('Fast2SMS DLT requires FAST2SMS_SENDER_ID and FAST2SMS_DLT_TEMPLATE_ID in .env');
  }

  const payload =
    route === 'dlt'
      ? {
          route: 'dlt',
          sender_id: senderId,
          message: templateId,
          variables_values: `${otp}|`,
          flash: 0,
          numbers: phone
        }
      : {
          route: 'otp',
          variables_values: otp,
          flash: 0,
          numbers: phone
        };

  const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
    method: 'POST',
    headers: {
      authorization: apiKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.return === false) {
    throw new Error(data.message?.[0] || data.message || 'Fast2SMS failed to send OTP');
  }

  return { configured: true, requestId: data.request_id };
}

router.post('/send-otp', async (req, res, next) => {
  try {
    const phone = normalizePhone(req.body?.phone);
    if (phone.length !== 10) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number' });
    }

    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const expiresAt = Date.now() + 5 * 60 * 1000;

    await query('DELETE FROM otp_codes WHERE phone = $1', [phone]);
    await query('INSERT INTO otp_codes (phone, otp, expires_at) VALUES ($1, $2, $3)', [
      phone,
      otp,
      expiresAt
    ]);

    const existingUser = await queryOne('SELECT id, name FROM users WHERE phone = $1', [phone]);

    const smsResult = await sendFast2SmsOtp(phone, otp);
    if (smsResult.configured) {
      return res.json({
        sent: true,
        smsSent: true,
        phone,
        isNewUser: !existingUser,
        message: 'OTP sent via SMS to your mobile number'
      });
    }

    res.json({
      sent: true,
      smsSent: false,
      phone,
      isNewUser: !existingUser,
      message: 'OTP generated (add Fast2SMS credentials in backend/.env for live SMS)',
      demoOtp: otp
    });
  } catch (err) {
    if (err.message?.includes('Fast2SMS')) {
      return res.status(502).json({ error: err.message });
    }
    next(err);
  }
});

router.post('/verify-otp', async (req, res, next) => {
  try {
    const phone = normalizePhone(req.body?.phone);
    const otp = String(req.body?.otp || '').trim();
    const name = String(req.body?.name || '').trim();

    if (phone.length !== 10 || !otp) {
      return res.status(400).json({ error: 'Mobile number and OTP are required' });
    }

    const record = await queryOne(
      'SELECT * FROM otp_codes WHERE phone = $1 AND otp = $2 ORDER BY id DESC LIMIT 1',
      [phone, otp]
    );

    if (!record || Number(record.expires_at) < Date.now()) {
      return res.status(401).json({ error: 'Invalid or expired OTP' });
    }

    await query('DELETE FROM otp_codes WHERE phone = $1', [phone]);

    let user = await queryOne(
      'SELECT id, name, email, phone, role FROM users WHERE phone = $1',
      [phone]
    );

    if (!user) {
      const userName = name || `B&H Guest (${phone.slice(-4)})`;
      const placeholderEmail = `user.${phone}@bnhbeauty.local`;
      const randomHash = bcrypt.hashSync(otp + phone + Date.now(), 10);
      user = await queryOne(
        'INSERT INTO users (name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, role',
        [userName, placeholderEmail, phone, randomHash, 'customer']
      );
    }

    res.json({ token: signToken(user), user });
  } catch (err) {
    next(err);
  }
});

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body || {};
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (!EMAIL_RE.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existing = await queryOne('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const hash = bcrypt.hashSync(password, 10);
    const user = await queryOne(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, role',
      [name.trim(), normalizedEmail, phone?.trim() || '', hash, 'customer']
    );

    res.status(201).json({ token: signToken(user), user });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email?.trim() || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await queryOne('SELECT * FROM users WHERE email = $1', [
      email.toLowerCase().trim()
    ]);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role
    };

    res.json({ token: signToken(safeUser), user: safeUser });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await queryOne(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.put('/profile', requireAuth, async (req, res, next) => {
  try {
    const { name, phone } = req.body || {};
    if (!name?.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const user = await queryOne(
      'UPDATE users SET name = $1, phone = $2 WHERE id = $3 RETURNING id, name, email, phone, role, created_at',
      [name.trim(), phone?.trim() || '', req.user.id]
    );

    res.json({ token: signToken(user), user });
  } catch (err) {
    next(err);
  }
});

router.post('/change-password', requireAuth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    const user = await queryOne('SELECT * FROM users WHERE id = $1', [req.user.id]);
    if (!user || !bcrypt.compareSync(currentPassword, user.password_hash)) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    const nextHash = bcrypt.hashSync(newPassword, 10);
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [nextHash, user.id]);

    res.json({ updated: true, message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
