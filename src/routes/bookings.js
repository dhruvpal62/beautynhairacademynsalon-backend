import crypto from 'node:crypto';
import { Router } from 'express';
import Razorpay from 'razorpay';
import { query, queryAll, queryOne, getPricingSettings } from '../db.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validateAndComputeCoupon } from './services.js';
import { logUserActivity, normalizePhone10 } from '../activityTracker.js';

const router = Router();

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret || keyId.startsWith('rzp_test_xxx')) {
    return null;
  }
  return {
    keyId,
    keySecret,
    client: new Razorpay({ key_id: keyId, key_secret: keySecret })
  };
}

async function calculateBookingTotals(items, couponCode, customerPhone = '') {
  if (!Array.isArray(items) || items.length === 0) {
    throw Object.assign(new Error('Your cart is empty'), { status: 400 });
  }

  let subtotal = 0;
  const resolvedItems = [];

  for (const item of items) {
    const svc = await queryOne(
      `SELECT s.id, s.name, s.price
       FROM services s
       JOIN categories c ON c.id = s.category_id
       LEFT JOIN subcategories sub ON sub.id = s.subcategory_id
       WHERE s.id = $1
         AND s.is_active = 1
         AND COALESCE(c.is_active, 1) = 1
         AND (sub.id IS NULL OR COALESCE(sub.is_active, 1) = 1)`,
      [item.service_id]
    );
    if (!svc) {
      throw Object.assign(
        new Error('One or more selected services are currently paused or unavailable'),
        { status: 400 }
      );
    }
    const qty = Math.max(1, Number(item.quantity || 1));
    subtotal += Number(svc.price) * qty;
    resolvedItems.push({
      service_id: svc.id,
      service_name: svc.name,
      price: Number(svc.price),
      quantity: qty
    });
  }

  let discount = 0;
  let appliedCoupon = null;

  if (couponCode) {
    const validated = await validateAndComputeCoupon(couponCode, subtotal, customerPhone);
    discount = validated.discount;
    appliedCoupon = validated.coupon.code;
  }

  const { hygiene_kit_fee, platform_tax_fee } = await getPricingSettings();
  const total = Math.max(0, subtotal - discount) + hygiene_kit_fee + platform_tax_fee;
  return {
    subtotal,
    discount,
    hygiene_kit_fee,
    platform_tax_fee,
    total,
    appliedCoupon,
    resolvedItems
  };
}

async function attachBookingItems(bookings) {
  const enriched = [];
  for (const b of bookings) {
    const items = await queryAll('SELECT * FROM booking_items WHERE booking_id = $1', [b.id]);
    const beautician = b.beautician_id
      ? await queryOne('SELECT id, name, phone, specialty, rating FROM beauticians WHERE id = $1', [
          b.beautician_id
        ])
      : null;
    enriched.push({ ...b, items, beautician });
  }
  return enriched;
}

async function createBookingRecord(req, body, overrides = {}) {
  const {
    customer_name,
    customer_phone,
    customer_email,
    city,
    address,
    service_mode,
    booking_date,
    time_slot,
    items,
    coupon_code,
    payment_method,
    notes
  } = body || {};

  if (!customer_name || !customer_phone || !city || !address || !booking_date || !time_slot) {
    throw Object.assign(new Error('Please fill all required booking and address details'), {
      status: 400
    });
  }

  const {
    subtotal,
    discount,
    hygiene_kit_fee,
    platform_tax_fee,
    total,
    appliedCoupon,
    resolvedItems
  } = await calculateBookingTotals(items, coupon_code, customer_phone);

  let bookingCode = `BNH-${100000 + crypto.randomInt(900000)}`;
  for (let attempt = 0; attempt < 5; attempt++) {
    const clash = await queryOne('SELECT id FROM bookings WHERE booking_code = $1', [bookingCode]);
    if (!clash) break;
    bookingCode = `BNH-${100000 + crypto.randomInt(900000)}`;
  }

  // Only verified Razorpay overrides can create Online / Paid bookings
  const paymentMethod = overrides.payment_method || 'COD';
  const paymentStatus = overrides.payment_status || 'Pending';
  const status = overrides.status || 'Pending';

  const cleanPhone = normalizePhone10(customer_phone);
  const storedPhone = cleanPhone.length === 10 ? cleanPhone : customer_phone.trim();

  const booking = await queryOne(
    `INSERT INTO bookings (
      booking_code, user_id, customer_name, customer_phone, customer_email,
      city, address, service_mode, booking_date, time_slot,
      subtotal, discount, hygiene_kit_fee, platform_tax_fee, total, coupon_code,
      payment_method, payment_status, status,
      razorpay_order_id, razorpay_payment_id, notes
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
    RETURNING *`,
    [
      bookingCode,
      req.user?.id || null,
      customer_name.trim(),
      storedPhone,
      customer_email?.trim() || null,
      city.trim(),
      address.trim(),
      service_mode === 'salon' ? 'salon' : 'home',
      booking_date,
      time_slot,
      subtotal,
      discount,
      hygiene_kit_fee,
      platform_tax_fee,
      total,
      appliedCoupon,
      paymentMethod,
      paymentStatus,
      status,
      overrides.razorpay_order_id || null,
      overrides.razorpay_payment_id || null,
      notes?.trim() || null
    ]
  );

  for (const ri of resolvedItems) {
    await query(
      'INSERT INTO booking_items (booking_id, service_id, service_name, price, quantity) VALUES ($1, $2, $3, $4, $5)',
      [booking.id, ri.service_id, ri.service_name, ri.price, ri.quantity]
    );
  }

  if (req.user?.id) {
    await query(
      `UPDATE users
       SET name = CASE WHEN name ~* '^(Unverified Lead|B&H Guest)\\s*\\(' THEN $1 ELSE name END
       WHERE id = $2`,
      [customer_name.trim(), req.user.id]
    ).catch(() => {});
  }

  await logUserActivity({
    userId: req.user?.id || null,
    phone: cleanPhone || customer_phone.trim(),
    email: customer_email?.trim() || req.user?.email || '',
    activityType: 'booking_created',
    title: `Booking Placed (${booking.booking_code})`,
    details: `${resolvedItems.map((i) => `${i.service_name} x${i.quantity}`).join(', ')} • ₹${total} (${paymentMethod}) • ${city.trim()}`,
    metadata: { bookingId: booking.id, total, paymentMethod },
    req
  });

  const [enriched] = await attachBookingItems([booking]);
  return enriched;
}

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const booking = await createBookingRecord(req, req.body);
    res.status(201).json({ booking });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
});

