const crypto = require('node:crypto');
const env = require('../config/env');

function signToken(token) {
  return crypto.createHmac('sha256', env.SESSION_SECRET).update(token).digest('hex');
}

function attachCsrf(req, res, next) {
  let token = req.cookies && req.cookies.fs_csrf;
  const sig = req.cookies && req.cookies.fs_csrf_sig;

  if (!token || !sig || signToken(token) !== sig) {
    token = crypto.randomBytes(24).toString('hex');
    const isProd = env.NODE_ENV === 'production';
    res.cookie('fs_csrf', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      path: '/',
    });
    res.cookie('fs_csrf_sig', signToken(token), {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      path: '/',
    });
  }
  res.locals.csrfToken = token;
  next();
}

function verifyCsrf(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const cookieToken = req.cookies && req.cookies.fs_csrf;
  const cookieSig = req.cookies && req.cookies.fs_csrf_sig;
  const bodyToken = (req.body && req.body._csrf) || req.get('x-csrf-token');

  if (
    !cookieToken ||
    !cookieSig ||
    !bodyToken ||
    signToken(cookieToken) !== cookieSig ||
    cookieToken !== bodyToken
  ) {
    return res.status(403).render('public/error', {
      statusCode: 403,
      title: 'Security check failed',
      message: 'Your form session expired or could not be verified. Please go back, refresh the page, and submit again.',
    });
  }
  next();
}

module.exports = { attachCsrf, verifyCsrf };
