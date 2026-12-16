const path = require('node:path');
const express = require('express');
const cookieParser = require('cookie-parser');
const env = require('./src/config/env');
const { getDb } = require('./src/config/db');
const { seedDatabase } = require('./src/db/seed');
const { securityHeaders } = require('./src/middleware/security');
const { attachCsrf, verifyCsrf } = require('./src/middleware/csrf');
const { loadCurrentUser } = require('./src/middleware/auth');
const { getSiteSettings, readFlash } = require('./src/utils/helpers');
const { buildSeo } = require('./src/utils/seo');

const publicRoutes = require('./src/routes/public');
const authRoutes = require('./src/routes/auth');
const studentRoutes = require('./src/routes/student');
const adminRoutes = require('./src/routes/admin');
const apiRoutes = require('./src/routes/api');
const paymentRoutes = require('./src/routes/payments');

function createApp({ autoSeed = true } = {}) {
  getDb();
  if (autoSeed) {
    seedDatabase();
  }

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  app.use(securityHeaders);
  app.use(express.static(path.join(__dirname, 'public'), { maxAge: env.NODE_ENV === 'production' ? '7d' : 0 }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(attachCsrf);
  app.use(loadCurrentUser);

  app.use((req, res, next) => {
    res.locals.settings = getSiteSettings();
    res.locals.flash = readFlash(req, res);
    res.locals.activeNav = '';
    res.locals.seo = buildSeo({
      title: res.locals.settings.site_name || env.SITE_NAME,
      description: res.locals.settings.site_tagline || '',
      path: req.path,
    });
    next();
  });

  // Apply CSRF protection to all non-multipart POST routes (upload route enforces CSRF after multer)
  app.use((req, res, next) => {
    if (req.method === 'POST' && req.path === '/admin/resources') {
      return next();
    }
    return verifyCsrf(req, res, next);
  });

  app.use('/api', apiRoutes);
  app.use('/', paymentRoutes);
  app.use('/', authRoutes);
  app.use('/student', studentRoutes);
  app.use('/admin', adminRoutes);
  app.use('/', publicRoutes);

  app.use((req, res) => {
    res.locals.seo = buildSeo({
      title: `Page Not Found | ${res.locals.settings.site_name || 'Find Sukoons'}`,
      description: 'The requested page could not be found.',
      path: req.path,
      noindex: true,
    });
    res.status(404).render('public/404');
  });

  app.use((err, req, res, _next) => {
    console.error('[Find Sukoons Error]', err);
    res.locals.seo = buildSeo({
      title: `Something went wrong | ${res.locals.settings?.site_name || 'Find Sukoons'}`,
      description: 'An unexpected error occurred.',
      path: req.path,
      noindex: true,
    });
    res.status(500).render('public/error', {
      statusCode: 500,
      title: 'Something went wrong',
      message:
        env.NODE_ENV === 'production'
          ? 'An unexpected error occurred. Please try again or reach us at info@findsukoon.com.'
          : err.message || 'Internal Server Error',
    });
  });

  return app;
}

if (require.main === module) {
  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`Find Sukoons platform listening on ${env.SITE_URL} (port ${env.PORT})`);
  });
}

module.exports = { createApp };