router.post('/razorpay/order', optionalAuth, async (req, res, next) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({
        error: 'Online payment is not configured yet. Please select Pay After Service (Cash/UPI).'
      });
    }

    const { items, coupon_code, customer_phone } = req.body || {};
    const { subtotal, discount, hygiene_kit_fee, platform_tax_fee, total } =
      await calculateBookingTotals(items, coupon_code, customer_phone);

    if (total <= 0) {
      return res.status(400).json({ error: 'Order total must be greater than ₹0' });
    }

    const order = await rzp.client.orders.create({
      amount: Math.round(total * 100),
      currency: 'INR',
      receipt: `BNH-${Date.now()}`,
      notes: {
        item_cost: String(subtotal),
        discount: String(discount),
        hygiene_kit_fee: String(hygiene_kit_fee),
        platform_tax_fee: String(platform_tax_fee)
      }
    });

    await logUserActivity({
      userId: req.user?.id || null,
      phone: customer_phone || req.user?.phone || '',
      email: req.user?.email || '',
      activityType: 'payment_initiated',
      title: 'Started Online Payment',
      details: `Razorpay order ${order.id} created for ₹${total}`,
      metadata: { orderId: order.id, total },
      req
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: rzp.keyId,
      breakdown: { subtotal, discount, hygiene_kit_fee, platform_tax_fee, total }
    });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
});

router.post('/razorpay/verify', optionalAuth, async (req, res, next) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({ error: 'Razorpay is not configured on the server' });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingPayload } =
      req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing Razorpay payment verification fields' });
    }

    const expected = crypto
      .createHmac('sha256', rzp.keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return res.status(400).json({ error: 'Invalid payment signature' });
    }

    const duplicatePayment = await queryOne(
      'SELECT id FROM bookings WHERE razorpay_payment_id = $1',
      [razorpay_payment_id]
    );
    if (duplicatePayment) {
      return res.status(409).json({ error: 'This payment has already been used for a booking' });
    }

    const { total: expectedTotal } = await calculateBookingTotals(
      bookingPayload?.items,
      bookingPayload?.coupon_code,
      bookingPayload?.customer_phone
    );
    const rzpOrder = await rzp.client.orders.fetch(razorpay_order_id);
    if (!rzpOrder || Number(rzpOrder.amount) !== Math.round(expectedTotal * 100)) {
      return res.status(400).json({ error: 'Payment amount mismatch with booking total' });
    }

    const booking = await createBookingRecord(req, bookingPayload, {
      payment_method: 'Online',
      payment_status: 'Paid',
      status: 'Confirmed',
      razorpay_order_id,
      razorpay_payment_id
    });

    res.status(201).json({ booking });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
});

router.get('/my', requireAuth, async (req, res, next) => {
  try {
    const rawPhone = String(req.user.phone || '').replace(/\D/g, '');
    const phone10 = rawPhone.length >= 10 ? rawPhone.slice(-10) : '';
    const bookings = await queryAll(
      `SELECT * FROM bookings
       WHERE user_id = $1
          OR ($2 <> '' AND RIGHT(REGEXP_REPLACE(COALESCE(customer_phone, ''), '[^0-9]', '', 'g'), 10) = $2)
       ORDER BY id DESC`,
      [req.user.id, phone10]
    );
    res.json({ bookings: await attachBookingItems(bookings) });
  } catch (err) {
    next(err);
  }
});

