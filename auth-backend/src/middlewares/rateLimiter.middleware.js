const rateLimit = require('express-rate-limit');
const env = require('../config/env');

/**
 * General limiter applied to the whole API.
 */
const globalLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  max: env.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
    errors: [],
  },
});

/**
 * Stricter limiter for sensitive auth endpoints (login, register, forgot-password)
 * to slow down brute-force / credential-stuffing / email-bombing attempts.
 */
const authLimiter = rateLimit({
  windowMs: env.rateLimit.authWindowMs,
  max: env.rateLimit.authMax,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  message: {
    success: false,
    message: 'Too many attempts. Please try again later.',
    errors: [],
  },
});

module.exports = { globalLimiter, authLimiter };
