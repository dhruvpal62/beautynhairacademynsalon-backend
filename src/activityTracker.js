import { query, queryOne } from './db.js';

export function getClientIp(req) {
  if (!req) return '';
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim().slice(0, 64);
  }
  return String(req.ip || req.socket?.remoteAddress || '').slice(0, 64);
}

export function normalizePhone10(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export async function logUserActivity({
  userId = null,
  phone = '',
  email = '',
  activityType,
  title,
  details = '',
  metadata = null,
  req = null
}) {
  try {
    const cleanPhone = normalizePhone10(phone);
    let resolvedUserId = userId;
    if (!resolvedUserId && cleanPhone.length === 10) {
      const found = await queryOne('SELECT id FROM users WHERE phone = $1 LIMIT 1', [cleanPhone]);
      resolvedUserId = found?.id || null;
    }

    const ipAddress = getClientIp(req);
    const userAgent = String(req?.headers?.['user-agent'] || '').slice(0, 250);
    const metaJson = metadata ? JSON.stringify(metadata) : '{}';

    await query(
      `INSERT INTO user_activity_logs (
         user_id, phone, email, activity_type, title, details, metadata, ip_address, user_agent
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        resolvedUserId,
        cleanPhone || String(phone || ''),
        String(email || '').trim(),
        String(activityType || 'activity'),
        String(title || 'User Activity'),
        String(details || ''),
        metaJson,
        ipAddress,
        userAgent
      ]
    );

    if (resolvedUserId) {
      await query(
        `UPDATE users
         SET last_activity_at = CURRENT_TIMESTAMP,
             last_activity_type = $1,
             last_login_ip = CASE WHEN $2 <> '' THEN $2 ELSE last_login_ip END
         WHERE id = $3`,
        [String(title || activityType || 'activity'), ipAddress, resolvedUserId]
      );
    }
  } catch (err) {
    console.error('[ActivityTracker] Failed to log activity:', err?.message || err);
  }
}

export async function recordOtpAttempt({ phone, name = '', smsSent = false, isResend = false, req = null }) {
  const cleanPhone = normalizePhone10(phone);
  if (cleanPhone.length !== 10) return null;

  const ipAddress = getClientIp(req);
  let user = await queryOne(
    'SELECT id, name, email, phone, role, COALESCE(is_verified, 1)::int AS is_verified FROM users WHERE phone = $1',
    [cleanPhone]
  );

  if (!user) {
    const cleanName = String(name || '').trim() || `Unverified Lead (${cleanPhone.slice(-4)})`;
    const placeholderEmail = `user.${cleanPhone}@bnhbeauty.local`;
    user = await queryOne(
      `INSERT INTO users (
         name, email, phone, password_hash, role, is_verified, otp_attempts,
         last_otp_at, last_activity_at, last_activity_type, last_login_ip
       ) VALUES ($1, $2, $3, $4, 'customer', 0, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, $5, $6)
       RETURNING id, name, email, phone, role, is_verified`,
      [
        cleanName,
        placeholderEmail,
        cleanPhone,
        'otp-pending',
        isResend ? 'OTP Resent (Unverified)' : 'OTP Requested (Unverified)',
        ipAddress
      ]
    );
  } else {
    const nextName =
      String(name || '').trim() && /^((Unverified Lead|B&H Guest)\s*\()/i.test(user.name || '')
        ? String(name).trim()
        : user.name;
    user = await queryOne(
      `UPDATE users
       SET name = $1,
           otp_attempts = COALESCE(otp_attempts, 0) + 1,
           last_otp_at = CURRENT_TIMESTAMP,
           last_activity_at = CURRENT_TIMESTAMP,
           last_activity_type = $2,
           last_login_ip = CASE WHEN $3 <> '' THEN $3 ELSE last_login_ip END
       WHERE id = $4
       RETURNING id, name, email, phone, role, COALESCE(is_verified, 1)::int AS is_verified`,
      [
        nextName,
        isResend ? 'OTP Resent' : 'OTP Requested',
        ipAddress,
        user.id
      ]
    );
  }

  await logUserActivity({
    userId: user.id,
    phone: cleanPhone,
    email: user.email,
    activityType: isResend ? 'otp_resent' : 'otp_sent',
    title: isResend ? 'Resent Login OTP' : 'Requested Login OTP',
    details: `Mobile: ${cleanPhone}${smsSent ? ' • SMS dispatched via Fast2SMS' : ' • OTP generated'}${
      Number(user.is_verified) === 0 ? ' (Unverified)' : ''
    }`,
    metadata: { smsSent, isResend, isVerified: Number(user.is_verified) === 1 },
    req
  });

  return user;
}
