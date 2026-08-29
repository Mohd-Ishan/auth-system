const crypto = require('crypto');

/**
 * Generates a cryptographically secure random token (URL-safe hex string).
 * This is the token sent to the user via email (verification / reset links).
 */
function generateSecureToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

/**
 * Hashes a token using SHA-256 before persisting it to the database.
 * We never store raw tokens — only their hash — so that a database leak
 * does not expose usable verification/reset tokens.
 */
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Constant-time string comparison to avoid timing attacks when comparing
 * hashed tokens.
 */
function safeCompare(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

module.exports = { generateSecureToken, hashToken, safeCompare };
