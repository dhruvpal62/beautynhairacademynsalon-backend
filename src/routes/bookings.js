import { Router } from 'express';
import { db } from '../db.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

function attachBookingItems(bookings) {
  const itemStmt = db.prepare('SELECT * FROM booking_items WHERE booking_id = ?');
  const beauticianStmt = db.prepare('SELECT id, name, phone, specialty, rating FROM beauticians WHERE id = ?');
  return bookings.map((b) => ({
    ...b,
    items: itemStmt.all(b.id),
    beautician: b.beautician_id ? beauticianStmt.get(b.beautician_id) : null
  }));
}

router.post('/', optionalAuth, (req, res) => {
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
    const svc = db.prepare('SELECT id, name, price FROM services WHERE id = ? AND is_active = 1').get(item.service_id);
    if (!svc) {
      return res.status(400).json({ error: `Service ID ${item.service_id} is unavailable` });
    }
    const qty = Math.max(1, Number(item.quantity || 1));
    subtotal += svc.price * qty;
    resolvedItems.push({ service_id: svc.id, service_name: svc.name, price: svc.price, quantity: qty });
  }

  let discount = 0;
  let appliedCoupon = null;

  if (coupon_code) {
    const coupon = db
      .prepare('SELECT * FROM coupons WHERE UPPER(code) = ? AND is_active = 1')
      .get(coupon_code.trim().toUpperCase());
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

  const result = db
    .prepare(
      `INSERT INTO bookings (
        booking_code, user_id, customer_name, customer_phone, customer_email,
        city, address, service_mode, booking_date, time_slot,
        subtotal, discount, total, coupon_code, payment_method, payment_status, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)`
    )
    .run(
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
    );

  const bookingId = Number(result.lastInsertRowid);
  const insertItem = db.prepare(
    'INSERT INTO booking_items (booking_id, service_id, service_name, price, quantity) VALUES (?, ?, ?, ?, ?)'
  );
  for (const ri of resolvedItems) {
    insertItem.run(bookingId, ri.service_id, ri.service_name, ri.price, ri.quantity);
  }

  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
  res.status(201).json({ booking: attachBookingItems([booking])[0] });
});

router.get('/my', requireAuth, (req, res) => {
  const bookings = db
    .prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY id DESC')
    .all(req.user.id);
  res.json({ bookings: attachBookingItems(bookings) });
});

router.get('/track', (req, res) => {
  const { code, phone } = req.query;
  if (!code && !phone) {
    return res.status(400).json({ error: 'Provide booking code or phone number' });
  }
  let bookings = [];
  if (code) {
    bookings = db
      .prepare('SELECT * FROM bookings WHERE UPPER(booking_code) = ? ORDER BY id DESC')
      .all(code.trim().toUpperCase());
  } else if (phone) {
    bookings = db
      .prepare('SELECT * FROM bookings WHERE customer_phone = ? ORDER BY id DESC')
      .all(phone.trim());
  }
  res.json({ bookings: attachBookingItems(bookings) });
});

router.patch('/:id/cancel', optionalAuth, (req, res) => {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });

  if (booking.user_id && req.user?.id !== booking.user_id && req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized to cancel this booking' });
  }
  if (booking.status === 'Completed') {
    return res.status(400).json({ error: 'Completed bookings cannot be cancelled' });
  }

  db.prepare("UPDATE bookings SET status = 'Cancelled' WHERE id = ?").run(booking.id);
  const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(booking.id);
  res.json({ booking: attachBookingItems([updated])[0] });
});

export default router;
