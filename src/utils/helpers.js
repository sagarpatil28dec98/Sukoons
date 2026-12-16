const crypto = require('node:crypto');
const { getDb } = require('../config/db');

function safeJsonParse(str, fallback = []) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

function isValidPhone(phone) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

function generateBookingRef() {
  const code = crypto.randomBytes(3).toString('hex').toUpperCase();
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  return `FS-${datePart}-${code}`;
}

function getSiteSettings() {
  const db = getDb();
  const rows = db.prepare('SELECT key, value FROM site_settings').all();
  const settings = {};
  for (const r of rows) {
    settings[r.key] = r.value;
  }
  return settings;
}

function setFlash(res, type, message) {
  const payload = JSON.stringify({ type, message });
  res.cookie('fs_flash', payload, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 1000,
    path: '/',
  });
}

function readFlash(req, res) {
  const raw = req.cookies && req.cookies.fs_flash;
  if (!raw) return null;
  res.clearCookie('fs_flash', { path: '/' });
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function formatBytes(bytes) {
  const num = Number(bytes) || 0;
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(1)} MB`;
}

module.exports = {
  safeJsonParse,
  slugify,
  isValidEmail,
  isValidPhone,
  generateBookingRef,
  getSiteSettings,
  setFlash,
  readFlash,
  formatBytes,
};
