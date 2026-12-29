import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query, queryOne } from '../db.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { getClientIp, logUserActivity, recordOtpAttempt } from '../activityTracker.js';

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_BUCKETS = new Map();

function isRateLimited(key, maxHits, windowMs) {
  const now = Date.now();
  const hits = (RATE_BUCKETS.get(key) || []).filter((ts) => now - ts < windowMs);
  if (hits.length >= maxHits) {
    RATE_BUCKETS.set(key, hits);
    return true;
  }
  hits.push(now);
  RATE_BUCKETS.set(key, hits);
  return false;
}

function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  return digits;
}

async function recordUserLogin(user, req, method = 'otp') {
  if (!user?.id) return;
  const ipAddress = getClientIp(req);
  const userAgent = String(req?.headers?.['user-agent'] || '').slice(0, 250);
  const label = method === 'password' ? 'Admin Portal Login' : 'Verified Mobile OTP Login';
  await query(
    `UPDATE users
     SET is_verified = 1,
         last_login_at = CURRENT_TIMESTAMP,
         login_count = COALESCE(login_count, 0) + 1,
         last_login_ip = $1
     WHERE id = $2`,
    [ipAddress, user.id]
  );
  await query(
    `INSERT INTO user_login_logs (user_id, phone, email, login_method, ip_address, user_agent)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [user.id, user.phone || '', user.email || '', method, ipAddress, userAgent]
  );
  await logUserActivity({
    userId: user.id,
    phone: user.phone || '',
    email: user.email || '',
    activityType: 'login_verified',
    title: label,
    details: `${method === 'password' ? 'Signed in with email/password' : 'OTP verified successfully'}${ipAddress ? ` from IP ${ipAddress}` : ''}`,
    metadata: { method },
    req
  });
}

function getFast2SmsOtpConfig() {
  if (process.env.SMS_MOCK === 'true') return null;
  const apiKey = process.env.FAST2SMS_API_KEY?.trim();
  const otpId = process.env.FAST2SMS_OTP_ID?.trim();
  if (!apiKey || apiKey === 'your_fast2sms_api_key' || !otpId || otpId === 'your_otp_id_here') {
    return null;
  }
  return {
    apiKey,
    otpId,
    otpLength: Number(process.env.FAST2SMS_OTP_LENGTH || 4),
    otpExpiry: Number(process.env.FAST2SMS_OTP_EXPIRY || 5)
  };
}

async function callFast2SmsOtpApi(endpoint, body, apiKey) {
  const response = await fetch(`https://www.fast2sms.com/dev/otp/${endpoint}`, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      Authorization: apiKey,
      'content-type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.return === false || data.status === false) {
    const msg = Array.isArray(data.message) ? data.message[0] : data.message;
    throw new Error(msg || `Fast2SMS ${endpoint} failed`);
  }
  return data;
}

router.post('/send-otp', async (req, res, next) => {
  try {
    const phone = normalizePhone(req.body?.phone);
    if (phone.length !== 10) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number' });
    }
    if (isRateLimited(`send:${phone}:${req.ip}`, 5, 10 * 60 * 1000)) {
      return res
        .status(429)
        .json({ error: 'Too many OTP requests. Please wait a few minutes and try again.' });
    }

    const existingUser = await queryOne(
      'SELECT id, name, COALESCE(is_verified, 1)::int AS is_verified FROM users WHERE phone = $1',
      [phone]
    );
    const cfg = getFast2SmsOtpConfig();

    if (cfg) {
      try {
        await callFast2SmsOtpApi(
          'send',
          {
            mobile: phone,
            otp_id: cfg.otpId,
            otp_expiry: cfg.otpExpiry,
            otp_length: cfg.otpLength
          },
          cfg.apiKey
        );
      } catch (smsErr) {
        await recordOtpAttempt({ phone, smsSent: false, isResend: false, req }).catch(() => {});
        throw smsErr;
      }

      await recordOtpAttempt({ phone, smsSent: true, isResend: false, req });

      return res.json({
        sent: true,
        smsSent: true,
        phone,
        isNewUser: !existingUser || Number(existingUser.is_verified) === 0,
        message: 'OTP sent via Fast2SMS to your mobile number'
      });
    }

    // Fallback when FAST2SMS_API_KEY / FAST2SMS_OTP_ID are not yet configured
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const expiresAt = Date.now() + 5 * 60 * 1000;
    await query('DELETE FROM otp_codes WHERE phone = $1', [phone]);
    await query('INSERT INTO otp_codes (phone, otp, expires_at) VALUES ($1, $2, $3)', [
      phone,
      otp,
      expiresAt
    ]);

    await recordOtpAttempt({ phone, smsSent: false, isResend: false, req });

    res.json({
      sent: true,
      smsSent: false,
      phone,
      isNewUser: !existingUser || Number(existingUser.is_verified) === 0,
      message: 'OTP generated (add FAST2SMS_API_KEY & FAST2SMS_OTP_ID for live SMS)',
      demoOtp: otp
    });
  } catch (err) {
    if (err.message?.includes('Fast2SMS')) {
      return res.status(502).json({ error: err.message });
    }
    next(err);
  }
});

