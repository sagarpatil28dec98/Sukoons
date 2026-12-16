const crypto = require('node:crypto');
const env = require('../config/env');
const { getDb } = require('../config/db');
const { setFlash } = require('../utils/helpers');

const SESSION_COOKIE = 'fs_session';
const SESSION_DAYS = 7;

function hashSessionToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function createSession(res, userId) {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();

  db.prepare('INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)').run(
    userId,
    tokenHash,
    expiresAt
  );

  res.cookie(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: SESSION_DAYS * 86400000,
    path: '/',
  });
}

function destroySession(req, res) {
  const rawToken = req.cookies && req.cookies[SESSION_COOKIE];
  if (rawToken) {
    const db = getDb();
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashSessionToken(rawToken));
  }
  res.clearCookie(SESSION_COOKIE, { path: '/' });
}

function loadCurrentUser(req, res, next) {
  req.user = null;
  res.locals.currentUser = null;
  res.locals.unreadNotifications = 0;

  const rawToken = req.cookies && req.cookies[SESSION_COOKIE];
  if (!rawToken) return next();

  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.phone, u.english_level, u.learning_goal, u.bio, u.specialty, u.is_active, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(hashSessionToken(rawToken));

  if (!row || !row.is_active || new Date(row.expires_at).getTime() < Date.now()) {
    if (row) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashSessionToken(rawToken));
    }
    res.clearCookie(SESSION_COOKIE, { path: '/' });
    return next();
  }

  req.user = {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    phone: row.phone,
    english_level: row.english_level,
    learning_goal: row.learning_goal,
    bio: row.bio,
    specialty: row.specialty,
  };
  res.locals.currentUser = req.user;

  if (row.role === 'student') {
    const unread = db
      .prepare('SELECT COUNT(*) AS cnt FROM notifications WHERE (user_id = ? OR user_id IS NULL) AND is_read = 0')
      .get(row.id);
    res.locals.unreadNotifications = unread ? unread.cnt : 0;
  }
  next();
}

function requireAuth(req, res, next) {
  if (!req.user) {
    setFlash(res, 'error', 'Please sign in to access this page.');
    const nextUrl = encodeURIComponent(req.originalUrl || '/student/dashboard');
    return res.redirect(`/login?next=${nextUrl}`);
  }
  next();
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      const isAdminPath = req.originalUrl.startsWith('/admin');
      if (isAdminPath) {
        return res.redirect('/admin/login');
      }
      setFlash(res, 'error', 'Please sign in to continue.');
      return res.redirect(`/login?next=${encodeURIComponent(req.originalUrl)}`);
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).render('public/error', {
        statusCode: 403,
        title: 'Access Denied',
        message: 'You do not have permission to access this area.',
      });
    }
    next();
  };
}

module.exports = {
  createSession,
  destroySession,
  loadCurrentUser,
  requireAuth,
  requireRole,
};
