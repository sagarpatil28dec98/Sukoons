const path = require('node:path');
require('dotenv').config({ path: path.resolve(process.cwd(), '.env') });

const ROOT_DIR = process.cwd();

module.exports = {
  PORT: Number(process.env.PORT) || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  SITE_NAME: process.env.SITE_NAME || 'Find Sukoons',
  SITE_URL: (process.env.SITE_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  SESSION_SECRET: process.env.SESSION_SECRET || 'dev-only-secret-change-in-production',
  DB_PATH: path.resolve(ROOT_DIR, process.env.DB_PATH || './data/findsukoons.db'),
  UPLOAD_DIR: path.resolve(ROOT_DIR, process.env.UPLOAD_DIR || './uploads/resources'),
  ADMIN_DEFAULT_EMAIL: process.env.ADMIN_DEFAULT_EMAIL || 'admin@findsukoons.com',
  ADMIN_DEFAULT_PASSWORD: process.env.ADMIN_DEFAULT_PASSWORD || 'Admin@FindSukoons2026!',
  INSTRUCTOR_DEFAULT_EMAIL: process.env.INSTRUCTOR_DEFAULT_EMAIL || 'coach@findsukoons.com',
  INSTRUCTOR_DEFAULT_PASSWORD: process.env.INSTRUCTOR_DEFAULT_PASSWORD || 'Coach@FindSukoons2026!',
  STUDENT_DEFAULT_EMAIL: process.env.STUDENT_DEFAULT_EMAIL || 'student@findsukoons.com',
  STUDENT_DEFAULT_PASSWORD: process.env.STUDENT_DEFAULT_PASSWORD || 'Student@FindSukoons2026!',
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || '',
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || '',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
  STRIPE_PUBLISHABLE_KEY: process.env.STRIPE_PUBLISHABLE_KEY || '',
};
