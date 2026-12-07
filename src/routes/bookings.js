import { Router } from 'express';
import { query, queryAll, queryOne } from '../db.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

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

router.post('/', optionalAuth, async (req, res, next) => {
  try {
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
    } = req.body || {};

    if (!customer_name || !customer_phone || !city || !address || !booking_date || !time_slot) {
      return res.status(400).json({ error: 'Please fill all required booking and address details' });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty' });
    }

    let subtotal = 0;
    const resolvedItems = [];

    for (const item of items) {
      const svc = await queryOne(
        'SELECT id, name, price FROM services WHERE id = $1 AND is_active = 1',
        [item.service_id]
      );
      if (!svc) {
        return res.status(400).json({ error: `Service ID ${item.service_id} is unavailable` });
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

    if (coupon_code) {
      const coupon = await queryOne(
        'SELECT * FROM coupons WHERE UPPER(code) = $1 AND is_active = 1',
        [coupon_code.trim().toUpperCase()]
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
    const bookingCode = `BNH-${Math.floor(1000 + Math.random() * 9000)}`;
    const paymentMethod = payment_method === 'Online' ? 'Online' : 'COD';
    const paymentStatus = paymentMethod === 'Online' ? 'Paid' : 'Pending';

    const booking = await queryOne(
      `INSERT INTO bookings (
        booking_code, user_id, customer_name, customer_phone, customer_email,
        city, address, service_mode, booking_date, time_slot,
        subtotal, discount, total, coupon_code, payment_method, payment_status, status, notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, 'Pending', $17)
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
    res.status(201).json({ booking: enriched });
  } catch (err) {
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
