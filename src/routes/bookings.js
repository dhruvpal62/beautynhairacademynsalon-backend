import crypto from 'node:crypto';
import { Router } from 'express';
import Razorpay from 'razorpay';
import { query, queryAll, queryOne } from '../db.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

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

async function calculateBookingTotals(items, couponCode) {
  if (!Array.isArray(items) || items.length === 0) {
    throw Object.assign(new Error('Your cart is empty'), { status: 400 });
  }

  let subtotal = 0;
  const resolvedItems = [];

  for (const item of items) {
    const svc = await queryOne(
      'SELECT id, name, price FROM services WHERE id = $1 AND is_active = 1',
      [item.service_id]
    );
    if (!svc) {
      throw Object.assign(new Error(`Service ID ${item.service_id} is unavailable`), { status: 400 });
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
    const coupon = await queryOne(
      'SELECT * FROM coupons WHERE UPPER(code) = $1 AND is_active = 1',
      [couponCode.trim().toUpperCase()]
    );
    if (coupon && subtotal >= coupon.min_order) {
      discount =
        coupon.discount_type === 'percent'
          ? Math.round((subtotal * coupon.discount_value) / 100)
          : coupon.discount_value;
      discount = Math.min(discount, coupon.max_discount, subtotal);
      appliedCoupon = coupon.code;
    }
  }

  const total = Math.max(0, subtotal - discount);
  return { subtotal, discount, total, appliedCoupon, resolvedItems };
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

  const { subtotal, discount, total, appliedCoupon, resolvedItems } = await calculateBookingTotals(
    items,
    coupon_code
  );

  const bookingCode = `BNH-${Math.floor(1000 + Math.random() * 9000)}`;
  const paymentMethod = overrides.payment_method || (payment_method === 'Online' ? 'Online' : 'COD');
  const paymentStatus = overrides.payment_status || (paymentMethod === 'Online' ? 'Paid' : 'Pending');
  const status = overrides.status || 'Pending';

  const booking = await queryOne(
    `INSERT INTO bookings (
      booking_code, user_id, customer_name, customer_phone, customer_email,
      city, address, service_mode, booking_date, time_slot,
      subtotal, discount, total, coupon_code, payment_method, payment_status, status,
      razorpay_order_id, razorpay_payment_id, notes
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
    RETURNING *`,
    [
      bookingCode,
      req.user?.id || null,
      customer_name.trim(),
      customer_phone.trim(),
      customer_email?.trim() || null,
      city.trim(),
      address.trim(),
      service_mode === 'salon' ? 'salon' : 'home',
      booking_date,
      time_slot,
      subtotal,
      discount,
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

    const { items, coupon_code } = req.body || {};
    const { total } = await calculateBookingTotals(items, coupon_code);

    if (total <= 0) {
      return res.status(400).json({ error: 'Order total must be greater than ₹0' });
    }

    const order = await rzp.client.orders.create({
      amount: Math.round(total * 100),
      currency: 'INR',
      receipt: `BNH-${Date.now()}`
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: rzp.keyId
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
    const bookings = await queryAll(
      'SELECT * FROM bookings WHERE user_id = $1 ORDER BY id DESC',
      [req.user.id]
    );
    res.json({ bookings: await attachBookingItems(bookings) });
  } catch (err) {
    next(err);
  }
});

router.get('/track', async (req, res, next) => {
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
    res.json({ bookings: await attachBookingItems(bookings) });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/cancel', optionalAuth, async (req, res, next) => {
  try {
    const booking = await queryOne('SELECT * FROM bookings WHERE id = $1', [req.params.id]);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    if (booking.user_id && req.user?.id !== booking.user_id && req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to cancel this booking' });
    }
    if (booking.status === 'Completed') {
      return res.status(400).json({ error: 'Completed bookings cannot be cancelled' });
    }

    const updated = await queryOne(
      "UPDATE bookings SET status = 'Cancelled' WHERE id = $1 RETURNING *",
      [booking.id]
    );
    const [enriched] = await attachBookingItems([updated]);
    res.json({ booking: enriched });
  } catch (err) {
    next(err);
  }
});

export default router;
