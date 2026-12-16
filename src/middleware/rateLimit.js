const buckets = new Map();

function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 30, message = 'Too many requests. Please wait a few minutes and try again.' } = {}) {
  return (req, res, next) => {
    const key = `${req.ip}:${req.baseUrl}${req.path}`;
    const now = Date.now();
    const record = buckets.get(key) || { count: 0, resetAt: now + windowMs };
    if (now > record.resetAt) {
      record.count = 0;
      record.resetAt = now + windowMs;
    }
    record.count += 1;
    buckets.set(key, record);
    if (record.count > max) {
      return res.status(429).render('public/error', {
        statusCode: 429,
        title: 'Slow down a moment',
        message,
      });
    }
    next();
  };
}

module.exports = { createRateLimiter };
