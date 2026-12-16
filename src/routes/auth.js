const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb } = require('../config/db');
const { createSession, destroySession } = require('../middleware/auth');
const { createRateLimiter } = require('../middleware/rateLimit');
const { isValidEmail, isValidPhone, setFlash } = require('../utils/helpers');
const { buildSeo } = require('../utils/seo');

const router = express.Router();
const authLimiter = createRateLimiter({ max: 20, message: 'Too many login or signup attempts. Please wait a few minutes.' });

function safeNextUrl(raw, fallback) {
  const val = String(raw || '').trim();
  if (val.startsWith('/') && !val.startsWith('//')) return val;
  return fallback;
}

router.get('/login', (req, res) => {
  if (req.user) {
    return res.redirect(req.user.role === 'student' ? '/student/dashboard' : '/admin/dashboard');
  }
  res.locals.seo = buildSeo({
    title: `Student Login | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: 'Sign in to your Find Sukoons student learning portal.',
    path: '/login',
    noindex: true,
  });
  res.render('auth/login', {
    activeNav: 'login',
    nextUrl: safeNextUrl(req.query.next, '/student/dashboard'),
    formErrors: [],
    formData: {},
  });
});

router.post('/login', authLimiter, (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const nextUrl = safeNextUrl(req.body.next, '/student/dashboard');

  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (!user || !user.is_active || !bcrypt.compareSync(password, user.password_hash)) {
    res.locals.seo = buildSeo({
      title: `Student Login | ${res.locals.settings.site_name || 'Find Sukoons'}`,
      description: 'Sign in to your Find Sukoons student learning portal.',
      path: '/login',
      noindex: true,
    });
    return res.status(401).render('auth/login', {
      activeNav: 'login',
      nextUrl,
      formErrors: ['Invalid email or password.'],
      formData: { email },
    });
  }

  createSession(res, user.id);
  setFlash(res, 'success', `Welcome back, ${user.name}!`);
  if (user.role === 'super_admin' || user.role === 'instructor') {
    return res.redirect('/admin/dashboard');
  }
  res.redirect(nextUrl);
});

router.get('/register', (req, res) => {
  if (req.user) {
    return res.redirect('/student/dashboard');
  }
  res.locals.seo = buildSeo({
    title: `Create Student Account | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: 'Create a free Find Sukoons student account to track grammar lessons, quizzes, and bookings.',
    path: '/register',
  });
  res.render('auth/register', {
    activeNav: 'register',
    formErrors: [],
    formData: {},
  });
});

router.post('/register', authLimiter, (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const phone = String(req.body.phone || '').trim();
  const english_level = ['Beginner', 'Intermediate', 'Advanced'].includes(req.body.english_level)
    ? req.body.english_level
    : 'Beginner';
  const learning_goal = String(req.body.learning_goal || '').trim();
  const password = String(req.body.password || '');
  const confirm_password = String(req.body.confirm_password || '');

  const errors = [];
  if (name.length < 2) errors.push('Please enter your full name.');
  if (!isValidEmail(email)) errors.push('Please enter a valid email address.');
  if (phone && !isValidPhone(phone)) errors.push('Please enter a valid phone number.');
  if (password.length < 8) errors.push('Password must be at least 8 characters long.');
  if (password !== confirm_password) errors.push('Passwords do not match.');

  const db = getDb();
  if (!errors.length) {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) errors.push('An account with this email already exists. Please sign in instead.');
  }

  if (errors.length) {
    res.locals.seo = buildSeo({
      title: `Create Student Account | ${res.locals.settings.site_name || 'Find Sukoons'}`,
      description: 'Register for Find Sukoons student portal.',
      path: '/register',
    });
    return res.status(400).render('auth/register', {
      activeNav: 'register',
      formErrors: errors,
      formData: req.body,
    });
  }

  const hash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, phone, english_level, learning_goal, is_active)
       VALUES (?, ?, ?, 'student', ?, ?, ?, 1)`
    )
    .run(name, email, hash, phone, english_level, learning_goal);

  const userId = Number(result.lastInsertRowid);
  const defaultCourseSlug =
    english_level === 'Advanced'
      ? 'advanced-english'
      : english_level === 'Intermediate'
      ? 'intermediate-english'
      : 'beginner-english';
  const starterCourse = db.prepare('SELECT id FROM courses WHERE slug = ?').get(defaultCourseSlug);
  if (starterCourse) {
    db.prepare('INSERT OR IGNORE INTO enrollments (user_id, course_id, status) VALUES (?, ?, ?)').run(
      userId,
      starterCourse.id,
      'active'
    );
  }

  db.prepare(
    `INSERT INTO notifications (user_id, title, message, type)
     VALUES (?, ?, ?, 'system')`
  ).run(
    userId,
    'Welcome to Find Sukoons!',
    'Your learning dashboard is ready. Take the Free Grammar Assessment or start with Lesson 1: Parts of Speech.'
  );

  createSession(res, userId);
  setFlash(res, 'success', 'Account created! Welcome to your Find Sukoons learning portal.');
  res.redirect('/student/dashboard');
});

router.post('/logout', (req, res) => {
  destroySession(req, res);
  setFlash(res, 'success', 'You have been signed out safely.');
  res.redirect('/');
});

router.get('/admin/login', (req, res) => {
  if (req.user && (req.user.role === 'super_admin' || req.user.role === 'instructor')) {
    return res.redirect('/admin/dashboard');
  }
  res.locals.seo = buildSeo({
    title: `Admin & Instructor Login | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: 'Restricted staff login.',
    path: '/admin/login',
    noindex: true,
  });
  res.render('admin/login', { formErrors: [], formData: {} });
});

router.post('/admin/login', authLimiter, (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (
    !user ||
    !user.is_active ||
    !['super_admin', 'instructor'].includes(user.role) ||
    !bcrypt.compareSync(password, user.password_hash)
  ) {
    res.locals.seo = buildSeo({
      title: `Admin & Instructor Login | ${res.locals.settings.site_name || 'Find Sukoons'}`,
      description: 'Restricted staff login.',
      path: '/admin/login',
      noindex: true,
    });
    return res.status(401).render('admin/login', {
      formErrors: ['Invalid staff credentials or insufficient permissions.'],
      formData: { email },
    });
  }

  createSession(res, user.id);
  setFlash(res, 'success', `Signed in as ${user.name} (${user.role}).`);
  res.redirect('/admin/dashboard');
});

module.exports = router;
