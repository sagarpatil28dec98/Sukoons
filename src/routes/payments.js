const crypto = require('node:crypto');
const express = require('express');
const env = require('../config/env');
const { getDb } = require('../config/db');
const { buildSeo } = require('../utils/seo');
const { isValidEmail, isValidPhone } = require('../utils/helpers');

const router = express.Router();

const PLANS = {
  trial: { key: 'trial', label: '1-on-1 Trial Audio Session', amountInr: 99, amountPaise: 9900 },
  monthly: { key: 'monthly', label: 'Monthly Calm Pack (8 Sessions)', amountInr: 2499, amountPaise: 249900 },
  quarterly: { key: 'quarterly', label: 'Quarterly Fluency Pack (24 Sessions)', amountInr: 6499, amountPaise: 649900 },
};

function getPlan(raw) {
  return PLANS[String(raw || 'trial').toLowerCase()] || PLANS.trial;
}

router.get('/checkout', (req, res) => {
  const db = getDb();
  const plan = getPlan(req.query.plan);
  const todayIso = new Date().toISOString().slice(0, 10);
  const slots = db
    .prepare(
      `SELECT id, slot_date, slot_time, duration_mins
       FROM availability_slots
       WHERE is_available = 1 AND slot_date >= ?
       ORDER BY slot_date ASC, id ASC
       LIMIT 8`
    )
    .all(todayIso);

  res.locals.seo = buildSeo({
    title: `${plan.label} (₹${plan.amountInr}) — Checkout | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: `Pay ₹${plan.amountInr} via Razorpay or Stripe, verify your mobile number, and book your 1-on-1 session.`,
    path: '/checkout',
  });

  res.render('public/checkout', {
    activeNav: 'consultation',
    plan,
    slots,
    razorpayEnabled: Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET),
    stripeEnabled: Boolean(env.STRIPE_SECRET_KEY && env.STRIPE_PUBLISHABLE_KEY),
    razorpayKeyId: env.RAZORPAY_KEY_ID,
  });
});

router.post('/api/payments/razorpay/order', async (req, res) => {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    return res.status(503).json({
      error: 'Razorpay is not configured yet. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.',
    });
  }

  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const phone = String(req.body.phone || '').trim();
  if (name.length < 2 || !isValidEmail(email) || !isValidPhone(phone)) {
    return res.status(400).json({ error: 'Valid name, email, and mobile number are required.' });
  }

  try {
    const auth = Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString('base64');
    const resp = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: 9900, // ₹99 in paise
        currency: 'INR',
        receipt: `fs_trial_${Date.now()}`,
        notes: { name, email, phone },
      }),
    });
    const data = await resp.json();
    if (!resp.ok) {
      return res.status(502).json({ error: data.error?.description || 'Razorpay order creation failed.' });
    }

    const db = getDb();
    db.prepare(
      `INSERT INTO payments (gateway, gateway_order_id, amount_inr, currency, status, customer_name, customer_email, customer_phone)
       VALUES ('razorpay', ?, 99, 'INR', 'created', ?, ?, ?)`
    ).run(data.id, name, email, phone);

    res.json({ orderId: data.id, amount: data.amount, currency: data.currency, keyId: env.RAZORPAY_KEY_ID });
  } catch (err) {
    res.status(500).json({ error: 'Unable to reach Razorpay API.' });
  }
});

router.post('/api/payments/razorpay/verify', (req, res) => {
  if (!env.RAZORPAY_KEY_SECRET) {
    return res.status(503).json({ error: 'Razorpay secret not configured.' });
  }
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: 'Missing Razorpay verification fields.' });
  }

  const expected = crypto
    .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expected !== razorpay_signature) {
    return res.status(400).json({ error: 'Invalid payment signature.' });
  }

  const db = getDb();
  db.prepare(
    `UPDATE payments SET gateway_payment_id = ?, status = 'paid', updated_at = datetime('now')
     WHERE gateway_order_id = ?`
  ).run(razorpay_payment_id, razorpay_order_id);

  res.json({ ok: true, paymentId: razorpay_payment_id });
});

router.post('/api/payments/stripe/session', async (req, res) => {
  if (!env.STRIPE_SECRET_KEY) {
    return res.status(503).json({
      error: 'Stripe is not configured yet. Set STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY in .env.',
    });
  }

  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const phone = String(req.body.phone || '').trim();
  if (name.length < 2 || !isValidEmail(email) || !isValidPhone(phone)) {
    return res.status(400).json({ error: 'Valid name, email, and mobile number are required.' });
  }

  try {
    const params = new URLSearchParams({
      mode: 'payment',
      'line_items[0][price_data][currency]': 'inr',
      'line_items[0][price_data][unit_amount]': '9900',
      'line_items[0][price_data][product_data][name]': 'Find Sukoons 1-on-1 Trial Session',
      'line_items[0][quantity]': '1',
      customer_email: email,
      success_url: `${env.SITE_URL}/consultation?paid=stripe`,
      cancel_url: `${env.SITE_URL}/checkout?cancelled=1`,
    });

    const resp = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });
    const data = await resp.json();
    if (!resp.ok) {
      return res.status(502).json({ error: data.error?.message || 'Stripe session creation failed.' });
    }

    const db = getDb();
    db.prepare(
      `INSERT INTO payments (gateway, gateway_order_id, amount_inr, currency, status, customer_name, customer_email, customer_phone)
       VALUES ('stripe', ?, 99, 'INR', 'created', ?, ?, ?)`
    ).run(data.id, name, email, phone);

    res.json({ url: data.url, sessionId: data.id });
  } catch {
    res.status(500).json({ error: 'Unable to reach Stripe API.' });
  }
});

module.exports = router;
