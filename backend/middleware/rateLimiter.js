const rateLimit = require('express-rate-limit');

/** Global API rate limiter: 300 requests / 15 min per IP. */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});

/** Stricter limiter for auth endpoints: 20 attempts / 15 min per IP (relaxed during tests so Supertest suites aren't throttled). */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 1000 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again in 15 minutes.' },
});

module.exports = { apiLimiter, authLimiter };