router.post('/resend-otp', async (req, res, next) => {
  try {
    const phone = normalizePhone(req.body?.phone);
    if (phone.length !== 10) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number' });
    }
    if (isRateLimited(`send:${phone}:${req.ip}`, 5, 10 * 60 * 1000)) {
      return res
        .status(429)
        .json({ error: 'Too many OTP requests. Please wait a few minutes and try again.' });
    }

    const cfg = getFast2SmsOtpConfig();
    if (cfg) {
      await callFast2SmsOtpApi('resend', { mobile: phone }, cfg.apiKey);
      await recordOtpAttempt({ phone, smsSent: true, isResend: true, req });
      return res.json({ sent: true, smsSent: true, phone, message: 'OTP resent via Fast2SMS' });
    }

    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const expiresAt = Date.now() + 5 * 60 * 1000;
    await query('DELETE FROM otp_codes WHERE phone = $1', [phone]);
    await query('INSERT INTO otp_codes (phone, otp, expires_at) VALUES ($1, $2, $3)', [
      phone,
      otp,
      expiresAt
    ]);

    await recordOtpAttempt({ phone, smsSent: false, isResend: true, req });

    res.json({ sent: true, smsSent: false, phone, message: 'OTP resent', demoOtp: otp });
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
    if (isRateLimited(`verify:${phone}:${req.ip}`, 10, 10 * 60 * 1000)) {
      return res
        .status(429)
        .json({ error: 'Too many failed OTP attempts. Please request a new OTP later.' });
    }

    const cfg = getFast2SmsOtpConfig();
    if (cfg) {
      try {
        await callFast2SmsOtpApi('verify', { mobile: phone, otp }, cfg.apiKey);
      } catch (err) {
        await logUserActivity({
          phone,
          activityType: 'otp_failed',
          title: 'OTP Verification Failed',
          details: err.message || 'Invalid or expired OTP',
          req
        });
        return res.status(401).json({ error: err.message || 'Invalid or expired OTP' });
      }
    } else {
      const record = await queryOne(
        'SELECT * FROM otp_codes WHERE phone = $1 AND otp = $2 ORDER BY id DESC LIMIT 1',
        [phone, otp]
      );

      if (!record || Number(record.expires_at) < Date.now()) {
        await logUserActivity({
          phone,
          activityType: 'otp_failed',
          title: 'OTP Verification Failed',
          details: 'Invalid or expired OTP entered',
          req
        });
        return res.status(401).json({ error: 'Invalid or expired OTP' });
      }
      await query('DELETE FROM otp_codes WHERE phone = $1', [phone]);
    }

    let user = await queryOne(
      'SELECT id, name, email, phone, role, COALESCE(is_verified, 1)::int AS is_verified FROM users WHERE phone = $1',
      [phone]
    );

    if (!user) {
      const userName = name || `B&H Guest (${phone.slice(-4)})`;
      const placeholderEmail = `user.${phone}@bnhbeauty.local`;
      const randomHash = bcrypt.hashSync(otp + phone + Date.now(), 10);
      user = await queryOne(
        'INSERT INTO users (name, email, phone, password_hash, role, is_verified) VALUES ($1, $2, $3, $4, $5, 1) RETURNING id, name, email, phone, role, is_verified',
        [userName, placeholderEmail, phone, randomHash, 'customer']
      );
    } else {
      const nextName =
        name && (!user.name || /^((Unverified Lead|B&H Guest)\s*\()/i.test(user.name))
          ? name
          : /^Unverified Lead\s*\(/i.test(user.name || '')
            ? `B&H Guest (${phone.slice(-4)})`
            : user.name;
      const nextHash =
        user.password_hash === 'otp-pending' ? bcrypt.hashSync(otp + phone + Date.now(), 10) : undefined;
      if (nextHash) {
        user = await queryOne(
          'UPDATE users SET name = $1, is_verified = 1, password_hash = $2 WHERE id = $3 RETURNING id, name, email, phone, role, is_verified',
          [nextName, nextHash, user.id]
        );
      } else {
        user = await queryOne(
          'UPDATE users SET name = $1, is_verified = 1 WHERE id = $2 RETURNING id, name, email, phone, role, is_verified',
          [nextName, user.id]
        );
      }
    }

    await recordUserLogin(user, req, 'otp');

    res.json({ token: signToken(user), user });
  } catch (err) {
    next(err);
  }
});

router.post('/register', async (_req, res) => {
  return res.status(403).json({
    error: 'Email registration is disabled. Please sign in using your mobile number & OTP.'
  });
});

router.post('/login', async (req, res, next) => {
  try {
    if (isRateLimited(`login:${req.ip}`, 10, 10 * 60 * 1000)) {
      return res
        .status(429)
        .json({ error: 'Too many login attempts. Please wait a few minutes and try again.' });
    }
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
    if (user.role !== 'admin') {
      return res
        .status(403)
        .json({ error: 'Please sign in with your mobile number & OTP.' });
    }

    await recordUserLogin(user, req, 'password');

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
    let user = await queryOne(
      'SELECT id, name, email, phone, role, created_at, last_login_at, login_count FROM users WHERE id = $1',
      [req.user.id]
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (!user.last_login_at) {
      const ipAddress = getClientIp(req);
      user = await queryOne(
        `UPDATE users
         SET last_login_at = CURRENT_TIMESTAMP,
             login_count = GREATEST(COALESCE(login_count, 0), 1),
             last_login_ip = COALESCE(NULLIF(last_login_ip, ''), $1)
         WHERE id = $2
         RETURNING id, name, email, phone, role, created_at, last_login_at, login_count`,
        [ipAddress, req.user.id]
      );
    }
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.put('/profile', requireAuth, async (req, res, next) => {
  try {
    const { name, phone, email } = req.body || {};
    if (!name?.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const current = await queryOne('SELECT * FROM users WHERE id = $1', [req.user.id]);
    if (!current) return res.status(404).json({ error: 'User not found' });

    let nextEmail = current.email;
    if (email !== undefined && email.trim()) {
      const normalized = email.toLowerCase().trim();
      if (!EMAIL_RE.test(normalized)) {
        return res.status(400).json({ error: 'Please enter a valid email address' });
      }
      const conflict = await queryOne('SELECT id FROM users WHERE email = $1 AND id != $2', [
        normalized,
        req.user.id
      ]);
      if (conflict) {
        return res.status(409).json({ error: 'This email is already linked to another account' });
      }
      nextEmail = normalized;
    }

    let nextPhone = current.phone || '';
    if (phone !== undefined && phone.trim() && normalizePhone(phone) !== normalizePhone(current.phone)) {
      const normalizedPhone = normalizePhone(phone);
      if (normalizedPhone.length !== 10) {
        return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number' });
      }
      const phoneConflict = await queryOne('SELECT id FROM users WHERE phone = $1 AND id != $2', [
        normalizedPhone,
        req.user.id
      ]);
      if (phoneConflict) {
        return res
          .status(409)
          .json({ error: 'This mobile number is already linked to another account' });
      }
      nextPhone = normalizedPhone;
    }

    const user = await queryOne(
      'UPDATE users SET name = $1, phone = $2, email = $3 WHERE id = $4 RETURNING id, name, email, phone, role, created_at, COALESCE(is_verified, 1)::int AS is_verified',
      [name.trim(), nextPhone, nextEmail, req.user.id]
    );

    await logUserActivity({
      userId: user.id,
      phone: user.phone,
      email: user.email,
      activityType: 'profile_updated',
      title: 'Updated Profile Details',
      details: `Name: ${user.name}${user.phone ? ` • Phone: ${user.phone}` : ''}${user.email && !user.email.endsWith('@bnhbeauty.local') ? ` • Email: ${user.email}` : ''}`,
      req
    });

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
