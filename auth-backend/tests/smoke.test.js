process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test_access_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
process.env.JWT_ACCESS_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '30d';
process.env.JWT_REFRESH_EXPIRES_IN_MS = '2592000000';
process.env.SMTP_HOST = 'smtp.test.local';
process.env.SMTP_USER = 'test@test.local';
process.env.SMTP_PASS = 'testpass';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/unused_in_this_test';

// Stub mongoose.connect so app.js/server modules load without a real DB.
const mongoose = require('mongoose');
mongoose.connect = async () => ({ connection: { host: 'stub', name: 'stub' } });

const assert = require('assert');
const request = require('supertest');
const app = require('../src/app');

async function run() {
  let passed = 0;
  const check = (label, cond) => {
    assert(cond, `FAILED: ${label}`);
    passed++;
    console.log(`PASS: ${label}`);
  };

  // 1. Health check
  let res = await request(app).get('/health');
  check('health check returns 200', res.status === 200);
  check('health check success shape', res.body.success === true);

  // 2. 404 handler + consistent error shape
  res = await request(app).get('/api/v1/auth/nonexistent-route');
  check('unknown route returns 404', res.status === 404);
  check('404 has success:false', res.body.success === false);
  check('404 has message', typeof res.body.message === 'string');

  // 3. Validation: register with bad data
  res = await request(app).post('/api/v1/auth/register').send({ name: 'A', email: 'not-an-email', password: '123' });
  check('invalid register returns 400', res.status === 400);
  check('invalid register returns field errors array', Array.isArray(res.body.errors) && res.body.errors.length > 0);

  // 4. Validation: login missing fields
  res = await request(app).post('/api/v1/auth/login').send({});
  check('login missing fields returns 400', res.status === 400);

  // 5. Protected route without token
  res = await request(app).get('/api/v1/auth/me');
  check('unauthenticated /me returns 401', res.status === 401);

  // 6. Refresh token with garbage token
  res = await request(app).post('/api/v1/auth/refresh-token').send({ refreshToken: 'garbage.token.value' });
  check('garbage refresh token returns 401', res.status === 401);

  // 7. Refresh token with no token at all
  res = await request(app).post('/api/v1/auth/refresh-token').send({});
  check('missing refresh token returns 401', res.status === 401);

  // 8. Reset password validator: weak password
  res = await request(app).post('/api/v1/auth/reset-password/sometoken').send({ password: 'weak' });
  check('weak password on reset returns 400', res.status === 400);

  // 9. Token service round trip
  const tokenService = require('../src/services/token.service');
  const { accessToken, refreshToken, refreshTokenRecord } = tokenService.issueTokenPair('64b000000000000000000000', {
    userAgent: 'test-agent',
    ip: '127.0.0.1',
  });
  const decodedAccess = tokenService.verifyAccessToken(accessToken);
  check('access token decodes with correct type', decodedAccess.type === 'access');
  const decodedRefresh = tokenService.verifyRefreshToken(refreshToken);
  check('refresh token decodes with correct type', decodedRefresh.type === 'refresh');
  check('refresh token record has tokenHash', typeof refreshTokenRecord.tokenHash === 'string' && refreshTokenRecord.tokenHash.length === 64);

  // 10. Crypto utils
  const { generateSecureToken, hashToken, safeCompare } = require('../src/utils/crypto');
  const raw = generateSecureToken();
  const h1 = hashToken(raw);
  const h2 = hashToken(raw);
  check('hashToken is deterministic', h1 === h2);
  check('safeCompare true for equal strings', safeCompare(h1, h2) === true);
  check('safeCompare false for different strings', safeCompare(h1, 'x'.repeat(h1.length)) === false);

  // 11. Email template rendering (no real SMTP send — just template interpolation)
  const fs = require('fs');
  const path = require('path');
  // Patch nodemailer before requiring email.service so config/mailer.js doesn't try real SMTP verify noisily
  const nodemailer = require('nodemailer');
  const originalCreateTransport = nodemailer.createTransport;
  nodemailer.createTransport = (...args) => {
    const t = originalCreateTransport(...args);
    t.verify = (cb) => cb(null, true);
    t.sendMail = async (opts) => opts; // capture what would have been sent
    return t;
  };
  delete require.cache[require.resolve('../src/config/mailer')];
  delete require.cache[require.resolve('../src/services/email.service')];
  const emailService = require('../src/services/email.service');

  const fakeUser = { name: 'Orhan', email: 'orhan@example.com' };
  const sentVerify = await emailService.sendVerificationEmail(fakeUser, 'abc123rawtoken');
  check('verification email renders recipient', sentVerify.to === 'orhan@example.com');
  check('verification email body contains verify link', sentVerify.html.includes('abc123rawtoken'));
  check('verification email has no leftover placeholders', !/{{\s*\w+\s*}}/.test(sentVerify.html));

  const sentReset = await emailService.sendPasswordResetEmail(fakeUser, 'resettoken456');
  check('reset email body contains reset link', sentReset.html.includes('resettoken456'));
  check('reset email has no leftover placeholders', !/{{\s*\w+\s*}}/.test(sentReset.html));

  const sentWelcome = await emailService.sendWelcomeEmail(fakeUser);
  check('welcome email greets user by name', sentWelcome.html.includes('Orhan'));

  console.log(`\n${passed} checks passed. ALL GOOD.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