router.get('/review-eligibility', requireAuth, async (req, res, next) => {
  try {
    const userPhone = normalizePhone10(req.user.phone || '');
    const completedRows = await queryAll(
      `SELECT bi.service_id, COALESCE(SUM(bi.quantity), 0)::int AS completed_qty
       FROM booking_items bi
       JOIN bookings b ON b.id = bi.booking_id
       WHERE (b.user_id = $1 OR ($2 <> '' AND RIGHT(REGEXP_REPLACE(COALESCE(b.customer_phone, ''), '[^0-9]', '', 'g'), 10) = $2))
         AND b.status = 'Completed'
       GROUP BY bi.service_id`,
      [req.user.id, userPhone]
    );

    const reviewedRows = await queryAll(
      `SELECT service_id, COUNT(*)::int AS reviewed_qty
       FROM reviews
       WHERE user_id = $1
       GROUP BY service_id`,
      [req.user.id]
    );

    const reviewedMap = new Map(reviewedRows.map((r) => [r.service_id, Number(r.reviewed_qty)]));
    const eligibility = {};
    for (const row of completedRows) {
      const completedQty = Number(row.completed_qty || 0);
      const reviewedQty = reviewedMap.get(row.service_id) || 0;
      eligibility[row.service_id] = {
        completedQty,
        reviewedQty,
        remaining: Math.max(0, completedQty - reviewedQty)
      };
    }

    res.json({ eligibility });
  } catch (err) {
    next(err);
  }
});

router.get('/track', optionalAuth, async (req, res, next) => {
  try {
    const { code, phone } = req.query;
    if (!code && !phone) {
      return res.status(400).json({ error: 'Provide booking code or phone number' });
    }
    let bookings = [];
    if (code) {
      bookings = await queryAll(
        'SELECT * FROM bookings WHERE UPPER(booking_code) = $1 ORDER BY id DESC',
        [code.trim().toUpperCase()]
      );
    } else if (phone) {
      bookings = await queryAll(
        'SELECT * FROM bookings WHERE customer_phone = $1 ORDER BY id DESC',
        [phone.trim()]
      );
    }
    const enriched = await attachBookingItems(bookings);
    const sanitized = enriched.map((b) => {
      const isOwnerOrAdmin =
        req.user?.role === 'admin' || (b.user_id && req.user?.id === b.user_id);
      if (isOwnerOrAdmin) return b;
      const digits = String(b.customer_phone || '').replace(/\D/g, '');
      const maskedPhone = digits.length >= 4 ? `******${digits.slice(-4)}` : '******';
      return {
        ...b,
        customer_email: null,
        customer_phone: maskedPhone,
        address: `${b.city} (Full address hidden for privacy)`
      };
    });
    res.json({ bookings: sanitized });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/cancel', optionalAuth, async (req, res, next) => {
  try {
    const booking = await queryOne('SELECT * FROM bookings WHERE id = $1', [req.params.id]);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const isAdmin = req.user?.role === 'admin';
    if (booking.user_id) {
      if (req.user?.id !== booking.user_id && !isAdmin) {
        return res.status(403).json({ error: 'Not authorized to cancel this booking' });
      }
    } else if (!isAdmin) {
      const reqCode = String(req.body?.booking_code || '').trim().toUpperCase();
      const reqPhone = String(req.body?.customer_phone || '').replace(/\D/g, '').slice(-10);
      const bookPhone = String(booking.customer_phone || '').replace(/\D/g, '').slice(-10);
      if (reqCode !== booking.booking_code.toUpperCase() || !reqPhone || reqPhone !== bookPhone) {
        return res
          .status(403)
          .json({ error: 'Both booking code and registered mobile number are required to cancel' });
      }
    }
    if (booking.status === 'Completed') {
      return res.status(400).json({ error: 'Completed bookings cannot be cancelled' });
    }

    const updated = await queryOne(
      "UPDATE bookings SET status = 'Cancelled' WHERE id = $1 RETURNING *",
      [booking.id]
    );
    const [enriched] = await attachBookingItems([updated]);
    await logUserActivity({
      userId: booking.user_id || req.user?.id || null,
      phone: booking.customer_phone || req.user?.phone || '',
      email: booking.customer_email || req.user?.email || '',
      activityType: 'booking_cancelled',
      title: `Cancelled Booking (${booking.booking_code})`,
      details: `Booking #${booking.id} (${booking.booking_code}) cancelled`,
      req
    });
    res.json({ booking: enriched });
  } catch (err) {
    next(err);
  }
});

export default router;
